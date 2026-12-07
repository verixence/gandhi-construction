const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");
const KIND = { quote: "Quotation", sitevisit: "Site visit", partner: "Partnership", contact: "Contact" };
const CAT = { residential: "Residential", commercial: "Commercial", centering: "Centering works", slab: "Slab works", structural: "Structural works" };
const FIELD_LABEL = { name: "Name", company: "Company", mobile: "Mobile", whatsapp: "WhatsApp", email: "Email", customerCategory: "Customer category", projectName: "Project name", projectLocation: "Project location", constructionType: "Type of construction", builtUpArea: "Built-up area (sq. ft.)", slabArea: "Slab area (sq. ft.)", floors: "Floors", services: "Services", contractType: "Contract type", startDate: "Expected start", budget: "Budget", visitDate: "Site visit date", visitTime: "Site visit time", additional: "Additional requirements", companyType: "Company type", designation: "Designation", locations: "Locations", projectsPerYear: "Projects per year", message: "Message", location: "Location", specialization: "Specialization", experience: "Experience", availability: "Availability", teamSize: "Team size", languages: "Languages", notes: "Notes" };
let D = null, tab = "overview";
const toast = (t) => { const n = document.createElement("div"); n.className = "toast"; n.textContent = t; document.body.appendChild(n); setTimeout(() => n.remove(), 2200); };
async function api(path, opt = {}) {
  const r = await fetch("/api/" + path, { ...opt, headers: { "Content-Type": "application/json", ...(opt.headers || {}) }, body: opt.body && typeof opt.body !== "string" ? JSON.stringify(opt.body) : opt.body });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && !path.startsWith("auth")) { location.reload(); throw new Error("Signed out"); }
  if (!r.ok) throw new Error(j.error || "Request failed");
  return j;
}
const fmt = (d) => d ? new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }) + " IST" : "";
const tel = (n) => String(n || "").replace(/[^\d+]/g, "");
const waNum = (n) => { let d = String(n || "").replace(/\D/g, ""); if (d.length === 10) d = "91" + d; return d; };

async function boot() {
  const me = await api("auth/me").catch(() => ({}));
  if (!me.admin) return;
  await load(); render();
}
function login() {
  const lf = $("#loginForm"); if (!lf) return;
  lf.addEventListener("submit", async (e) => {
    e.preventDefault();
    try { await api("auth/login", { method: "POST", body: { pin: $("#pin").value } }); await load(); render(); } catch (err) { $("#loginErr").textContent = err.message; }
  });
}
async function load() { D = await api("admin/data"); }
function render() {
  const nl = D.leads.filter((l) => l.stage === "New Enquiry").length, nw = D.workforce.filter((w) => w.stage === "New").length;
  app.innerHTML = `<div class="shell"><nav class="side" aria-label="Admin">
<div class="brand sp"><img src="/favicon.svg" width="34" height="34" alt=""><div><b>GANDHI</b><small>Admin</small></div></div>
${[["overview", "Overview"], ["leads", "Leads", nl], ["workforce", "Workforce", nw], ["projects", "Projects"], ["testimonials", "Testimonials"], ["settings", "Settings"]].map(([k, t, c]) => `<button data-tab="${k}" class="${tab === k ? "on" : ""}">${t}${c ? `<span class="cnt">${c}</span>` : ""}</button>`).join("")}
<span class="sp" style="flex:1"></span><a class="btn ghost sm" href="/" target="_blank">View site</a><button id="logout">Sign out</button></nav><main class="main" id="view"></main></div>`;
  $$("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; render(); }));
  $("#logout").addEventListener("click", async () => { await api("auth/logout", { method: "POST" }); location.reload(); });
  ({ overview, leads, workforce, projects, testimonials, settings })[tab]($("#view"));
}
function overview(v) {
  const by = (s) => D.leads.filter((l) => l.stage === s).length;
  v.innerHTML = `<h1>Overview</h1><h2>Lead pipeline</h2><div class="pipe">${D.stages.map((s) => `<div><b>${by(s)}</b>${esc(s)}</div>`).join("")}</div>
<h2>By type</h2><div class="pipe">${Object.entries(KIND).map(([k, t]) => `<div><b>${D.leads.filter((l) => l.kind === k).length}</b>${t} requests</div>`).join("")}<div><b>${D.workforce.length}</b>Workforce registrations</div><div><b>${D.projects.length}</b>Projects (${D.projects.filter((p) => p.published).length} published)</div><div><b>${D.testimonials.filter((t) => t.approved).length}</b>Published testimonials</div></div>
<h2>Latest leads</h2><div class="list">${D.leads.slice(0, 6).map(leadRow).join("") || '<p class="note">No leads yet.</p>'}</div>`;
  bindLeadRows(v);
}
const leadRow = (l) => `<button class="row" data-lead="${l.id}"><span><b>${esc(l.fields.name || l.fields.company || "—")}</b> <span class="tag">${KIND[l.kind] || l.kind}</span><small>${esc([l.fields.company, l.fields.projectLocation || l.fields.locations || l.fields.location, l.fields.mobile].filter(Boolean).join(" · "))} · ${fmt(l.createdAt)} · ${l.id}</small></span><span class="tag ${l.stage === "New Enquiry" ? "y" : ""}">${esc(l.stage)}</span></button>`;
function bindLeadRows(v) { $$("[data-lead]", v).forEach((b) => b.addEventListener("click", () => leadDrawer(D.leads.find((l) => l.id === b.dataset.lead)))); }
let lf = { kind: "", stage: "", q: "" };
function leads(v) {
  const list = D.leads.filter((l) => (!lf.kind || l.kind === lf.kind) && (!lf.stage || l.stage === lf.stage) && (!lf.q || JSON.stringify(l).toLowerCase().includes(lf.q.toLowerCase())));
  v.innerHTML = `<h1>Leads</h1><div class="bar"><select id="fk"><option value="">All types</option>${Object.entries(KIND).map(([k, t]) => `<option value="${k}"${lf.kind === k ? " selected" : ""}>${t}</option>`).join("")}</select>
<select id="fs"><option value="">All stages</option>${D.stages.map((s) => `<option${lf.stage === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select><input id="fq" type="search" placeholder="Search" value="${esc(lf.q)}">
<button class="btn sm" id="addLead">+ Add lead</button><button class="btn ghost sm" id="csv">Export CSV</button></div>
<p class="note">Stages: ${D.stages.map(esc).join(" → ")}</p><div class="list">${list.map(leadRow).join("") || '<p class="note">No leads match.</p>'}</div>`;
  $("#fk").onchange = (e) => { lf.kind = e.target.value; leads(v); }; $("#fs").onchange = (e) => { lf.stage = e.target.value; leads(v); };
  $("#fq").oninput = (e) => { lf.q = e.target.value; clearTimeout(window.__q); window.__q = setTimeout(() => { leads(v); $("#fq").focus(); $("#fq").setSelectionRange(99, 99); }, 350); };
  $("#csv").onclick = () => csv(list, "leads");
  $("#addLead").onclick = () => leadDrawer(null);
  bindLeadRows(v);
}
function csv(list, name) {
  const keys = [...new Set(list.flatMap((l) => Object.keys(l.fields || {})))];
  const head = ["id", "kind", "stage", "createdAt", "followUp", "notes", ...keys, "attachments"];
  const cell = (x) => `"${String(Array.isArray(x) ? x.join("; ") : x ?? "").replace(/"/g, '""')}"`;
  const rows = list.map((l) => [l.id, l.kind || "workforce", l.stage, l.createdAt, l.followUp, l.notes, ...keys.map((k) => l.fields[k]), (l.attachments || []).map((a) => a.name)].map(cell).join(","));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([[head.join(","), ...rows].join("\n")], { type: "text/csv" })); a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
}
function drawer(html) {
  const d = document.createElement("div"); d.className = "drawer"; d.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(d); d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.remove(); });
  return d;
}
const kv = (f) => `<dl class="kv">${Object.entries(f || {}).filter(([, x]) => x !== "" && x != null).map(([k, x]) => `<dt>${esc(FIELD_LABEL[k] || k)}</dt><dd>${esc(Array.isArray(x) ? x.join(", ") : x)}</dd>`).join("")}</dl>`;
const atts = (a) => (a || []).length ? `<h2>Attachments</h2><div class="list">${a.map((x) => `<a class="row" href="/api/admin/file?id=${encodeURIComponent(x.id)}"><span>${esc(x.name)}<small>${esc(x.field || "")} · ${(x.size / 1048576).toFixed(2)} MB</small></span><span class="tag y">Download</span></a>`).join("")}</div>` : "";
function leadDrawer(l) {
  const isNew = !l;
  l ||= { kind: "contact", stage: D.stages[0], fields: {}, notes: "", followUp: "" };
  const f = l.fields || {};
  const d = drawer(`<div class="bar" style="justify-content:space-between"><h1 style="margin:0">${isNew ? "Add lead" : esc(f.name || f.company || l.id)}</h1><button class="btn ghost sm" data-close>Close</button></div>
${isNew ? `<div class="grid2"><label class="fld"><span>Type</span><select name="kind">${Object.entries(KIND).map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></label><label class="fld"><span>Name</span><input name="name"></label><label class="fld"><span>Mobile</span><input name="mobile" type="tel"></label><label class="fld"><span>Location</span><input name="projectLocation"></label><label class="fld full"><span>Requirement</span><textarea name="message"></textarea></label></div>`
  : `<p class="note">${KIND[l.kind] || ""} · ${l.id} · received ${fmt(l.createdAt)}</p><div class="bar">${f.mobile ? `<a class="btn sm" href="tel:${tel(f.mobile)}">Call</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/${waNum(f.whatsapp || f.mobile)}?text=${encodeURIComponent(`Hello ${f.name || ""}, this is Mr. Gandhi from Gandhi Construction & Centering Works regarding your ${KIND[l.kind] || ""} request (${l.id}).`)}">WhatsApp</a>` : ""}${f.email ? `<a class="btn ghost sm" href="mailto:${esc(f.email)}?subject=${encodeURIComponent(`Your enquiry ${l.id} — Gandhi Construction`)}">Email</a>` : ""}</div>${kv(f)}${atts(l.attachments)}`}
<h2>Lead status</h2><div class="grid2"><label class="fld"><span>Stage</span><select name="stage">${D.stages.map((s) => `<option${s === l.stage ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></label><label class="fld"><span>Next follow-up</span><input name="followUp" type="date" value="${esc(l.followUp || "")}"></label>
<label class="fld full"><span>Internal notes</span><textarea name="notes">${esc(l.notes || "")}</textarea></label></div>
${(l.history || []).length ? `<p class="note">History: ${l.history.map((h) => `${esc(h.stage)} (${fmt(h.at)})`).join(" → ")}</p>` : ""}
<div class="bar" style="margin-top:16px"><button class="btn" data-save>Save</button>${isNew ? "" : '<button class="btn danger" data-del>Delete lead &amp; files</button>'}</div>`);
  $("[data-save]", d).onclick = async () => {
    const body = { stage: $('[name="stage"]', d).value, followUp: $('[name="followUp"]', d).value, notes: $('[name="notes"]', d).value };
    try {
      if (isNew) { body.kind = $('[name="kind"]', d).value; body.fields = { name: $('[name="name"]', d).value, mobile: $('[name="mobile"]', d).value, projectLocation: $('[name="projectLocation"]', d).value, message: $('[name="message"]', d).value, source: "Added manually" }; if (!body.fields.name) throw new Error("Name is required"); await api("admin/leads", { method: "POST", body }); }
      else await api(`admin/leads/${l.id}`, { method: "PUT", body });
      d.remove(); await load(); render(); toast("Saved");
    } catch (e) { toast(e.message); }
  };
  const del = $("[data-del]", d);
  if (del) del.onclick = async () => { if (!confirm("Delete this lead and its uploaded files?")) return; await api(`admin/leads/${l.id}`, { method: "DELETE" }); d.remove(); await load(); render(); toast("Deleted"); };
}
let wf = { spec: "", stage: "" };
function workforce(v) {
  const specs = [...new Set(D.workforce.map((w) => w.fields.specialization).filter(Boolean))];
  const list = D.workforce.filter((w) => (!wf.spec || w.fields.specialization === wf.spec) && (!wf.stage || w.stage === wf.stage));
  v.innerHTML = `<h1>Workforce registrations</h1><div class="bar"><select id="ws"><option value="">All specializations</option>${specs.map((s) => `<option${wf.spec === s ? " selected" : ""}>${esc(s)}</option>`).join("")}</select><select id="wst"><option value="">All statuses</option>${D.workforceStages.map((s) => `<option${wf.stage === s ? " selected" : ""}>${s}</option>`).join("")}</select><button class="btn ghost sm" id="csv">Export CSV</button></div>
<div class="list">${list.map((w) => `<button class="row" data-w="${w.id}"><span><b>${esc(w.fields.name)}</b> <span class="tag">${esc(w.fields.specialization)}</span><small>${esc([w.fields.experience, w.fields.location, w.fields.availability, w.fields.mobile].filter(Boolean).join(" · "))} · ${fmt(w.createdAt)}</small></span><span class="tag ${w.stage === "New" ? "y" : ""}">${esc(w.stage)}</span></button>`).join("") || '<p class="note">No registrations yet.</p>'}</div>`;
  $("#ws").onchange = (e) => { wf.spec = e.target.value; workforce(v); }; $("#wst").onchange = (e) => { wf.stage = e.target.value; workforce(v); };
  $("#csv").onclick = () => csv(list, "workforce");
  $$("[data-w]", v).forEach((b) => b.addEventListener("click", () => {
    const w = D.workforce.find((x) => x.id === b.dataset.w);
    const d = drawer(`<div class="bar" style="justify-content:space-between"><h1 style="margin:0">${esc(w.fields.name)}</h1><button class="btn ghost sm" data-close>Close</button></div><p class="note">${w.id} · ${fmt(w.createdAt)}</p>
<div class="bar"><a class="btn sm" href="tel:${tel(w.fields.mobile)}">Call</a><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/${waNum(w.fields.mobile)}">WhatsApp</a></div>${kv(w.fields)}${atts(w.attachments)}
<h2>Status</h2><div class="grid2"><label class="fld"><span>Status</span><select name="stage">${D.workforceStages.map((s) => `<option${s === w.stage ? " selected" : ""}>${s}</option>`).join("")}</select></label><label class="fld full"><span>Notes</span><textarea name="notes">${esc(w.notes || "")}</textarea></label></div>
<div class="bar" style="margin-top:16px"><button class="btn" data-save>Save</button><button class="btn danger" data-del>Delete</button></div>`);
    $("[data-save]", d).onclick = async () => { await api(`admin/workforce/${w.id}`, { method: "PUT", body: { stage: $('[name="stage"]', d).value, notes: $('[name="notes"]', d).value } }); d.remove(); await load(); render(); toast("Saved"); };
    $("[data-del]", d).onclick = async () => { if (!confirm("Delete this registration and its files?")) return; await api(`admin/workforce/${w.id}`, { method: "DELETE" }); d.remove(); await load(); render(); toast("Deleted"); };
  }));
}
const fileById = (id) => D.files.find((f) => f.id === id);
async function adminUpload(file, publicScope = true) {
  const { upload } = await import("@vercel/blob/client");
  const safe = file.name.toLowerCase().replace(/[^\w.\-]+/g, "-").slice(-80);
  const b = await upload(`gc/${publicScope ? "media" : "private"}/${safe}`, file, { access: "private", handleUploadUrl: "/api/admin/upload", contentType: file.type || undefined });
  const { file: f } = await api("admin/file", { method: "POST", body: { pathname: b.pathname, name: file.name, type: file.type, scope: publicScope ? "public" : "private" } });
  D.files.unshift(f);
  return f;
}
function projects(v) {
  v.innerHTML = `<h1>Projects</h1><div class="bar"><button class="btn sm" id="addP">+ New project</button></div><p class="note">Only add real projects with details confirmed by the client. Unpublished projects stay hidden from the website.</p>
<div class="list">${D.projects.map((p) => `<button class="row" data-p="${p.id}"><span><b>${esc(p.name)}</b> <span class="tag">${esc(p.status || "—")}</span><small>${esc([p.location, (p.categories || []).map((c) => CAT[c]).join(", "), `${(p.photos || []).length} photos`].filter(Boolean).join(" · "))}</small></span><span class="tag ${p.published ? "y" : ""}">${p.published ? "Published" : "Draft"}</span></button>`).join("") || '<p class="note">No projects yet.</p>'}</div>`;
  $("#addP").onclick = () => projectDrawer(null);
  $$("[data-p]", v).forEach((b) => b.addEventListener("click", () => projectDrawer(D.projects.find((p) => p.id === b.dataset.p))));
}
function projectDrawer(p) {
  const isNew = !p;
  p = structuredClone(p || { status: "Ongoing", categories: [], photos: [], videos: [], updates: [], published: false });
  const F = (k, label, type = "text", full = false) => `<label class="fld${full ? " full" : ""}"><span>${label}</span>${type === "area" ? `<textarea name="${k}">${esc(p[k] || "")}</textarea>` : `<input name="${k}" type="${type}" value="${esc(p[k] || "")}">`}</label>`;
  const d = drawer(`<div class="bar" style="justify-content:space-between"><h1 style="margin:0">${isNew ? "New project" : esc(p.name)}</h1><button class="btn ghost sm" data-close>Close</button></div>
<div class="grid2">${F("name", "Project name *")}${F("location", "Project location")}${F("client", "Client / builder name")}<label class="chk" style="align-self:end"><input type="checkbox" name="clientPermitted"${p.clientPermitted ? " checked" : ""}> Client permits showing their name</label>
${F("area", "Total construction area (sq. ft.)")}${F("floors", "Number of floors")}${F("scope", "Scope of work", "text", true)}${F("contractType", "Contract type")}
<label class="fld"><span>Status</span><select name="status">${["Ongoing", "Completed"].map((s) => `<option${p.status === s ? " selected" : ""}>${s}</option>`).join("")}</select></label>${F("startDate", "Commencement date", "date")}${F("endDate", "Completion date", "date")}
<div class="fld full"><span>Categories</span><div class="bar">${D.projectCats.map((c) => `<label class="chk"><input type="checkbox" name="cat" value="${c}"${(p.categories || []).includes(c) ? " checked" : ""}> ${CAT[c]}</label>`).join("")}</div></div>
${F("summary", "Short summary", "area", true)}
<label class="fld full"><span>Linked testimonial</span><select name="testimonialId"><option value="">None</option>${D.testimonials.map((t) => `<option value="${t.id}"${p.testimonialId === t.id ? " selected" : ""}>${esc(t.author)} — ${esc(String(t.quote).slice(0, 40))}${t.approved ? "" : " (not published)"}</option>`).join("")}</select></label></div>
<h2>Site photographs</h2><div class="media" id="ph"></div><label class="btn ghost sm" style="margin-top:8px">+ Upload photos<input type="file" accept="image/*" multiple hidden id="upP"></label>
<h2>Progress videos</h2><div class="media" id="vd"></div><label class="btn ghost sm" style="margin-top:8px">+ Upload video (MP4)<input type="file" accept="video/mp4,video/webm,video/quicktime" multiple hidden id="upV"></label>
<h2>Progress updates</h2><div id="ups"></div><button class="btn ghost sm" id="addU">+ Add update</button>
<h2>Visibility</h2><div class="bar"><label class="chk"><input type="checkbox" name="published"${p.published ? " checked" : ""}> Published on website</label><label class="chk"><input type="checkbox" name="featured"${p.featured ? " checked" : ""}> Featured</label></div>
<div class="bar" style="margin-top:16px"><button class="btn" data-save>Save project</button>${isNew ? "" : `<a class="btn ghost" target="_blank" href="/project?p=${encodeURIComponent(p.slug)}">View page</a><button class="btn danger" data-del>Delete</button>`}</div>`);
  const drawMedia = () => {
    $("#ph", d).innerHTML = p.photos.map((m, i) => { const f = fileById(m.id); return `<figure>${f ? `<img src="/api/media?id=${f.id}" alt="">` : ""}<select data-i="${i}" data-k="phase">${["", "Before", "During", "After"].map((x) => `<option value="${x}"${m.phase === x ? " selected" : ""}>${x || "No phase"}</option>`).join("")}</select><input data-i="${i}" data-k="caption" placeholder="Caption" value="${esc(m.caption || "")}"><button class="btn danger sm" data-rm="${i}">Remove</button></figure>`; }).join("") || '<p class="note">No photos yet.</p>';
    $("#vd", d).innerHTML = p.videos.map((m, i) => `<figure><video src="/api/media?id=${m.id}" preload="metadata" muted playsinline></video><button class="btn danger sm" data-rmv="${i}">Remove</button></figure>`).join("") || '<p class="note">No videos yet.</p>';
    $$("#ph [data-k]", d).forEach((n) => (n.onchange = () => (p.photos[n.dataset.i][n.dataset.k] = n.value)));
    $$("[data-rm]", d).forEach((b) => (b.onclick = async () => { const [m] = p.photos.splice(+b.dataset.rm, 1); await api(`admin/file?id=${m.id}`, { method: "DELETE" }).catch(() => {}); drawMedia(); }));
    $$("[data-rmv]", d).forEach((b) => (b.onclick = async () => { const [m] = p.videos.splice(+b.dataset.rmv, 1); await api(`admin/file?id=${m.id}`, { method: "DELETE" }).catch(() => {}); drawMedia(); }));
  };
  const drawUps = () => {
    $("#ups", d).innerHTML = p.updates.map((u, i) => `<div class="grid2" style="margin-bottom:8px"><input type="date" data-u="${i}" data-k="date" value="${esc(u.date || "")}"><div class="bar" style="margin:0;flex-wrap:nowrap"><input data-u="${i}" data-k="note" placeholder="What was done" value="${esc(u.note || "")}"><button class="btn danger sm" data-ru="${i}">×</button></div></div>`).join("");
    $$("[data-u]", d).forEach((n) => (n.oninput = () => (p.updates[n.dataset.u][n.dataset.k] = n.value)));
    $$("[data-ru]", d).forEach((b) => (b.onclick = () => { p.updates.splice(+b.dataset.ru, 1); drawUps(); }));
  };
  drawMedia(); drawUps();
  $("#addU", d).onclick = () => { p.updates.push({ date: new Date().toISOString().slice(0, 10), note: "" }); drawUps(); };
  const up = (inp, key) => (inp.onchange = async () => { for (const file of inp.files) { toast(`Uploading ${file.name}…`); try { const f = await adminUpload(file); p[key].push(key === "photos" ? { id: f.id, phase: "", caption: "" } : { id: f.id }); } catch (e) { toast(e.message); } } inp.value = ""; drawMedia(); });
  up($("#upP", d), "photos"); up($("#upV", d), "videos");
  $("[data-save]", d).onclick = async () => {
    const body = {};
    ["name", "location", "client", "area", "floors", "scope", "contractType", "status", "startDate", "endDate", "summary", "testimonialId"].forEach((k) => (body[k] = $(`[name="${k}"]`, d).value));
    ["clientPermitted", "published", "featured"].forEach((k) => (body[k] = $(`[name="${k}"]`, d).checked));
    body.categories = $$('[name="cat"]:checked', d).map((c) => c.value);
    body.photos = p.photos; body.videos = p.videos; body.updates = p.updates.filter((u) => u.note);
    if (!body.name) return toast("Project name is required");
    try { await api(isNew ? "admin/projects" : `admin/projects/${p.id}`, { method: isNew ? "POST" : "PUT", body }); d.remove(); await load(); render(); toast("Project saved"); } catch (e) { toast(e.message); }
  };
  const del = $("[data-del]", d);
  if (del) del.onclick = async () => { if (!confirm("Delete this project and its photos/videos?")) return; await api(`admin/projects/${p.id}`, { method: "DELETE" }); d.remove(); await load(); render(); toast("Deleted"); };
}
function testimonials(v) {
  v.innerHTML = `<h1>Testimonials</h1><div class="bar"><button class="btn sm" id="addT">+ New testimonial</button></div><p class="note">Publish only genuine testimonials with the client's written permission.</p>
<div class="list">${D.testimonials.map((t) => `<button class="row" data-t="${t.id}"><span><b>${esc(t.author)}</b><small>${esc(String(t.quote).slice(0, 120))}</small></span><span class="tag ${t.approved ? "y" : ""}">${t.approved ? "Published" : "Hidden"}</span></button>`).join("") || '<p class="note">No testimonials yet.</p>'}</div>`;
  const open = (t) => {
    const isNew = !t; t ||= {};
    const d = drawer(`<div class="bar" style="justify-content:space-between"><h1 style="margin:0">${isNew ? "New testimonial" : "Edit testimonial"}</h1><button class="btn ghost sm" data-close>Close</button></div>
<div class="grid2"><label class="fld full"><span>Quote *</span><textarea name="quote">${esc(t.quote || "")}</textarea></label><label class="fld"><span>Name *</span><input name="author" value="${esc(t.author || "")}"></label><label class="fld"><span>Role</span><input name="role" value="${esc(t.role || "")}"></label><label class="fld"><span>Company</span><input name="company" value="${esc(t.company || "")}"></label><label class="fld"><span>Project</span><input name="project" value="${esc(t.project || "")}"></label></div>
<div class="bar" style="margin-top:12px"><label class="chk"><input type="checkbox" name="permission"${t.permission ? " checked" : ""}> Client gave written permission</label><label class="chk"><input type="checkbox" name="approved"${t.approved ? " checked" : ""}> Publish on website</label></div>
<div class="bar" style="margin-top:16px"><button class="btn" data-save>Save</button>${isNew ? "" : '<button class="btn danger" data-del>Delete</button>'}</div>`);
    $("[data-save]", d).onclick = async () => {
      const body = { quote: $('[name="quote"]', d).value, author: $('[name="author"]', d).value, role: $('[name="role"]', d).value, company: $('[name="company"]', d).value, project: $('[name="project"]', d).value, permission: $('[name="permission"]', d).checked, approved: $('[name="approved"]', d).checked };
      if (!body.quote || !body.author) return toast("Quote and name are required");
      try { await api(isNew ? "admin/testimonials" : `admin/testimonials/${t.id}`, { method: isNew ? "POST" : "PUT", body }); d.remove(); await load(); render(); toast("Saved"); } catch (e) { toast(e.message); }
    };
    const del = $("[data-del]", d); if (del) del.onclick = async () => { if (!confirm("Delete?")) return; await api(`admin/testimonials/${t.id}`, { method: "DELETE" }); d.remove(); await load(); render(); };
  };
  $("#addT").onclick = () => open(null);
  $$("[data-t]", v).forEach((b) => b.addEventListener("click", () => open(D.testimonials.find((t) => t.id === b.dataset.t))));
}
function settings(v) {
  const s = D.settings;
  const F = (k, label, hint = "") => `<label class="fld"><span>${label}</span><input name="${k}" value="${esc(s[k] || "")}">${hint ? `<small class="note">${hint}</small>` : ""}</label>`;
  v.innerHTML = `<h1>Settings</h1><form id="sf"><h2>Experience figures (shown on the website)</h2><div class="grid2">${F("figYears", "Family legacy", "Shown exactly as written, e.g. “Approximately 40 Years”")}${F("figProjects", "Projects executed", "e.g. “10–15 Projects”")}${F("figScale", "Work scale", "e.g. “10,000–18,000+ sq. ft.”")}${F("figGenerations", "Generations")}</div>
<label class="chk" style="margin-top:10px"><input type="checkbox" name="figuresVerified"${s.figuresVerified ? " checked" : ""}> Figures verified by Mr. Gandhi (hides the “being verified” note)</label>
<h2>Contact details</h2><div class="grid2">${F("address", "Office address", "Leave empty to show “To be provided”")}${F("email", "Business email")}${F("hours", "Working hours", "e.g. Mon–Sat, 9:00 AM – 7:00 PM")}${F("mapUrl", "Google Maps link")}</div>
<h2>Notifications &amp; integrations</h2><div class="grid2">${F("notifyEmail", "Owner notification email", "Used when email sending is enabled on the server")}${F("ga4Id", "Google Analytics 4 ID", "Format G-XXXXXXX")}${F("gbpUrl", "Google Business Profile link")}</div>
<div class="bar" style="margin-top:18px"><button class="btn" type="submit">Save settings</button></div></form>`;
  $("#sf").onsubmit = async (e) => {
    e.preventDefault();
    const body = {};
    $$("#sf input").forEach((i) => (body[i.name] = i.type === "checkbox" ? i.checked : i.value));
    try { await api("admin/settings", { method: "PUT", body }); await load(); toast("Settings saved"); } catch (err) { toast(err.message); }
  };
}
login();
boot();
