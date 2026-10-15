// Collect photo credits from Wikimedia Commons for a machine's gallery.
//   node scripts/fetch-photos.mjs <slug>
// Reads machines/<slug>/photos.list (one Commons file title per line, best first) and writes
// machines/<slug>/photos.json: image URLs (a 1600 px and a 960 px rendition, plus the original), size,
// author, licence and the file page. Images are not downloaded; the site shows Commons' own renditions.
// Only freely licensed files are kept (public domain, CC0, CC BY, CC BY-SA); each needs its credit shown.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2];
if (!slug) {
  console.error("usage: node scripts/fetch-photos.mjs <slug>");
  process.exit(1);
}
const dir = join(ROOT, "machines", slug);
const titles = readFileSync(join(dir, "photos.list"), "utf8")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"));

const FREE = /^(public domain|pd|cc0|cc by(-sa)? \d\.\d)/i;
const strip = (html) => (html || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const api = "https://commons.wikimedia.org/w/api.php";
const params = new URLSearchParams({ action: "query", format: "json", titles: titles.map((t) => `File:${t}`).join("|"), prop: "imageinfo", iiprop: "url|size|extmetadata", iiurlwidth: "1600" });
const response = await fetch(`${api}?${params}`, { headers: { "User-Agent": "f1cars-gallery/0.1 (https://grid-anatomy.pages.dev)" } });
const data = await response.json();
const byTitle = new Map(Object.values(data.query.pages).map((page) => [page.title.replace(/^File:/, ""), page]));

const photos = [];
for (const title of titles) {
  const page = byTitle.get(title);
  const info = page?.imageinfo?.[0];
  if (!info) {
    console.warn(`skip (not found): ${title}`);
    continue;
  }
  const meta = info.extmetadata ?? {};
  const licence = strip(meta.LicenseShortName?.value);
  if (!FREE.test(licence)) {
    console.warn(`skip (licence ${licence || "unknown"}): ${title}`);
    continue;
  }
  photos.push({
    title,
    caption: strip(meta.ImageDescription?.value).slice(0, 160),
    date: strip(meta.DateTimeOriginal?.value).slice(0, 10),
    author: strip(meta.Artist?.value).slice(0, 80) || "unknown",
    licence,
    licenceUrl: meta.LicenseUrl?.value ?? "",
    page: info.descriptionurl,
    original: info.url,
    width: info.width,
    height: info.height,
    large: info.thumburl,
    small: info.thumburl.replace(/\/1600px-/, "/960px-"),
  });
}
writeFileSync(join(dir, "photos.json"), `${JSON.stringify(photos, null, 2)}\n`);
console.log(`${slug}: ${photos.length} photos`);
