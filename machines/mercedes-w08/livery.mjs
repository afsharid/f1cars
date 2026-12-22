// The W08 EQ Power+'s livery as artwork for the 3D view: node machines/mercedes-w08/livery.mjs writes the marks and panels
// that logos.json projects onto the bodywork. The lines and marks were read off photographs of 2017 through their solved
// cameras (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit. The silver is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { curve } from "../../scripts/lib/body2004.mjs";
import { cut } from "./aero3d.mjs";
import { LETTERING } from "./lettering.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const TEAL = "#00a19a", DEEP = "#006f6c", BLUE = "#1f8fd0", PALE = "#7fe3dc", WHITE = "#f4f5f4", INK = "#17181a", DARK = "#1a1c1f", RED = "#d8232a", BLACK = "#121315";
const steps = (a, b, d) => Array.from({ length: Math.round(Math.abs(b - a) / d) + 1 }, (_, i) => a + (b > a ? 1 : -1) * i * d);
const name = (key, [x, y, w, h], fill, slant = 0, more = "") => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" ${more} d="${d}"/>`; };
const bare = (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)|<!DOCTYPE[^>]*>/g, "").replace(/\s(sodipodi|inkscape):[\w-]+="[^"]*"/g, "");
const flat = (colour) => (t) => bare(t).replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);
// Artwork by its own outline's box: [x, y, w], the height follows.
const mark = (key, box) => ([x, y, w], fill) => nest(key, box, [x, y, w, r2((w * box[3]) / box[2])], fill, flat(fill));
const petronas = mark("petronas-word", [0, 105.5, 164, 24.1]), star = mark("mercedes-star", [0, 0, 1000, 1000]), pirelli = mark("pirelli", [0, 0, 189, 41.667]);
const amg = mark("amg", [14, 13, 600, 61]), boss = mark("boss", [3, 3, 851, 313]), eq = mark("eq", [0, 0, 670.9, 302.5]), epson = mark("epson", [-468.24, 4.7, 1048, 252.24]), qualcomm = mark("qualcomm", [0, 0, 490, 111.07]);
const drop = ([x, y, w]) => nest("petronas-drop", [33, -2, 100, 101], [x, y, w, w * 1.01], "", bare);
const grad = (id, [x1, y1, x2, y2], stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;
// A soft field that thickens downwards between two lines: `n` layers, each a little lower, share the last one's opacity.
const ramp = (at, xs, from, to, foot, colour, n = 14, a = 0.24) => Array.from({ length: n }, (_, k) => { const t = k / (n - 1), z = (x) => from(x) + (to(x) - from(x)) * t; return area([...xs.map((x) => at(x, z(x))), ...[...xs].reverse().map((x) => at(x, foot))], colour).replace("<path ", `<path fill-opacity="${a}" `); }).join("");
// A light stroke that follows the field from share t0 to share t1 of its height, tapered at both ends.
const stroke = (at, [x0, x1], upper, lower, t0, t1, w, colour, alpha) => { const xs = steps(x0, x1, 2), mid = (x) => { const s = (x - x0) / (x1 - x0), t = t0 + (t1 - t0) * s * s * (3 - 2 * s); return upper(x) + (lower(x) - upper(x)) * t; }, half = (x) => (w / 2) * Math.sin(Math.PI * Math.min(0.99, Math.max(0.01, (x - x0) / (x1 - x0)))) ** 0.6; return area([...xs.map((x) => at(x, mid(x) + half(x))), ...[...xs].reverse().map((x) => at(x, mid(x) - half(x)))], colour).replace("<path ", `<path fill-opacity="${alpha}" `); };
const mixed = (f, g, t) => (x) => f(x) + (g(x) - f(x)) * t;

// ---------- the nose's and tub's flank ----------
// From the side: x 330..30, z 80..10 downwards. Silver melts into teal, teal into black underneath.
const nU = curve([[30, 44], [60, 46], [80, 48.6], [93, 52], [101, 55.4], [117, 58.2], [133, 60], [166, 61.6], [182, 62.4], [200, 60.8], [215, 57], [237, 49.6], [253, 43.8], [268, 38], [284, 32.4], [300, 27], [312, 22]]);
const nL = curve([[30, 26], [60, 28], [86, 34], [101, 37], [117, 39.5], [150, 42], [182, 43], [210, 44], [237, 41.4], [253, 36], [268, 30], [284, 24.6], [300, 20], [312, 17]]);
const pU = curve([[-62, 31.6], [-45, 34], [-30, 38.4], [-15, 42], [0, 44], [20, 46.6], [50, 49.6], [65, 50.4], [85, 52], [102, 53.4], [125, 53]]);
const pL = curve([[-62, 31.4], [-45, 31.4], [-25, 31], [-13, 29.6], [3, 26.6], [19, 25.6], [35, 26.4], [51, 29], [65, 27], [85, 26], [102, 26], [125, 27]]);
const pK = curve([[-135, 37], [-94, 36.4], [-75, 35.4], [-49, 33.6], [-25, 32], [-13, 30], [3, 27], [19, 26], [35, 26.4], [51, 28], [65, 24], [85, 21], [125, 20]]);
for (const side of ["n", "f"]) {
  const N = side === "n";
  { const at = (x, z) => [N ? 330 - x : x - 30, 80 - z], xs = steps(30, 312, 3);
    save(`livery-nose-${side}`, 300, 70, `${ramp(at, xs, nU, mixed(nU, nL, 0.6), 10, TEAL, 18, 0.17)}${ramp(at, xs, mixed(nU, nL, 0.4), mixed(nU, nL, 0.8), 10, DEEP, 10, 0.12)}${ramp(at, xs, mixed(nU, nL, 0.66), mixed(nU, nL, 1.06), 10, BLACK, 14, 0.26)}
${[[[70, 180], 0.28, 0.4, 2.6, PALE, 0.3], [[40, 130], 0.48, 0.56, 2.2, PALE, 0.3], [[120, 270], 0.42, 0.46, 1.8, PALE, 0.28], [[44, 160], 0.62, 0.68, 1.8, BLUE, 0.4], [[66, 200], 0.2, 0.34, 0.8, PALE, 0.5], [[62, 170], 0.34, 0.5, 0.6, PALE, 0.6], [[80, 230], 0.44, 0.4, 0.9, PALE, 0.4], [[62, 150], 0.5, 0.62, 0.9, BLUE, 0.7], [[100, 262], 0.56, 0.5, 0.7, PALE, 0.35], [[70, 190], 0.66, 0.6, 0.6, BLUE, 0.6], [[180, 300], 0.3, 0.46, 0.7, PALE, 0.4], [[190, 292], 0.52, 0.62, 0.6, BLUE, 0.4]].map((s) => stroke(at, s[0], nU, nL, ...s.slice(1))).join("")}`); }
  // The pod, the arch and the vanes ahead of it: x 125..-135, z 75..5. The name runs over the arch and the pod.
  { const at = (x, z) => [N ? 125 - x : x + 135, 75 - z], xs = steps(-62, 125, 3), all = steps(-135, 125, 4), X = (x) => at(x, 0)[0];
    save(`livery-pod-${side}`, 260, 70, `<defs>${grad("m", [X(-60), 0, X(-12), 0], [[0, "#000"], [0.45, "#777"], [1, "#fff"]])}<mask id="k"><rect width="260" height="70" fill="url(#m)"/></mask></defs>
${ramp(at, all, (x) => pK(x) + 4, (x) => pK(x) - 2.5, 5, BLACK, 16, 0.26)}
<g mask="url(#k)">${ramp(at, xs, pU, mixed(pU, pL, 0.55), 5, TEAL, 18, 0.17)}${ramp(at, xs, mixed(pU, pL, 0.45), mixed(pU, pL, 0.85), 5, DEEP, 10, 0.12)}
${[[[-40, 60], 0.36, 0.3, 2.4, PALE, 0.3], [[-20, 80], 0.56, 0.6, 2, PALE, 0.3], [[-30, 70], 0.76, 0.76, 1.8, BLUE, 0.4], [[-52, 90], 0.3, 0.2, 0.7, PALE, 0.55], [[-46, 124], 0.45, 0.42, 0.9, PALE, 0.5], [[-40, 80], 0.6, 0.56, 0.6, PALE, 0.55], [[-30, 124], 0.7, 0.66, 0.9, BLUE, 0.75], [[-20, 124], 0.8, 0.8, 0.6, PALE, 0.4], [[-10, 110], 0.9, 0.9, 0.8, BLUE, 0.6]].map((s) => stroke(at, s[0], pU, pL, ...s.slice(1))).join("")}</g>
${ramp(at, all, (x) => pK(x) + 2.4, (x) => pK(x) - 2.6, 5, BLACK, 14, 0.28)}
<g transform="rotate(${N ? -1.6 : 1.6} ${X(47)} 31)">${petronas([N ? X(84.4) : X(7.4), 75 - 49.2, 77], WHITE)}</g>`); }
}
// The two vanes ahead of the arch: teal on their outer faces only, with the same streaks.
for (const side of ["n", "f"]) save(`livery-vane-${side}`, 40, 32, `<rect width="40" height="32" fill="${TEAL}"/>${[[1, 2.4, PALE, 0.35], [5.4, 0.7, PALE, 0.7], [9.6, 2.6, DEEP, 0.6], [12.4, 0.6, PALE, 0.7], [15.4, 1.8, PALE, 0.35], [18.6, 1.2, BLUE, 0.7], [21.4, 0.6, PALE, 0.7], [24.4, 1.6, BLUE, 0.6], [27, 3, DEEP, 0.7], [29.4, 0.6, PALE, 0.5]].map(([y, w, c, a], i) => { const q = i % 2 ? 1.6 : -1; return `<path d="M0 ${side === "n" ? y + q : y}C14 ${y + q * 0.8} 26 ${y - 0.4} 40 ${side === "n" ? y : y + q}" fill="none" stroke="${c}" stroke-opacity="${a}" stroke-width="${w}"/>`; }).join("")}`);
// The bare panel round the exhaust on the pod's tail, seen from 45 degrees above: x -60..-140, (z - y) / 1.414 from 34 to -26.
save("livery-tail", 80, 60, `<path fill="#25241f" d="M7 18.4C16 14.6 34 10.6 57 8L80 2V60H48C40 54 36.6 44 34.6 34.6C32 29.6 28 26.2 21 24C14 22 9 20.6 7 18.4Z"/>`);

// ---------- the dark flank of the cover ----------
// From the side: x 48..-108, z 104..54: black round the headrest, fading behind the star; the shoulder below stays silver.
{ const at = (x, z) => [48 - x, 104 - z], ring = [[46, 68.8], [46, 82], [34, 86], [16, 88.4], [0, 90.4], [-20, 91], [-36, 88], [-50, 82], [-66, 74.6], [-84, 67.4], [-98, 61.6], [-90, 59.4], [-66, 60.6], [-46, 64], [-28, 67.4], [-10, 69.4], [10, 69]];
  save("livery-dark", 156, 50, `<defs><filter id="b" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.2 1.6"/></filter>${grad("g", [30, 0, 146, 0], [[0, DARK], [0.6, DARK, 0.97], [0.85, "#2b2f34", 0.88], [1, "#4a4e54", 0.4]])}</defs><g filter="url(#b)">${area(ring.map((p) => at(...p)), "url(#g)", 3)}</g>`); }

// ---------- the fin ----------
// From the side: x -96..-148 to the rear, z 105..75: the Union flag, faded toward the front and its foot.
{ const W = 46, H = 27, bar = (c, w, d) => `<path stroke="${c}" stroke-width="${w}" fill="none" d="${d}"/>`, X1 = `M0 0L${W} ${H}M${W} 0L0 ${H}`, C = `M${W / 2} 0V${H}M0 ${H / 2}H${W}`;
  save("livery-flag", 52, 30, `<defs>${grad("f", [21, 25, 41, 7], [[0, "#000"], [0.45, "#777"], [1, "#fff"]])}<mask id="k"><rect width="52" height="30" fill="url(#f)"/></mask><clipPath id="c"><rect width="${W}" height="${H}"/></clipPath></defs><g mask="url(#k)"><g transform="translate(19 -7) rotate(9)"><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="#3a4670"/>${bar("#efe9df", 5.4, X1)}${bar("#c0452f", 1.9, X1)}${bar("#efe9df", 9, C)}${bar("#c4422c", 5.4, C)}</g></g></g>`); }
save("number-44", 25, 18, name("four", [0.6, 0.5, 23.4, 17], RED, -4, `stroke="#5a1216" stroke-width="0.12"`));
save("number-44-nose", 20, 13, name("four", [0.6, 0.2, 18.6, 12.4], "#df3a34", -8));

// ---------- the wings ----------
// The front wing's half from above: y 22..84 to the right, x 265..340 downwards. Silver, teal, a blue edge at the carbon.
save("livery-wing", 62, 75, `<defs>${grad("g", [18, 0, 45.4, 0], [[0, TEAL, 0], [0.35, "#35bdb6", 0.85], [0.5, "#8fe6df"], [0.62, TEAL], [0.86, "#008f8c"], [1, BLUE]])}</defs><rect x="18" width="27.2" height="75" fill="url(#g)"/>${[[29, 0.5, PALE, 0.8], [33.6, 0.8, PALE, 0.5], [38, 0.4, WHITE, 0.6], [41.6, 0.7, BLUE, 0.8], [43.6, 0.4, PALE, 0.8]].map(([x, w, c, a]) => `<path d="M${x - 1.6} 0C${x + 1} 22 ${x + 0.4} 48 ${x - 1} 75" fill="none" stroke="${c}" stroke-opacity="${a}" stroke-width="${w}"/>`).join("")}`);
// The two names on its upper flaps, seen from 45 degrees ahead: y 28..58 to the right, (z - x) / 1.414 upwards from -212 to -180.
{ const v = (i, y) => { const [x, z] = cut(i, y); return -180 - (z - x) / Math.SQRT2; };
  const line = (i, y0, y1, lift) => { const s = (v(i, y1) - v(i, y0)) / (y1 - y0); return [v(i, y0) + lift, s]; };
  const put = (side, [top, s], y0, art) => (side === "n" ? `<g transform="matrix(1 ${r2(s)} 0 1 ${y0 - 28} ${r2(top)})">${art}</g>` : `<g transform="matrix(1 ${r2(-s)} 0 1 ${r2(30 - (y0 - 28) - 15)} ${r2(top + s * 15)})">${art}</g>`);
  for (const side of ["n", "f"]) save(`syntium-wing-${side}`, 30, 32, put(side, line(3, 36, 51, -7), 36, petronas([0, 0, 15], INK)) + put(side, line(3, 36, 51, -4.45), 36, name("syntium", [0, 0, 15, 3.2], INK))); }
// The rear wing from above, y -46.6..46.6 across: teal ends with blue streaks on the main plane.
save("livery-main", 94, 30, `<defs>${grad("g", [0, 0, 94, 0], [[0, BLUE], [0.05, "#0a8fa6"], [0.1, TEAL], [0.24, TEAL], [0.36, TEAL, 0], [0.64, TEAL, 0], [0.76, TEAL], [0.9, TEAL], [0.95, "#0a8fa6"], [1, BLUE]])}</defs><rect width="94" height="30" fill="url(#g)"/>${[4, 7.4, 13, 17, 21].flatMap((x, i) => [x, 94 - x].map((q) => `<path d="M${q} 0L${q + (q < 47 ? 2.4 : -2.4)} 30" stroke="${i % 2 ? BLUE : PALE}" stroke-opacity="0.7" stroke-width="${[0.8, 0.5, 0.6, 1, 0.5][i]}"/>`)).join("")}`);
save("livery-flap", 94, 20, `<defs>${grad("g", [0, 0, 94, 0], [[0, "#0b6d8e"], [0.1, "#00938e"], [0.5, TEAL], [0.9, "#00938e"], [1, "#0b6d8e"]])}</defs><rect width="94" height="20" fill="url(#g)"/>${[3, 8, 86, 91].map((x) => `<path d="M${x} 0V20" stroke="${PALE}" stroke-opacity="0.5" stroke-width="0.6"/>`).join("")}${petronas([11, 4.7, 72], WHITE)}`);
save("panel-flap", 94, 20, `<rect width="94" height="20" fill="#4b4f54"/>`);
save("epson-white", 34, 8.4, epson([0.3, 0.1, 33.2], WHITE));
save("plate-in", 24, 30, `${drop([5.4, 0.2, 13.4])}${petronas([0.6, 19, 22.8], WHITE)}`);

// ---------- marks ----------
save("star-nose", 15.4, 15.4, `<circle cx="7.7" cy="7.7" r="7.6" fill="#5b6167" fill-opacity="0.35"/>${star([0.6, 0.6, 14.2], WHITE)}<circle cx="7.7" cy="7.7" r="7.45" fill="none" stroke="#4d5358" stroke-width="0.25"/>`);
save("star-white", 12, 12, star([0.1, 0.1, 11.8], WHITE));
save("amg-eq", 26, 8.6, `${amg([0.2, 0.2, 25.4], WHITE)}${eq([3.4, 4.6, 7.8], "#29b1ea")}${name("power", [12, 5, 13.4], WHITE)}`);
save("petronas-primax", 26, 9.4, `${petronas([3.4, 0.2, 21.8], INK)}${name("primax", [1, 4.8, 24, 4.2], INK, -8)}`);
save("boss-white", 17, 6.4, boss([0.2, 0.1, 16.6], WHITE));
save("deck", 24, 22, `${drop([5.8, 0, 12.4])}${petronas([0.4, 17.6, 23.2], INK)}`);
save("syntium", 24, 10.6, `${petronas([0.4, 0.2, 23.2], INK)}${name("syntium", [0.6, 4.2, 22.8, 6.1], INK)}`);
save("pirelli-black", 17.4, 4, pirelli([0.1, 0.1, 17.2], INK));
save("qualcomm-black", 18, 4.2, qualcomm([0.1, 0.1, 17.8], INK));
save("ring-e", 11, 11, `<circle cx="5.5" cy="5.5" r="4.9" fill="none" stroke="${RED}" stroke-width="0.5"/>${name("e", [3.6, 2.9, 3.8], RED)}`);
save("ring-n", 6, 6, `<circle cx="3" cy="3" r="2.7" fill="#e2504c"/>`);
for (const [key, X] of [["mirror", (x) => x], ["mirror-f", (x, w = 0) => 15 - x - w]]) save(key, 15, 6.4, `<defs>${grad("g", [X(3), 0, X(8), 0], [[0, TEAL, 0], [1, TEAL]])}</defs><rect width="15" height="6.4" fill="url(#g)"/>${petronas([X(7, 6.6), 1.5, 6.6], WHITE)}${name("syntium", [X(7.2, 6.2), 3, 6.2, 1.5], WHITE)}`);
save("mirror-end", 12, 7, `<rect width="12" height="7" fill="${TEAL}"/>${petronas([3, 2, 6], WHITE)}${name("syntium", [3.1, 3.2, 5.8, 1.4], WHITE)}`);

// ---------- the slick's sidewall ----------
// Pirelli's P Zero in the red of the supersoft compound, as on the car in Malaysia.
const BAND = "#d9202b", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const bar = (from, to, r = 28.4, w = 2.6) => `<path d="M${polar(r, from)}A${r} ${r} 0 0 1 ${polar(r, to)}" fill="none" stroke="${BAND}" stroke-width="${w}"/>`;
save("tyre-pzero", 72, 72, nest("pirelli", [0, 0, 189, 41.667], [22.4, 5.8, 27.2, 6.4], BAND, flat(BAND)) + ringText("P ZERO", 26.4, 180, 0.62, BAND, 2.8) + bar(38, 146) + bar(214, 322));
