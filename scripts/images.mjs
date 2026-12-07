// Representative, openly licensed construction photos (Wikimedia Commons) -> AVIF/WebP 720/1440.
// Source downloads live OUTSIDE the repo in ../stock. Credits are written to CREDITS.md + media/stock/credits.json.
import sharp from "sharp";
import fs from "node:fs";
const SRC = process.argv[2] || "../stock";
const MAP = {
  "slab-formwork": ["c03.jpg", "Slab formwork tables with timber beams and steel props", "slab"],
  "rebar-mesh": ["c04.jpg", "Workers tying a reinforcement mesh on a slab", "slab"],
  "foundation-forms": ["c05.jpg", "Foundation shuttering along a plot boundary", "centering"],
  "rcc-frame": ["c07.jpg", "RCC column and beam frame of a building under construction", "structural"],
  "rebar-formwork": ["c08.jpg", "Reinforcement framework laid out before a slab pour", "slab"],
  "wall-formwork": ["c09.jpg", "Wall formwork panels being aligned on site", "centering"],
  "red-wall-forms": ["c10.jpg", "Panel formwork for walls on a residential block", "centering"],
  "shoring-props": ["c11.jpg", "Shoring and props supporting an elevated deck", "structural"],
  "highrise-site": ["c00.jpg", "A residential tower under construction", "residential"],
};
const cand = JSON.parse(fs.readFileSync(`${SRC}/candidates.json`, "utf8"));
fs.mkdirSync("media/stock", { recursive: true });
const out = [];
for (const [slug, [file, alt, cat]] of Object.entries(MAP)) {
  const c = cand.find((x) => x.file === file);
  const img = sharp(`${SRC}/${file}`).rotate();
  const meta = await img.metadata();
  for (const w of [720, 1440]) {
    const base = sharp(`${SRC}/${file}`).rotate().resize({ width: w, height: Math.round(w * 0.66), fit: "cover", position: "attention" });
    const a = `media/stock/${slug}-${w}.avif`, b = `media/stock/${slug}-${w}.webp`;
    if (!fs.existsSync(a)) await base.clone().avif({ quality: 50, effort: 6 }).toFile(a);
    if (!fs.existsSync(b)) await base.clone().webp({ quality: 72 }).toFile(b);
  }
  out.push({ slug, alt, cat, title: c.title.replace(/^File:/, ""), page: c.page, license: c.license, licenseUrl: c.licenseUrl, artist: c.artist || "Wikimedia Commons contributor", w: meta.width, h: meta.height });
}
fs.writeFileSync("media/stock/credits.json", JSON.stringify(out, null, 1));
console.log("stock images:", out.length);
