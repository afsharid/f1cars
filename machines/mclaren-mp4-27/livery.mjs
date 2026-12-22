// The MP4-27's livery as artwork for the 3D view: node machines/mclaren-mp4-27/livery.mjs writes the marks and panels
// that logos.json projects onto the bodywork. Sizes and places were read off the photographs through their solved
// cameras (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit. The silver is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { curve } from "../../scripts/lib/body2004.mjs";
import { LETTERING } from "./lettering.mjs";
import { LETTERING as LETTERING23 } from "../mclaren-mp4-23/lettering.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const RED = "#e8201c"; // Vodafone's "rocket red"
const WHITE = "#f4f4f1";
const INK = "#17181a";
const SILVER = "#c9ced3";
const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);
// A name from lettering.mjs in the box [x, y, width], or with its height given too, stretched to it.
const name = (key, [x, y, w, h], fill, slant = 0, bold = 0) => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}"${bold ? ` stroke="${fill}" stroke-width="${bold}" stroke-linejoin="round"` : ""} d="${d}"/>`; };
const flat = (colour) => (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/g, "").replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);

const bare = (fill) => (t) => t.replace(/<path[^>]*style="fill:#fee102"[^>]*>/, "").replace(/<path[^>]*style="fill:none[^>]*>/, "").replace(/fill:#[0-9a-f]+/g, `fill:${fill}`);

// ---------- Vodafone ----------
const paths = read("vodafone").match(/<path[\s\S]*?\/>/g);
const speech = (cx, cy, r, fill = RED) => `<g transform="translate(${cx} ${cy}) scale(${r2((r / 114) * 1000) / 1000}) translate(-254 -101)">${paths[2].replace(/fill="[^"]*"/, `fill="${fill}"`)}</g>`;
const vodafone = ([x, y, w, h], fill, edge, weight = 0) => { const s = w / 500, v = h ? h / 93 : s; const g = (extra) => paths.slice(3).map((p) => p.replace(/fill="[^"]*"/, extra)).join(""); return `<g transform="translate(${x} ${y}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) translate(0 -264)">${edge ? `<g transform="translate(${weight / s / 2} ${weight / s / 2})">${g(`fill="${edge}" stroke="${edge}" stroke-width="${r2(weight / s)}" stroke-linejoin="round"`)}</g>` : ""}${g(`fill="${fill}"`)}</g>`; };
const speechAt = (w, h, cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r2(r * 1.05)}" fill="${INK}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${WHITE}"/>${speech(cx + r * 0.04, cy, r * 0.98)}`;
save("vodafone-red", 52, 11, vodafone([1, 1, 50], RED));
save("vodafone-nose", 68, 14.4, vodafone([1, 1, 65.6, 12.2], RED, INK, 0.9));
save("vodafone-white", 52, 14, vodafone([1, 1, 50, 11.6], WHITE));
save("vodafone-disc", 24, 24, speechAt(24, 24, 12, 12, 11.2));

// ---------- the painted fields ----------
// The sidepod's flank from the side: x 64..-92 to the right, z 68..12 downwards. The red field in its dark outline, the
// disc with Vodafone's speech mark, silver on red, and the name behind it.
const top = curve([[-82, 25], [-66.5, 26.8], [-54.6, 27.8], [-43, 29.7], [-32, 33.7], [-21.5, 40], [-13.8, 44.7], [-3.5, 50], [6.6, 54.8], [14, 57.4], [24, 59], [34, 59.8], [41, 59.6], [46, 58.6], [50, 56.6], [54.4, 52.4], [57, 46]]);
const low = curve([[-82, 24.6], [-72.6, 23.9], [-57, 22.3], [-42, 21.1], [-27.5, 20.6], [-13, 21.2], [0, 21.7], [14, 22], [27, 22.3], [40, 23.3], [48, 25.2], [53, 28.6], [56, 34], [57, 40]]);
const xs = [...steps(-82, 56, 1), 57], field = [...xs.map((x) => [x, top(x)]), ...[...xs].reverse().map((x) => [x, low(x)])];
for (const side of ["n", "f"]) {
  const at = (points) => points.map(([x, z]) => [side === "n" ? 64 - x : x + 92, 68 - z]), X = (x, w = 0) => (side === "n" ? 64 - x : x - w + 92);
  save(`livery-flank-${side}`, 156, 56, [
    `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round">${area(at(field), INK)}</g>`, area(at(field), RED),
    `<circle cx="${X(38)}" cy="25" r="16.4" fill="${INK}"/><circle cx="${X(38)}" cy="25" r="15.8" fill="${SILVER}"/>`, speech(X(38) + 0.6, 24.6, 15.4),
    vodafone([side === "n" ? 40.6 : 54.4, 31.6, 61, 9.8], SILVER, INK, 0.9),
  ].join("\n"));
}

// The red band along the nose's edges, thinning to the cockpit: seen at 45 degrees from above, (z - y) / 1.414 upwards
// from 10 to 50, x 290..96 to the right.
const up45 = curve([[96, 30.6], [102, 31.7], [112.8, 32.9], [123.5, 33.8], [134, 34.5], [156, 34.8], [178, 34.4], [195, 32.8], [206, 30.9], [217, 29.3], [228, 28], [240, 26], [251, 24], [262, 22.8], [268, 22.6], [273, 23.4], [278.5, 25.6], [281, 29], [283, 48]]);
const low45 = curve([[96, 30.4], [102, 31.3], [112.8, 31.8], [123.5, 32.4], [134, 33], [156, 33.4], [178, 32.6], [195, 30.4], [206, 27.8], [217, 25.9], [228, 24.4], [240, 22.2], [251, 20.6], [262, 19.2], [267, 17], [270, 11], [290, 10.5]]);
const nx = steps(96, 283, 1), E45 = (points) => points.map(([x, v]) => [290 - x, 50 - v]);
save("livery-band", 194, 40, area(E45([...nx.map((x) => [x, up45(x)]), [290, 49], ...steps(96, 290, 1).reverse().map((x) => [x, low45(x)])]), RED));
save("livery-red", 40, 40, `<rect width="40" height="40" fill="${RED}"/>`);

// ---------- marks ----------
const one = (x, y, s, fill, ink) => `<rect x="${x}" y="${y}" width="${r2(8.4 * s)}" height="${r2(9 * s)}" fill="${fill}"/><path fill="${ink}" transform="translate(${x} ${y}) scale(${s})" d="M3 2.6L5 1.3H6V6.7H7V7.9H2.6V6.7H4V3.2L3 3.7Z"/>`;
const mobil = ([x, y, w, h]) => nest("mobil", [0, 0, 300, 91.5], [x, y, w, h], INK, flat(INK));
save("mobil-1", 50, 11, `${mobil([0.4, 0.5, 35, 10.6])}<g transform="translate(39.2 0.6)">${one(0, 0, 1.1, INK, SILVER)}</g>`);
save("mobil-1-nose", 14, 10, `${mobil([1, 0.4, 12, 3.8])}<g transform="translate(4.7 4.8)">${one(0, 0, 0.55, INK, SILVER)}</g>`);
const star = (x, y, s, fill) => nest("mercedes-star", [0, 0, 1000, 1000], [x, y, s, s], fill, flat(fill));
save("mercedes-benz", 62, 9.4, `${star(0.3, 0.2, 9, INK)}${nest("mercedes", [0, 208, 415, 48], [11.4, 1.8, 50, 6.2], INK, flat(INK))}`);
save("star-nose", 12, 12, `<g transform="translate(0.3 0.3)">${star(0.4, 0.4, 11, INK)}</g>${star(0.4, 0.4, 11, WHITE)}`);
save("pirelli-black", 80, 21, nest("pirelli", [0, 0, 800, 208.6], [0, 0, 80, 20.9], "", bare(INK)));
save("number-3", 11, 14, `${name("three", [1, 0.9, 9.4, 12.6], INK)}${name("three", [0.5, 0.5, 9.4, 12.6], RED)}`);
save("ring-e", 12, 8, `<ellipse cx="6" cy="4" rx="5.4" ry="3.4" fill="none" stroke="${RED}" stroke-width="0.8"/><path d="M7.4 2.3H4.8V5.7H7.4M4.8 4H7" fill="none" stroke="${RED}" stroke-width="0.8"/>`);
// The driver's name with a small Union flag, over BOSS's panel.
save("boss-button", 17, 9.8, `<rect x="0.2" y="0.3" width="2.6" height="1.5" fill="#1d2f6f"/><path d="M0.2 0.3L2.8 1.8M2.8 0.3L0.2 1.8" stroke="${WHITE}" stroke-width="0.32"/><path d="M0.2 1.05H2.8M1.5 0.3V1.8" stroke="${WHITE}" stroke-width="0.6"/><path d="M0.2 1.05H2.8M1.5 0.3V1.8" stroke="${RED}" stroke-width="0.34"/>${name("button", [3.4, 0.3, 12.6, 1.6], INK)}<rect y="2.4" width="17" height="7.4" fill="${INK}"/>${nest("boss", [0, 0, 857, 319], [1, 3, 15, 6.2], WHITE, flat(WHITE))}`);
save("mclaren-com", 26, 3, `${name("mclaren", [0.4, 0.4, 16, 2.1], INK)}<circle cx="17.7" cy="1.5" r="0.62" fill="${INK}"/>${name("com", [19, 0.4, 6.6, 2.1], INK)}`);
save("triangle", 6, 5.4, `<path d="M3 0.3L5.8 5.1H0.2Z" fill="#f2d21a" stroke="${INK}" stroke-width="0.25"/><path d="M3.3 1.6L2.3 3.3H3.5L2.7 4.6" fill="none" stroke="${INK}" stroke-width="0.4"/>`);
// Johnnie Walker in two lines, with a small striding figure drawn here.
const J = LETTERING23;
const walker = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${fill}" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="1.5" d="M5.2 0.9H6.8M5.9 3V7"/><path stroke-width="1.1" d="M4.4 2.1H7.8M5.9 7L3.4 9.6L1.2 11.8L0.6 11M6 7L8 9.4L9.8 11.6H10.8M5.8 4L8.4 5.6M8.6 5L6.8 11.4M5.6 4.2L3.4 6.4"/></g>`;
const from23 = (key, [x, y, w, h]) => `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2((w / J[key].box[2]) * 1000) / 1000} ${r2((h / J[key].box[3]) * 1000) / 1000}) translate(${-J[key].box[0]} ${-J[key].box[1]})" fill="${INK}" d="${J[key].d}"/>`;
save("johnnie-walker-mirror", 13, 5.6, `${from23("johnnie", [0.6, 0.5, 9.1, 2])}${from23("walker", [0.6, 3.1, 9.1, 2])}${walker(10.3, 1.5, 0.2, INK)}`);
// Lucozade with its double arrowhead; white on the wing, black on the endplates.
const arrow = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M0 0C5 1.2 8.6 3 11 5.4C8 8.4 4 10.8 -3 13C1 10.4 4.4 8 6 5.6C5.2 3.6 3 1.6 0 0Z"/>`;
const lucozade = (w, h, fill) => `${name("lucozade", [0.3, h * 0.1, w * 0.84, h * 0.8], fill)}${arrow(r2(w * 0.86), 0.2, r2(((h - 0.4) / 13) * 1000) / 1000, fill)}`;
save("lucozade-wing", 66, 20, `<g transform="translate(1.1 0.5)">${name("lucozade", [0.5, 1, 62, 17.6], INK, 0, 0.3)}</g>${name("lucozade", [0.5, 0.6, 62, 17.6], WHITE, 0, 0.3)}`);

// The rear wing's endplate, x -150..-218 across and z 104..14 down, drawn for each side: the bare carbon foot with its two
// bright strakes, and the marks. The reaching figure is this site's own simplified drawing.
for (const side of ["n", "f"]) {
  const at = (x, w = 0) => (side === "n" ? -150 - x : x - w + 218), P = (points) => points.map(([x, z]) => [at(x), 104 - z]);
  const strake = (x0, z0, x1, z1) => { const [[a, b], [c, d]] = P([[x0, z0], [x1, z1]]); return `<path d="M${a} ${b}Q${r2(a + (c - a) * 0.42)} ${r2(b + (d - b) * 0.36)} ${c} ${d}" fill="none" stroke="${SILVER}" stroke-width="1.5"/>`; };
  const flip = side === "n" ? "" : ' transform="translate(16 0) scale(-1 1)"';
  save(`livery-rearplate-${side}`, 68, 90, [
    area(P([[-186.4, 38.6], [-192, 40.2], [-198, 42], [-203, 43.6], [-218, 46.4], [-218, 14], [-196, 14], [-190, 28]]), "#1c1d20"), strake(-191.4, 40, -201.2, 15), strake(-201, 42.6, -208.4, 15),
    `<g transform="translate(${at(-179, 37)} 15)">${lucozade(37, 6, INK)}</g>`,
    `<g transform="translate(${r2(at(-177.6, 11.6))} 30)">${name("three", [0.6, 0.6, 11, 13.6], INK)}${name("three", [0, 0, 11, 13.6], RED)}</g>`,
    `<g transform="translate(${at(-197.6, 16)} 33.4)" fill="${INK}"><path d="M5.6 0.2C6.4 1.2 7.2 1.5 8 1.5S9.6 1.2 10.4 0.2V3.6C9.6 2.6 8.8 2.3 8 2.3S6.4 2.6 5.6 3.6Z"/>${name("hilton", [3.4, 5.2, 9.2, 2.3], INK)}${name("hhonors", [0.2, 8.3, 15.6, 2.7], INK)}</g>`,
    `<g transform="translate(${at(-196.4, 17)} 46.4)"><g${flip} fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.4" cy="1.8" r="1" fill="${INK}" stroke="none"/><path stroke-width="1.9" d="M5 4.2L7.6 5.2"/><path stroke-width="1" d="M7.6 4.6L11 3.8L14.6 0.6L16 0.8M4.6 4.2L2.2 6.4M6.4 5.6L3 7.4L0.4 7.4"/></g>${name("akzo", [0.2, 8.4, 16.6, 2.7], INK)}</g>`,
  ].join("\n"));
}

// ---------- the slick's sidewall ----------
// Pirelli's P Zero in the pale band of the harder compounds.
const PALE = "#dcd9c8", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const bar = (from, to, r = 28.4, w = 2.6) => `<path d="M${polar(r, from)}A${r} ${r} 0 0 1 ${polar(r, to)}" fill="none" stroke="${PALE}" stroke-width="${w}"/>`;
save("tyre-pzero", 72, 72, nest("pirelli", [0, 0, 800, 208.6], [24, 6.4, 24, 6.3], "", bare(PALE)) + ringText("P ZERO", 26.4, 180, 0.62, PALE, 2.8) + bar(38, 146) + bar(214, 322));
