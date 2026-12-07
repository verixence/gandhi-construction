import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const RM = html.classList.contains("rm");
const LITE = html.classList.contains("lite");
const MOTION = !RM && !LITE;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const WA = "https://wa.me/917294874225";
const isMobile = matchMedia("(max-width: 820px)").matches || matchMedia("(pointer: coarse)").matches;

// ---------- page transitions (curtain wipe) ----------
const curtain = $(".curtain");
function curtainOut() {
  if (!html.classList.contains("tx-in") || !curtain) return;
  try { sessionStorage.removeItem("gc-tx"); } catch {}
  curtain.classList.add("hold");
  requestAnimationFrame(() => requestAnimationFrame(() => { curtain.classList.remove("hold"); curtain.classList.add("is-out"); setTimeout(() => curtain.classList.remove("is-out"), 900); }));
  html.classList.remove("tx-in");
}
curtainOut();
addEventListener("pageshow", (e) => { if (e.persisted && curtain) curtain.classList.remove("is-in", "hold"); });
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download") || RM) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || u.pathname.startsWith("/api") || (u.pathname === location.pathname && u.search === location.search)) return;
  e.preventDefault();
  try { sessionStorage.setItem("gc-tx", "1"); } catch {}
  curtain.classList.add("is-in");
  setTimeout(() => { location.href = u.href; }, 560);
});

// ---------- header + mobile menu ----------
const hdr = $("#hdr");
let lastY = 0;
const onScroll = (y) => {
  hdr.classList.toggle("scrolled", y > 30);
  hdr.classList.toggle("hide", y > 260 && y > lastY + 4 && !html.classList.contains("menu-open"));
  if (y < lastY - 4) hdr.classList.remove("hide");
  lastY = y;
};
const burger = $(".burger");
let lenis = null;
function menu(open) {
  html.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
  if (lenis) open ? lenis.stop() : lenis.start();
}
burger.addEventListener("click", () => menu(!html.classList.contains("menu-open")));
addEventListener("keydown", (e) => { if (e.key === "Escape" && html.classList.contains("menu-open")) { menu(false); burger.focus(); } });
$$("#mnav a").forEach((a) => a.addEventListener("click", () => menu(false)));
$$("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));

// ---------- smooth scroll ----------
if (MOTION) {
  lenis = new Lenis({ duration: 1.1, smoothWheel: true, syncTouch: false });
  lenis.on("scroll", (l) => { ScrollTrigger.update(); onScroll(l.scroll); });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => { const t = $(a.getAttribute("href")); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -80 }); } }));
} else addEventListener("scroll", () => onScroll(scrollY), { passive: true });
onScroll(scrollY);

// ---------- reveals & motion ----------
function reveals(scope = document) {
  const els = $$("[data-r]", scope).filter((n) => !n.dataset.rd);
  els.forEach((n) => (n.dataset.rd = "1"));
  if (!MOTION) { els.forEach((n) => { n.style.opacity = 1; n.style.transform = "none"; }); return; }
  ScrollTrigger.batch(els, { start: "top 90%", once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.07, overwrite: true }) });
}
reveals();
if (MOTION) {
  const heroIn = () => {
  const h1 = $$(".hero h1 .ln>span");
  if (h1.length) gsap.from(h1, { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.12, delay: 0.15 });
  gsap.fromTo(".hero .eyebrow, .hero__sub, .hero__ctas > *", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.06, delay: 0.45, clearProps: "transform,opacity" });
  };
  if (html.classList.contains("fl")) heroIn(); else new MutationObserver((m, o) => { if (html.classList.contains("fl")) { o.disconnect(); heroIn(); } }).observe(html, { attributes: true, attributeFilter: ["class"] });
  $$("[data-parallax]").forEach((n) => gsap.fromTo(n, { y: 50 }, { y: -50, ease: "none", scrollTrigger: { trigger: n, scrub: true } }));
  $$(".pic img").forEach((img) => gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: img.closest(".pic"), scrub: true } }));
  if (matchMedia("(pointer:fine)").matches) $$("[data-tilt]").forEach((c) => {
    c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; gsap.to(c, { rotateY: x * 8, rotateX: -y * 8, transformPerspective: 900, duration: 0.5, ease: "power3.out" }); });
    c.addEventListener("pointerleave", () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1,0.5)" }));
  });
  // horizontal process track (desktop)
  const proc = $(".proc");
  if (proc) {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const track = $(".proc__track", proc);
      const dist = () => Math.max(0, track.scrollWidth - innerWidth + 80);
      const tw = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: $(".proc__pin", proc), start: "center center", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      return () => tw.scrollTrigger && tw.kill();
    });
    mm.add("(max-width: 899px)", () => { proc.classList.add("no-h"); return () => proc.classList.remove("no-h"); });
  }
} else $$(".proc").forEach((p) => p.classList.add("no-h"));

// ---------- counters ----------
function counters() {
  $$("[data-count] [data-num]").forEach((n) => {
    const txt = n.textContent.trim();
    const m = txt.match(/^(\d+)(?:\s*([–-])\s*(\d+))?(.*)$/);
    if (!m || !MOTION || n.dataset.done) return;
    n.dataset.done = "1";
    const a = +m[1], b = m[3] ? +m[3] : null, o = { v: 0 };
    ScrollTrigger.create({ trigger: n, start: "top 88%", once: true, onEnter: () => gsap.to(o, { v: 1, duration: 1.8, ease: "power3.out", onUpdate: () => { n.textContent = Math.round(a * o.v) + (b !== null ? `–${Math.round(b * o.v)}` : "") + m[4]; }, onComplete: () => (n.textContent = txt) }) });
  });
}

// ---------- hero 3D ----------
const stage = $("#hero3d");
if (stage) {
  const hero = $("#hero"), hud = $(".hud"), lis = $$(".hud li"), cuts = [0, 0.2, 0.33, 0.47, 0.64, 0.82];
  let scene = null, prog = RM || LITE ? 1 : 0;
  const setHud = (p) => { hud.style.setProperty("--p", p.toFixed(3)); const idx = cuts.filter((c) => p >= c).length - 1; lis.forEach((l, i) => l.classList.toggle("on", i <= Math.max(0, idx))); };
  setHud(RM ? 1 : 0);
  if (MOTION) ScrollTrigger.create({ trigger: hero, start: "top top", end: "bottom bottom", onUpdate: (st) => { prog = st.progress; setHud(prog); scene && scene.setProgress(prog); } });
  const webgl = (() => { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))); } catch { return false; } })();
  if (LITE || !webgl) html.classList.add("no3d");
  else {
    const boot = () => import("./hero3d.js").then(({ init }) => {
      scene = init(stage, { still: RM, mobile: isMobile });
      scene.setProgress(prog);
      scene.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); html.classList.add("no3d"); try { scene.destroy(); } catch {} scene = null; });
    }).catch(() => html.classList.add("no3d"));
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
    if (document.readyState === "complete") idle(boot, { timeout: 1500 }); else addEventListener("load", () => idle(boot, { timeout: 1500 }), { once: true });
  }
}

// ---------- site data (figures, contact, projects, testimonials) ----------
let dataP = null;
const siteData = () => (dataP ||= fetch("/api/site", { headers: { Accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)).catch(() => null));
const CAT = { residential: "Residential", commercial: "Commercial", centering: "Centering works", slab: "Slab works", structural: "Structural works" };
const tbp = '<span class="tbp">To be provided</span>';
const pcard = (p) => {
  const ph = p.photos && p.photos[0];
  return `<a class="pcard" href="/project?p=${encodeURIComponent(p.slug)}" data-r>${ph ? `<div class="pic"><img src="${ph.url}" alt="${esc(p.name)}" loading="lazy" decoding="async" width="1200" height="900"></div>` : `<div class="ph"><div class="ph__lbl"><b>Site photos to be added</b></div></div>`}
<div class="pcard__b"><span class="status${p.status === "Completed" ? " done" : ""}">${esc(p.status || "Project")}</span><h3>${esc(p.name)}</h3><span class="pcard__m">${esc([p.location, p.area && `${p.area} sq. ft.`, (p.categories || []).map((c) => CAT[c]).join(" · ")].filter(Boolean).join(" · "))}</span></div></a>`;
};
function applySettings(s) {
  if (!s) return;
  $$("[data-fig]").forEach((n) => { const v = s[n.dataset.fig]; if (v) n.textContent = v; });
  const num = (v) => (String(v || "").match(/\d+(?:\s*[–-]\s*\d+)?\+?/) || [""])[0].replace("-", "–");
  $$('[data-count="years"] [data-num]').forEach((n) => { const v = num(s.figYears); if (v) n.textContent = v; });
  $$('[data-count="projects"] [data-num]').forEach((n) => { const v = num(s.figProjects); if (v) n.textContent = v; });
  if (s.figuresVerified) $$("[data-verify]").forEach((n) => (n.hidden = true));
  $$("[data-set]").forEach((n) => {
    const k = n.dataset.set, v = s[k];
    if (!v) return;
    n.classList.remove("tbp");
    if (k === "email") n.innerHTML = `${n.dataset.empty.startsWith("Email") ? "Email: " : ""}<a href="mailto:${esc(v)}">${esc(v)}</a>`;
    else n.textContent = (n.dataset.empty.includes(":") ? n.dataset.empty.split(":")[0] + ": " : "") + v;
  });
  if (s.ga4Id && /^G-[A-Z0-9]{4,}$/.test(s.ga4Id)) {
    const sc = document.createElement("script"); sc.async = true; sc.src = `https://www.googletagmanager.com/gtag/js?id=${s.ga4Id}`; document.head.appendChild(sc);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag("js", new Date()); gtag("config", s.ga4Id, { anonymize_ip: true });
  }
}
siteData().then((d) => {
  if (!d) return;
  applySettings(d.settings);
  counters();
  // projects
  $$("[data-projects]").forEach((box) => {
    const list = $("[data-list]", box), empty = $("[data-empty]", box), limit = +box.dataset.limit || 0;
    let filter = box.dataset.filter || "all";
    const render = () => {
      let items = d.projects.filter((p) => filter === "all" || (filter === "completed" ? p.status === "Completed" : filter === "ongoing" ? p.status === "Ongoing" : (p.categories || []).includes(filter)));
      if (limit) items = items.slice(0, limit);
      list.innerHTML = items.map(pcard).join("");
      empty.hidden = !!items.length; list.hidden = !items.length;
      reveals(list); ScrollTrigger.refresh();
    };
    $$(".filters button", box).forEach((b) => b.addEventListener("click", () => { filter = b.dataset.f; $$(".filters button", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); render(); }));
    render();
  });
  // gallery
  const gal = $("[data-gallery]");
  if (gal) {
    const items = d.projects.flatMap((p) => (p.photos || []).map((ph) => ({ ...ph, project: p.name, slug: p.slug })));
    $("[data-list]", gal).innerHTML = items.map((i) => `<figure data-lb><div class="pic"><img src="${i.url}" alt="${esc(i.caption || i.project)}" loading="lazy" decoding="async"></div><figcaption>${esc(i.project)}${i.phase ? ` · ${esc(i.phase)}` : ""}${i.caption ? ` — ${esc(i.caption)}` : ""}</figcaption></figure>`).join("");
    $("[data-empty]", gal).hidden = !!items.length;
  }
  // testimonials
  $$("[data-testis]").forEach((box) => {
    const limit = +box.dataset.limit || 0, t = limit ? d.testimonials.slice(0, limit) : d.testimonials;
    box.innerHTML = t.map((x) => `<figure class="tcard" data-r><blockquote>“${esc(x.quote)}”</blockquote><figcaption><cite>${esc(x.author)}<small>${esc([x.role, x.company, x.project].filter(Boolean).join(" · "))}</small></cite></figcaption></figure>`).join("");
    const e = $("[data-testi-empty]"); if (e) e.hidden = !!t.length;
    const home = box.closest("[data-testi-home]"); if (home) home.hidden = !t.length;
    reveals(box);
  });
  // project detail
  const pj = $("[data-project]");
  if (pj) renderProject(pj, d);
});
function renderProject(root, d) {
  const slug = new URLSearchParams(location.search).get("p");
  const p = d.projects.find((x) => x.slug === slug);
  const set = (k, v) => { const n = $(`[data-pj="${k}"]`, root); if (n) n.innerHTML = v; return n; };
  if (!p) { set("name", "Project not found"); set("summary", 'This project may not be published yet. <a href="/projects" style="text-decoration:underline">View all projects</a>.'); return; }
  document.title = `${p.name} | Gandhi Construction & Centering Works`;
  const md = $('meta[name="description"]'); if (md) md.content = `${p.name}${p.location ? `, ${p.location}` : ""} — ${p.scope || "construction project"} by Gandhi Construction & Centering Works.`;
  set("status", esc(`${p.status || "Project"} project`)); set("name", esc(p.name)); set("summary", esc(p.summary || ""));
  const v = (x) => (x ? esc(x) : tbp);
  const rows = [["Project location", p.location], ["Client / builder", p.client], ["Total construction area", p.area && `${p.area} sq. ft.`], ["Number of floors", p.floors], ["Scope of work", p.scope], ["Contract type", p.contractType], ["Commencement", p.startDate], ["Completion", p.endDate || (p.status === "Ongoing" ? "In progress" : "")], ["Status", p.status]];
  set("spec", rows.map(([k, x]) => `<div><b>${k}</b>${k === "Client / builder" && !x ? '<span class="tbp">Shared where permitted</span>' : v(x)}</div>`).join(""));
  const phases = ["Before", "During", "After", ""];
  const photos = p.photos || [];
  const media = phases.map((ph) => { const list = photos.filter((x) => (x.phase || "") === ph); if (!list.length) return ""; return `<div class="phase"><h3>${ph ? `${ph} construction` : "Site photographs"}</h3><div class="gal">${list.map((x) => `<figure data-lb><div class="pic"><img src="${x.url}" alt="${esc(x.caption || p.name)}" loading="lazy"></div>${x.caption ? `<figcaption style="color:#4a5055">${esc(x.caption)}</figcaption>` : ""}</figure>`).join("")}</div></div>`; }).join("");
  const vids = (p.videos || []).length ? `<div class="phase"><h3>Construction progress videos</h3><div class="pgrid">${p.videos.map((x) => `<video controls preload="metadata" playsinline src="${x.url}" style="width:100%;border-radius:6px;background:#000"></video>`).join("")}</div></div>` : "";
  set("media", media + vids || `<div class="empty" style="margin-top:32px"><b>Site photographs coming soon</b><p>Before, during and after photographs and progress videos will be added for this project.</p></div>`);
  const ups = (p.updates || []).length ? `<div class="sec-head"><p class="eyebrow">Progress updates</p><h2>On site</h2></div><div class="tl" style="--x:1">${p.updates.map((u) => `<div class="tl__i"><b style="color:var(--y)">${esc(u.date || "")}</b><p style="color:var(--steel-2)">${esc(u.note)}</p></div>`).join("")}</div>` : "";
  const t = p.testimonial ? `<figure class="tcard" style="margin:40px 0 0"><blockquote>“${esc(p.testimonial.quote)}”</blockquote><figcaption><cite>${esc(p.testimonial.author)}<small>${esc([p.testimonial.role, p.testimonial.company].filter(Boolean).join(" · "))}</small></cite></figcaption></figure>` : "";
  if (ups || t) { set("extraIn", ups + t); $('[data-pj="extra"]', root).hidden = false; }
  ScrollTrigger.refresh();
}

// ---------- lightbox ----------
let lb = null;
document.addEventListener("click", (e) => {
  const f = e.target.closest("[data-lb]");
  if (!f) return;
  const img = $("img", f);
  if (!img) return;
  if (!lb) { lb = document.createElement("div"); lb.className = "lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.innerHTML = '<button type="button" aria-label="Close">×</button><div><img alt=""><p></p></div>'; document.body.appendChild(lb); lb.addEventListener("click", (ev) => { if (ev.target === lb || ev.target.closest("button")) close(); }); }
  const big = img.currentSrc ? img.currentSrc.replace("-720.", "-1440.") : img.src;
  $("img", lb).src = big; $("img", lb).alt = img.alt; $("p", lb).textContent = (f.querySelector("figcaption, .pic__tag") || {}).textContent || img.alt;
  lb.classList.add("open"); $("button", lb).focus(); lenis && lenis.stop();
  function close() { lb.classList.remove("open"); lenis && lenis.start(); f.focus && f.focus(); }
  addEventListener("keydown", function k(ev) { if (ev.key === "Escape") { close(); removeEventListener("keydown", k); } });
});

// ---------- forms ----------
const LABEL = { quote: "quotation request", sitevisit: "site visit request", partner: "partnership registration", contact: "enquiry", workforce: "workforce registration" };
$$("form[data-form]").forEach((form) => {
  const wrap = form.closest("[data-form-wrap]");
  let kind = form.dataset.form;
  const params = new URLSearchParams(location.search);
  // quote / site-visit mode
  const seg = $(".seg", wrap);
  const setMode = (m) => { kind = m; wrap.classList.toggle("mode-sv", m === "sitevisit"); $$(".seg button", wrap).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m))); };
  if (seg) { $$("button", seg).forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode))); if (params.get("type") === "site-visit") setMode("sitevisit"); }
  const svc = params.get("service");
  if (svc) $$('input[name="services"]', form).forEach((c) => { if (c.value === svc) c.checked = true; });
  // file pickers
  $$("input[type=file]", form).forEach((inp) => {
    const box = inp.closest(".file"), list = $(".file__list", box);
    const show = () => { list.innerHTML = [...inp.files].map((f) => `• ${esc(f.name)} <small>(${(f.size / 1048576).toFixed(1)} MB)</small>`).join("<br>"); };
    inp.addEventListener("change", show);
    ["dragenter", "dragover"].forEach((t) => box.addEventListener(t, () => box.classList.add("drag")));
    ["dragleave", "drop"].forEach((t) => box.addEventListener(t, () => box.classList.remove("drag")));
  });
  const msg = $(".form__msg", form), btn = $('button[type="submit"]', form), btnHTML = btn.innerHTML;
  const fail = (t, el) => { msg.textContent = t; msg.className = "form__msg err"; if (el) el.focus(); };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.className = "form__msg";
    const req = $$("[required]", form).filter((n) => n.offsetParent !== null || n.type === "checkbox");
    const bad = req.find((n) => (n.type === "checkbox" ? !n.checked : !String(n.value).trim()) || !n.checkValidity());
    if (bad) { const lab = bad.type === "checkbox" ? "Please accept the consent checkbox." : `Please complete: ${(form.querySelector(`label[for="${bad.id}"]`) || {}).textContent?.replace("(optional)", "").trim() || "required field"}.`; return fail(lab, bad); }
    const files = $$("input[type=file]", form).flatMap((inp) => [...inp.files].map((f) => ({ f, field: inp.dataset.field })));
    const big = files.find((x) => x.f.size > 20 * 1024 * 1024);
    if (big) return fail(`“${big.f.name}” is larger than 20 MB. Please upload a smaller file or share it on WhatsApp.`);
    if (files.length > 12) return fail("Please upload up to 12 files in total.");
    btn.disabled = true;
    try {
      const uploads = [];
      if (files.length) {
        const { upload } = await import("@vercel/blob/client");
        for (let i = 0; i < files.length; i++) {
          btn.textContent = `Uploading ${i + 1}/${files.length}…`;
          const { f, field } = files[i];
          const safe = f.name.toLowerCase().replace(/[^\w.\-]+/g, "-").replace(/-+/g, "-").slice(-80) || "file";
          const b = await upload(`gc/inbox/${kind}-${field}-${safe}`, f, { access: "private", handleUploadUrl: "/api/upload", contentType: f.type || "application/octet-stream" });
          uploads.push({ pathname: b.pathname, name: f.name, type: f.type || "application/octet-stream", field });
        }
      }
      btn.textContent = "Sending…";
      const fields = {};
      for (const [k, v] of new FormData(form).entries()) {
        if (["upload", "website", "consent"].includes(k) || v === "") continue;
        if (k === "services") (fields[k] ||= []).push(v); else fields[k] = v;
      }
      if (kind !== "sitevisit") { delete fields.visitDate; delete fields.visitTime; }
      const endpoint = kind === "workforce" ? "/api/workforce" : "/api/lead";
      const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, fields, uploads, website: form.website ? form.website.value : "" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Could not send. Please try again or call us.");
      const ack = $(".ack", wrap);
      $("[data-ref]", ack).textContent = j.id;
      $("[data-wa-ack]", ack).href = `${WA}?text=${encodeURIComponent(`Hello Mr. Gandhi, I just submitted a ${LABEL[kind]} on your website. Reference: ${j.id}. Name: ${fields.name || ""}.`)}`;
      wrap.classList.add("done");
      ack.focus();
      (lenis ? lenis.scrollTo(wrap, { offset: -110 }) : wrap.scrollIntoView({ block: "start" }));
      window.gtag && gtag("event", "generate_lead", { form: kind });
      ScrollTrigger.refresh();
    } catch (err) {
      fail(err.message || "Upload failed. Please try again.");
    } finally { btn.disabled = false; btn.innerHTML = btnHTML; }
  });
});
addEventListener("load", () => ScrollTrigger.refresh());
