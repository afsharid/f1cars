// The F1-75's livery as artwork for the 3D view: node machines/ferrari-f1-75/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. The panels, the number and the marks were read off photographs of 2022 by casting
// rays from their solved cameras onto the model (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit.
// The red and the bare black carbon are the bodywork's materials.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { LETTERING } from "./lettering.mjs";
import { OUTLINES } from "./outlines.mjs";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const RED = PAINT.paintred, WHITE = "#f1f2f3", BLACK = "#121318", YELLOW = "#f5cf1c", ORANGE = "#f7a11d", GREEN = "#0b8a4a", STRIPE = "#d3222c", GREY = "#a7abb0";
const put = ({ box, d }, [x, y, w, h], fill, slant = 0, more = "") => { const s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1e4) / 1e4} ${r2(v * 1e4) / 1e4}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" ${more} d="${d}"/>`; };
const name = (key, ...rest) => put(LETTERING[key], ...rest);
const outline = (key, at, fill, more = "") => put(OUTLINES[key], at, fill, 0, `fill-rule="evenodd" ${more}`);
const bare = (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)|<!DOCTYPE[^>]*>/g, "").replace(/\s(sodipodi|inkscape):[\w-]+="[^"]*"/g, "");
const flat = (colour) => (t) => bare(t).replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);
// Artwork by its own outline's box: [x, y, w], the height follows.
const mark = (key, box) => ([x, y, w, h], fill) => nest(key, box, [x, y, w, h ?? r2((w * box[3]) / box[2])], fill, flat(fill));
const ceva = mark("ceva", [0, 0, 103.4, 21.2]), rayban = mark("rayban", [40, 30, 700, 362]), aws = mark("aws", [0, 0, 304, 182]), mahle = mark("mahle", [1, 1, 153, 32]);
const pirelli = mark("pirelli", [0, 0, 189, 41.667]), skf = mark("skf", [0, 0, 27.5, 6.63]), brembo = mark("brembo", [148, 0, 352, 120]), palantir = mark("palantir", [0, 0, 83, 20]), mille = mark("richardmille", [0, 0, 360, 28]), vista = mark("vistajet", [0, 0, 1280, 236]);

// ---------- Shell's scallop: orange and red in a white line ----------
const SHELL = [1, 1, 148, 137], shellRed = (t) => bare(t).replace(/#DA291C/gi, RED);
const shell = ([x, y, w], ring, colour = ORANGE) => { const at = [x, y, w, r2(w * 0.9257)], c = [r2(x + w / 2), r2(y + w * 0.4633)], big = (k, fill) => `<g transform="translate(${c}) scale(${k}) translate(${-c[0]} ${-c[1]})">${nest("shell", SHELL, at, fill, flat(fill))}</g>`;
  return `${ring ? big(1.12, WHITE) + big(1.06, RED) : ""}${nest("shell", SHELL, at, "", (t) => shellRed(t).replace(/#(ffd500|ffc600|fbce07|ffcd00|ffd100)/gi, colour))}`; };

// ---------- Velas: a bar over an open triangle, and the word with its barless A ----------
const velasV = ([x, y, w], c) => `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2((w / 13) * 1e4) / 1e4})"><path fill="${c}" d="M0 0H13L11.9 1.9H1.1Z"/><path fill="${c}" fill-rule="evenodd" d="M1.8 2.9H11.2L6.5 11ZM4.7 4.6L6.5 7.7L8.3 4.6Z"/></g>`;
// 38.6 wide on a height of 7.
const velas = ([x, y, w, h], c) => `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2((w / 37.9) * 1e4) / 1e4} ${r2(((h ?? (w / 37.9) * 7.2) / 7.2) * 1e4) / 1e4})">${name("velasWord", [0, 0.1, 22.04], c)}<g transform="rotate(180 26.6 3.6)">${name("velasV", [22.6, 0.1, 7.94], c)}</g>${name("velasS", [31.8, 0, 6.06], c)}</g>`;
const santander = ([x, y, w, h], c, slope = 0) => `<g transform="rotate(${slope} ${x} ${y})">${outline("santander", [x, y, w, h], c)}</g>`;

// ---------- the engine cover ----------
// Seen from the side, x -5..-80 and z 106..81: black behind the airbox, its front edge slanted, fading into the red toward
// the tail, over a strip in the Italian colours.
for (const side of ["n", "f"]) {
  const X = (x) => (side === "n" ? -5 - x : x + 80), P = (pts) => pts.map(([x, z]) => [X(x), 106 - z]);
  const strip = (a, b, c) => area(P([[a - 0.9, 84.6], [b - 0.9, 84.6], [b, 82.2], [a, 82.2]]), c);
  save(`livery-cover-${side}`, 75, 25, [
    `<defs><linearGradient id="k" gradientUnits="userSpaceOnUse" x1="${X(-33)}" y1="6" x2="${X(-73)}" y2="${side === "n" ? 1 : 1}"><stop offset="0" stop-color="#17181d"/><stop offset="0.45" stop-color="#17181d" stop-opacity="0.72"/><stop offset="1" stop-color="#17181d" stop-opacity="0"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="0.62" stop-color="#fff"/><stop offset="1" stop-color="#777"/></linearGradient><mask id="m"><rect width="75" height="21.6" fill="url(#s)"/></mask></defs>`,
    `<g mask="url(#m)">${area(P([[-20.5, 106], [-15.6, 101.6], [-13.4, 97.6], [-12.6, 91], [-8.2, 84.6], [-80, 84.6], [-80, 106]]), "url(#k)")}</g>`,
    side === "n" ? strip(-7.4, -19.6, GREEN) + strip(-19.6, -32.8, WHITE) + strip(-32.8, -44, STRIPE) : strip(-32, -44, GREEN) + strip(-18.8, -32, WHITE) + strip(-7.4, -18.8, STRIPE),
  ].join("\n"));
}
save("number-16", 33.9, 18.2, `${outline("n16", [0.3, 0.3, 33.3], BLACK)}${outline("n16line", [0.3, 0.3, 33.3], WHITE)}`);
save("mark-75", 15.9, 14.2, outline("n75", [0.3, 0.3, 15.26], WHITE));
save("santander-cover", 65, 13, `<g transform="rotate(5 5.9 5.8)">${outline("flame", [0.3, 0.2, 11.4, 9.2], WHITE)}</g>${outline("santander", [12.6, 3.4, 50.9], WHITE)}`);
save("e-ring", 12, 12, `<circle cx="6" cy="6" r="5.6" fill="none" stroke="${WHITE}" stroke-width="0.46"/>${name("e", [3.9, 2.4, 4.6, 7.2], RED, -8, `stroke="${WHITE}" stroke-width="0.5"`)}`);
save("radiobook", 9.2, 9.6, outline("rbook", [0.6, 0.2, 7.9], WHITE) + name("radiobook", [0.2, 8.5, 8.6, 0.8], WHITE));
save("oval", 11, 4, `<g transform="rotate(12 5.5 2)"><ellipse cx="5.5" cy="2" rx="4.9" ry="1.25" fill="${ORANGE}" stroke="${WHITE}" stroke-width="0.24"/><path stroke="${RED}" stroke-width="0.2" d="M3 1.4L4.6 2.9M4.4 1.1L5.1 2.9M5.8 1L5.8 2.9M7.2 1.2L6.5 2.9"/></g>`);
save("leclerc", 7.6, 1.2, name("leclerc", [0.1, 0.1, 7.4, 1], WHITE, -10));
save("triangle", 3, 2.7, `<path fill="${YELLOW}" stroke="#7a6416" stroke-width="0.14" d="M1.5 0.15L2.85 2.55H0.15Z"/><path stroke="#222" stroke-width="0.3" d="M1.5 0.95V1.8M1.5 2V2.3"/>`);
save("aws-white", 14, 8.4, aws([0.1, 0.05, 13.8], WHITE));
save("rayban-white", 60, 31, rayban([0.2, 0.1, 59.6], WHITE));
save("rayban-small", 9, 4.7, rayban([0.05, 0.05, 8.9], WHITE));

// ---------- the sidepod and its foot ----------
save("shell-pod", 38, 35.4, shell([2.6, 2.5, 32.8], true));
save("ceva-white", 34.4, 7.3, ceva([0.2, 0.1, 34], WHITE));
save("vista-white", 22.6, 4.4, `<g stroke="${WHITE}" stroke-width="0.4">${vista([0.1, 0.1, 22.4], WHITE)}</g>`);
save("skf-white", 15.6, 4, skf([0.1, 0.1, 15.4], WHITE));
save("ngk", 14, 5.8, name("ngk", [0.1, 0.1, 13.8, 3.9], WHITE) + name("plugs", [0.3, 4.5, 13.2, 1.1], WHITE));
save("brembo-white", 16.8, 5.9, brembo([0.1, 0.05, 16.6], WHITE));
save("manpower", 11.4, 1.7, `<path fill="${WHITE}" d="M0.1 0.8L1.9 0.1L1.3 1.6L0.9 1Z"/>${name("manpower", [2.4, 0.3, 8.8, 1.2], WHITE)}`);
save("snapdragon", 40, 7.4, `${outline("snapRed", [0.3, 1.1, 3.42], "#d01528")}${outline("snapWhite", [2.2, 0.2, 3.32], WHITE)}${outline("snapdragon", [7.2, 0.4, 32.3], WHITE)}`);
save("snap-ball", 5.8, 5.8, `${outline("snapRed", [0.2, 1.1, 3.42], "#d01528")}${outline("snapWhite", [2.1, 0.2, 3.32], WHITE)}`);

// ---------- the nose ----------
save("shield", 20, 27, `<path fill="${WHITE}" d="M0.2 1.9Q10 -1.3 19.8 1.9V3.3Q10 0.1 0.2 3.3Z"/><path fill="${GREEN}" d="M0.2 1.9Q3.4 0.8 6.6 0.4V1.8Q3.4 2.2 0.2 3.3Z"/><path fill="${STRIPE}" d="M13.4 0.4Q16.6 0.8 19.8 1.9V3.3Q16.6 2.2 13.4 1.8Z"/><path fill="${YELLOW}" d="M0.4 4.4Q10 1.2 19.6 4.4Q20 18.4 10 26.4Q0 18.4 0.4 4.4Z"/>${nest("prancing-horse", [0, 0, 162, 224], [3.6, 5, 12.8, 17.7], "#17181b")}`);
save("horse-tip", 3.8, 5.5, `<rect width="3.8" height="0.5" fill="${GREEN}"/><rect x="1.27" width="1.27" height="0.5" fill="${WHITE}"/><rect x="2.54" width="1.26" height="0.5" fill="${STRIPE}"/><rect y="0.5" width="3.8" height="5" fill="${YELLOW}"/>${nest("prancing-horse", [0, 0, 162, 224], [0.65, 1.2, 2.5, 3.46], "#17181b")}`);
save("velas-nose", 25, 18.6, velasV([6, 0.1, 13], WHITE) + velas([0.3, 12.9, 24.4, 5.2], WHITE));
save("shell-nose", 23.6, 22, shell([1.6, 1.5, 20.4], true));
save("palantir-white", 20.4, 5, palantir([0.1, 0.05, 20.2], WHITE));
save("pirelli-150", 20.4, 3.8, pirelli([0.1, 0.1, 11.6, 3], WHITE) + name("pir150", [12.7, 0.3, 7.4, 3.2], WHITE));
save("mahle-white", 20.8, 5.2, mahle([0.1, 0.1, 20.6, 5], WHITE));
save("santander-nose", 19, 12.8, outline("flame", [5.2, 0.1, 8.6, 7.8], WHITE) + `<g transform="translate(0.2 9.4) skewY(-1.5)">${outline("santander", [0, 0, 18.6, 3.3], WHITE)}</g>`);
save("santander-side", 36, 8, `${outline("flame", [0.1, 0.8, 5.6, 5.5], WHITE)}<g transform="translate(6.8 1.2) skewY(-1.5)">${outline("santander", [0, 0, 28, 5], WHITE)}</g>`);
save("mille-white", 48.4, 3.9, mille([0.1, 0.05, 48.2], WHITE));
save("omr", 11.4, 4.2, `<g transform="scale(0.38) translate(0.6 0.2) skewX(-8)"><circle cx="5.9" cy="5.2" r="4.3" fill="none" stroke="${WHITE}" stroke-width="1.8"/><path fill="${WHITE}" d="M5.9 2.3L8.3 6.6H3.5ZM12.3 0.1H14.5V10.3H12.3ZM15.7 0.1H17.9V10.3H15.7ZM19.1 0.1H21.3V10.3H19.1Z"/><path fill="none" stroke="${WHITE}" stroke-width="2" d="M22.3 1.1H27.1Q29.3 1.1 29.3 3.2T27.1 5.4H23.3L29.5 10"/></g>`);
save("sensor", 2.4, 2.4, `<circle cx="1.2" cy="1.2" r="1.15" fill="#c9f03a"/><circle cx="1.2" cy="1.2" r="0.4" fill="#5c6b1c"/>`);

// ---------- the wings ----------
save("flame-plate", 18.6, 18.3, outline("flame", [0.2, 0.2, 18.2], WHITE));
save("vpower-flap", 32, 5.4, shell([0.3, 0.2, 5.4], false) + name("vpower", [6.9, 0.7, 24.8, 4], WHITE));
save("vpower-plate", 41, 7, shell([0.3, 0.3, 7], true) + name("vpower", [8.8, 0.9, 32, 5.2], "#d3d6d9"));
save("velas-plate", 40, 7.6, velasV([0.2, 0.1, 8.8], GREY) + velas([11, 1.4, 28.8, 4.9], GREY));
save("velas-wing", 58, 8, velas([0.2, 0.2, 57.6, 7.6], "#e3e5e7"));

// ---------- the 18-inch slick's sidewall ----------
// Pirelli's P Zero in the red of the soft compound; the band sits close to the tread.
const BAND = "#e2202c", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const bar = (from, to) => `<path d="M${polar(30, from)}A30 30 0 0 1 ${polar(30, to)}" fill="none" stroke="${BAND}" stroke-width="1.9"/>`;
save("tyre-pzero", 72, 72, pirelli([26, 4.6, 20, 4.4], BAND) + ringText("P ZERO", 28.4, 180, 0.42, BAND, 2.3) + bar(27, 153) + bar(207, 333));
