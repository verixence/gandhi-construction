import { Readable } from "node:stream";
import { send, readBody, verifyPin, setSession, clearSession, isAdmin, originOk, newId, clean, httpErr } from "./_lib/core.js";
import { read, write, update, headBlob, delBlobs, getBlob } from "./_lib/store.js";

// One serverless function serves every API route (Hobby plan function limit).
export const STAGES = ["New Enquiry", "Contacted", "Site Visit Scheduled", "Quotation Submitted", "Negotiation", "Contract Confirmed", "Work in Progress", "Completed"];
const WORKFORCE_STAGES = ["New", "Contacted", "Shortlisted", "Engaged", "Not suitable"];
const LEAD_KINDS = { quote: "QT", sitevisit: "SV", partner: "BP", contact: "CT" };
const PROJECT_CATS = ["residential", "commercial", "centering", "slab", "structural"];
const UPLOAD_TYPES = [
  "application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif",
  "image/vnd.dwg", "application/acad", "application/x-dwg", "application/dxf", "image/vnd.dxf", "application/octet-stream",
  "application/zip", "application/x-zip-compressed",
  "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];
const SETTINGS_KEYS = ["figYears", "figProjects", "figScale", "figGenerations", "figuresVerified",
  "address", "email", "hours", "mapUrl", "ga4Id", "gbpUrl", "heroImage", "heroVideo", "notifyEmail"];
export const DEFAULT_SETTINGS = {
  figYears: "Approximately 40 Years", figProjects: "10–15 Projects", figScale: "10,000–18,000+ sq. ft.",
  figGenerations: "Two Generations", figuresVerified: false,
  address: "", email: "", hours: "",
};

function route(req) {
  const url = new URL(req.url, "http://x");
  let r = url.searchParams.get("r") || url.pathname.replace(/^\/api\/?/, "").replace(/^index\/?/, "");
  r = r.replace(/^\/+|\/+$/g, "");
  return { r, q: Object.fromEntries(url.searchParams) };
}
const fileUrl = (id) => `/api/media?id=${encodeURIComponent(id)}`;
function publicFile(files, id) {
  const f = id && files.find((x) => x.id === id && x.scope === "public");
  return f ? { id: f.id, url: fileUrl(f.id), type: f.type, name: f.name } : null;
}
const slugify = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-").slice(0, 60);

async function publicSite() {
  const [settings, projects, testimonials, files] = await Promise.all([read("settings"), read("projects"), read("testimonials"), read("files")]);
  const s = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  const media = (list) => (Array.isArray(list) ? list : []).map((m) => {
    const f = publicFile(files, typeof m === "string" ? m : m.id);
    return f ? { ...f, phase: (m && m.phase) || "", caption: (m && m.caption) || "" } : null;
  }).filter(Boolean);
  return {
    settings: {
      figYears: s.figYears, figProjects: s.figProjects, figScale: s.figScale, figGenerations: s.figGenerations, figuresVerified: !!s.figuresVerified,
      address: s.address || "", email: s.email || "", hours: s.hours || "", mapUrl: s.mapUrl || "", gbpUrl: s.gbpUrl || "",
      ga4Id: s.ga4Id || process.env.GA4_ID || "", heroImage: publicFile(files, s.heroImage), heroVideo: publicFile(files, s.heroVideo),
    },
    projects: projects.filter((p) => p.published).sort((a, b) => (Number(b.featured) - Number(a.featured)) || String(b.createdAt).localeCompare(String(a.createdAt))).map((p) => ({
      id: p.id, slug: p.slug, name: p.name, location: p.location, client: p.clientPermitted ? p.client : "", area: p.area, floors: p.floors,
      scope: p.scope, contractType: p.contractType, startDate: p.startDate, endDate: p.endDate, status: p.status, categories: p.categories || [],
      summary: p.summary, featured: !!p.featured, photos: media(p.photos), videos: media(p.videos),
      updates: (Array.isArray(p.updates) ? p.updates : []).filter((u) => u && u.note).map((u) => ({ date: u.date, note: u.note })),
      testimonial: p.testimonialId ? (testimonials.find((t) => t.id === p.testimonialId && t.approved) || null) : null,
    })),
    testimonials: testimonials.filter((t) => t.approved).map((t) => ({ id: t.id, quote: t.quote, author: t.author, role: t.role, company: t.company, project: t.project })),
  };
}

async function streamMedia(req, res, f, attachment) {
  const range = req.headers.range;
  const r = await getBlob(f.pathname, range ? { range } : undefined);
  if (!r || !r.stream) return send(res, 404, { error: "Not found" });
  const h = r.headers;
  res.statusCode = h.get("content-range") ? 206 : 200;
  res.setHeader("Content-Type", f.type || h.get("content-type") || "application/octet-stream");
  for (const k of ["content-length", "content-range", "etag", "last-modified"]) if (h.get(k)) res.setHeader(k, h.get(k));
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (attachment) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Disposition", `attachment; filename="${String(f.name || "file").replace(/[^\w.\- ]+/g, "_")}"`);
  } else res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800");
  Readable.fromWeb(r.stream).pipe(res);
}

// Browser uploads go straight to the private Blob store; the function only issues a scoped, short-lived token.
async function blobUpload(req, res, body, scope) {
  const { handleUpload } = await import("@vercel/blob/client");
  const json = await handleUpload({
    body, request: req,
    onBeforeGenerateToken: async (pathname) => {
      if (scope === "public-inbox") {
        if (!/^gc\/inbox\/[\w.\-]+$/.test(pathname)) throw httpErr(400, "Invalid upload path");
        return { allowedContentTypes: UPLOAD_TYPES, maximumSizeInBytes: 20 * 1024 * 1024, addRandomSuffix: true, validUntil: Date.now() + 15 * 60 * 1000 };
      }
      if (!/^gc\/(media|private)\/[\w.\-]+$/.test(pathname)) throw httpErr(400, "Invalid upload path");
      return { maximumSizeInBytes: 200 * 1024 * 1024, addRandomSuffix: true, validUntil: Date.now() + 30 * 60 * 1000 };
    },
    onUploadCompleted: async () => {},
  });
  send(res, 200, json);
}

async function registerFile({ pathname, name, type, scope, field }) {
  pathname = clean(pathname, 400);
  const meta = await headBlob(pathname);
  if (!meta) throw httpErr(400, "Upload not found");
  const f = { id: newId("F"), pathname, name: clean(name, 160) || pathname.split("/").pop(), type: clean(type, 120) || meta.contentType, size: meta.size, scope, field: clean(field, 40), createdAt: new Date().toISOString() };
  await update("files", (list) => [f, ...list]);
  return f;
}

function cleanFields(raw, longKeys) {
  const fields = {};
  for (const [k, v] of Object.entries(raw || {})) {
    if (!/^[a-zA-Z][\w]{0,40}$/.test(k)) continue;
    fields[k] = clean(v, longKeys.includes(k) ? 4000 : 400);
  }
  return fields;
}
const PHONE = /^[+\d][\d\s\-()]{7,18}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validate(fields, nameKey = "name") {
  if (!fields[nameKey]) throw httpErr(400, "Please add your name.");
  if (!fields.mobile || !PHONE.test(fields.mobile)) throw httpErr(400, "Please add a valid mobile number.");
  if (fields.email && !EMAIL.test(fields.email)) throw httpErr(400, "Please check the email address.");
}

async function attach(uploads) {
  const out = [];
  for (const u of (Array.isArray(uploads) ? uploads : []).slice(0, 12)) {
    if (!/^gc\/inbox\//.test(String(u.pathname || ""))) continue;
    const f = await registerFile({ ...u, scope: "private" });
    out.push({ id: f.id, name: f.name, size: f.size, field: f.field });
  }
  return out;
}

// Optional notifications: active only when the env vars are set on Vercel (see README).
async function notify(rec, label) {
  const tasks = [];
  const f = rec.fields || {};
  const lines = Object.entries(f).filter(([, v]) => v && String(v).length).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join("\n");
  const text = `${label} — ${rec.id}\n\n${lines}\n\nAttachments: ${(rec.attachments || []).length}\nOpen the admin dashboard to view and update the stage.`;
  const key = process.env.RESEND_API_KEY, from = process.env.MAIL_FROM;
  const s = await read("settings").catch(() => ({}));
  const owner = (s && s.notifyEmail) || process.env.NOTIFY_EMAIL;
  const mail = (to, subject, body) => fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to, subject, text: body }) });
  if (key && from) {
    if (owner) tasks.push(mail(owner, `New ${label}: ${f.name || f.company || ""} (${rec.id})`, text));
    if (f.email) tasks.push(mail(f.email, `We received your ${label.toLowerCase()} — Gandhi Construction & Centering Works (${rec.id})`,
      `Dear ${f.name || "Sir/Madam"},\n\nThank you for contacting Gandhi Construction & Centering Works. We have received your ${label.toLowerCase()} (reference ${rec.id}) and Mr. Gandhi or our team will call you shortly.\n\nFor anything urgent, call or WhatsApp +91 72948 74225.\n\nGandhi Construction & Centering Works\nFour Decades of Legacy. A New Generation of Excellence.`));
  }
  if (process.env.LEAD_WEBHOOK_URL) tasks.push(fetch(process.env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: label, ...rec }) }));
  if (process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID) {
    tasks.push(fetch("https://api.notion.com/v1/pages", { method: "POST", headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
      body: JSON.stringify({ parent: { database_id: process.env.NOTION_DATABASE_ID }, properties: { Name: { title: [{ text: { content: `${f.name || f.company || "Lead"} — ${label}` } }] } },
        children: [{ object: "block", type: "paragraph", paragraph: { rich_text: [{ text: { content: text.slice(0, 1900) } }] } }] }) }));
  }
  await Promise.allSettled(tasks);
}

async function deleteRecordFiles(record) {
  const ids = [];
  const walk = (v) => { if (typeof v === "string" && /^F-\d{8}-[0-9A-F]{6}$/.test(v)) ids.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
  walk(record);
  if (!ids.length) return;
  const files = await read("files");
  const gone = files.filter((f) => ids.includes(f.id));
  await delBlobs(gone.map((f) => f.pathname));
  await write("files", files.filter((f) => !ids.includes(f.id)));
}

function cleanItem(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (!/^[a-zA-Z][\w]{0,40}$/.test(k) || ["id", "createdAt"].includes(k)) continue;
    if (Array.isArray(v) && v.length && typeof v[0] === "object") {
      out[k] = v.slice(0, 60).map((o) => Object.fromEntries(Object.entries(o || {}).filter(([kk]) => /^[a-zA-Z]\w{0,30}$/.test(kk)).map(([kk, vv]) => [kk, clean(vv, 2000)])));
    } else out[k] = clean(v, 8000);
  }
  return out;
}
const ADMIN_COLLECTIONS = ["leads", "workforce", "projects", "testimonials"];

async function handler(req, res) {
  const { r, q } = route(req);
  const m = req.method;

  // ---------- public ----------
  if (r === "site" && m === "GET") return send(res, 200, await publicSite(), { "Cache-Control": "public, max-age=0, s-maxage=20, stale-while-revalidate=60" });
  if (r === "media" && m === "GET") {
    const f = (await read("files")).find((x) => x.id === q.id && x.scope === "public");
    if (!f) return send(res, 404, { error: "Not found" });
    return streamMedia(req, res, f, false);
  }
  if (r === "upload" && m === "POST") {
    const body = await readBody(req);
    if (body.type !== "blob.upload-completed" && !originOk(req)) return send(res, 403, { error: "Forbidden" });
    return blobUpload(req, res, body, "public-inbox");
  }
  if ((r === "lead" || r === "workforce") && m === "POST") {
    if (!originOk(req)) return send(res, 403, { error: "Forbidden" });
    const body = await readBody(req);
    if (body.website) return send(res, 200, { ok: true, id: "OK" }); // honeypot
    if (r === "workforce") {
      const fields = cleanFields(body.fields, ["notes"]);
      validate(fields);
      if (!fields.specialization) throw httpErr(400, "Please choose your specialization.");
      const rec = { id: newId("WF"), fields, attachments: await attach(body.uploads), stage: WORKFORCE_STAGES[0], notes: "", createdAt: new Date().toISOString() };
      await update("workforce", (l) => [rec, ...l]);
      await notify(rec, "Workforce registration");
      return send(res, 200, { ok: true, id: rec.id });
    }
    const kind = Object.keys(LEAD_KINDS).includes(body.kind) ? body.kind : "contact";
    const fields = cleanFields(body.fields, ["additional", "message", "requirements"]);
    validate(fields);
    if (kind === "partner" && !fields.company) throw httpErr(400, "Please add your company name.");
    const rec = { id: newId(LEAD_KINDS[kind]), kind, fields, attachments: await attach(body.uploads), stage: STAGES[0], notes: "", followUp: "", createdAt: new Date().toISOString(),
      history: [{ at: new Date().toISOString(), stage: STAGES[0] }] };
    await update("leads", (l) => [rec, ...l]);
    await notify(rec, { quote: "Quotation request", sitevisit: "Site visit request", partner: "Builder partnership registration", contact: "Contact enquiry" }[kind]);
    return send(res, 200, { ok: true, id: rec.id });
  }

  // ---------- auth ----------
  if (r === "auth/login" && m === "POST") {
    if (!originOk(req)) return send(res, 403, { error: "Forbidden" });
    const body = await readBody(req, 10_000);
    const meta = await read("authMeta");
    if (meta.lockedUntil > Date.now()) return send(res, 429, { error: "Too many attempts. Try again in a few minutes." });
    if (!verifyPin(String(body.pin || ""))) {
      const fails = (meta.fails || 0) + 1;
      await write("authMeta", { fails: fails >= 5 ? 0 : fails, lockedUntil: fails >= 5 ? Date.now() + 10 * 60 * 1000 : 0 });
      return send(res, 401, { error: "Incorrect PIN." });
    }
    if (meta.fails) await write("authMeta", { fails: 0, lockedUntil: 0 });
    setSession(res);
    return send(res, 200, { ok: true });
  }
  if (r === "auth/logout" && m === "POST") { clearSession(res); return send(res, 200, { ok: true }); }
  if (r === "auth/me" && m === "GET") return send(res, 200, { admin: isAdmin(req) });

  // ---------- admin ----------
  if (r.startsWith("admin/")) {
    const body = m === "GET" || m === "DELETE" ? {} : await readBody(req, 2_000_000);
    if (r === "admin/upload" && m === "POST" && body.type === "blob.upload-completed") return blobUpload(req, res, body, "admin");
    if (!isAdmin(req)) return send(res, 401, { error: "Unauthorized" });
    if (m !== "GET" && !originOk(req)) return send(res, 403, { error: "Forbidden" });
    const sub = r.slice(6);
    if (sub === "data" && m === "GET") {
      const keys = [...ADMIN_COLLECTIONS, "settings", "files"];
      const vals = await Promise.all(keys.map(read));
      const data = Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
      data.settings = { ...DEFAULT_SETTINGS, ...data.settings };
      return send(res, 200, { ...data, stages: STAGES, workforceStages: WORKFORCE_STAGES, projectCats: PROJECT_CATS });
    }
    if (sub === "upload" && m === "POST") return blobUpload(req, res, body, "admin");
    if (sub === "file" && m === "POST") {
      const scope = body.scope === "public" ? "public" : "private";
      if (!new RegExp(`^gc/${scope === "public" ? "media" : "private"}/`).test(String(body.pathname))) throw httpErr(400, "Invalid path");
      return send(res, 200, { ok: true, file: await registerFile({ ...body, scope }) });
    }
    if (sub === "file" && m === "GET") {
      const f = (await read("files")).find((x) => x.id === q.id);
      if (!f) return send(res, 404, { error: "Not found" });
      return streamMedia(req, res, f, true);
    }
    if (sub === "file" && m === "DELETE") { await deleteRecordFiles([q.id]); return send(res, 200, { ok: true }); }
    if (sub === "settings" && m === "PUT") {
      const next = await update("settings", (s) => {
        const o = { ...s };
        for (const k of SETTINGS_KEYS) if (k in body) o[k] = typeof body[k] === "boolean" ? body[k] : clean(body[k], 2000);
        return o;
      });
      return send(res, 200, { ok: true, settings: { ...DEFAULT_SETTINGS, ...next } });
    }
    const [col, id] = sub.split("/");
    if (ADMIN_COLLECTIONS.includes(col)) {
      const prep = (item, prev = {}) => {
        if (col === "leads" && item.stage && !STAGES.includes(item.stage)) throw httpErr(400, "Unknown stage");
        if (col === "workforce" && item.stage && !WORKFORCE_STAGES.includes(item.stage)) throw httpErr(400, "Unknown stage");
        if (col === "leads" && item.stage && item.stage !== prev.stage) item.history = [...(prev.history || []), { at: new Date().toISOString(), stage: item.stage }];
        if (col === "projects") {
          if (!item.name && !prev.name) throw httpErr(400, "Project name is required");
          if (item.categories && !Array.isArray(item.categories)) item.categories = String(item.categories).split(",");
          if (item.categories) item.categories = item.categories.map((c) => clean(c, 30)).filter((c) => PROJECT_CATS.includes(c));
          if (item.status && !["Completed", "Ongoing"].includes(item.status)) throw httpErr(400, "Unknown status");
          if (item.name && !prev.slug) item.slug = slugify(item.name) || id;
          for (const k of ["published", "featured", "clientPermitted"]) if (k in item) item[k] = item[k] === true || item[k] === "true";
        }
        if (col === "testimonials" && "approved" in item) {
          item.approved = item.approved === true || item.approved === "true";
          if (item.approved && !(item.permission === true || item.permission === "true" || prev.permission === true)) throw httpErr(400, "Confirm the client's written permission before publishing a testimonial.");
          if ("permission" in item) item.permission = item.permission === true || item.permission === "true";
        }
        return item;
      };
      if (m === "POST") {
        const base = cleanItem(body);
        for (const k of ["published", "featured", "clientPermitted", "approved", "permission"]) if (k in body) base[k] = body[k];
        if (Array.isArray(body.categories)) base.categories = body.categories;
        if (Array.isArray(body.photos)) base.photos = body.photos;
        if (Array.isArray(body.videos)) base.videos = body.videos;
        const item = prep({ id: newId(col.slice(0, 2).toUpperCase()), ...base, createdAt: new Date().toISOString() });
        if (col === "projects") {
          const all = await read("projects");
          if (all.some((p) => p.slug === item.slug)) item.slug = `${item.slug}-${item.id.slice(-4).toLowerCase()}`;
        }
        if (col === "leads") { item.stage ||= STAGES[0]; item.kind ||= "contact"; item.fields ||= {}; item.history = [{ at: item.createdAt, stage: item.stage }]; }
        await update(col, (list) => [item, ...list]);
        return send(res, 200, { ok: true, item });
      }
      if (m === "PUT" && id) {
        let found = null;
        const list = await read(col);
        const prev = list.find((x) => x.id === id);
        if (!prev) return send(res, 404, { error: "Not found" });
        const patch = cleanItem(body);
        for (const k of ["published", "featured", "clientPermitted", "approved", "permission"]) if (k in body) patch[k] = body[k];
        if (Array.isArray(body.categories)) patch.categories = body.categories;
        if (Array.isArray(body.photos)) patch.photos = body.photos;
        if (Array.isArray(body.videos)) patch.videos = body.videos;
        if (body.fields && typeof body.fields === "object") patch.fields = { ...(prev.fields || {}), ...cleanFields(body.fields, ["additional", "message", "requirements", "notes"]) };
        const item = prep(patch, prev);
        found = { ...prev, ...item, updatedAt: new Date().toISOString() };
        await write(col, list.map((x) => (x.id === id ? found : x)));
        return send(res, 200, { ok: true, item: found });
      }
      if (m === "DELETE" && id) {
        const list = await read(col);
        const item = list.find((x) => x.id === id);
        if (!item) return send(res, 404, { error: "Not found" });
        if (q.keepFiles !== "1") await deleteRecordFiles(item);
        await write(col, list.filter((x) => x.id !== id));
        return send(res, 200, { ok: true });
      }
    }
    return send(res, 404, { error: "Not found" });
  }
  return send(res, 404, { error: "Not found" });
}

export default async function (req, res) {
  try { await handler(req, res); } catch (e) {
    const status = e.status && e.status >= 400 && e.status < 600 ? e.status : 500;
    if (status === 500) console.error(e);
    if (!res.headersSent) send(res, status, { error: status === 500 ? "Something went wrong. Please try again." : e.message });
  }
}
