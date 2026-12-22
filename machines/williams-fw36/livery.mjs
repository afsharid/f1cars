// The FW36's livery as artwork for the 3D view: node machines/williams-fw36/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. The Martini stripes' edges, and the marks' sizes and places, were read off
// photographs of 2014 through their solved cameras (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit.
// The white is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { curve } from "../../scripts/lib/body2004.mjs";
import { LETTERING } from "./lettering.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester((name) => read(name).replace(/<!DOCTYPE[^>]*\[[\s\S]*?\]>/, "").replace(/\sxmlns(:xlink)?="&\w+;"/g, ""));
const NAVY = "#14265a", LIGHT = "#86cdea", RED = "#e2303a", BALL = "#df2f2a", GOLD = "#c9a052", INK = "#17213f", WHITE = "#eef0f4", BLACK = "#1c1d21";
const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);
const name = (key, [x, y, w, h], fill, slant = 0) => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" d="${d}"/>`; };
const flat = (colour) => (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/g, "").replace(/\s(sodipodi|inkscape):[\w-]+="[^"]*"/g, "").replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);
// Artwork by its own outline's box: [x, y, w], the height follows.
const mark = (key, box) => ([x, y, w], fill) => nest(key, box, [x, y, w, (w * box[3]) / box[2]], fill, flat(fill));
const experian = mark("experian", [35.4, 35.4, 1016, 281.4]), randstad = mark("randstad", [35.3, 35.3, 919.5, 136.7]), oris = mark("oris", [0, 0, 857, 226]);
const pirelli = mark("pirelli", [0, 0, 189, 41.667]), genworth = mark("genworth", [1.6, 1.7, 168.2, 41.7]), benz = mark("mercedes-benz", [0, 0, 274.8, 31.6]), petrobras = mark("petrobras", [131, 33, 369, 40]);

// Martini's name alone, letter by letter from the mark.
const LETTERS = [...read("martini").matchAll(/<path fill="#FFFFFF" d="([^"]+)"/g)].map(([, d]) => ({ d: d.replace(/\s+/g, " "), x: +d.match(/^M([\d.]+)/)[1] }));
const martini = ([x, y, w], fill) => `<g transform="translate(${x} ${y}) scale(${r2((w / 479) * 1e4) / 1e4}) translate(-33.5 -83.9)" fill="${fill}">${LETTERS.map(({ d }) => `<path d="${d}"/>`).join("")}</g>`;

// ---------- the Martini stripes ----------
// Navy, light blue, navy, light blue, navy, red, and back again: eleven stripes between twelve edges. `edges` gives the
// four measured ones (the band's top, the red's two, the band's bottom); the thin ones lie between at fixed shares.
const COLOURS = [NAVY, LIGHT, NAVY, LIGHT, NAVY, RED, NAVY, LIGHT, NAVY, LIGHT, NAVY];
const SHARES = [[0.177, 0.43, 0.544, 0.797], [0.182, 0.44, 0.56, 0.82]];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// Four lines of points of the same length become the eleven stripes.
const band = (T, R, S, B) => {
  const between = (P, Q, t) => P.map((p, i) => mix(p, Q[i], t));
  const lines = [T, ...SHARES[0].map((t) => between(T, R, t)), R, S, ...SHARES[1].map((t) => between(S, B, t)), B];
  return COLOURS.map((colour, i) => area([...lines[i], ...[...lines[i + 1]].reverse()], colour)).join("\n");
};
// A measured line, resampled into n + 1 points at even shares of its length.
const spread = (points, n = 120) => {
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const X = curve(at.map((s, i) => [s, points[i][0]])), Y = curve(at.map((s, i) => [s, points[i][1]]));
  return steps(0, n, 1).map((i) => { const s = (at.at(-1) * i) / n; return [X(s), Y(s)]; });
};
const R2 = Math.SQRT2, v = (list) => list.map(([x, y, z]) => [x, (z - y) / R2]);

// Along the cockpit's rim, the tub and the nose, seen at 45 degrees from above: x and v = (z - |y|) / 1.414.
const RIM = {
  T: v([[-2, 21, 76], [13.6, 21, 75.5], [28.6, 21.5, 75.2], [43, 20.5, 75], [50.6, 19.8, 74.7], [58, 20.8, 73.8], [65, 22.2, 72], [71, 21.8, 69.8], [79, 19, 66.4], [89.3, 17.3, 65.8], [100.4, 16.8, 66.9], [108.2, 17, 68], [121.2, 17.2, 68.5], [133.4, 16.4, 68.6], [145.3, 15.4, 68.4]]),
  R: v([[-2, 22.9, 75.6], [13.7, 22.8, 74.8], [28.7, 22.9, 74.6], [43.5, 22.7, 74.3], [50.7, 22.4, 74], [58, 23.3, 73.2], [65, 25, 71.7], [71, 24.4, 69.3], [79.6, 20.4, 65.5], [90, 18.9, 65.6], [101.4, 18.7, 66.8], [108.8, 18.6, 67.6], [121.5, 18.6, 67.8], [133.6, 17.6, 67.8], [145.5, 16.5, 67.6]]),
  S: v([[-2, 25.2, 74.8], [13.7, 24.4, 73.7], [28.7, 24.3, 73.6], [43.5, 24.3, 73.4], [50.8, 24.6, 73], [58, 25.4, 72.7], [65, 26.8, 71.4], [71, 26, 69], [79.9, 21.4, 65], [90.4, 19.8, 65.3], [101.8, 19.8, 66.4], [109, 19.6, 67.1], [121.6, 19.3, 67.3], [133.7, 18.3, 67.2], [145.5, 17, 67]]),
  B: v([[-2, 28.6, 72.6], [14.2, 28.6, 72.5], [28.9, 27.3, 72.9], [43.6, 26.6, 72.7], [51, 27, 72.5], [58, 27.8, 72.2], [65, 29.4, 71], [71, 28.2, 68.4], [80.2, 23.2, 64.6], [91.2, 21.9, 64.7], [102.3, 21.6, 65.7], [109.3, 21.1, 66.2], [121.6, 20.2, 66.3], [133.6, 19.1, 66.1], [145.3, 17.8, 65.7]]),
};
const NOSE = {
  T: v([[133.4, 16.4, 68.6], [145.3, 15.4, 68.4], [158, 14.7, 68], [170, 14.3, 67.4], [181.5, 13.9, 66.7], [192, 13.9, 65.5], [204, 14.2, 63.4], [215.6, 14.4, 61], [226.4, 14.9, 57.5], [237, 15.4, 53.4], [247.5, 15.6, 48.3], [256, 15.6, 42.7], [264, 14.7, 35.2], [268.6, 14.8, 30.7], [272, 14.2, 25.4], [274.8, 12.9, 19.7], [277, 12.2, 12]]),
  R: v([[133.6, 17.6, 67.8], [145.5, 16.5, 67.6], [158, 15.5, 67.2], [170, 15.1, 66.5], [181, 14.6, 65.8], [192, 14.6, 64.5], [204, 14.9, 62.3], [215, 15.1, 59.6], [226, 15.4, 55.7], [236, 15.6, 50.7], [245.7, 15.6, 45.1], [252.2, 15.6, 39.4], [259.4, 15.4, 31.4], [261.5, 15, 26.9], [263.2, 14.1, 20.1], [264.6, 13.7, 16.7], [265.6, 13.4, 11.4]]),
  S: v([[133.7, 18.3, 67.2], [145.5, 17, 67], [158, 16, 66.5], [170, 15.5, 65.7], [181, 15.1, 64.9], [192, 15.1, 63.2], [204, 15.3, 60.9], [215, 15.4, 58], [225, 15.4, 53.1], [234.6, 15.6, 47.3], [241.6, 15.6, 41.6], [248, 15.6, 37], [255, 15.7, 32.2], [257.6, 15.4, 27.3], [258.8, 14.8, 20.8], [259.2, 14.3, 17.6], [259.6, 13.6, 11]]),
  B: v([[133.6, 19.1, 66.1], [145, 17.8, 65.7], [158, 16.8, 65], [170, 16.1, 64.2], [181, 15.6, 63.3], [191.5, 15.5, 61.5], [203, 15.5, 58.9], [214, 15.4, 55.6], [224, 15.4, 50.1], [233, 15.5, 43.6], [237, 14.6, 39.5], [242, 15.2, 35], [247.4, 15.2, 29.5], [249.2, 15, 24], [250.2, 14.6, 19], [250.6, 14.2, 15], [250.8, 13.6, 10.4]]),
};
for (const [key, L, x0, v0, w, h] of [["livery-nose", NOSE, 278, 42, 146, 46], ["livery-rim", RIM, 144, 42, 146, 22]])
  save(key, w, h, band(...["T", "R", "S", "B"].map((k) => spread(L[k]).map(([x, y]) => [x0 - x, v0 - y]))));

// ---------- the engine cover ----------
// From the side: x 6..-152 to the right (mirrored for the right side), z 96..56 downwards. The band opens behind the inlet:
// the upper stripes sweep up over the fin's crest, the lower ones run level to its tail.
const px = (list) => list.map(([a, b]) => [-29.2 - (a - 700) * 0.0838, 75.3 - (b - 500) * 0.08]);
const front = (a, b, c) => [[8, a], [-11.5, b], [-29.2, c]];
const EDGES = [
  [...front(75.6, 75.4, 75.2), ...px([[800, 479], [900, 459], [1000, 433], [1140, 388], [1355, 290], [1500, 220]])],
  [...front(75.51, 75.24, 74.9), ...px([[800, 485], [900, 467], [1040, 431], [1170, 398], [1395, 303], [1540, 238]])],
  [...front(75.38, 75.01, 74.47), ...px([[800, 492], [900, 478], [1060, 441], [1190, 411], [1455, 325], [1600, 270]])],
  [...front(75.33, 74.91, 74.28), ...px([[800, 496], [900, 484], [1080, 449], [1200, 421], [1480, 338], [1640, 284]])],
  [...front(75.2, 74.68, 73.85), ...px([[800, 505], [900, 494], [1100, 466], [1220, 443], [1555, 360], [1720, 312]])],
  [...front(75.1, 74.5, 73.5), ...px([[800, 517], [900, 506], [1100, 485], [1290, 461], [1610, 387], [1800, 338]])],
  [...front(74.25, 73.4, 71.6), ...px([[900, 547], [1200, 526], [1420, 498], [1560, 487], [1700, 476], [1810, 460], [1960, 436], [2200, 400]])],
  [...front(73.88, 72.89, 70.91), ...px([[900, 562], [1200, 546], [1420, 519], [1560, 507], [1700, 500], [1900, 490], [2060, 484], [2220, 482]])],
  [...front(73.35, 72.17, 69.93), ...px([[900, 583], [1200, 577], [1420, 562], [1700, 555], [1900, 553], [2060, 552], [2220, 552]])],
  [...front(73.1, 71.83, 69.47), ...px([[900, 591], [1200, 588], [1420, 575], [1700, 575], [1900, 576], [2060, 577], [2220, 578]])],
  [...front(72.57, 71.1, 68.48), ...px([[900, 608], [1200, 616], [1420, 619], [1610, 620], [1700, 640], [2060, 650], [2220, 654]])],
  [...front(72.2, 70.6, 67.8), ...px([[900, 632], [1000, 642], [1300, 659], [1500, 662], [1610, 662], [2060, 690], [2220, 696]])],
];
// The ball and bar across it: a red disc in a gold ring, a leaning black bar that rises to the rear, the name in white.
const bar = (X, side) => {
  const s = side === "n" ? 1 : -1, top = (x) => 74.9 + ((-30.9 - x) / 55.9) * 3.3, foot = (x) => 68.2 + ((-32.8 - x) / 56) * -0.7;
  const q = [[-30.9, top(-30.9)], [-86.6, top(-86.6)], [-88.9, foot(-88.9)], [-33.2, foot(-33.2)]];
  const at = ([x, z]) => [X(x), 96 - z];
  const ring = (e) => `<ellipse cx="${r2(X(-61.2))}" cy="${r2(96 - 74.1)}" rx="${12.1 + e}" ry="${10.3 + e}"`;
  const poly = q.map(at), edge = area(poly, BLACK).replace("/>", ` stroke="${GOLD}" stroke-width="1.35" stroke-linejoin="miter"/>`);
  // The letters of the mark one by one, each at the bar's height where it stands.
  const k = 52.4 / 537.6, x0 = 3.86;
  const word = LETTERS.map(({ d, x }) => {
    const u = side === "n" ? -33.2 - (x + 25 - x0) * k : -86.4 + (x + 25 - x0) * k, t = 96 - top(u), b = 96 - foot(u), h = (b - t) / 112.7, slope = side === "n" ? -0.026 : 0.026, lean = 0.23 * s * h;
    const e = X(u) - k * (x + 25) - lean * 120, f = (t + b) / 2 - slope * (x + 25) * k - h * 120;
    return `<path fill="${WHITE}" transform="matrix(${[k, slope * k, lean, h, e, f].map((n) => Math.round(n * 1e4) / 1e4).join(" ")})" d="${d}"/>`;
  }).join("");
  return `${ring(0.45)} fill="${GOLD}"/>${ring(-0.35)} fill="${BALL}"/>${edge}${word}`;
};
for (const side of ["n", "f"]) {
  const X = (x) => (side === "n" ? 6 - x : x + 152);
  const lines = EDGES.map((e) => spread(e).map(([x, z]) => [X(x), 96 - z]));
  save(`livery-cover-${side}`, 158, 40, `${COLOURS.map((c, i) => area([...lines[i], ...[...lines[i + 1]].reverse()], c)).join("\n")}\n${bar(X, side)}`);
}

// ---------- marks ----------
// Banco do Brasil's two interlocked arrows and its name.
const bb = ([x, y, w], fill) => `<g transform="translate(${x} ${y}) scale(${w / 10})" fill="none" stroke="${fill}" stroke-width="1.35" stroke-linejoin="miter"><path d="M0.5 3.7L4.6 0.9L8.7 3.8L3.6 7.6"/><path d="M9.5 6.3L5.4 9.1L1.3 6.2L6.4 2.4"/><path stroke-width="0.9" d="M8.6 1.4L10 0.2M1.4 8.6L0 9.8"/></g>`;
save("banco", 50, 6.6, bb([0.4, 0.3, 6], INK) + name("banco", [8.2, 1.1, 41, 4.4], INK, -5));
save("banco-mark", 9, 9, bb([0.4, 0.4, 8.2], INK));
save("experian-navy", 36, 10, experian([0.2, 0.1, 35.4], INK));
save("experian-nose", 17, 4.8, experian([0.1, 0.1, 16.8], INK));
save("br", 11, 10.4, `<path fill="${INK}" d="M0.2 0.1H10.8V2.6H0.2ZM0.2 3.7H10.8V10.3H0.2Z"/>${nest("petrobras", [7, 38, 84, 42], [1.1, 4.4, 8.8, 4.4], WHITE, (t) => flat(WHITE)(t.replace(/<path[^>]*fill="#(008542|fdc82f)"[^>]*>/g, "")))}`);
save("petrobras-navy", 37, 4.4, petrobras([0.2, 0.2, 36.6], INK));
save("randstad-navy", 40, 6.2, randstad([0.2, 0.1, 39.6], INK));
save("oris-nose", 20, 7.6, oris([0.4, 0.2, 19.2], INK) + name("swiss", [4.4, 5.75, 15, 1.7], INK));
save("pirelli-nose", 20, 4.6, pirelli([0.2, 0.1, 19.6], INK));
save("nineteen-nose", 8, 5.6, name("nineteen", [0.2, 0.2, 7.6, 5.2], INK));
save("nineteen", 16, 12.4, name("nineteen", [0.2, 0.2, 15.4, 12], INK));
save("w-nose", 6.4, 5.4, `<path fill="none" stroke="${INK}" stroke-width="1" d="M0.7 0.4L2 4.6L3.2 1L4.4 4.6L5.7 0.4"/>`);
save("vsg", 16.4, 12.6, `<g transform="scale(0.1143)" fill="none" stroke="${INK}"><path fill="${INK}" stroke="none" d="M2 27H15L29 58L50 21H56L31 72H25Z"/><path stroke-width="8" d="M80 33C70 28 55 32 58 43C61 52 79 50 78 60C77 70 60 70 52 64"/><circle cx="112" cy="45" r="21" stroke-width="9"/><path fill="${INK}" stroke="none" d="M85 8C110 -6 143 10 141 46C139 82 110 107 77 102C108 99 130 76 131 46C132 18 112 4 85 8Z"/></g>`);
save("e-ring", 11, 11, `<circle cx="5.5" cy="5.5" r="5.1" fill="none" stroke="${RED}" stroke-width="0.22"/>${name("e", [3.5, 2.1, 4.2, 6.8], RED)}`);
save("mercedes-engine", 38, 9.6, name("powered", [0.3, 0.2, 20, 3.6], INK) + benz([0.2, 5.1, 37.2], INK));
save("martini-top", 26, 11, `<circle cx="13" cy="5.5" r="4.9" fill="${BALL}"/><path fill="${BLACK}" d="M1.4 3.4H25.4L24.6 7.6H0.6Z"/>${martini([3.2, 4, 19.6], WHITE)}`);
save("tag", 9, 1.9, `<path fill="${BLACK}" d="M0.4 0.1H9L8.6 1.8H0Z"/>${martini([1, 0.42, 7], WHITE)}`);
save("kemppi", 32, 7.4, `<circle cx="3.7" cy="3.7" r="3.6" fill="${WHITE}"/><path fill="${BLACK}" d="M1.1 3.1C1.8 1.1 5.6 1.1 6.3 3.1L5.5 3.1C5 2.1 2.4 2.1 1.9 3.1Z"/><path fill="none" stroke="${BLACK}" stroke-width="0.55" stroke-linejoin="round" d="M2.1 3.3H5.3L3.7 6.2Z"/>${name("kemppi", [8.4, 1.3, 23.2, 5.2], WHITE)}`);
save("genworth-white", 44, 11, `<g stroke="${WHITE}" stroke-width="0.9">${genworth([0.2, 0.05, 43.4], WHITE)}</g>`);
save("wipak-white", 37, 6.8, `<path fill="${WHITE}" d="M0.2 0.4H3.2L6 6.4H3.2ZM3.7 0.4H6.7L9.1 6.4H6.4ZM7.2 0.4H10.2L9.9 5.6Z"/>${name("wipak", [12, 0.5, 24.6, 5.9], WHITE)}`);
save("esquire-white", 28, 9, name("esquire", [0.4, 0.3, 27, 8.4], WHITE));
save("hatch-white", 16, 3, name("hatch", [0.3, 0.2, 15.2, 2.6], WHITE, -8));
save("mirror-url", 14, 2, name("url", [0.2, 0.2, 13.6, 1.5], INK));
save("triangle", 4, 3.6, `<path fill="#f0b323" stroke="#8a6a1a" stroke-width="0.2" d="M2 0.2L3.8 3.4H0.2Z"/><path stroke="#222" stroke-width="0.4" d="M2 1.2V2.3M2 2.6V3"/>`);
// The rear wing from above: the stripes run fore and aft right across the main plane; the flap carries the name.
const half = [[0, RED], [6.9, NAVY], [11, LIGHT], [17, NAVY], [18.8, LIGHT], [25, NAVY], [30.5, WHITE], [37.5, WHITE]];
const span = half.slice(0, -1).flatMap(([a, c], i) => { const w = half[i + 1][0] - a + 0.04; return [[37.5 + a, w, c], [37.5 - half[i + 1][0], w, c]]; });
save("wing-stripes", 75, 60, span.map(([x, w, c]) => `<rect x="${r2(x)}" width="${r2(w)}" height="60" fill="${c}"/>`).join(""));
save("martini-wing", 68, 10.8, martini([0.6, 0.3, 66.8], "#9fc6e6"));

// ---------- the slick's sidewall ----------
// Pirelli's P Zero in the white of the medium compound, as in the photographs of Silverstone and Monza.
const BAND = "#e9e9e6", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const arc = (from, to, r = 28.4, w = 2.6, c = BAND) => `<path d="M${polar(r, from)}A${r} ${r} 0 0 1 ${polar(r, to)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
save("tyre-pzero", 72, 72, nest("pirelli", [0, 0, 189, 41.667], [22.4, 5.8, 27.2, 6.4], BAND, flat(BAND)) + ringText("P ZERO", 26.4, 180, 0.62, BAND, 2.8) + arc(38, 137) + arc(223, 322) + arc(138, 145, 28.4, 4, "#e23b2a") + arc(215, 222, 28.4, 4, "#e23b2a"));
