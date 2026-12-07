import { SITE, BIZ, SERVICES, INDUSTRIES, WHY, PROCESS, PROJECT_CATS, CUSTOMER_CATS, CONSTRUCTION_TYPES, CONTRACT_TYPES, ROLES, waLink } from "./content.mjs";
import { I, esc, pic, placeholder, isoArt, page } from "./ui.mjs";

const FIG = (k, def) => `<span data-fig="${k}">${esc(def)}</span>`;
const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${items.map(([t, h]) => `<span>${h ? `<a href="${h}">${esc(t)}</a>` : esc(t)}</span>`).join("")}</nav>`;
const phero = (eyebrow, h1, lead, cr, extra = "") => `<section class="phero grid-bg"><div class="phero__art">${isoArt()}</div><div class="wrap" style="position:relative">${crumbs(cr)}<p class="eyebrow" data-r>${esc(eyebrow)}</p><h1 data-r>${h1}</h1>${lead ? `<p class="lead" data-r>${lead}</p>` : ""}${extra}</div></section>`;
const svcCards = () => `<div class="svc-grid">${SERVICES.map((s) => `<a class="svc" href="/services/${s.slug}" data-tilt data-r><span class="svc__no">SERVICE ${s.no}</span><span class="svc__ic">${I[s.icon]}</span><h3>${esc(s.title)}</h3><p>${esc(s.short)}</p><span class="svc__more">View scope ${I.arrow}</span></a>`).join("")}</div>`;
const statsBlock = () => `<div class="stats" data-stats>
<div class="stat" data-i="01" data-r><div class="stat__n" data-count="years"><small>Approximately</small><span data-num>40</span></div><div class="stat__t">Years of Family Legacy<br><span class="mono" style="color:var(--steel)" data-fig="figYears">Approximately 40 Years</span></div></div>
<div class="stat" data-i="02" data-r><div class="stat__n" data-count="projects"><small>Projects executed</small><span data-num>10–15</span></div><div class="stat__t" data-fig="figProjects">10–15 Projects</div></div>
<div class="stat" data-i="03" data-r><div class="stat__n" style="font-size:clamp(1.6rem,2.6vw,2.4rem)"><small>Work scale</small><span data-fig="figScale">10,000–18,000+ sq. ft.</span></div><div class="stat__t">Experience with Large-Scale Construction Works</div></div>
<div class="stat" data-i="04" data-r><div class="stat__n"><small>Generations</small>2</div><div class="stat__t" data-fig="figGenerations">Two Generations</div><div class="stat__t" style="margin-top:-14px">of Construction Expertise</div></div>
<div class="stat" data-i="05" data-r><div class="stat__n" style="font-size:clamp(1.6rem,2.6vw,2.4rem)"><small>Sectors</small>RES + COM</div><div class="stat__t">Residential &amp; Commercial Projects</div></div>
</div><p class="verify-note" data-verify>Figures are approximate, as shared by the family, and are being verified.</p>`;
const processBlock = () => `<section class="sec proc" id="process" aria-labelledby="proc-h"><div class="wrap"><div class="sec-head"><p class="eyebrow" data-r>Our work process</p><h2 id="proc-h" data-r>Eight steps from enquiry to handover</h2></div></div>
<div class="proc__pin"><div class="wrap"><div class="proc__track">${PROCESS.map(([t, d], i) => `<article class="step"><span class="step__n">0${i + 1}</span><span class="mono">Step ${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join("")}</div>
<p class="proc__note">${I.shield}<span>All structural works follow approved engineering drawings, applicable safety requirements and project specifications.</span></p></div></div></section>`;
const whyBlock = () => `<section class="sec sec--light grid-bg" aria-labelledby="why-h"><div class="wrap split" style="align-items:start"><div class="sec-head" style="position:sticky;top:110px"><p class="eyebrow" data-r>Why choose us</p><h2 id="why-h" data-r>A dependable execution partner</h2><p class="lead" data-r>Traditional workmanship and practical site knowledge, with a new-generation approach to planning, communication and quality.</p><div class="btn-row" data-r><a class="btn btn--dark" href="/quote">Request a Quotation ${I.arrow}</a></div></div>
<ol class="why">${WHY.map((w) => `<li data-r>${esc(w)}</li>`).join("")}</ol></div></section>`;
const industries = (light) => `<section class="sec${light ? " sec--light" : ""}" aria-labelledby="ind-h"><div class="wrap"><div class="sec-head"><p class="eyebrow" data-r>Industries &amp; customers we serve</p><h2 id="ind-h" data-r>Built for the people who build</h2></div><div class="chips" data-r>${INDUSTRIES.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}</div></div></section>`;
const projGrid = (filter) => `<div data-projects data-filter="${filter}"><div class="filters" role="toolbar" aria-label="Filter projects">${PROJECT_CATS.map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${k === filter}">${esc(t)}</button>`).join("")}</div>
<div class="pgrid" data-list></div><div class="empty" data-empty hidden><b>Project case studies are being documented</b><p>Real project pages — with location, area, floors, scope, contract type, dates, site photographs and progress videos — will be published here once the details and photos are confirmed by the client.</p><div class="btn-row" style="justify-content:center"><a class="btn" href="/quote">Discuss your project</a><a class="btn btn--ghost" href="/gallery">View gallery</a></div></div></div>`;

// ---------- form helpers ----------
const inp = (name, label, { type = "text", req = false, full = false, ph = "", auto = "", extra = "", cls = "" } = {}) => `<div class="f${full ? " f--full" : ""} ${cls}"><label for="${name}">${esc(label)}${req ? "" : " <i>(optional)</i>"}</label><input id="${name}" name="${name}" type="${type}"${req ? " required" : ""}${ph ? ` placeholder="${esc(ph)}"` : ""}${auto ? ` autocomplete="${auto}"` : ""}${type === "tel" ? ' inputmode="tel"' : ""}${extra}></div>`;
const sel = (name, label, opts, { req = false, full = false, cls = "" } = {}) => `<div class="f${full ? " f--full" : ""} ${cls}"><label for="${name}">${esc(label)}${req ? "" : " <i>(optional)</i>"}</label><select id="${name}" name="${name}"${req ? " required" : ""}><option value="">Select…</option>${opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select></div>`;
const txt = (name, label, { req = false, ph = "" } = {}) => `<div class="f f--full"><label for="${name}">${esc(label)}${req ? "" : " <i>(optional)</i>"}</label><textarea id="${name}" name="${name}"${req ? " required" : ""}${ph ? ` placeholder="${esc(ph)}"` : ""}></textarea></div>`;
const checks = (name, label, opts) => `<div class="f f--full"><span class="lbl" id="${name}-l">${esc(label)}</span><div class="checks" role="group" aria-labelledby="${name}-l">${opts.map((o) => `<label><input type="checkbox" name="${name}" value="${esc(o)}">${esc(o)}</label>`).join("")}</div></div>`;
const file = (field, label, accept, hint) => `<div class="f f--full"><span class="lbl">${esc(label)} <i>(optional)</i></span><label class="file">${I.upload}<span><b>Choose files</b> or drag them here</span><small>${esc(hint)}</small><input type="file" name="upload" data-field="${field}" multiple accept="${accept}" aria-label="${esc(label)}"><span class="file__list" aria-live="polite"></span></label></div>`;
const formEnd = (btn) => `<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="chk-legal"><input type="checkbox" name="consent" required> <span>I agree to be contacted by ${esc(BIZ.name)} by phone, WhatsApp or email about this enquiry, as described in the <a href="/privacy" style="text-decoration:underline">Privacy Policy</a>.</span></label>
<div class="form__msg" role="alert"></div><div class="form__foot"><p>Files are uploaded securely and are only visible to ${esc(BIZ.person)}'s team.</p><button class="btn" type="submit">${esc(btn)} ${I.arrow}</button></div>`;
const ack = (title) => `<div class="ack" tabindex="-1" aria-live="polite"><p class="mono">Received</p><h3>${esc(title)}</h3><p>Thank you. Your reference number is <span class="ref" data-ref>—</span>. ${esc(BIZ.person)} or our team will call you shortly on the number you shared.</p><p>Want a faster response? Send your reference on WhatsApp.</p><div class="btn-row"><a class="btn btn--dark" data-wa-ack href="${BIZ.wa}" target="_blank" rel="noopener">${I.wa}Send on WhatsApp</a><a class="btn btn--ghost" href="tel:${BIZ.tel}">${I.phone}Call ${BIZ.phone}</a></div></div>`;
const aside = () => `<aside class="aside"><div class="cbox"><h3>Talk to ${esc(BIZ.person)}</h3><p>Prefer a call? Share your project on the phone or WhatsApp.</p>
<div class="crow">${I.phone}<div><b>Mobile</b><a href="tel:${BIZ.tel}">${BIZ.phone}</a></div></div><div class="crow">${I.wa}<div><b>WhatsApp</b><a href="${BIZ.wa}" target="_blank" rel="noopener">Chat on WhatsApp</a></div></div>
<div class="crow">${I.clock}<div><b>Working hours</b><span data-set="hours" data-empty="To be provided" class="tbp">To be provided</span></div></div></div>
<div class="cbox"><h3>What to keep ready</h3><p style="margin:0">Structural drawings, slab area, number of floors, site location and expected start date help us prepare an accurate quotation faster.</p></div></aside>`;

export function buildPages() {
  const P = [];
  // ---------- HOME ----------
  P.push(["index.html", page({ path: "/", cls: "home",
    title: "Centering & Shuttering Contractors in Hyderabad | Gandhi Construction & Centering Works",
    desc: "Gandhi Construction & Centering Works — second-generation centering, shuttering, RCC slab and civil construction contractors in Hyderabad, Telangana. Request a quotation or site visit.",
    kw: "centering contractors in Hyderabad, slab centering contractors Hyderabad, shuttering contractors Hyderabad, RCC slab contractors, civil construction contractors Hyderabad, construction labour contractors, building construction contractors, formwork contractors Telangana",
    body: `<section class="hero" id="hero" aria-label="Introduction"><div class="hero__stick">
<div class="hero__stage" id="hero3d" aria-hidden="true"></div><div class="hero__fallback" aria-hidden="true">${isoArt()}</div><div class="hero__shade"></div>
<div class="wrap hero__content"><p class="eyebrow hero__eb" style="margin-bottom:18px">Centering · Shuttering · RCC Slab · Civil Contracting — Hyderabad</p>
<h1><span class="ln"><span>Building Strong Foundations.</span></span><span class="ln"><span class="y">Delivering Structural Excellence.</span></span></h1>
<p class="hero__sub">Backed by approximately 40 years of family experience in construction, we bring together traditional workmanship, practical expertise and a new-generation approach to centering, shuttering and civil contracting.</p>
<div class="hero__ctas"><a class="btn" href="/quote">Request a Quotation ${I.arrow}</a><a class="btn btn--ghost" href="/quote?type=site-visit"><span class="lg">Schedule a&nbsp;</span>Site Visit</a><a class="btn btn--ghost" href="/projects">Explore<span class="lg">&nbsp;Our</span>&nbsp;Projects</a>
<a class="icon-btn" href="${waLink("Hello Mr. Gandhi, I would like to discuss a construction requirement.")}" target="_blank" rel="noopener" aria-label="WhatsApp Us">${I.wa}<span>WhatsApp Us</span></a><a class="icon-btn" href="tel:${BIZ.tel}" aria-label="Call Now">${I.phone}<span>Call Now</span></a></div></div>
<div class="hud" aria-hidden="true"><div class="hud__hint"><i></i><span>Scroll to build the slab</span></div><div class="hud__bar"><i></i></div><ol><li data-s="0">01 Props</li><li data-s="1">02 Primary beams</li><li data-s="2">03 Secondary beams</li><li data-s="3">04 Deck</li><li data-s="4">05 Reinforcement</li><li data-s="5">06 Concrete pour</li></ol><p class="hud__note">3D illustration of a slab-formwork sequence — real site photos &amp; videos to follow.</p></div>
</div></section>
<div class="band" aria-hidden="true"><div class="band__track">${[0, 1].map(() => `<span>Slab centering</span><span>Beam &amp; column shuttering</span><span>RCC slab works</span><span>Civil contracting</span><span>Labour contracting</span><span>Steel &amp; plywood formwork</span>`).join("")}</div></div>
<section class="sec" aria-labelledby="leg-h"><div class="wrap split"><div><p class="eyebrow" data-r>About us — our legacy</p><h2 id="leg-h" data-r>A second-generation family business</h2>
<p class="lead" data-r>${esc(BIZ.name)} represents a second-generation family business built on approximately four decades of experience in construction contracting.</p>
<p data-r style="color:var(--steel-2)">${esc(BIZ.person)} pursued his education at IIT before choosing to continue his father's established construction business — bringing technical understanding to practical on-site experience, with modern construction management, professional communication and systematic project execution.</p>
<div class="btn-row" data-r><a class="btn" href="/legacy">Read our legacy ${I.arrow}</a><a class="btn btn--ghost" href="/about">About us</a></div></div>
<div data-r data-parallax>${placeholder("Photo: Mr. Gandhi with his father", "Genuine family photograph — to be provided")}</div></div></section>
<section class="sec sec--ink grid-bg" aria-labelledby="num-h"><div class="wrap"><div class="sec-head"><p class="eyebrow" data-r>Our experience in numbers</p><h2 id="num-h" data-r>Four decades on site</h2></div>${statsBlock()}</div></section>
<section class="sec" aria-labelledby="svc-h"><div class="wrap"><div class="sec-head"><p class="eyebrow" data-r>Our services</p><h2 id="svc-h" data-r>From props to poured slab</h2><p class="lead" data-r>Six service lines covering formwork, slab casting, civil construction, workforce and contracting support.</p></div>${svcCards()}</div></section>
${processBlock()}
${whyBlock()}
<section class="sec" aria-labelledby="pj-h"><div class="wrap"><div class="sec-head"><p class="eyebrow" data-r>Project portfolio</p><h2 id="pj-h" data-r>Completed &amp; ongoing work</h2></div>
<div data-projects data-filter="all" data-limit="3"><div class="pgrid" data-list></div><div data-empty hidden><div class="pgrid">${["slab-formwork", "rcc-frame", "rebar-formwork"].map((s) => `<div class="pcard" data-r>${pic(s, { sizes: "(max-width:620px) 100vw, 33vw" })}<div class="pcard__b"><span class="pcard__m">Project page coming soon</span><h3>Real project photos to be provided</h3><p style="color:var(--steel-2);margin:0;font-size:.92rem">Representative image only — not a Gandhi Construction project.</p></div></div>`).join("")}</div></div></div>
<div class="btn-row" style="margin-top:28px"><a class="btn" href="/projects">Explore Our Projects ${I.arrow}</a><a class="btn btn--ghost" href="/gallery">Gallery</a></div></div></section>
${industries(true)}
<section class="sec sec--ink" aria-labelledby="bp-h"><div class="wrap split"><div><p class="eyebrow" data-r>Builder partnerships</p><h2 id="bp-h" data-r>Your Reliable Construction Execution Partner</h2><p class="lead" data-r>Builders, architects, civil engineers and real estate developers — register for regular centering, shuttering, slab and civil construction services.</p><div class="btn-row" data-r><a class="btn" href="/partnerships">Register as a partner ${I.arrow}</a></div></div><div data-r>${pic("shoring-props")}</div></div></section>
<section class="sec" data-testi-home hidden aria-labelledby="th-h"><div class="wrap"><div class="sec-head"><p class="eyebrow">Testimonials</p><h2 id="th-h">What clients say</h2></div><div class="tgrid" data-testis data-limit="3"></div></div></section>` })]);

  // ---------- ABOUT ----------
  P.push(["about.html", page({ path: "/about", title: "About Us | Gandhi Construction & Centering Works, Hyderabad",
    desc: "A second-generation construction family business in Hyderabad with approximately four decades of experience in centering, shuttering, RCC slab and civil contracting.",
    kw: "building construction contractors Hyderabad, centering contractors Hyderabad, about Gandhi Construction",
    body: phero("About us", "Dependable contracting, <span class='y'>two generations deep</span>", `${esc(BIZ.name)} represents a second-generation family business built on approximately four decades of experience in construction contracting.`, [["About Us"]]) +
    `<section class="sec sec--light"><div class="wrap split"><div class="prose"><p class="eyebrow" data-r>Who we are</p><h2 data-r>Traditional workmanship. A new-generation approach.</h2>
<p data-r>${esc(BIZ.person)} pursued his education at IIT before choosing to leave the academic path and continue his father's established construction business.</p>
<p data-r>With exposure to technical education and practical on-site experience, he aims to carry forward his father's legacy while introducing modern construction management, professional communication, quality workmanship and systematic project execution.</p>
<p data-r>Our objective is to build long-term relationships with builders, developers, engineers and property owners through dependable construction contracting services.</p>
<div class="btn-row" data-r><a class="btn btn--dark" href="/legacy">Our Legacy ${I.arrow}</a><a class="btn btn--ghost" href="/services">Our Services</a></div></div>
<div data-r>${placeholder("Photo: Mr. Gandhi on site", "Genuine photograph — to be provided")}</div></div></section>
<section class="sec sec--ink grid-bg"><div class="wrap"><div class="sec-head"><p class="eyebrow" data-r>In numbers</p><h2 data-r>Experience at a glance</h2></div>${statsBlock()}</div></section>
<section class="sec"><div class="wrap"><div class="sec-head"><p class="eyebrow" data-r>How we work</p><h2 data-r>What we stand for</h2></div><div class="cards2">
${[["Practical expertise", "Site knowledge built over decades of centering, shuttering and slab work."], ["Technical understanding", "Work planned against approved structural drawings and specifications."], ["Clear communication", "Transparent quotations and regular progress updates for owners and engineers."], ["Skilled workforce", "Centering carpenters, steel reinforcement workers and concrete crews coordinated on site."]].map(([h, p]) => `<div class="card" data-r><h3>${h}</h3><p>${p}</p></div>`).join("")}</div></div></section>
${whyBlock()}${industries(false)}` })]);

  // ---------- LEGACY ----------
  P.push(["legacy.html", page({ path: "/legacy", title: "Our Legacy — Four Decades in Construction | Gandhi Construction & Centering Works",
    desc: "Approximately 40 years of family experience in construction contracting in Hyderabad, now led by the second generation.",
    body: phero("Our legacy", "Four decades of legacy. <span class='y'>A new generation of excellence.</span>", "A family construction business carried forward from father to son.", [["About", "/about"], ["Our Legacy"]]) +
    `<section class="sec sec--light"><div class="wrap split" style="align-items:start"><div class="tl">
<div class="tl__i" data-r><b>The foundation</b><h3>A father's established construction business</h3><p>Approximately four decades of experience in construction contracting, built by ${esc(BIZ.person)}'s father.</p></div>
<div class="tl__i" data-r><b>Technical education</b><h3>From IIT to the site</h3><p>${esc(BIZ.person)} pursued his education at IIT before choosing to continue his father's business.</p></div>
<div class="tl__i" data-r><b>Today</b><h3>Second-generation leadership</h3><p>Carrying the legacy forward with modern construction management, professional communication, quality workmanship and systematic project execution.</p></div>
<div class="tl__i" data-r><b>Ahead</b><h3>Long-term partnerships</h3><p>Building long-term relationships with builders, developers, engineers and property owners.</p></div></div>
<div style="display:grid;gap:16px"><div data-r>${placeholder("Photo: The founder — Mr. Gandhi's father", "Genuine family photograph — to be provided")}</div><div data-r>${placeholder("Archive photos of early projects", "To be provided", true)}</div></div></div></section>
<section class="sec sec--ink grid-bg"><div class="wrap">${statsBlock()}</div></section>` })]);

  // ---------- SERVICES ----------
  P.push(["services.html", page({ path: "/services", title: "Centering, Shuttering, RCC Slab & Civil Contracting Services in Hyderabad | Gandhi Construction",
    desc: "Centering & shuttering, RCC slab works, civil construction, labour contracting, material & labour contracts and construction support services in Hyderabad, Telangana.",
    kw: "centering contractors in Hyderabad, shuttering contractors Hyderabad, RCC slab contractors, civil construction contractors Hyderabad, construction labour contractors, formwork contractors Telangana",
    body: phero("Our services", "Formwork to <span class='y'>finished structure</span>", "Six service lines for builders, developers, engineers and property owners across Hyderabad and Telangana.", [["Our Services"]]) +
    `<section class="sec"><div class="wrap">${svcCards()}</div></section>${processBlock()}` })]);
  SERVICES.forEach((s) => {
    const others = SERVICES.filter((x) => x !== s);
    P.push([`services/${s.slug}.html`, page({ path: `/services/${s.slug}`, title: `${s.seo} | Gandhi Construction & Centering Works`, desc: `${s.title} in Hyderabad: ${s.short}`, kw: s.kw,
      schema: [{ "@context": "https://schema.org", "@type": "Service", name: s.title, serviceType: s.title, provider: { "@id": SITE + "/#business" }, areaServed: ["Hyderabad", "Telangana"], description: s.intro,
        hasOfferCatalog: { "@type": "OfferCatalog", name: s.title, itemListElement: s.items.map((i) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: i } })) } }],
      body: phero(`Service ${s.no}`, esc(s.title), esc(s.intro), [["Our Services", "/services"], [s.title]], `<div class="btn-row" style="margin-top:26px" data-r><a class="btn" href="/quote?service=${encodeURIComponent(s.title)}">Request a Quotation ${I.arrow}</a><a class="btn btn--ghost" href="/quote?type=site-visit&service=${encodeURIComponent(s.title)}">Schedule a Site Visit</a></div>`) +
      `<section class="sec sec--light"><div class="wrap split" style="align-items:start"><div><p class="eyebrow" data-r>Scope of work</p><h2 data-r>What's included</h2><ul class="ticks">${s.items.map((i) => `<li data-r>${I.check}<span>${esc(i)}</span></li>`).join("")}</ul></div>
<div data-r>${pic(s.img, { cls: "svc-hero-pic" })}<span class="badge-rep">Representative image — not a Gandhi Construction project. Real site photos to follow.</span></div></div></section>
<section class="sec"><div class="wrap"><div class="sec-head"><p class="eyebrow" data-r>How it works</p><h2 data-r>Enquiry to handover</h2></div><div class="cards2">${PROCESS.slice(0, 4).map(([t, d], i) => `<div class="card" data-r><span class="mono y">Step 0${i + 1}</span><h3 style="margin-top:10px">${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div>
<p class="proc__note">${I.shield}<span>All structural works follow approved engineering drawings, applicable safety requirements and project specifications.</span></p></div></section>
<section class="sec sec--ink"><div class="wrap"><div class="sec-head"><p class="eyebrow">Related services</p><h2>Explore more</h2></div><div class="related">${others.map((o) => `<a href="/services/${o.slug}">${esc(o.title)}${I.arrow.replace("<svg", '<svg width="18"')}</a>`).join("")}</div></div></section>` })]);
  });

  // ---------- PROJECTS ----------
  const projPage = (file, path, filter, title, h1, desc) => P.push([file, page({ path, title, desc, kw: "construction projects Hyderabad, centering works Hyderabad, slab works Hyderabad",
    body: phero("Project portfolio", h1, esc(desc), [[title.split(" | ")[0]]]) + `<section class="sec"><div class="wrap">${projGrid(filter)}</div></section>` })]);
  projPage("projects.html", "/projects", "all", "Projects | Gandhi Construction & Centering Works", "Our <span class='y'>projects</span>", "Completed and ongoing residential, commercial, centering, slab and structural works.");
  projPage("completed-projects.html", "/completed-projects", "completed", "Completed Projects | Gandhi Construction & Centering Works", "Completed <span class='y'>projects</span>", "Centering, slab and structural works we have completed in and around Hyderabad.");
  projPage("ongoing-projects.html", "/ongoing-projects", "ongoing", "Ongoing Projects | Gandhi Construction & Centering Works", "Ongoing <span class='y'>projects</span>", "Sites where our teams are currently at work, with progress updates.");
  P.push(["project.html", page({ path: "/project", title: "Project | Gandhi Construction & Centering Works", desc: "Project details, scope of work, site photographs and progress updates.", noindex: false,
    body: `<div data-project><section class="phero grid-bg"><div class="phero__art">${isoArt()}</div><div class="wrap" style="position:relative">${crumbs([["Projects", "/projects"], ["Project"]])}<p class="eyebrow" data-pj="status">Project</p><h1 data-pj="name">Loading project…</h1><p class="lead" data-pj="summary"></p></div></section>
<section class="sec sec--light"><div class="wrap"><div class="spec" data-pj="spec"></div><div data-pj="media"></div></div></section><section class="sec" data-pj="extra" hidden><div class="wrap" data-pj="extraIn"></div></section></div>` })]);

  // ---------- GALLERY ----------
  P.push(["gallery.html", page({ path: "/gallery", title: "Gallery — Centering, Shuttering & Slab Work | Gandhi Construction & Centering Works",
    desc: "Site photographs of centering, shuttering, slab and structural work. Genuine project photographs are being added.",
    body: phero("Gallery", "On <span class='y'>site</span>", "Genuine project photographs will appear first here as they are uploaded. Until then, representative images show the type of work we do.", [["Gallery"]]) +
    `<section class="sec"><div class="wrap"><div data-gallery><div class="gal" data-list></div><div class="empty" data-empty hidden><b>Genuine site photographs coming soon</b><p>Photographs of ${esc(BIZ.person)}, his father, the workforce and actual projects will be published here once provided.</p></div></div></div></section>
<section class="sec sec--ink"><div class="wrap"><div class="sec-head"><p class="eyebrow">Representative images</p><h2>The kind of work we do</h2><p class="lead">Openly licensed photographs from Wikimedia Commons, used for illustration only. They are not Gandhi Construction projects. See credits on the privacy page.</p></div>
<div class="gal">${["slab-formwork", "rebar-mesh", "rcc-frame", "wall-formwork", "foundation-forms", "rebar-formwork", "red-wall-forms", "shoring-props", "highrise-site"].map((s) => `<figure data-lb>${pic(s, { sizes: "(max-width:700px) 100vw, 33vw" })}</figure>`).join("")}</div></div></section>` })]);

  // ---------- PARTNERSHIPS ----------
  P.push(["partnerships.html", page({ path: "/partnerships", title: "Builder Partnerships — Centering & Slab Contractor for Builders in Hyderabad | Gandhi Construction",
    desc: "Builders, architects, civil engineers and developers: register for regular centering, shuttering, slab and civil construction services in Hyderabad and Telangana.",
    kw: "centering contractor for builders Hyderabad, slab contractors Hyderabad, construction labour contractors",
    body: phero("Builder partnerships", "Your Reliable Construction <span class='y'>Execution Partner</span>", "We invite builders, architects, civil engineers and real estate developers to establish long-term contracting relationships.", [["Builder Partnerships"]]) +
    `<section class="sec sec--light"><div class="wrap"><div class="cards2">${[["Regular capacity", "Centering, shuttering, slab and civil construction teams for recurring projects."], ["Flexible contracting models", "Labour-only, labour and material, square-foot, item-rate and project-based contracts."], ["Transparent quotations", "Clear, itemised estimates reviewed against your drawings."], ["Professional site coordination", "Progress updates and coordination with your engineers and consultants."]].map(([h, p]) => `<div class="card" data-r><h3>${h}</h3><p>${p}</p></div>`).join("")}</div></div></section>
<section class="sec" id="register"><div class="wrap form-layout"><div data-form-wrap><div class="sec-head"><p class="eyebrow">Partnership registration</p><h2>Register your company</h2></div>
<form class="form" data-form="partner" novalidate>
<fieldset class="fs"><legend>Company</legend>${inp("company", "Company name", { req: true, auto: "organization" })}${sel("companyType", "Company type", ["Builder / Developer", "Architect", "Civil engineer", "Structural consultant", "Real estate company", "Apartment developer", "Infrastructure contractor", "Industrial construction company", "Other"], { req: true })}
${inp("name", "Contact person", { req: true, auto: "name" })}${inp("designation", "Designation")}${inp("mobile", "Mobile number", { type: "tel", req: true, auto: "tel" })}${inp("whatsapp", "WhatsApp number", { type: "tel" })}${inp("email", "Email address", { type: "email", auto: "email" })}${inp("locations", "Project locations", { ph: "e.g. Kokapet, Kompally, Shadnagar" })}</fieldset>
<fieldset class="fs"><legend>Requirement</legend>${checks("services", "Services you need regularly", SERVICES.map((s) => s.title))}${sel("projectsPerYear", "Projects per year (approx.)", ["1–2", "3–5", "6–10", "More than 10"])}${sel("contractType", "Preferred contract type", CONTRACT_TYPES)}${txt("message", "Tell us about your upcoming projects")}${file("profile", "Company profile or project list", ".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.zip", "PDF, images, Word, Excel or ZIP · up to 20 MB each")}</fieldset>
${formEnd("Register as a partner")}</form>${ack("Partnership registration received")}</div>${aside()}</div></section>` })]);

  // ---------- QUOTE ----------
  P.push(["quote.html", page({ path: "/quote", title: "Request a Quotation or Site Visit — Slab Centering Contractors Hyderabad | Gandhi Construction",
    desc: "Request a quotation for centering, shuttering, RCC slab or civil construction work in Hyderabad. Upload structural drawings and site photos or schedule a site visit.",
    kw: "slab centering contractors Hyderabad quotation, centering rate per sq ft Hyderabad, RCC slab contractors",
    body: phero("Request a quotation", "Get a transparent <span class='y'>quotation</span>", "Share your project details, drawings and site photographs. We'll call you to discuss scope and schedule a site visit.", [["Request a Quotation"]]) +
    `<section class="sec"><div class="wrap form-layout"><div data-form-wrap>
<div class="seg" role="group" aria-label="Request type"><button type="button" data-mode="quote" aria-pressed="true">Request a Quotation</button><button type="button" data-mode="sitevisit" aria-pressed="false">Schedule a Site Visit</button></div>
<form class="form" data-form="quote" novalidate>
<fieldset class="fs"><legend>Your details</legend>${inp("name", "Customer name", { req: true, auto: "name" })}${inp("company", "Company name", { auto: "organization" })}${inp("mobile", "Mobile number", { type: "tel", req: true, auto: "tel" })}${inp("whatsapp", "WhatsApp number", { type: "tel" })}${inp("email", "Email address", { type: "email", auto: "email" })}${sel("customerCategory", "Customer category", CUSTOMER_CATS, { req: true })}</fieldset>
<fieldset class="fs"><legend>Project</legend>${inp("projectName", "Project name")}${inp("projectLocation", "Project location", { req: true, ph: "Area, Hyderabad" })}${sel("constructionType", "Type of construction", CONSTRUCTION_TYPES, { req: true })}${inp("floors", "Number of floors", { type: "number", extra: ' min="0" max="200" inputmode="numeric"' })}
${inp("builtUpArea", "Total built-up area (sq. ft.)", { type: "number", extra: ' min="0" inputmode="numeric"' })}${inp("slabArea", "Slab area (sq. ft.)", { type: "number", extra: ' min="0" inputmode="numeric"' })}
${checks("services", "Required services", SERVICES.map((s) => s.title))}${sel("contractType", "Labour-only or material contract", CONTRACT_TYPES, { req: true })}${inp("startDate", "Expected work commencement date", { type: "date" })}${inp("budget", "Estimated budget", { ph: "e.g. ₹ 25 lakh" })}
${inp("visitDate", "Preferred site visit date", { type: "date", cls: "sv-only" })}${sel("visitTime", "Preferred time", ["Morning (9–12)", "Afternoon (12–3)", "Evening (3–6)"], { cls: "sv-only" })}</fieldset>
<fieldset class="fs"><legend>Drawings &amp; photos</legend>${file("drawings", "Upload structural drawings", ".pdf,.dwg,.dxf,.jpg,.jpeg,.png,.webp,.zip", "PDF, DWG, DXF, images or ZIP · up to 20 MB each")}${file("photos", "Upload site photographs", "image/*,.heic,.heif", "JPG, PNG, WebP or HEIC · up to 20 MB each")}${txt("additional", "Additional requirements")}</fieldset>
${formEnd("Submit request")}</form>${ack("Request received")}</div>${aside()}</div></section>` })]);

  // ---------- CAREERS ----------
  P.push(["careers.html", page({ path: "/careers", title: "Careers & Workforce Registration — Centering Carpenters & Construction Jobs Hyderabad | Gandhi Construction",
    desc: "Register as a centering carpenter, steel reinforcement worker, mason, supervisor, civil engineer, skilled labour or labour contractor in Hyderabad.",
    kw: "centering carpenter jobs Hyderabad, construction jobs Hyderabad, labour contractors Hyderabad",
    body: phero("Careers & workforce", "Build with <span class='y'>us</span>", "We register skilled people and teams for centering, shuttering, slab and civil construction work.", [["Careers"]]) +
    `<section class="sec sec--light"><div class="wrap"><div class="cards2">${ROLES.map(([r, d]) => `<div class="card" data-r><h3>${esc(r)}</h3><p>${esc(d)}</p></div>`).join("")}</div></div></section>
<section class="sec" id="register"><div class="wrap form-layout"><div data-form-wrap><div class="sec-head"><p class="eyebrow">Workforce registration</p><h2>Register your details</h2></div>
<form class="form" data-form="workforce" novalidate><fieldset class="fs"><legend>About you</legend>${inp("name", "Name", { req: true, auto: "name" })}${inp("mobile", "Mobile number", { type: "tel", req: true, auto: "tel" })}
${sel("specialization", "Specialization", ROLES.map((r) => r[0]).concat("Other"), { req: true })}${sel("experience", "Experience", ["Less than 1 year", "1–3 years", "3–5 years", "5–10 years", "10+ years"], { req: true })}
${inp("location", "Current location", { req: true, ph: "Area / town" })}${sel("availability", "Availability", ["Immediately", "Within 2 weeks", "Within a month", "Project-based only"], { req: true })}
${inp("teamSize", "Team size (for labour contractors)", { type: "number", extra: ' min="1" inputmode="numeric"' })}${inp("languages", "Languages spoken", { ph: "Telugu, Hindi, …" })}${txt("notes", "Anything else")}
${file("documents", "Photos of past work or certificates", "image/*,.pdf,.heic,.heif", "Images or PDF · up to 20 MB each")}</fieldset>${formEnd("Register")}</form>${ack("Registration received")}</div>${aside()}</div></section>` })]);

  // ---------- TESTIMONIALS ----------
  P.push(["testimonials.html", page({ path: "/testimonials", title: "Testimonials | Gandhi Construction & Centering Works",
    desc: "What builders, engineers and property owners say about working with Gandhi Construction & Centering Works.",
    body: phero("Testimonials", "Client <span class='y'>voices</span>", "Testimonials are published only with each client's permission.", [["Testimonials"]]) +
    `<section class="sec"><div class="wrap"><div class="tgrid" data-testis></div><div class="empty" data-testi-empty hidden><b>Testimonials coming soon</b><p>We're collecting feedback from builders and property owners we've worked with. Their words will appear here once approved by them.</p><a class="btn" href="/quote">Start your project</a></div></div></section>` })]);

  // ---------- CONTACT ----------
  P.push(["contact.html", page({ path: "/contact", title: "Contact — Centering & Civil Contractors in Hyderabad | Gandhi Construction & Centering Works",
    desc: `Call or WhatsApp ${BIZ.person} on ${BIZ.phone} for centering, shuttering, RCC slab and civil construction work in Hyderabad.`,
    body: phero("Contact us", "Let's talk about <span class='y'>your site</span>", "", [["Contact Us"]]) +
    `<section class="sec"><div class="wrap form-layout"><div data-form-wrap><div class="cards2" style="margin-bottom:28px">
<div class="card"><span class="mono y">Contact person</span><h3 style="margin-top:8px">${esc(BIZ.person)}</h3><p>${esc(BIZ.name)}</p></div>
<div class="card"><span class="mono y">Mobile</span><h3 style="margin-top:8px"><a href="tel:${BIZ.tel}">${BIZ.phone}</a></h3><p><a href="${BIZ.wa}" target="_blank" rel="noopener" style="text-decoration:underline">Chat on WhatsApp</a></p></div>
<div class="card"><span class="mono y">Office address</span><h3 style="margin-top:8px;font-size:1.05rem" data-set="address" data-empty="To be provided">To be provided</h3></div>
<div class="card"><span class="mono y">Email</span><h3 style="margin-top:8px;font-size:1.05rem" data-set="email" data-empty="To be provided">To be provided</h3></div>
<div class="card"><span class="mono y">Working hours</span><h3 style="margin-top:8px;font-size:1.05rem" data-set="hours" data-empty="To be provided">To be provided</h3></div></div>
<div class="sec-head"><p class="eyebrow">Send a message</p><h2>Quick enquiry</h2></div>
<form class="form" data-form="contact" novalidate><fieldset class="fs"><legend>Your message</legend>${inp("name", "Name", { req: true, auto: "name" })}${inp("mobile", "Mobile number", { type: "tel", req: true, auto: "tel" })}${inp("email", "Email address", { type: "email", auto: "email" })}${inp("location", "Location")}${txt("message", "Message", { req: true })}</fieldset>${formEnd("Send message")}</form>${ack("Message received")}
<div style="margin-top:28px">${placeholder("Office location map", "Will be added when the office address is provided", true)}</div></div>${aside()}</div></section>` })]);

  // ---------- PRIVACY ----------
  const credits = JSON.parse(globalThis.__credits);
  P.push(["privacy.html", page({ path: "/privacy", title: "Privacy Policy | Gandhi Construction & Centering Works", desc: "How Gandhi Construction & Centering Works collects, uses and protects enquiry, quotation and workforce registration information.",
    body: phero("Legal", "Privacy <span class='y'>Policy</span>", "Last updated: December 2026", [["Privacy Policy"]]) + `<section class="sec sec--light"><div class="wrap prose">
<p>This policy explains how ${esc(BIZ.name)} ("we", "us") handles information you share through this website.</p>
<h2>Information we collect</h2><ul><li>Details you enter in the quotation, site visit, partnership, workforce registration and contact forms — such as your name, company, phone, WhatsApp number, email, project details and availability.</li><li>Files you choose to upload, such as structural drawings, site photographs, company profiles or certificates.</li><li>Basic technical information needed to run the website securely. If analytics is enabled, aggregated usage statistics through Google Analytics.</li></ul>
<h2>How we use it</h2><ul><li>To respond to your enquiry, prepare quotations, schedule site visits and evaluate workforce registrations.</li><li>To contact you by phone, WhatsApp or email about your request.</li><li>We do not sell your information.</li></ul>
<h2>Storage &amp; security</h2><p>Submissions and uploaded files are stored in private, access-controlled cloud storage and are visible only to authorised members of our team through a protected admin dashboard.</p>
<h2>Retention</h2><p>We keep enquiry information for as long as needed to respond and for reasonable business records, after which it is deleted.</p>
<h2>Your choices</h2><p>You can ask us to view, correct or delete your information by calling or messaging <a href="tel:${BIZ.tel}">${BIZ.phone}</a>.</p>
<h2>Contact</h2><p>${esc(BIZ.name)} · ${esc(BIZ.person)} · ${BIZ.phone} · Email: <span data-set="email" data-empty="to be provided">to be provided</span> · Address: <span data-set="address" data-empty="to be provided">to be provided</span></p>
<h2 id="credits">Image credits</h2><p>Representative photographs are used under their open licences from Wikimedia Commons (resized and cropped). They do not show Gandhi Construction projects.</p><ul>${credits.map((c) => `<li><a href="${c.page}" rel="noopener" target="_blank" style="text-decoration:underline">${esc(c.title)}</a> — ${esc(c.artist)}, <a href="${c.licenseUrl || c.page}" rel="noopener" target="_blank" style="text-decoration:underline">${esc(c.license)}</a></li>`).join("")}</ul>
<p>The 3D formwork scene is an original illustration created for this website.</p></div></section>` })]);

  P.push(["404.html", page({ path: "/404", noindex: true, title: "Page not found | Gandhi Construction & Centering Works", desc: "Page not found.",
    body: phero("Error 404", "This page is <span class='y'>still under construction</span>", "The page you're looking for doesn't exist or has moved.", [["Not found"]], `<div class="btn-row" style="margin-top:24px"><a class="btn" href="/">Back to home</a><a class="btn btn--ghost" href="/quote">Request a Quotation</a></div>`) })]);
  return P;
}
