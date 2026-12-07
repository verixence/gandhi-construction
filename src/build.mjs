import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as esbuild from "esbuild";
import sharp from "sharp";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
process.chdir(root);
globalThis.__credits = fs.readFileSync("media/stock/credits.json", "utf8");
const { SITE } = await import("./content.mjs");
const { buildPages } = await import("./pages.mjs");
const { isoArt } = await import("./ui.mjs");

fs.rmSync("assets/js", { recursive: true, force: true });
fs.mkdirSync("assets/fonts", { recursive: true });
fs.copyFileSync("node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2", "assets/fonts/archivo-wdth.woff2");
fs.copyFileSync("node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2", "assets/fonts/plex-mono-500.woff2");
await esbuild.build({ entryPoints: { site: "src/js/site.js", admin: "src/js/admin.js" }, bundle: true, splitting: true, format: "esm", minify: true, target: ["es2020", "safari15"], outdir: "assets/js", chunkNames: "c-[hash]", legalComments: "none", logLevel: "warning" });
await esbuild.build({ entryPoints: { site: "src/css/site.css", admin: "src/css/admin.css" }, bundle: true, minify: true, outdir: "assets/css", external: ["/assets/*"], logLevel: "warning", target: ["safari15", "chrome100"] });
const V = crypto.createHash("md5").update(fs.readFileSync("assets/js/site.js")).update(fs.readFileSync("assets/css/site.css")).update(fs.readFileSync("assets/js/admin.js")).digest("hex").slice(0, 8);

const pages = buildPages();
for (const [file, html] of pages) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html.replaceAll("__V__", V));
}
fs.mkdirSync("admin", { recursive: true });
fs.writeFileSync("admin/index.html", fs.readFileSync("src/admin.html", "utf8").replaceAll("__V__", V));
const urls = pages.map(([f]) => f).filter((f) => !["404.html", "project.html"].includes(f)).map((f) => f === "index.html" ? "/" : "/" + f.replace(/\.html$/, ""));
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u === "/" ? "/" : u}</loc><lastmod>${today}</lastmod><priority>${u === "/" ? "1.0" : u.startsWith("/services") || u === "/quote" ? "0.9" : "0.7"}</priority></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync("robots.txt", `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
// brand assets (generated, original)
const mark = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="${s}" height="${s}"><rect width="40" height="40" rx="4" fill="#f6c200"/><path d="M8 13h24M8 17h24" stroke="#0b0c0d" stroke-width="2.6"/><path d="M12 17v15M20 17v15M28 17v15" stroke="#0b0c0d" stroke-width="2.6"/><path d="M9.5 32h5M17.5 32h5M25.5 32h5" stroke="#0b0c0d" stroke-width="2"/></svg>`;
fs.writeFileSync("favicon.svg", mark(40));
if (!fs.existsSync("apple-touch-icon.png")) await sharp(Buffer.from(mark(180))).png().toFile("apple-touch-icon.png");
if (!fs.existsSync("og-image.png") || process.env.OG) {
  const art = isoArt().replace("<svg ", '<svg x="560" y="90" width="700" height="434" ');
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0b0c0d"/>${art}
<rect x="0" y="600" width="1200" height="30" fill="#f6c200"/><g transform="translate(70,90)">${mark(64).replace("<svg ", "<svg ")}</g>
<text x="70" y="250" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="66" fill="#fff">GANDHI</text>
<text x="70" y="300" font-family="Arial,sans-serif" font-weight="700" font-size="30" fill="#c3c9ce">Construction &amp; Centering Works</text>
<text x="70" y="390" font-family="Arial,sans-serif" font-weight="800" font-size="34" fill="#f6c200">Centering · Shuttering · RCC Slab</text>
<text x="70" y="436" font-family="Arial,sans-serif" font-weight="800" font-size="34" fill="#f6c200">Civil Contracting — Hyderabad</text>
<text x="70" y="530" font-family="Arial,sans-serif" font-size="26" fill="#fff">Call / WhatsApp +91 72948 74225</text></svg>`;
  await sharp(Buffer.from(og)).png().toFile("og-image.png");
}
console.log("built", pages.length, "pages, v", V);
