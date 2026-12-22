// The MP4-23's livery as artwork for the 3D view: node machines/mclaren-mp4-23/livery.mjs writes the marks and panels
// that logos.json projects onto the bodywork. Sizes and places were read off the photographs through their solved
// cameras (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit. The silver is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, line, nester, r2, ringText, widthOf } from "../../scripts/lib/livery2026.mjs";
import { curve } from "../../scripts/lib/body2004.mjs";
import { LETTERING } from "./lettering.mjs";
import { SHAPE } from "./sculpt.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const RED = "#ec3a22"; // McLaren's red-orange
const WHITE = "#f4f4f1";
const INK = "#17181a";
const SILVER = "#c9ced3";
const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);
// A name from lettering.mjs in the box [x, y, width], or with its height given too, stretched to it.
const name = (key, [x, y, w, h], fill, slant = 0, bold = 0) => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}"${bold ? ` stroke="${fill}" stroke-width="${bold}" stroke-linejoin="round"` : ""} d="${d}"/>`; };
const flat = (colour) => (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/g, "").replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);

// ---------- Vodafone ----------
const paths = read("vodafone").match(/<path[\s\S]*?\/>/g);
const speech = (cx, cy, r, fill = RED) => `<g transform="translate(${cx} ${cy}) scale(${r2((r / 114) * 1000) / 1000}) translate(-254 -101)">${paths[2].replace(/fill="[^"]*"/, `fill="${fill}"`)}</g>`;
const vodafone = ([x, y, w, h], fill, edge, weight = 0) => { const s = w / 500, v = h ? h / 93 : s; const g = (extra) => paths.slice(3).map((p) => p.replace(/fill="[^"]*"/, extra)).join(""); return `<g transform="translate(${x} ${y}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) translate(0 -264)">${edge ? `<g transform="translate(${weight / s / 2} ${weight / s / 2})">${g(`fill="${edge}" stroke="${edge}" stroke-width="${r2(weight / s)}" stroke-linejoin="round"`)}</g>` : ""}${g(`fill="${fill}"`)}</g>`; };
save("vodafone-red", 52, 11, vodafone([1, 1, 50], RED));
save("vodafone-white", 52, 11, vodafone([1, 1, 50], WHITE));
save("vodafone-wing", 92, 24, vodafone([1.4, 2.4, 89, 19.4], WHITE, INK, 0.7));
save("vodafone-disc", 16, 16, `<circle cx="8" cy="8" r="7.8" fill="${WHITE}"/>${speech(8.4, 8, 5.4)}`);

// ---------- the painted fields ----------
// The sidepod's flank from the side: x 45..-120 to the right, z 66..8 downwards. The red field, its circle and name, the
// red that climbs the shoulder's edge towards the rear wheel.
const F = (points) => points.map(([x, z]) => [45 - x, 66 - z]);
const top = curve([[-119, 59.4], [-108, 54.2], [-98, 49.8], [-90, 46.6], [-78, 42.8], [-66, 40.2], [-54, 39.6], [-42.6, 41.6], [-32, 45], [-21.8, 48.4], [-10, 51.2], [-1, 52.2], [10, 52], [20, 50.8], [29.2, 48.4], [34, 44], [38, 36]]);
const low = curve([[-119, 58], [-108, 52.4], [-98, 47.4], [-90, 42.6], [-78, 34], [-66, 26.4], [-50, 20.4], [-38, 18.4], [-25, 17.5], [0, 16.6], [10, 17.6], [18, 19.8], [25, 24.4], [30, 30], [33, 35.4], [35, 40.4]]);
const field = [...steps(-119, 35, 1).map((x) => [x, top(x)]), ...steps(-119, 35, 1).reverse().map((x) => [x, low(x)])];
const wedge = [[-14, 57.4], [-24, 59.6], [-38, 60], [-52, 59.4], [-49, 54], [-44, 49.4], [-39, 47.4], [-30, 50.8]];
// The ring with Vodafone's speech mark, silver on red, and the name behind it.
for (const side of ["n", "f"]) {
  const X = (x, w = 0) => (side === "n" ? 45 - x : x - w + 120);
  const at = (points) => (side === "n" ? F(points) : F(points).map(([a, b]) => [165 - a, b]));
  save(`livery-flank-${side}`, 165, 58, [
    area(at(field), RED),
    `<circle cx="${X(16)}" cy="30" r="13.8" fill="${INK}"/><circle cx="${X(16)}" cy="30" r="13.2" fill="${SILVER}"/>`, speech(X(16) + 0.6, 30, 10.6),
    vodafone([side === "n" ? 46.8 : 68, 34.2, 50.6], SILVER, INK, 0.9),
  ].join("\n"));
}

// The red wedge under the blade's free end: x -10..-56 to the right, z 62..46 downwards.
save("livery-wedge", 46, 16, area(wedge.map(([x, z]) => [-10 - x, 62 - z]), RED, 2));

// The red line along the nose's shoulders, past the cockpit and over the pod's top to the exhaust: seen at 45 degrees
// from above, (z - y) / 1.414 upwards from -6 to 44, in two lengths that meet at x = 130.
const shoulder = (x) => {
  const { a, zb, zt } = SHAPE.tub, n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2;
  let best = [-1e9];
  for (let t = 0; t <= Math.PI / 2; t += 0.01) { const y = a(x) * Math.cos(t) ** (2 / n), z = m + (zt(x) - m) * Math.sin(t) ** (2 / n); if (z + y > best[0]) best = [z + y, (z - y) / Math.SQRT2]; }
  return best[1];
};
const along = curve([...[250, 246, 240, 230, 215, 200, 180, 160, 140, 120, 100, 80].map((x) => [x, shoulder(x)]), [62, 26.6], [48, 23], [32, 18.3], [5, 14.2], [-20, 7.6], [-36, 3.2], [-46, 0]].reverse());
const half = curve([[-46, 0.05], [-36, 0.7], [-20, 0.95], [40, 0.8], [120, 0.95], [200, 1.1], [230, 1.5], [246, 2.6], [250, 3]]);
for (const [name45, x0, x1] of [["livery-stripe-nose", 130, 250], ["livery-stripe", -46, 130]]) {
  const xs = steps(x0, x1, 2), E45 = (points) => points.map(([x, v]) => [x1 + 2 - x, 44 - v]);
  const band = (up, down, fill) => area(E45([...xs.map((x) => [x, along(x) + up(half(x))]), ...[...xs].reverse().map((x) => [x, along(x) + down(half(x))])]), fill);
  save(name45, x1 - x0 + 4, 50, band((h) => -h + 0.3, (h) => -h - 0.55, INK) + band((h) => h, (h) => -h, RED));
}
save("livery-red", 20, 20, `<rect width="20" height="20" fill="${RED}"/>`);

// The red along the airbox's and the cover's crest: from the side, x -12..-152 to the right, z 106..58 downwards; and
// from above, the same length, 16 across.
const crest = (x) => (x > -40.6 ? SHAPE.airbox.zt(x) : SHAPE.cover.zt(x));
const cx = steps(-150, -14, 1), deep = curve([[-150, 1.2], [-120, 2.2], [-90, 2.6], [-40, 2.3], [-14, 2]]);
save("livery-crest", 140, 48, area([...cx.map((x) => [-12 - x, 106 - crest(x) - 1.4]), ...[...cx].reverse().map((x) => [-12 - x, 106 - crest(x) + deep(x)])], RED));
const ridge = (x) => (x > -40.6 ? 6 : SHAPE.cover.yt(x) + 0.5);
save("livery-crest-top", 140, 16, area([...cx.map((x) => [-12 - x, 8 - ridge(x)]), ...[...cx].reverse().map((x) => [-12 - x, 8 + ridge(x)])], RED));

// ---------- marks ----------
// Santander's flame with the name in the serif letters it had in 2008.
save("santander-2008", 42, 8, `${nest("santander", [0, 0, 44, 41.5], [0.3, 0.7, 6.6, 6.4], INK, flat(INK))}${name("santander", [8, 1, 33.4, 6.1], INK)}`);
save("santander-white", 88, 9.4, `${nest("santander", [0, 0, 44, 41.5], [0.5, 0.4, 9, 8.6], WHITE, flat(WHITE))}${name("santander", [12, 0.8, 75, 8], WHITE)}`);
const one = (x, y, s, fill, ink) => `<rect x="${x}" y="${y}" width="${r2(8.4 * s)}" height="${r2(9 * s)}" fill="${fill}"/><path fill="${ink}" transform="translate(${x} ${y}) scale(${s})" d="M3 2.6L5 1.3H6V6.7H7V7.9H2.6V6.7H4V3.2L3 3.7Z"/>`;
const mobil = ([x, y, w, h]) => nest("mobil", [0, 0, 300, 91.5], [x, y, w, h], INK, flat(INK));
save("mobil-1", 46, 10, `<g transform="translate(1.4 0) skewX(-6)">${mobil([0.4, 0.5, 31, 9.4])}<g transform="translate(35 0.4)">${one(0, 0, 1.02, INK, SILVER)}</g></g>`);
save("mobil-1-nose", 14, 10, `${mobil([1, 0.4, 12, 3.8])}<g transform="translate(4.7 4.8)">${one(0, 0, 0.55, INK, SILVER)}</g>`);
const star = (x, y, s, fill) => nest("mercedes-star", [0, 0, 1000, 1000], [x, y, s, s], fill, flat(fill));
save("mercedes-benz", 57, 9, `${star(0.4, 0.2, 8.6, INK)}${nest("mercedes", [0, 208, 415, 48], [12, 1.6, 44, 5.8], INK, flat(INK))}`);
save("mercedes-nose", 10, 13, `<circle cx="5" cy="5" r="4.8" fill="${INK}"/>${star(0.6, 0.6, 8.8, SILVER)}<g transform="translate(${r2(5 - widthOf("McLAREN") * 0.055)} 12) scale(0.11)">${line("McLAREN", { colour: RED, weight: 2.4, slant: -8 })}</g>`);
save("boss-panel", 13, 6.4, `<rect width="13" height="6.4" fill="${INK}"/>${nest("boss", [0, 0, 857, 319], [0.8, 0.8, 11.4, 4.8], WHITE, flat(WHITE))}`);
// aigo: three rings and an i, the g's tail curling back under it, then its Chinese name.
const ring = (cx0, r = 3.1, w = 1.9) => `<circle cx="${cx0}" cy="7" r="${r}" fill="none" stroke="${INK}" stroke-width="${w}"/>`;
save("aigo-name", 57, 16.4, `${ring(4.4)}${ring(16.8)}${ring(25.4)}<path fill="none" stroke="${INK}" stroke-width="1.9" d="M7.6 3V11M10.6 4.6V11M20 7.4V10.6A3.2 3.4 0 0 1 14.2 12.6"/><circle cx="10.6" cy="2.3" r="1.1" fill="${INK}"/>${name("aiguozhe", [33, 3, 23, 7.6], INK)}`);
// SAP's flag and Bridgestone's B, both black.
save("sap-black", 13, 6.6, `<path fill="${INK}" d="M0.2 0.2H12.8L6.6 6.4H0.2Z"/>${nest("sap", [0, 0, 412.38, 204], [0.2, 0.2, 12.6, 6.2], null, (t) => { const p = t.match(/<path[\s\S]*?\/>/g).at(-1).replace(/fill[:=]"?[^;"]*"?/g, "").replace(/class="[^"]*"/g, "").replace("<path", `<path fill="${SILVER}"`); return t.replace(/(<svg[^>]*>)[\s\S]*<\/svg>/, `$1${p}</svg>`); })}`);
const mono = (t) => t.replace(/#231815|#e60012/g, INK).replace(/stroke-width:1\.1019\d*/g, "");
save("bridgestone-b", 11, 10, nest("bridgestone", [-4, -4, 128, 131], [0.4, 0.2, 10, 9.6], null, mono));
save("bridgestone-black", 41, 5.6, nest("bridgestone", [0, 0, 1000, 123.4], [0.4, 0.3, 40, 5], null, mono));
// The number in outline-free red figures.
save("number-22", 17, 10.6, `<g transform="translate(0.8 9.9) scale(0.92 1.02)">${line("22", { colour: RED, weight: 2.5, slant: 0 })}</g>`);
// Johnnie Walker in two lines, with a small striding figure drawn here.
const walker = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${fill}" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.5" d="M5.2 0.9H6.8M5.9 3V7"/><path stroke-width="1.1" d="M4.4 2.1H7.8M5.9 7L3.4 9.6L1.2 11.8L0.6 11M6 7L8 9.4L9.8 11.6H10.8M5.8 4L8.4 5.6M8.6 5L6.8 11.4M5.6 4.2L3.4 6.4"/></g>`;
const johnnie = (x, y, w, fill) => `${name("johnnie", [x, y, w * 0.76, w * 0.17], fill)}${name("walker", [x, y + w * 0.215, w * 0.76, w * 0.17], fill)}${walker(x + w * 0.81, y + w * 0.08, w * 0.017, fill)}`;
save("johnnie-walker-mirror", 13, 5.6, johnnie(0.6, 0.5, 12, INK));
// The rear wing's endplate, x -150..-210 across and z 90..38 down, drawn for each side.
for (const side of ["n", "f"]) {
  const at = (x, w) => (side === "n" ? -150 - x : x - w + 210); // where a mark w wide begins whose front edge stands at x
  save(`livery-rearplate-${side}`, 60, 52, [
    johnnie(at(-171.4, 32), 11.8, 32, INK), name("schuco", [at(-178, 29.6), 27.4, 29.6, 6.6], INK, 0, 1), name("windows", [at(-178, 29.4), 35.8, 29.4, 2.6], INK),
    `<g transform="translate(${r2(at(-193.6, 12))} 39.4)" fill="none" stroke="${INK}"><ellipse cx="6" cy="2.7" rx="4.4" ry="2.5" stroke-width="0.5"/><path stroke-width="1" d="M4.9 1V4.4M7.1 1V4.4M4.9 2.7H7.1"/></g>`, name("hilton", [at(-191.4, 16.6), 45.4, 16.6, 4], INK),
  ].join("\n"));
}

// ---------- the grooved tyre's sidewall ----------
// A ring 66 across drawn in the 72 of the shared letters: POTENZA and BRIDGESTONE facing each other.
save("tyre-potenza", 72, 72, `${ringText("BRIDGESTONE", 26.4, 0, 0.5, "#e2e2dd", 2.4)}${ringText("POTENZA", 26.4, 180, 0.6, "#e2e2dd", 2.4)}`);
