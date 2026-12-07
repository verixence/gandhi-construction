// Live end-to-end: every form with uploads, admin login, stage changes, project with photo, cleanup.
// Usage: BASE=https://gandhi-construction.vercel.app CRED=../ADMIN-CREDENTIAL.txt node tests/live.mjs   (PIN is read from the file, never printed)
import { chromium, webkit, devices } from "playwright";
import fs from "node:fs";
import sharp from "sharp";
const BASE = process.env.BASE || "https://gandhi-construction.vercel.app";
const PIN = (fs.readFileSync(process.env.CRED || "../ADMIN-CREDENTIAL.txt", "utf8").match(/^PIN: (\d+)/m) || [])[1];
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("ok  ", m); } else { fail++; console.log("FAIL", m); } };
fs.mkdirSync("/tmp/gcqa", { recursive: true });
await sharp({ create: { width: 640, height: 480, channels: 3, background: "#f6c200" } }).jpeg().toFile("/tmp/gcqa/qa-site-photo.jpg");
fs.writeFileSync("/tmp/gcqa/qa-drawing.pdf", "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF");
const TAG = "QA Test (delete)";
async function fillCommon(pg) { await pg.fill("#name", TAG); await pg.fill("#mobile", "+91 90000 00000"); await pg.check('input[name="consent"]'); }
async function submit(pg, label) {
  await pg.click('form[data-form] button[type="submit"]');
  const r = await pg.waitForSelector(".done [data-ref]", { timeout: 45000 }).then(() => pg.textContent("[data-ref]")).catch(async () => "ERR " + (await pg.textContent(".form__msg")));
  ok(/^[A-Z]{2}-\d{8}-[0-9A-F]{6}$/.test(r), `${label} submitted (${r})`);
  return r;
}
const refs = [];
// ---- forms on iPhone WebKit (quote + careers) and desktop Chromium (partner + contact)
const wk = await webkit.launch(); const wctx = await wk.newContext({ ...devices["iPhone 13"] }); const w = await wctx.newPage();
await w.goto(BASE + "/quote?type=site-visit", { waitUntil: "load" });
await fillCommon(w); await w.selectOption("#customerCategory", "Independent house owner"); await w.fill("#projectLocation", "QA location"); await w.selectOption("#constructionType", "Independent house");
await w.selectOption("#contractType", { index: 1 }); await w.check('input[name="services"] >> nth=0'); await w.fill("#visitDate", "2026-12-20"); await w.fill("#slabArea", "1800");
await w.setInputFiles('input[data-field="drawings"]', "/tmp/gcqa/qa-drawing.pdf"); await w.setInputFiles('input[data-field="photos"]', "/tmp/gcqa/qa-site-photo.jpg");
refs.push(await submit(w, "Site-visit request with 2 uploads (iPhone WebKit)"));
ok((await w.getAttribute("[data-wa-ack]", "href")).includes("wa.me/917294874225"), "acknowledgement WhatsApp link to owner");
await w.goto(BASE + "/careers", { waitUntil: "load" });
await fillCommon(w); await w.selectOption("#specialization", "Centering carpenters"); await w.selectOption("#experience", "5–10 years"); await w.fill("#location", "QA"); await w.selectOption("#availability", "Immediately");
await w.setInputFiles('input[data-field="documents"]', "/tmp/gcqa/qa-site-photo.jpg");
refs.push(await submit(w, "Workforce registration with upload (iPhone WebKit)"));
await wk.close();
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const pg = await ctx.newPage();
await pg.goto(BASE + "/quote", { waitUntil: "load" });
await fillCommon(pg); await pg.selectOption("#customerCategory", "Builder / Developer"); await pg.fill("#projectLocation", "QA"); await pg.selectOption("#constructionType", "Apartment"); await pg.selectOption("#contractType", { index: 2 });
await pg.setInputFiles('input[data-field="drawings"]', "/tmp/gcqa/qa-drawing.pdf");
refs.push(await submit(pg, "Quotation request with upload (Chromium)"));
await pg.goto(BASE + "/partnerships", { waitUntil: "load" });
await fillCommon(pg); await pg.fill("#company", "QA Builders"); await pg.selectOption("#companyType", "Builder / Developer"); await pg.setInputFiles('input[data-field="profile"]', "/tmp/gcqa/qa-drawing.pdf");
refs.push(await submit(pg, "Partnership registration with upload (Chromium)"));
await pg.goto(BASE + "/contact", { waitUntil: "load" });
await fillCommon(pg); await pg.fill("#message", "QA message");
refs.push(await submit(pg, "Contact enquiry (Chromium)"));
// ---- admin
await pg.goto(BASE + "/admin", { waitUntil: "load" });
await pg.fill("#pin", "00000000"); await pg.click('#loginForm button'); await pg.waitForFunction(() => document.querySelector("#loginErr").textContent.length > 0, null, { timeout: 20000 }).catch(() => {});
ok(/Incorrect PIN/.test(await pg.textContent("#loginErr")), "wrong PIN rejected");
await pg.fill("#pin", PIN); await pg.click('#loginForm button'); await pg.waitForSelector(".shell", { timeout: 20000 });
const cookies = await ctx.cookies(); const ck = cookies.find((c) => c.name === "gc_admin");
ok(ck && ck.httpOnly && ck.secure && ck.sameSite === "Strict", "session cookie httpOnly+Secure+SameSite=Strict");
const A = (path, opt = {}) => pg.evaluate(async ([p, o]) => { const r = await fetch("/api/" + p, { ...o, headers: { "Content-Type": "application/json" } }); return { s: r.status, j: await r.json().catch(() => null) }; }, [path, opt]);
let data = (await A("admin/data")).j;
const qaLeads = data.leads.filter((l) => l.fields.name === TAG), qaW = data.workforce.filter((x) => x.fields.name === TAG);
ok(qaLeads.length === 4 && qaW.length === 1, `admin sees 4 QA leads + 1 workforce (${qaLeads.length}/${qaW.length})`);
const sv = qaLeads.find((l) => l.kind === "sitevisit");
ok(sv && sv.attachments.length === 2 && sv.fields.visitDate === "2026-12-20", "site-visit lead has 2 attachments + visit date");
ok(qaW[0].attachments.length === 1 && qaLeads.find((l) => l.kind === "partner").attachments.length === 1, "workforce + partner attachments stored");
const dl = await pg.evaluate(async (id) => { const r = await fetch("/api/admin/file?id=" + id); return [r.status, r.headers.get("content-disposition"), (await r.arrayBuffer()).byteLength]; }, sv.attachments[0].id);
ok(dl[0] === 200 && /attachment/.test(dl[1]) && dl[2] > 100, `attachment download (${dl})`);
const anon = await (await b.newContext()).request.get(`${BASE}/api/admin/file?id=${sv.attachments[0].id}`);
ok(anon.status() === 401, "attachment blocked without session");
const pubTry = await ctx.request.get(`${BASE}/api/media?id=${sv.attachments[0].id}`);
ok(pubTry.status() === 404, "private upload not served publicly");
// stage change via UI
await pg.click('[data-tab="leads"]'); await pg.click(`[data-lead="${sv.id}"]`);
await pg.selectOption('.drawer select[name="stage"]', "Contacted"); await pg.fill('.drawer textarea[name="notes"]', "QA note"); await pg.click(".drawer [data-save]"); await pg.waitForTimeout(2500);
data = (await A("admin/data")).j;
ok(data.leads.find((l) => l.id === sv.id).stage === "Contacted", "stage change via admin UI");
for (const st of data.stages.slice(2)) await A(`admin/leads/${sv.id}`, { method: "PUT", body: JSON.stringify({ stage: st }) });
data = (await A("admin/data")).j;
const h = data.leads.find((l) => l.id === sv.id).history.map((x) => x.stage);
ok(JSON.stringify(h) === JSON.stringify(data.stages), `all 8 stages recorded in history (${h.length})`);
ok((await A(`admin/leads/${sv.id}`, { method: "PUT", body: JSON.stringify({ stage: "Bogus" }) })).s === 400, "unknown stage rejected");
ok((await A(`admin/workforce/${qaW[0].id}`, { method: "PUT", body: JSON.stringify({ stage: "Shortlisted" }) })).j.item.stage === "Shortlisted", "workforce status change");
// project with photo via UI
await pg.click('[data-tab="projects"]'); await pg.click("#addP");
await pg.fill('.drawer input[name="name"]', "QA Test Project (delete)"); await pg.fill('.drawer input[name="location"]', "QA");
await pg.check('.drawer input[name="cat"][value="slab"]'); await pg.check('.drawer input[name="published"]');
await pg.setInputFiles("#upP", "/tmp/gcqa/qa-site-photo.jpg"); await pg.waitForSelector("#ph img", { timeout: 30000 });
await pg.click(".drawer [data-save]"); await pg.waitForTimeout(2500);
data = (await A("admin/data")).j;
const pj = data.projects.find((p) => p.name === "QA Test Project (delete)");
ok(pj && pj.photos.length === 1, "project created with uploaded photo");
const site = await (await ctx.request.get(`${BASE}/api/site?t=${Date.now()}`, { headers: { "Cache-Control": "no-cache" } })).json();
const pp = site.projects.find((p) => p.slug === pj.slug);
ok(pp && pp.photos[0] && (await ctx.request.get(BASE + pp.photos[0].url)).status() === 200, "published project + public photo served");
await pg.waitForTimeout(22000); const vp = await b.newPage(); await vp.goto(`${BASE}/project?p=${pj.slug}`, { waitUntil: "load" }); await vp.waitForTimeout(2500);
ok((await vp.textContent("h1")).includes("QA Test Project"), "project page renders"); await vp.close();
// testimonial guard
ok((await A("admin/testimonials", { method: "POST", body: JSON.stringify({ quote: "QA", author: TAG, approved: true }) })).s === 400, "testimonial cannot publish without permission");
// settings roundtrip (same values)
const s0 = data.settings;
ok((await A("admin/settings", { method: "PUT", body: JSON.stringify({ figYears: s0.figYears, figProjects: s0.figProjects }) })).j.settings.figYears === "Approximately 40 Years", "settings save (figures unchanged)");
// ---- cleanup
for (const l of data.leads.filter((l) => l.fields.name === TAG)) await A(`admin/leads/${l.id}`, { method: "DELETE" });
for (const x of data.workforce.filter((x) => x.fields.name === TAG)) await A(`admin/workforce/${x.id}`, { method: "DELETE" });
for (const p of data.projects.filter((p) => /QA Test/.test(p.name))) await A(`admin/projects/${p.id}`, { method: "DELETE" });
for (const t of data.testimonials.filter((t) => t.author === TAG)) await A(`admin/testimonials/${t.id}`, { method: "DELETE" });
data = (await A("admin/data")).j;
ok(!data.leads.length && !data.workforce.length && !data.projects.length && !data.files.length, `cleanup: ${data.leads.length} leads, ${data.workforce.length} workforce, ${data.projects.length} projects, ${data.files.length} files left`);
await A("auth/logout", { method: "POST" });
await b.close();
console.log(`live e2e: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
