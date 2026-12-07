// Local audit: WebKit iPhone + desktop Chromium. Usage: BASE=http://localhost:4777 PIN=... node tests/local.mjs
import { webkit, chromium, devices } from "playwright";
const BASE = process.env.BASE || "http://localhost:4777";
const PAGES = ["/", "/about", "/legacy", "/services", "/services/centering-shuttering", "/services/rcc-slab-works", "/services/civil-construction", "/services/labour-contracting", "/services/material-labour-contracts", "/services/construction-support", "/projects", "/completed-projects", "/ongoing-projects", "/project?p=none", "/gallery", "/partnerships", "/quote", "/careers", "/testimonials", "/contact", "/privacy", "/admin"];
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
for (const [name, type, ctxOpt] of [["iPhone WebKit", webkit, { ...devices["iPhone 13"], viewport: { width: 375, height: 740 } }], ["Desktop Chromium", chromium, { viewport: { width: 1440, height: 900 } }]]) {
  const b = await type.launch({ args: type === chromium ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [] });
  const ctx = await b.newContext(ctxOpt);
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", (e) => errs.push(e.message));
  pg.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  for (const p of PAGES) {
    await pg.goto(BASE + p, { waitUntil: "load" });
    await pg.waitForTimeout(p === "/" ? 2500 : 500);
    const r = await pg.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const wide = [...document.querySelectorAll("body *")].filter((n) => { const b = n.getBoundingClientRect(); const cs = getComputedStyle(n); return b.width && b.right > w + 1 && cs.position !== "fixed" && !n.closest(".band,.proc__track,.mnav,.hero__fallback,.phero__art,.cta__stripes,.curtain,.dd__menu,.hud"); }).slice(0, 3).map((n) => n.className || n.tagName);
      return { sw: document.documentElement.scrollWidth, w, wide, h1: document.querySelectorAll("h1").length, title: document.title, canvas: !!document.querySelector("#hero3d canvas"), no3d: document.documentElement.classList.contains("no3d"), credit: document.body.innerText.includes("Website & Digital Business Support by Amersphere") };
    });
    ok(r.sw <= r.w, `${name} ${p} horizontal overflow ${r.sw}>${r.w} ${r.wide}`);
    ok(r.wide.length === 0, `${name} ${p} wide elements ${r.wide}`);
    if (p !== "/admin") { ok(r.h1 === 1, `${name} ${p} h1 count ${r.h1}`); ok(r.credit, `${name} ${p} footer credit missing`); }
    if (p === "/") console.log(name, "hero canvas:", r.canvas, "fallback:", r.no3d);
  }
  // hero scroll build
  await pg.goto(BASE + "/", { waitUntil: "load" }); await pg.waitForTimeout(1500);
  await pg.evaluate(() => window.scrollTo(0, innerHeight * 1.2)); await pg.waitForTimeout(1800);
  const hp = await pg.evaluate(() => getComputedStyle(document.querySelector(".hud")).getPropertyValue("--p"));
  ok(parseFloat(hp) > 0, `${name} hero progress did not move (${hp})`);
  // mobile menu
  if (name.startsWith("iPhone")) {
    await pg.click(".burger"); await pg.waitForTimeout(700);
    ok(await pg.evaluate(() => document.documentElement.classList.contains("menu-open")), "menu opens");
    await pg.click(".burger");
  }
  // contact form (no files) in memory mode
  await pg.goto(BASE + "/contact", { waitUntil: "load" });
  await pg.fill("#name", "QA Test (delete)"); await pg.fill("#mobile", "+91 90000 00000"); await pg.fill("#message", "Automated QA test — please ignore");
  await pg.check('input[name="consent"]'); await pg.click('form[data-form] button[type="submit"]');
  await pg.waitForSelector(".done .ack", { timeout: 8000 }).catch(() => {});
  ok(await pg.evaluate(() => !!document.querySelector(".done")), `${name} contact form submit`);
  // quote site-visit mode + validation
  await pg.goto(BASE + "/quote?type=site-visit&service=RCC%20Slab%20Works", { waitUntil: "load" });
  ok(await pg.evaluate(() => document.querySelector("[data-form-wrap]").classList.contains("mode-sv") && document.querySelector('input[value="RCC Slab Works"]').checked), `${name} quote site-visit prefill`);
  await pg.click('form[data-form] button[type="submit"]');
  ok(await pg.evaluate(() => document.querySelector(".form__msg").classList.contains("err")), `${name} quote validation`);
  ok(errs.length === 0, `${name} console errors: ${[...new Set(errs)].slice(0, 4).join(" | ")}`);
  await b.close();
}
console.log(`local audit: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
