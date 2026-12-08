// Representative, openly licensed construction photos (Wikimedia Commons) -> AVIF/WebP 720/1440.
// Source downloads live OUTSIDE the repo in ../stock. Credits are written to CREDITS.md + media/stock/credits.json.
import sharp from "sharp";
import fs from "node:fs";
const SRC = process.argv[2] || "../stock/orig";
const MAP = {
  // slug: [source file under SRC, alt text, gallery category, crop position, location]
  "slab-formwork": ["a22.jpg", "Building under construction in Kolkata with a slab deck on plywood shuttering, beam side shuttering and column reinforcement", "slab", "top", "Kolkata, West Bengal"],
  "rebar-mesh": ["a16.jpg", "Construction worker beside bamboo centering poles at a building site in India", "slab", "centre", "India"],
  "foundation-forms": ["a23.jpg", "Foundation brickwork with column reinforcement cages at a house under construction in Andhra Pradesh", "centering", "centre", "Chemuru, Andhra Pradesh"],
  "rcc-frame": ["keep", "RCC column and beam frame of a building under construction", "structural", "centre", "Mawphanlur, Meghalaya"],
  "rebar-formwork": ["a26.jpg", "Multi-storey building under construction in Ooty with slab centering on steel props and column reinforcement", "slab", "centre", "Ooty, Nilgiris, Tamil Nadu"],
  "wall-formwork": ["b07.jpg", "Beam shuttering with plywood panels and column reinforcement cages at a building site in Kolkata", "centering", "centre", "Kolkata, West Bengal"],
  "red-wall-forms": ["b00.jpg", "Workers fixing timber column shuttering in a footing at a site in Ranchi, Jharkhand", "centering", "centre", "Ranchi, Jharkhand"],
  "shoring-props": ["a13.jpg", "Hyderabad Metro pillar wrapped in steel formwork and shoring with workers on the top platform", "structural", "centre", "Hyderabad, Telangana"],
  "highrise-site": ["keep", "A residential tower under construction", "residential", "centre", "Bangalore, Karnataka"],
};
const keys = JSON.parse(fs.readFileSync(`${SRC}/meta.json`, "utf8"));
const old = Object.fromEntries(JSON.parse(fs.readFileSync("media/stock/credits.json", "utf8")).map((x) => [x.slug, x]));
fs.mkdirSync("media/stock", { recursive: true });
const out = [];
for (const [slug, [file, alt, cat, pos, loc]] of Object.entries(MAP)) {
  if (file === "keep") { out.push(old[slug]); continue; }
  const c = keys[file.replace(/\.jpg$/, "")];
  const img = sharp(`${SRC}/${file}`).rotate();
  const meta = await img.metadata();
  for (const w of [720, 1440]) {
    const base = sharp(`${SRC}/${file}`).rotate().resize({ width: w, height: Math.round(w * 0.66), fit: "cover", position: pos });
    const a = `media/stock/${slug}-${w}.avif`, b = `media/stock/${slug}-${w}.webp`;
    await base.clone().avif({ quality: 50, effort: 6 }).toFile(a);
    await base.clone().webp({ quality: 72 }).toFile(b);
  }
  out.push({ slug, alt, cat, title: c.title.replace(/^File:/, ""), page: c.page, license: c.license, licenseUrl: c.licenseUrl, artist: c.artist || "Wikimedia Commons contributor", location: loc, w: meta.width, h: meta.height });
}
fs.writeFileSync("media/stock/credits.json", JSON.stringify(out, null, 1));
console.log("stock images:", out.length);
