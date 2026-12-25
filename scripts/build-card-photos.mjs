// Small copies of supplier photos for the directory cards.
//   npm run images:cards [-- path …]
// Without paths it refreshes every photo already in the list below.
// Originals stay untouched: profile pages keep showing them.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";

const LIST = "src/data/card-photos.json";
const known = existsSync(LIST) ? JSON.parse(readFileSync(LIST, "utf8")) : [];
const wanted = [...new Set([...known, ...process.argv.slice(2)])].sort();

const kept = [];
let before = 0;
let after = 0;
for (const url of wanted) {
  const source = join("public", url);
  const target = join("public", url.replace(/^\/images\//, "/images/cards/").replace(/\.\w+$/, ".webp"));
  mkdirSync(dirname(target), { recursive: true });
  const small = await sharp(source).rotate().resize({ width: 720, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer();
  const size = statSync(source).size;
  if (small.length >= size) continue;
  writeFileSync(target, small);
  kept.push(url);
  before += size;
  after += small.length;
}
writeFileSync(LIST, JSON.stringify(kept, null, 2) + "\n");
console.log(`${kept.length} photos: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
