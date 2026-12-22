// The SF71H's livery as artwork for the 3D view: node machines/ferrari-sf71h/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. The lines, panels and marks were read off photographs of 2018 by casting rays
// from their solved cameras onto the model (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit.
// The red, the grey band along the tub and the black foot are the bodywork's materials.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { curve } from "../../scripts/lib/body2004.mjs";
import { LETTERING } from "./lettering.mjs";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const RED = PAINT.paintred, GREY = PAINT.paintgrey, WHITE = "#f3f4f5", BLACK = "#17181b", YELLOW = "#f7d51d", GREEN = "#0a7a4b", STRIPE = "#b01a1e", FRAME = "#7d1518", FOOT = "#0c0d0f";
const name = (key, [x, y, w, h], fill, slant = 0, more = "") => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" ${more} d="${d}"/>`; };
const bare = (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)|<!DOCTYPE[^>]*>/g, "").replace(/\s(sodipodi|inkscape):[\w-]+="[^"]*"/g, "");
const flat = (colour) => (t) => bare(t).replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);
// Artwork by its own outline's box: [x, y, w], the height follows.
const mark = (key, box, more = (t) => t) => ([x, y, w, h], fill) => nest(key, box, [x, y, w, h ?? r2((w * box[3]) / box[2])], fill, (t) => flat(fill)(more(t)));
const paths = (keep) => (t) => { let i = -1; return t.replace(/<path[\s\S]*?\/>/g, (p) => (keep(++i) ? p : "")); };
const hublot = mark("hublot", [0, 23.6, 69.27, 13.5]), kaspersky = mark("kaspersky", [0, 0, 443, 97]), mahle = mark("mahle", [1, 1, 153, 32]), pirelli = mark("pirelli", [0, 0, 189, 41.667]);
const rayban = mark("rayban", [7.5, 6, 141.4, 74.2]), skf = mark("skf", [0, 0, 27.5, 6.63]), brembo = mark("brembo", [49, 0, 145, 45.2], paths((i) => i === 1));
const amd = mark("amd", [0, 0, 800, 190.8]), lenovo = mark("lenovo", [2.5, 1.3, 495, 102.5]), swisse = mark("swisse", [92.8, 45, 314.4, 89.1]);
const line = (pts, colour, width, more = "") => `<path fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" ${more} d="M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L")}"/>`;
// The tall block 5 of the fin: strokes in a box of 9.4 by 17.6.
const FIVE = "M8.9 1.45H1.75V8.7M1.75 9.9V8.9Q2.6 7.3 5 7.3Q7.7 7.3 7.7 10.2V13.3Q7.7 16.1 4.7 16.1Q1.75 16.1 1.75 13.3V11.5";
const five = ([x, y, h]) => `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2((h / 17.6) * 1000) / 1000})" fill="none"><path stroke="${BLACK}" stroke-width="3.5" stroke-linecap="square" stroke-opacity="0" d="${FIVE}"/><path stroke="#6d7076" stroke-width="3.9" d="${FIVE}"/><path stroke="${WHITE}" stroke-width="3.6" d="${FIVE}"/><path stroke="${BLACK}" stroke-width="2.9" d="${FIVE}"/></g>`;

// ---------- the fin ----------
// Seen from the side, x -45..-155 and z 108..58: white behind a line that falls to the foot, with a red and a green
// stripe that fade out ahead of the number's six-sided panel.
const CREST = [[-49.2, 105.4], [-57, 104.7], [-65.9, 102.3], [-77.1, 97.5], [-88.3, 92.2], [-99.5, 86.5], [-110.8, 80.1], [-118.7, 74.8], [-121.6, 72.3], [-128.1, 61.9]];
const REDTOP = [[[-66.4, 104.8], [-72.5, 101.9], [-82.6, 97.1], [-93.8, 91.4], [-105.1, 85.3], [-118.5, 77.6]], [[-70.1, 104.8], [-80.3, 100.1], [-93.8, 93.7], [-105.1, 87.6], [-120.6, 79.2]]];
const GREENS = [[[-73.8, 104.9], [-82.5, 100.8], [-93.8, 95.6], [-105, 90.3], [-125.6, 81.4]], [[-77.5, 104.9], [-88.1, 100.2], [-99.3, 95.3], [-112.2, 90], [-128.2, 84.2]]];
const HEX = [[-121.6, 72.3], [-127.7, 82.9], [-140.6, 82.9], [-140.6, 62.7], [-128, 62.7]];
for (const side of ["n", "f"]) {
  const X = (x) => (side === "n" ? -45 - x : x + 155), P = (pts) => pts.map(([x, z]) => [X(x), 108 - z]);
  const fade = (id, c, a, b) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(X(a))}" y1="0" x2="${r2(X(b))}" y2="0"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`;
  save(`livery-fin-${side}`, 110, 50, [
    `<defs>${fade("r", STRIPE, -108, -119)}${fade("g", GREEN, -116, -127)}</defs>`,
    area(P([...CREST, [-155, 61.9], [-155, 108], [-49.2, 108]]), WHITE),
    area(P([...REDTOP[0], ...[...REDTOP[1]].reverse()]), "url(#r)"), area(P([...GREENS[0], ...[...GREENS[1]].reverse()]), "url(#g)"),
    `<g stroke-linejoin="round">${area(P(HEX), WHITE).replace("/>", ` stroke="${FRAME}" stroke-width="0.62"/>`)}</g>`,
    five([Math.min(X(-128.9), X(-138.3)), 26.5, 17.6]),
    // The gurney's plate at the fin's end with its screws.
    line(P([[-151.8, 79.4], [-147.9, 75], [-147.9, 64.4], [-152, 64.2]]), "#8b8f96", 0.18), ...[[-150.3, 77], [-151.6, 76.2], [-148.7, 67.6], [-148.7, 65.5]].map((p) => { const [[x, y]] = P([p]); return `<circle cx="${r2(x)}" cy="${r2(y)}" r="0.32" fill="#3a3d42"/>`; }),
  ].join("\n"));
}

// ---------- the pod's foot ----------
// From the side, x 58..-150 and z 60..10: a grey stripe under the red that widens to the tail, black under it.
{
  const top = curve([[-150, 54.6], [-135, 53], [-120, 49], [-97, 43], [-70, 37.5], [-47, 33], [-21, 30.4], [2, 28.6], [25, 26.8], [47, 26.2], [58, 26]]);
  const wide = curve([[-150, 10], [-135, 10], [-120, 9.4], [-97, 8], [-72, 4], [-47, 2.3], [-21, 1.9], [58, 1.9]]);
  const xs = Array.from({ length: 105 }, (_, i) => 58 - i * 2), at = (f) => xs.map((x) => [58 - x, 60 - f(x)]);
  save("livery-pod", 208, 50, [
    `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="150" y1="0" x2="176" y2="0"><stop offset="0" stop-color="${GREY}"/><stop offset="1" stop-color="#c3c7cc"/></linearGradient></defs>`,
    area([...at((x) => top(x) - wide(x) + 0.2), [208, 50], [0, 50]], FOOT), area([...at(top), ...at((x) => top(x) - wide(x)).reverse()], "url(#g)"),
  ].join("\n"));
}

// ---------- the rear wing's endplates ----------
// x -175..-230 and z 96..21. Left and right carry the same marks, each reading the right way round.
const SHELL = [1, 1, 148, 137], shellRed = (t) => bare(t).replace(/#DA291C/gi, RED);
const shell = ([x, y, w], ring, colour = WHITE) => `${ring ? `<g transform="translate(${r2(x + w / 2)} ${r2(y + w * 0.4633)}) scale(1.13) translate(${r2(-x - w / 2)} ${r2(-y - w * 0.4633)})">${nest("shell", SHELL, [x, y, w, r2(w * 0.9257)], colour, flat(colour))}</g><g transform="translate(${r2(x + w / 2)} ${r2(y + w * 0.4633)}) scale(1.075) translate(${r2(-x - w / 2)} ${r2(-y - w * 0.4633)})">${nest("shell", SHELL, [x, y, w, r2(w * 0.9257)], RED, flat(RED))}</g>` : ""}${nest("shell", SHELL, [x, y, w, r2(w * 0.9257)], "", shellRed)}`;
// OMR's round sign and three bars into the R.
const omr = ([x, y, w], fill) => `<g transform="translate(${x} ${y}) scale(${r2((w / 30) * 1000) / 1000}) skewX(-8)"><circle cx="5.2" cy="5.2" r="4.3" fill="none" stroke="${fill}" stroke-width="1.8"/><path fill="${fill}" d="M5.2 2.3L7.6 6.6H2.8ZM11.6 0.1H13.8V10.3H11.6ZM15 0.1H17.2V10.3H15ZM18.4 0.1H20.6V10.3H18.4Z"/><path fill="none" stroke="${fill}" stroke-width="2" d="M21.6 1.1H26.4Q28.6 1.1 28.6 3.2T26.4 5.4H22.6L28.8 10"/></g>`;
for (const side of ["n", "f"]) {
  const N = side === "n", X = (x) => (N ? -175 - x : x + 230), start = (a, b) => r2(Math.min(X(a), X(b)));
  const low = (d) => [[-175, 52.6 + d], [-193, 54.6 + d], [-210, 56.4 + d], [-230, 58.4 + d]].map(([x, z]) => [X(x), 96 - z]);
  save(`livery-plate-${side}`, 55, 75, [
    area([...low(0), ...(N ? [[55, 75], [0, 75]] : [[0, 75], [55, 75]])], BLACK), area([...low(0), ...low(-1.7).reverse()], "#c9ccd0"),
    shell([start(-200.8, -207.2), 3.2, 6.4]),
    `<g transform="rotate(${N ? -3.5 : 3.5} ${r2(X(-206))} 12)">${name("vpower", [start(-189.6, -222.4), 9.6, 32.8, 5.2], WHITE)}</g>`,
    omr([start(-189.4, -206.6), 28.2, 17.2], WHITE), mahle([start(-181.6, -202.6), 34.6, 21], WHITE),
  ].join("\n"));
}

// ---------- marks ----------
const badge = (w) => {
  // The yellow shield under the Italian colours, with the horse and the two letters.
  const k = w / 20;
  return `<g transform="scale(${r2(k * 1000) / 1000})"><path fill="${WHITE}" d="M0.2 1.9Q10 -1.3 19.8 1.9V3.3Q10 0.1 0.2 3.3Z"/><path fill="${GREEN}" d="M0.2 1.9Q3.4 0.8 6.6 0.4V1.8Q3.4 2.2 0.2 3.3Z"/><path fill="${STRIPE}" d="M13.4 0.4Q16.6 0.8 19.8 1.9V3.3Q16.6 2.2 13.4 1.8Z"/><path fill="${BLACK}" d="M0.2 4.2Q10 0.8 19.8 4.2Q20.4 18.6 10 26.6Q-0.4 18.6 0.2 4.2Z"/><path fill="${YELLOW}" d="M0.6 4.5Q10 1.4 19.4 4.5Q19.8 18.3 10 26Q0.2 18.3 0.6 4.5Z"/>${nest("prancing-horse", [0, 0, 162, 224], [4.1, 4.3, 11.4, 15.8], BLACK)}${name("sf", [6.7, 20.4, 6.6, 2.7], BLACK)}</g>`;
};
save("shield", 20, 27, badge(20));
save("badge", 10, 12, `<path fill="${YELLOW}" d="M0.3 0.5H9.7Q9.9 8 5 11.6Q0.1 8 0.3 0.5Z"/>${nest("prancing-horse", [0, 0, 162, 224], [2.3, 1.2, 5.4, 7.6], BLACK)}`);
save("shell-pod", 36, 33.6, shell([2.6, 2.6, 30.8], true));
save("shell-small", 8, 7.6, shell([0.7, 0.7, 6.6], true, "#f6b400"));
save("ups-flat", 20, 23.8, nest("ups", [0, 0, 73.3, 87], [0.1, 0.05, 19.8, 23.6], "", (t) => bare(t).replace(/<path[^>]*#C86E14[^>]*>/g, "")));
save("rayban-shade", 66, 35, `<g transform="translate(0.75 0.4)">${rayban([0.3, 0.2, 64.4], BLACK)}</g>${rayban([0.3, 0.2, 64.4], WHITE)}`);
save("hublot-white", 27, 5.6, `<g stroke="${WHITE}" stroke-width="1.1">${hublot([0.25, 0.15, 26.5], WHITE)}</g>`);
save("lenovo-white", 26, 5.6, lenovo([0.1, 0.1, 25.8], WHITE));
save("e-ring", 12, 12, `<circle cx="6" cy="6" r="5.9" fill="${WHITE}"/><circle cx="6" cy="6" r="5.35" fill="none" stroke="${RED}" stroke-width="0.4"/>${name("e", [4, 2.4, 4.1, 7.2], RED, 0, `stroke="${RED}" stroke-width="0.7"`)}`);
save("oval", 7, 5, `<g transform="rotate(12 3.5 2.5)"><ellipse cx="3.5" cy="2.5" rx="2.9" ry="1.7" fill="${RED}" stroke="${YELLOW}" stroke-width="0.62"/><path stroke="${YELLOW}" stroke-width="0.18" d="M2.4 1.7L3 3.3M3.2 1.5L3.6 3.4M4 1.5L4.2 3.3M4.8 1.8L4.7 3"/></g>`);
// Alfa Romeo's four-leaf clover in its white triangle.
{ const leaf = "M0 0C-1.1 -0.8 -3 -1.8 -2.7 -3.3C-2.4 -4.5 -0.7 -4.4 0 -3.4C0.7 -4.4 2.4 -4.5 2.7 -3.3C3 -1.8 1.1 -0.8 0 0Z";
  save("clover", 19, 16, `<path fill="${WHITE}" stroke="${WHITE}" stroke-width="1.6" stroke-linejoin="round" d="M8.4 1.4L17.6 14.6H1.4Z"/><g transform="translate(9 9.9) scale(0.86)" fill="${GREEN}">${[45, 135, 225, 315].map((a) => `<path transform="rotate(${a})" d="${leaf}"/>`).join("")}<path fill="none" stroke="${GREEN}" stroke-width="0.5" d="M0 0Q0.4 2.6 2.2 4.4"/></g>`); }
save("singha", 17, 13, `<g transform="translate(3.6 -0.3) scale(0.86 0.76)"><path fill="${WHITE}" d="M3.1 1.5C4.4 0.3 6 0.6 6.3 2.2C7.4 3 7.2 4.2 6.8 5.2C8.2 5.2 9 5.8 9.3 6.8C10.6 6 9.6 4.6 8.8 3.8C8 2.6 9 1.2 10.4 1.6C11.4 2 11.2 3 10.4 2.9C9.6 2.6 9.4 3.2 9.9 3.8C11.4 5.4 11.2 7.2 9.8 8C10.2 9.2 10.8 10 10.9 11.2H8.6L8.2 9.2C7.2 9.6 6.4 9.6 5.8 9.4L6 11.2H3.4L4 10.4L3.8 8.4L2.2 9.4L1.2 8.4L3 7C2.6 6 2.6 5.2 2.8 4.6L1.3 4.3L1 3.2L2.4 2.8Z"/><path fill="none" stroke="${RED}" stroke-width="0.3" d="M4.6 2.4L5.2 2.6M3.4 4.2C4.4 4.6 5 5.6 4.8 7M6 5.4C5.6 6.4 5.8 7.6 6.6 8.2"/></g>${name("singha", [0.2, 9.4, 16.6, 3.1], WHITE)}`);
save("weichai-white", 36, 11.4, name("weichai", [0.8, 0.2, 34.6, 5.4], WHITE, -8) + name("weichaiZh", [9, 6.8, 17, 3.7], WHITE));
save("infor-white", 15.4, 5.6, name("infor", [0.2, 0.2, 15, 5.2], WHITE));
save("swisse-white", 18, 5.2, swisse([0.1, 0.05, 17.6], WHITE));
save("experis", 14, 4.4, name("experis", [0.1, 0.1, 13.6], WHITE));
save("skf-white", 12.6, 3.2, skf([0.1, 0.1, 12.3], WHITE));
save("marelli", 11, 5.8, `<g fill="none" stroke="${WHITE}" stroke-width="0.24"><path d="M0.4 2.9L5.4 0.2L10.6 2.9L5.6 5.6Z" stroke-opacity="0"/></g>${name("magneti", [1.6, 0.5, 8, 2.2], WHITE, -5)}${name("marelli", [1.4, 3, 8, 2.2], WHITE, -5)}<path fill="${WHITE}" d="M0.3 2.4L1.2 1.6V4.2L0.3 3.5ZM9.9 1.6L10.8 2.4V3.5L9.9 4.2Z"/>`);
save("ngk", 9.8, 5.8, name("ngk", [0.1, 0.1, 9.6, 4.2], WHITE) + name("plugs", [0.2, 4.7, 9.4, 0.95], WHITE));
save("brembo-white", 14, 4.6, brembo([0.1, 0.05, 13.8], WHITE));
save("kaspersky-white", 34, 7.6, kaspersky([0.1, 0.05, 33.8], WHITE));
save("amd-white", 20, 5, amd([0.1, 0.1, 19.8], WHITE));
save("mahle-white", 20, 4.4, mahle([0.1, 0.1, 19.8], WHITE));
save("pirelli-nose", 18, 4, `<rect width="18" height="4" fill="#f2b41c"/>${pirelli([2, 0.6, 14, 2.9], "#a3161a")}`);
save("number-5-nose", 27, 19, `<g stroke-linejoin="round"><path fill="${WHITE}" stroke="${WHITE}" stroke-width="2.4" d="M1.8 1.8H25.2L20.4 17.2H6.6Z"/></g>${name("five", [8.4, 3.2, 10.6, 13], BLACK, -8, `stroke="${BLACK}" stroke-width="0.3"`)}`);
save("thumb", 3.4, 17, `<rect width="3.4" height="3.6" fill="${WHITE}"/><rect width="1.13" height="3.6" fill="${GREEN}"/><rect x="2.27" width="1.13" height="3.6" fill="${STRIPE}"/><rect y="4" width="3.4" height="4.6" fill="${YELLOW}"/>${nest("prancing-horse", [0, 0, 162, 224], [0.3, 4.3, 2.8, 4], BLACK)}<rect y="9" width="3.4" height="8" fill="${WHITE}"/><path stroke="${BLACK}" stroke-width="0.4" d="M1 9V17M2.4 9V17"/>`);
save("vettel", 6, 1.2, name("vettel", [0.1, 0.1, 5.8], WHITE));
save("triangle", 4, 3.6, `<path fill="#f0b323" stroke="#8a6a1a" stroke-width="0.2" d="M2 0.2L3.8 3.4H0.2Z"/><path stroke="#222" stroke-width="0.4" d="M2 1.2V2.3M2 2.6V3"/>`);

// ---------- the slick's sidewall ----------
// Pirelli's P Zero in the yellow of the soft compound, as on the car in Austria.
const BAND = "#f2c81e", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const bar = (from, to) => `<path d="M${polar(28.4, from)}A28.4 28.4 0 0 1 ${polar(28.4, to)}" fill="none" stroke="${BAND}" stroke-width="2.6"/>`;
save("tyre-pzero", 72, 72, pirelli([22.4, 5.8, 27.2, 6.4], BAND) + ringText("P ZERO", 26.4, 180, 0.62, BAND, 2.8) + bar(38, 146) + bar(214, 322));
