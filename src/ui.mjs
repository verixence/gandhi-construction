import fs from "node:fs";
import { BIZ, SITE, SERVICES, waLink } from "./content.mjs";
const ic = (d, vb = "0 0 24 24") => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const I = {
  arrow: ic('<path d="M4 12h15M13 6l6 6-6 6"/>'),
  phone: ic('<path d="M5 4h3.5l1.6 4.2-2.3 1.5a11 11 0 0 0 6.5 6.5l1.5-2.3L20 15.5V19a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4z"/>'),
  wa: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.36A9.93 9.93 0 1 0 12.04 2zm0 18.13a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.08.81.82-3-.2-.31a8.22 8.22 0 1 1 6.96 3.83zm4.51-6.15c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.13-.16.24-.63.8-.78.96-.14.17-.29.19-.53.06a6.7 6.7 0 0 1-3.37-2.94c-.25-.44.25-.4.72-1.34.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.66.31 2.76 2.76 0 0 0-.86 2.05 4.8 4.8 0 0 0 1 2.55 11 11 0 0 0 4.21 3.72c1.57.68 2.19.74 2.97.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.17-.47-.29z"/></svg>`,
  check: ic('<path d="M4 12.5l5 5L20 6.5"/>'),
  upload: ic('<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>'),
  camera: ic('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  pin: ic('<path d="M12 21s7-6.3 7-12a7 7 0 0 0-14 0c0 5.7 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>'),
  mail: ic('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>'),
  clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>'),
  shield: ic('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
  doc: ic('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  props: ic('<path d="M3 5h18M3 8h18"/><path d="M6 8v13M12 8v13M18 8v13"/><path d="M4 21h4M10 21h4M16 21h4"/><path d="M6 14h1.5M12 14h1.5M18 14h1.5"/>'),
  slab: ic('<path d="M2 9l10-5 10 5-10 5z"/><path d="M2 9v3l10 5 10-5V9"/><path d="M7 8.5l10 5M12 6l5 2.5M7 11l5-2.5"/>'),
  building: ic('<path d="M4 21V7l8-4 8 4v14"/><path d="M4 11h16M4 16h16M9 21v-4h6v4"/><path d="M12 3v18" stroke-dasharray="2 2"/>'),
  crew: ic('<path d="M5 11a7 7 0 0 1 14 0"/><path d="M3 11h18v2H3zM12 4v3"/><path d="M7 17a5 5 0 0 0 10 0"/>'),
  contract: ic('<path d="M6 3h9l3 3v15H6z"/><path d="M9 9h6M9 13h6M9 17l2 1.5 4-3"/>'),
  plan: ic('<path d="M3 4h18v16H3z"/><path d="M3 9h7v11M14 4v6h7M14 14h3v6"/>'),
};
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const credits = JSON.parse(fs.readFileSync(new URL("../media/stock/credits.json", import.meta.url)));
export const stock = (slug) => credits.find((c) => c.slug === slug);
export function pic(slug, { sizes = "(max-width: 760px) 100vw, 50vw", cls = "", eager = false, tag = true } = {}) {
  const c = stock(slug);
  const s = (ext) => `/media/stock/${slug}-720.${ext} 720w, /media/stock/${slug}-1440.${ext} 1440w`;
  return `<figure class="pic ${cls}" style="margin:0"><picture><source type="image/avif" srcset="${s("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${s("webp")}" sizes="${sizes}"><img src="/media/stock/${slug}-720.webp" width="1440" height="950" alt="${esc(c.alt)} (representative image)" loading="${eager ? "eager" : "lazy"}" decoding="async"${eager ? ' fetchpriority="high"' : ""}></picture>${tag ? `<span class="pic__tag">Representative image · ${esc(c.license)}</span>` : ""}</figure>`;
}
export const placeholder = (title, note = "To be provided by the client", wide = false) => `<div class="ph${wide ? " ph--wide" : ""}" role="img" aria-label="${esc(title)} — placeholder"><i class="corner c1"></i><i class="corner c2"></i><i class="corner c3"></i><i class="corner c4"></i><div class="ph__lbl">${I.camera}<b>${esc(title)}</b><span>${esc(note)}</span></div></div>`;

// Isometric formwork drawing (no-WebGL fallback + page art). Purely illustrative.
export function isoArt({ stroke = "#f6c200", props = "#8b959d", deck = true } = {}) {
  const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6), k = 52;
  const P = (x, y, z) => [(x - z) * c * k + 520, (x + z) * s * k - y * k + 330];
  const L = (a, b, col, w = 1.6, extra = "") => { const [x1, y1] = P(...a), [x2, y2] = P(...b); return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${w}"${extra}/>`; };
  let g = "";
  const H = 3.2, xs = [0, 1.6, 3.2, 4.8, 6.4], zs = [0, 1.6, 3.2];
  for (let x = -1; x <= 8; x++) g += L([x, 0, -1], [x, 0, 4.6], "rgba(255,255,255,.07)", 1);
  for (let z = -1; z <= 4.6; z++) g += L([-1, 0, z], [8, 0, z], "rgba(255,255,255,.07)", 1);
  xs.forEach((x) => zs.forEach((z) => { g += L([x, 0, z], [x, H, z], props, 2.6) + L([x - .35, 0, z], [x + .35, 0, z], props, 1.4) + L([x, 0, z - .35], [x, 0, z + .35], props, 1.4) + L([x, H * .55, z], [x + .18, H * .55, z], stroke, 2); }));
  zs.forEach((z) => { g += L([-0.4, H, z], [6.8, H, z], stroke, 4.2); });
  for (let x = -0.2; x <= 6.7; x += 0.55) g += L([x, H + .14, -0.4], [x, H + .14, 3.6], stroke, 2.2);
  if (deck) { const a = P(-0.5, H + .3, -0.5), b = P(6.9, H + .3, -0.5), d = P(6.9, H + .3, 3.7), e = P(-0.5, H + .3, 3.7);
    g += `<polygon points="${[a, b, d, e].map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="rgba(197,203,208,.08)" stroke="${props}" stroke-width="1.2" stroke-dasharray="6 5"/>`; }
  return `<svg viewBox="0 0 1000 620" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
}

const NAV = [
  ["Home", "/"],
  ["About", null, [["About Us", "/about"], ["Our Legacy", "/legacy"]]],
  ["Services", null, [["All services", "/services"], ...SERVICES.map((s) => [s.title, `/services/${s.slug}`])]],
  ["Projects", null, [["All projects", "/projects"], ["Completed Projects", "/completed-projects"], ["Ongoing Projects", "/ongoing-projects"], ["Gallery", "/gallery"]]],
  ["Partnerships", "/partnerships"], ["Careers", "/careers"], ["Testimonials", "/testimonials"], ["Contact", "/contact"],
];
const logo = `<svg class="logo__mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="4" fill="#f6c200"/><path d="M8 13h24M8 17h24" stroke="#0b0c0d" stroke-width="2.6"/><path d="M12 17v15M20 17v15M28 17v15" stroke="#0b0c0d" stroke-width="2.6"/><path d="M9.5 32h5M17.5 32h5M25.5 32h5" stroke="#0b0c0d" stroke-width="2"/></svg>`;
export function header(path) {
  const cur = (h) => (h === path ? ' aria-current="page"' : "");
  const desk = NAV.map(([t, h, sub]) => sub ? `<div class="dd"><button type="button" aria-haspopup="true">${t}<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" stroke="currentColor" fill="none" stroke-width="1.6"/></svg></button><div class="dd__menu">${sub.map(([a, b]) => `<a href="${b}"${cur(b)}>${esc(a)}</a>`).join("")}</div></div>` : `<a href="${h}"${cur(h)}>${t}</a>`).join("");
  const mob = NAV.map(([t, h, sub]) => sub ? sub.map(([a, b], i) => `<a class="${i ? "sub" : ""}" href="${b}">${i ? esc(a) : `${esc(t)}<small>${esc(a)}</small>`}</a>`).join("") : `<a href="${h}">${t}</a>`).join("");
  return `<a class="skip" href="#main">Skip to content</a>
<header class="hdr" id="hdr"><div class="wrap hdr__in">
<a class="logo" href="/">${logo}<span class="logo__txt"><b>GANDHI</b><small>Construction &amp; Centering Works</small></span></a>
<nav class="nav" aria-label="Main">${desk}</nav>
<div class="hdr__cta"><a class="call-chip" href="tel:${BIZ.tel}" aria-label="Call ${BIZ.phone}">${I.phone}<span>${BIZ.phone}</span></a><a class="btn" href="/quote">Get a Quote</a>
<button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mnav"><span></span><span></span><span></span></button></div>
</div></header>
<nav class="mnav" id="mnav" aria-label="Mobile">${mob}<div class="btn-row"><a class="btn" href="/quote">Request a Quotation</a><a class="btn btn--ghost" href="tel:${BIZ.tel}">${I.phone}Call Now</a><a class="btn btn--ghost" href="${BIZ.wa}" target="_blank" rel="noopener">${I.wa}WhatsApp</a></div></nav>`;
}
export function footer() {
  return `<section class="cta sec" aria-labelledby="cta-h"><div class="cta__stripes" aria-hidden="true"></div><div class="wrap" style="position:relative">
<p class="eyebrow" style="color:#3d3500">Start your project</p><h2 id="cta-h">Have drawings ready? Let's plan your slab.</h2>
<p class="lead">Share your drawings and site details for a transparent quotation, or schedule a site visit with ${BIZ.person}.</p>
<div class="btn-row"><a class="btn" href="/quote">Request a Quotation ${I.arrow}</a><a class="btn btn--ghost" href="/quote?type=site-visit">Schedule a Site Visit</a><a class="btn btn--ghost" href="tel:${BIZ.tel}">${I.phone}Call Now</a></div></div></section>
<footer class="ftr"><div class="wrap"><div class="ftr__top">
<div><a class="logo" href="/">${logo}<span class="logo__txt"><b>GANDHI</b><small>Construction &amp; Centering Works</small></span></a>
<p class="ftr__tag">Four Decades of Legacy.<br><span class="y">A New Generation of Excellence.</span></p>
<p style="color:var(--steel-2);max-width:42ch">Centering, shuttering, RCC slab and civil construction contracting in ${BIZ.area}.</p></div>
<div><h3 class="fh">Company</h3><ul><li><a href="/about">About Us</a></li><li><a href="/legacy">Our Legacy</a></li><li><a href="/projects">Projects</a></li><li><a href="/gallery">Gallery</a></li><li><a href="/testimonials">Testimonials</a></li><li><a href="/careers">Careers</a></li></ul></div>
<div><h3 class="fh">Services</h3><ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}">${esc(s.title)}</a></li>`).join("")}</ul></div>
<div><h3 class="fh">Contact</h3><ul><li>${BIZ.person}</li><li><a href="tel:${BIZ.tel}">${BIZ.phone}</a></li><li><a href="${BIZ.wa}" target="_blank" rel="noopener">WhatsApp us</a></li>
<li><span data-set="email" data-empty="Email: to be provided">Email: to be provided</span></li><li><span data-set="address" data-empty="Office address: to be provided">Office address: to be provided</span></li><li><span data-set="hours" data-empty="Working hours: to be provided">Working hours: to be provided</span></li></ul></div>
</div><div class="ftr__bot"><span>© <span data-year>2026</span> ${esc(BIZ.name)}. All rights reserved.</span><span class="credit">Website &amp; Digital Business Support by <a href="https://amersphere.com" target="_blank" rel="noopener" style="text-decoration:underline">Amersphere</a></span><span><a href="/privacy">Privacy Policy</a> · <a href="/partnerships">Builder Partnerships</a> · <a href="/quote">Request a Quotation</a></span></div></div></footer>
<a class="fab" href="${waLink("Hello Mr. Gandhi, I found your website and would like to discuss a construction requirement.")}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${I.wa}</a>
<div class="curtain" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>`;
}
export const ORG = {
  "@context": "https://schema.org", "@type": "GeneralContractor", "@id": `${SITE}/#business`, name: BIZ.name, url: SITE + "/",
  telephone: BIZ.tel, image: `${SITE}/og-image.png`, logo: `${SITE}/apple-touch-icon.png`, slogan: BIZ.tagline,
  areaServed: [{ "@type": "City", name: "Hyderabad" }, { "@type": "State", name: "Telangana" }],
  contactPoint: { "@type": "ContactPoint", telephone: BIZ.tel, contactType: "sales", areaServed: "IN", availableLanguage: ["en", "te", "hi"] },
  knowsAbout: ["Centering", "Shuttering", "Formwork", "RCC slab works", "Civil construction contracting", "Construction labour contracting"],
  sameAs: [BIZ.wa],
};
export function page({ path, title, desc, body, kw = "", schema = [], noindex = false, cls = "", ogType = "website" }) {
  const url = SITE + (path === "/" ? "/" : path);
  const crumbsLd = path === "/" ? [] : [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" }, { "@type": "ListItem", position: 2, name: title.split(" | ")[0], item: url }] }];
  const ld = [ORG, ...crumbsLd, ...schema].map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`).join("");
  return `<!doctype html><html lang="en-IN" class="${cls}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${kw ? `<meta name="keywords" content="${esc(kw)}">` : ""}
${noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#0b0c0d"><meta name="format-detection" content="telephone=no"><meta name="geo.region" content="IN-TG"><meta name="geo.placename" content="Hyderabad">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="${esc(BIZ.name)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og-image.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${SITE}/og-image.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/archivo-wdth.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=__V__">
<script>(function(d){var h=d.documentElement,n=navigator,c=n.connection||{},rm=matchMedia("(prefers-reduced-motion: reduce)").matches;h.classList.add("js");if(rm)h.classList.add("rm");if(c.saveData||/(^|-)2g/.test(c.effectiveType||"")||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2)||/[?&]lite=1/.test(location.search))h.classList.add("lite");try{if(sessionStorage.getItem("gc-tx")){h.classList.add("tx-in")}}catch(e){}var ok=function(){h.classList.add("fl")};try{Promise.race([d.fonts.load("800 1em Archivo"),new Promise(function(r){setTimeout(r,900)})]).then(ok,ok)}catch(e){ok()}})(document)</script>
${ld}</head><body data-page="${esc(path)}">${header(path)}<main id="main">${body}</main>${footer()}
<script type="module" src="/assets/js/site.js?v=__V__"></script></body></html>`;
}
