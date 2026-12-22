// The BGP 001's livery as artwork for the 3D view: node machines/brawn-bgp001/livery.mjs writes the marks and panels
// that logos.json projects onto the bodywork. Sizes and places were read off the photographs through their solved
// cameras (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit. The white is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { curve } from "../../scripts/lib/body2004.mjs";
import { LETTERING } from "./lettering.mjs";
import { PAINT } from "./model.mjs";
import { SHAPE } from "./sculpt.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const FLUO = PAINT.paintfluo;
const INK = "#17181a";
const RED = "#d5202b";
const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);
// A name from lettering.mjs in the box [x, y, width], or with its height given too, stretched to it.
const name = (key, [x, y, w, h], fill) => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) translate(${-box[0]} ${-box[1]})" fill="${fill}" d="${d}"/>`; };

// ---------- the stripe ----------
// From the nose's tip along its shoulders to a point by the cockpit, then from the cockpit over the sidepod's top to the
// exhaust: fluorescent yellow-green between two black bands. Seen at 45 degrees from above: v = (z - y) / 1.414.
// upper black's top, yellow's top, yellow's foot, lower black's foot
const NOSE = {
  wb: curve([[80, 32.4], [100, 32.3], [127, 33.3], [155, 34.2], [176, 34.3], [192, 33.3], [206, 30.7], [222, 26.2], [237, 21], [249, 17], [258, 14.6], [266, 13]]),
  bf: curve([[80, 31.6], [100, 31.4], [127, 32.4], [155, 33.3], [178, 33], [191, 32], [206, 29], [221, 24.7], [236, 19.2], [248, 15.1], [258, 12.2], [266, 11]]),
  fb: curve([[80, 31.6], [92, 30.9], [101, 30.4], [114, 30], [127, 29.4], [150, 28], [167, 27], [180, 26.2], [196, 24.9], [207, 22.6], [218, 19.2], [228, 15.2], [237, 10.8], [243, 6], [248, -2], [250, -10], [266, -10]]),
  bw: curve([[80, 31.4], [101, 30.2], [114, 29.2], [130, 28], [155, 26.4], [170, 25.2], [178, 25], [190, 23.9], [204, 21], [215, 16.9], [223, 12.4], [229, 7], [234, -2], [236, -10], [266, -10]]),
};
const POD = {
  wb: curve([[-118, 29.4], [-103, 26.4], [-95, 22.4], [-88, 18.4], [-82, 15.4], [-76, 12.6], [-70, 10.6], [-62, 8.6], [-53, 7.4], [-40, 8.2], [-26, 8.8], [-12, 10.8], [0, 14], [11, 16.7], [23, 18.6], [30, 19.4], [38, 20.8], [41, 22.4], [44, 29], [60, 30], [70, 30.7], [84, 32.4], [130, 33.4]]),
  bf: curve([[-118, 22.6], [-104, 21.2], [-99, 20], [-93, 17.4], [-88, 14.8], [-82, 12.4], [-74, 9.8], [-65, 7.8], [-54, 7.1], [-40, 7.6], [-26, 8], [-12, 10], [0, 13.2], [11, 16], [20, 17.4], [30, 18.6], [38, 20], [41, 21.6], [44, 27.8], [60, 29], [73, 29.8], [80, 31.6]]),
  fb: curve([[-118, 13.6], [-105, 12.4], [-97, 8.4], [-90, 5.4], [-80, 3.6], [-68, 2.6], [-56, 2.8], [-45, 4], [-26, 6], [-12, 8.6], [0, 12.4], [11, 15.6], [20, 17.4], [30, 18.6]]),
  bw: curve([[-118, -5.6], [-110, -6.6], [-97, -10], [-88, -10.7], [-78, -11], [-68, -10.3], [-55, -8.8], [-45, -5.8], [-36, -3], [-26, 0], [-17, 3], [-6, 7.6], [3, 11.4], [12, 14.8], [23, 17], [30, 18], [38, 19.6], [41, 21.2], [44, 27.2], [60, 28.6], [73, 29.4], [80, 31.4]]),
};
const TOP = 40, LOW = -14;
const band = (x1, xs, up, down, fill) => area([...xs.map((x) => [x1 - x, TOP - up(x)]), ...[...xs].reverse().map((x) => [x1 - x, TOP - Math.min(down(x), up(x))])], fill);
{
  const xs = steps(80, 264, 1);
  save("livery-stripe-nose", 188, TOP - LOW, band(266, xs, NOSE.wb, NOSE.bw, INK) + band(266, xs, NOSE.bf, NOSE.fb, FLUO));
  // The yellow ends in a step at x = -107, where the bare black shell begins.
  const ps = steps(-117, 81, 1), fs = steps(-107, 23, 1);
  save("livery-stripe-pod", 202, TOP - LOW, band(83, ps, POD.wb, POD.bw, INK) + band(83, fs, POD.bf, POD.fb, FLUO));
}
save("livery-fluo", 20, 20, `<rect width="20" height="20" fill="${FLUO}"/>`);
// The nose's tip from ahead: y 17..-17 to the right, z 38..20 downwards; yellow under the black that rounds the white.
{
  const edge = curve([[0, 27.4], [4, 27.8], [7, 28.6], [10.5, 29.6], [12.7, 30.6], [13.6, 33], [14.6, 38], [17, 38]]), ys = steps(-17, 17, 0.5);
  save("livery-nose-tip", 34, 18, area([...ys.map((y) => [y + 17, 38 - edge(Math.abs(y))]), [34, 18], [0, 18]], FLUO));
  // From above: x 236..272 to the right, 34 across.
  const half = (pts) => [...pts.map(([x, y]) => [x - 236, 17 - y]), ...[...pts].reverse().slice(1).map(([x, y]) => [x - 236, 17 + y])];
  const outer = [[247, 13.4], [252, 13.4], [257, 12.8], [262.6, 11.1], [266.4, 8.4], [269.2, 5], [270.4, 0]], inner = [[247, 13.1], [254, 12.3], [259.5, 10.6], [263.6, 7.8], [266, 4.2], [266.7, 0]];
  save("livery-nose-rim", 36, 34, area([...half(outer), ...half(inner).reverse()], INK, 0.6));
}
// Behind the airbox's mouth: a black rim, then a yellow band. From the side, x -8..-20 to the right, z 106..76 downwards.
save("livery-airbox", 12, 30, `<rect x="0" y="0" width="2.8" height="27.2" fill="${INK}"/><rect x="2.8" y="0" width="3" height="27.2" fill="${FLUO}"/>`);
// The crest's end: black along the ridge, yellow under it. From the side, x -100..-154 to the right, z 100..50 downwards.
{
  const xs = steps(-152, -102, 1), ridge = SHAPE.cover.zt, b = curve([[-152, 3.4], [-130, 2.4], [-112, 1.2], [-102, 0.2]]), f = curve([[-152, 6.6], [-140, 5.4], [-125, 3.9], [-112, 2.2], [-102, 0.3]]);
  const strip = (up, down, fill) => area([...xs.map((x) => [-100 - x, 100 - ridge(x) + up(x)]), ...[...xs].reverse().map((x) => [-100 - x, 100 - ridge(x) + down(x)])], fill);
  save("livery-crest", 54, 50, strip(b, f, FLUO) + strip(() => -2, b, INK));
}

// ---------- marks ----------
save("brawn-gp", 61, 10.6, nest("brawn", [0, 0, 470, 78.2], [0.4, 0.4, 60, 9.9], null, (t) => t.replace(/#fff200/g, FLUO)));
save("virgin-red", 32, 28, nest("virgin", [0, 0, 120, 105], [0.3, 0.2, 31.4, 27.5], null));
const strokeless = (t) => t.replace(/stroke-width:1\.1019\d*/g, "");
save("bridgestone-nose", 10, 10.4, nest("bridgestone", [-2, -2, 124, 128], [0.2, 0.2, 9.6, 10], null, strokeless));
save("mig-panel", 31, 16, `${name("mig", [0.8, 0.6, 29, 9.2], INK)}${[11.6, 19.2].map((x) => `<rect x="${x}" y="2.6" width="0.14" height="5" fill="#9a9da0"/>`).join("")}${name("migfx", [0.8, 11, 29, 4.2], RED)}`);
save("mig-nose", 17, 5.8, `${name("mig", [0.4, 0.4, 16.2, 5], INK)}${[6.4, 10.6].map((x) => `<rect x="${x}" y="1.4" width="0.12" height="3" fill="#9a9da0"/>`).join("")}`);
// The mark beside it, drawn here: a red blade with a notched Swiss cross and a grey one within.
save("mig-mark", 13, 16.4, `<path fill="${RED}" d="M0.3 0.2Q5.4 0.9 8.9 3.4L9.6 4L9 4.9L9.7 5.4L9.2 6.1L10.5 7L11 6.2L11.6 6.6L12 5.9Q14 10.6 11.6 16H7.4Q9.6 9.8 7.6 5.6Q5.2 1.9 0.3 0.2Z"/><path fill="#55585c" d="M1.4 0.9Q5.2 2.6 6.9 6Q8.6 10.4 6.4 16H4.7Q7 10.4 5.4 6.2Q4.2 2.9 1.4 0.9Z"/>`);
save("number-22", 21, 11, (() => { const two = (x) => `<path transform="translate(${x} 0)" fill="${INK}" d="M0.5 3.9Q0.6 0.3 4.9 0.3Q9.2 0.3 9.2 3.4Q9.2 5.4 6.8 6.8L4.4 8.2H9.4V10.6H0.3Q0.3 7.6 3.2 6L5.3 4.8Q6.2 4.2 6.2 3.5Q6.2 2.5 4.9 2.5Q3.5 2.5 3.4 3.9Z"/>`; return two(0.4) + two(10.8); })());
// Henri Lloyd: laurel, crown and monogram drawn here over the name.
{
  const leaf = [];
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) for (const r of [2.55, 3.25]) { const a = (28 + i * 17.5) * (Math.PI / 180); leaf.push(`<ellipse cx="${r2(6.8 + s * r * Math.sin(a))}" cy="${r2(4.4 - r * Math.cos(a))}" rx="0.42" ry="0.17" transform="rotate(${r2(s * ((a * 180) / Math.PI + 90 + (r > 3 ? 24 : -24)))} ${r2(6.8 + s * r * Math.sin(a))} ${r2(4.4 - r * Math.cos(a))})"/>`); }
  save("henri-lloyd", 13.6, 11.4, `<g fill="${INK}">${leaf.join("")}<path d="M5.7 1L5.5 0.2L6.2 0.6L6.8 0L7.4 0.6L8.1 0.2L7.9 1Z"/><path d="M5.3 2.4H6V4H7.6V2.4H8.3V6H7.6V4.6H6V6H5.3Z"/><path d="M6.6 3H7V6.4H8.4V6.9H6.6Z"/></g>${name("henri", [0.3, 9.4, 13, 1.7], INK)}`);
}
// The fire extinguisher's red E in its ring, and the hatch on the mirrors' backs.
save("mark-e", 11, 6, `<g fill="none" stroke="${RED}" stroke-width="0.32"><ellipse cx="4.8" cy="3.5" rx="4.4" ry="2.2"/><path d="M6.4 1.2L10.6 0.3M7.6 1.6L10.6 0.3"/></g><path fill="${RED}" d="M3.4 2.1H6.2V2.7H4.3V3.2H5.9V3.8H4.3V4.3H6.2V4.9H3.4Z"/>`);
save("mirror-hatch", 15, 5.6, `<rect width="15" height="5.6" fill="${INK}"/>${steps(0, 5, 1).map((i) => `<path fill="#f0cc1c" d="M${r2(0.6 + i * 2.5)} 5V3L${r2(1.8 + i * 2.5)} 2.2V4.2Z"/>`).join("")}`);

// ---------- the wheels' painted discs, 30 across ----------
// The front ones carry a drawing of the forged wheel behind them, cut away at the lower front; the rear ones thin spokes.
{
  const P = (r, deg) => [15 + r * Math.cos((deg * Math.PI) / 180), 15 + r * Math.sin((deg * Math.PI) / 180)].map(r2).join(" ");
  const spokes = steps(0, 6, 1).map((i) => { const a = i * (360 / 7) + 12; return `<path fill="${INK}" d="M${P(5, a - 9)}Q${P(8.6, a - 4)} ${P(14.6, a - 13.4)}L${P(14.6, a - 11.6)}Q${P(9.6, a - 2)} ${P(8.4, a)}Q${P(9.6, a + 2)} ${P(14.6, a + 11.6)}L${P(14.6, a + 13.4)}Q${P(8.6, a + 4)} ${P(5, a + 9)}Z"/>`; }).join("");
  const rings = [12.4, 11.2].map((r) => `<circle cx="15" cy="15" r="${r}" fill="none" stroke="${INK}" stroke-width="0.12"/>`).join("");
  save("disc-front", 30, 30, `<circle cx="15" cy="15" r="14.7" fill="none" stroke="${INK}" stroke-width="0.7"/>${rings}${spokes}<circle cx="15" cy="15" r="5" fill="none" stroke="${INK}" stroke-width="0.9"/><path fill="#101113" d="M${P(14.8, 26)}A14.8 14.8 0 0 1 ${P(14.8, 118)}L${P(10.6, 98)}L${P(10.8, 44)}Z"/>${[36, 52, 68, 84, 100].map((a) => `<path stroke="#33363a" stroke-width="1.1" stroke-linecap="round" d="M${P(11.4, a)}L${P(13.4, a)}"/>`).join("")}`);
  save("disc-rear", 30, 30, `${steps(0, 13, 1).map((i) => `<path stroke="${INK}" stroke-width="0.34" d="M${P(5, i * (360 / 14))}L${P(14.6, i * (360 / 14))}"/>`).join("")}<circle cx="15" cy="15" r="14.6" fill="none" stroke="${INK}" stroke-width="0.4"/><circle cx="15" cy="15" r="5.3" fill="none" stroke="${INK}" stroke-width="1"/>`);
}

// ---------- the slick tyre's sidewall ----------
// A ring 66 across drawn in the 72 of the shared letters: POTENZA and BRIDGESTONE facing each other.
save("tyre-potenza", 72, 72, `${ringText("BRIDGESTONE", 26.4, 0, 0.5, "#e2e2dd", 2.4)}${ringText("POTENZA", 26.4, 180, 0.6, "#e2e2dd", 2.4)}`);
