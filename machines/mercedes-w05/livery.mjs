// The W05 Hybrid's livery as artwork for the 3D view: node machines/mercedes-w05/livery.mjs writes the marks and panels
// that logos.json projects onto the bodywork. Sizes and places were read off the photographs through their solved cameras
// (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit. The silver is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { curve } from "../../scripts/lib/body2004.mjs";
import { LETTERING } from "./lettering.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const TEAL = "#00a19a", WHITE = "#f4f5f4", INK = "#17181a", DARK = "#15171a", RED = "#e02a26";
const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);
const name = (key, [x, y, w, h], fill, slant = 0) => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" d="${d}"/>`; };
const flat = (colour) => (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/g, "").replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);
// Artwork by its own outline's box.
const petronas = ([x, y, w], fill, edge) => { const h = (w * 24.1) / 164, one = (c, dx = 0) => nest("petronas-word", [0, 105.5, 164, 24.1], [x + dx, y + dx, w, h], c, flat(c)); return `${edge ? `<g stroke="${edge}" stroke-width="3.4" stroke-linejoin="round">${one(edge, 0.14)}</g>` : ""}${one(fill)}`; };
const drop = ([x, y, w]) => nest("petronas-drop", [33, -2, 100, 101], [x, y, w, w * 1.01], "", (t) => t.replace(/<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/g, ""));
const berry = ([x, y, w], fill) => nest("blackberry", [0, 0, 229.678, 40.087], [x, y, w, w * 0.17453], fill, flat(fill));
const star = ([x, y, w], fill) => nest("mercedes-star", [0, 0, 1000, 1000], [x, y, w, w], fill, flat(fill));
const grad = (id, [x1, y1, x2, y2], stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;

// ---------- the sidepod's flank ----------
// From the side: x 64..-92 to the right, z 68..12 downwards. Teal from the name's middle down, silver again toward the rear.
for (const side of ["n", "f"]) {
  const X = (x, w = 0) => (side === "n" ? 64 - x : x - w + 92), at = (points) => points.map(([x, z]) => [X(x), 68 - z]);
  const edge = curve([[-70, 26], [-50, 36], [-30, 43.6], [-10, 48.6], [20, 54], [45, 57.4], [64, 58]]);
  const field = [...steps(-70, 64, 2).map((x) => [x, edge(x)]), [64, 12], [-70, 12]];
  save(`livery-flank-${side}`, 156, 56, `<defs>${grad("a", [0, 8, 0, 27], [[0, "#fff", 0], [0.55, "#fff", 0.85], [1, "#fff", 1]])}${grad("b", [X(-64), 0, X(-14), 0], [[0, "#000", 1], [0.5, "#000", 0.55], [1, "#000", 0]])}${grad("c", [0, 30, 0, 56], [[0, "#00302f", 0.15], [1, "#00302f", 0.7]])}<mask id="m"><rect width="156" height="56" fill="url(#a)"/><rect width="156" height="56" fill="url(#b)"/></mask></defs>
<g mask="url(#m)">${area(at(field), "#009089")}${area(at(field), "url(#c)")}</g>
<g transform="rotate(${side === "n" ? 2.6 : -2.6} 78 22)">${petronas([side === "n" ? X(55) : X(-38.6), 14.6, 93.6], WHITE, "#39464a")}</g>`);
}
// The inlet's surround from the front: y 24..76 across (left side; mirrored for the other), z 72..18 down.
save("livery-inlet", 52, 54, `<defs>${grad("a", [0, 13, 0, 27], [[0, "#fff", 0], [1, "#fff", 0.95]])}${grad("b", [0, 33, 0, 48], [[0, "#000", 0], [1, "#000", 0.9]])}<mask id="m"><rect width="52" height="54" fill="url(#a)"/><rect width="52" height="54" fill="url(#b)"/></mask></defs><rect width="52" height="54" fill="#008d87" mask="url(#m)"/>`);

// ---------- the black round the cockpit ----------
// From the side: x 40..-60 to the right, z 100..60 downwards: from the airbox's underside down the cover's flank, fading
// toward the star. Drawn soft; the collar's own black is the pad's top.
save("livery-black", 100, 44, `<defs><radialGradient id="r" gradientUnits="userSpaceOnUse" cx="42" cy="18" r="56" gradientTransform="translate(42 18) rotate(14) scale(1 0.42) translate(-42 -18)"><stop offset="0.5" stop-color="${DARK}"/><stop offset="0.78" stop-color="${DARK}" stop-opacity="0.72"/><stop offset="1" stop-color="${DARK}" stop-opacity="0"/></radialGradient></defs><rect width="100" height="44" fill="url(#r)"/>`);
save("panel-black", 40, 40, `<rect width="40" height="40" fill="${DARK}"/>`);

// ---------- the teal line ----------
// Along the nose's and tub's upper edge, seen at 45 degrees from above: (z - y) / 1.414 upwards from 10 to 50, x 230..60.
const mid = curve([[60, 26.6], [80, 28.6], [100, 31.2], [120, 33.4], [140, 34.8], [160, 35.4], [180, 35], [200, 33.6], [214, 31.4], [230, 26.6]]);
const half = curve([[60, 1.5], [90, 1.25], [130, 0.8], [180, 0.55], [214, 0.3], [230, 0.05]]);
const xs = steps(60, 230, 2);
save("livery-line", 170, 40, area([...xs.map((x) => [230 - x, 50 - mid(x) - half(x)]), ...[...xs].reverse().map((x) => [230 - x, 50 - mid(x) + half(x)])], TEAL));
// Its tail over the sidepod's top, from above: x 66..-6 to the right, y 60..20 downwards; two blades that fade.
save("livery-swoosh", 72, 40, `<defs>${grad("g", [4, 0, 66, 0], [[0, TEAL, 1], [0.45, TEAL, 0.8], [1, TEAL, 0]])}</defs><path fill="url(#g)" d="M0 33.6C18 29.6 40 20.4 68 5.4L70 9C44 23.6 20 32.4 0 36.6Z"/><path fill="url(#g)" d="M8 36.4C28 31.4 46 23.6 68 13L69.4 16C48 27 28 34.6 10 37.6Z"/>`);

// ---------- marks ----------
save("petronas-tail", 30, 9.6, `${petronas([4.2, 0.2, 24], INK)}${name("primax", [1, 4.6, 27.6, 4.6], INK, -8)}`);
save("blackberry-black", 54, 9.6, berry([0.2, 0.1, 53.6], INK));
save("blackberry-white", 54, 9.6, berry([0.2, 0.1, 53.6], WHITE));
// The seven dots alone, from the same artwork.
save("blackberry-dots", 44, 41, nest("blackberry", [0, 0, 44, 40.087], [0, 0, 44, 40.087], INK, flat(INK)));
save("deck", 28, 30, `${drop([3.6, 0, 20.6], TEAL)}${petronas([0.6, 23.6, 26.8], INK)}`);
save("number-44", 13, 7.4, name("four", [0.2, 0.2, 12.6, 7], RED, -6));
save("pirelli-nose", 17.4, 4, nest("pirelli", [0, 0, 189, 41.667], [0.1, 0.1, 17.2, 3.8], INK, flat(INK)));
// The bank's name in the capitals of 2014 beside the mark's disc.
save("swissquote-black", 46, 9, `${nest("swissquote", [0, 0, 46, 44], [0, 0.1, 9.2, 8.8], INK, flat(INK))}${name("swissquote", [10.2, 1.4, 35, 6.2], INK)}`);
save("swissquote-nose", 36, 6.6, name("swissquote", [0.3, 0.2, 35.4, 6.2], INK));
save("syntium", 24, 11, `${petronas([0.3, 0.2, 23.4], INK)}${name("syntium", [0.6, 4.3, 22.8, 6.4], INK)}`);
save("star-nose", 15.4, 15.4, `<circle cx="7.7" cy="7.7" r="7.6" fill="#4d5358" fill-opacity="0.45"/>${star([0.7, 0.7, 14], WHITE)}`);
save("star-white", 12, 12, star([0.1, 0.1, 11.8], WHITE));
save("amg-hybrid", 27, 9, `${nest("amg", [0, 0, 627.675, 84.669], [0.2, 0.3, 26.6, 3.7], WHITE, flat(WHITE))}${name("hybrid", [11.4, 5.2, 14.4, 3], WHITE)}`);
save("keep-fighting", 30, 2.8, name("keep", [0.3, 0.2, 29.4], INK));
save("ring-e", 12, 8, `<ellipse cx="6" cy="4" rx="5.4" ry="3.4" fill="none" stroke="${RED}" stroke-width="0.7"/><path d="M7.4 2.3H4.8V5.7H7.4M4.8 4H7" fill="none" stroke="${RED}" stroke-width="0.7"/>`);
save("ring-n", 6, 6, `<circle cx="3" cy="3" r="2.6" fill="none" stroke="${RED}" stroke-width="0.35"/><path d="M2 4.3V1.7L4 4.3V1.7" fill="none" stroke="${RED}" stroke-width="0.4"/>`);
save("board", 13, 17.4, `<rect width="13" height="17.4" fill="${WHITE}" fill-opacity="0.5"/>${drop([1.4, 1.2, 10.2], TEAL)}${petronas([0.7, 13.6, 11.6], INK)}`);
save("mirror", 14, 6.4, `<path fill="${TEAL}" d="M0 3C5 2.2 10 2 14 2.2V6.4H0Z"/>${petronas([3.4, 2.9, 7.2], WHITE)}${name("syntium", [4, 4.3, 6, 1.4], WHITE)}`);
save("petronas-wing", 64, 11, `${petronas([1, 0.8, 62], WHITE)}`);
save("teal", 40, 40, `<rect width="40" height="40" fill="${TEAL}"/>`);
// The front wing's silver middle, from above: y 26..-26 across, x 276..300; its front edge runs aslant.
save("wing-middle", 52, 26, `<path fill="#c3c8cd" d="M0 0H52V15L0 7Z"/><path fill="#6ecfc9" d="M0 7L52 15V16.4L22 13Z"/>`);
save("collar-black", 40, 40, `<rect width="40" height="40" fill="${DARK}"/>`);
save("plate-in", 22, 27, `${drop([2.6, 0.2, 16.8], "#7cc8c4")}${petronas([0.6, 21.4, 20.8], WHITE)}`);

// ---------- the slick's sidewall ----------
// Pirelli's P Zero in the yellow of the soft compound, as on the cars shown in Malaysia, London and Paris.
const BAND = "#f0b51c", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const bar = (from, to, r = 28.4, w = 2.6) => `<path d="M${polar(r, from)}A${r} ${r} 0 0 1 ${polar(r, to)}" fill="none" stroke="${BAND}" stroke-width="${w}"/>`;
save("tyre-pzero", 72, 72, nest("pirelli", [0, 0, 189, 41.667], [22.4, 5.8, 27.2, 6.4], BAND, flat(BAND)) + ringText("P ZERO", 26.4, 180, 0.62, BAND, 2.8) + bar(38, 146) + bar(214, 322));
