// The F2004's livery as artwork for the 3D view: node machines/ferrari-f2004/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. Sizes and places were read off the photographs through their solved cameras
// (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit. The red itself is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, line, nester, r2, ringText, widthOf } from "../../scripts/lib/livery2026.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const RED = "#d5121b";
const WHITE = "#f2f2ef";
const INK = "#17181a";
const BLUE = "#1c2f8f";
const GREY = "#dcdcd8";

// Marlboro's lettering alone, without the box and the roof above it.
const letters = (t) => t.replace(/<rect[^>]*\/>|<polygon[^>]*\/>/g, "");
const marlboro = (box, fill) => nest("marlboro", [50, 316, 1030, 322], box, fill, letters);
save("marlboro-word", 103, 32.2, marlboro([0, 0, 103, 32.2], INK));
save("marlboro-white", 103, 32.2, marlboro([0, 0, 103, 32.2], WHITE));

// The white panel on the engine cover, from the airbox to 1.19 m behind the middle of the car, edged in black, with the
// slot low at its front corner. x -39..-123 to the right, z 104..60 downwards.
const panel = [[-41.2, 110], [-41.2, 64.6], [-119, 61.6], [-119, 110]].map(([x, z]) => [-39 - x, 104 - z]);
save("livery-cover", 84, 44, `${area(panel, INK)}${area(panel.map(([x, y], i) => [x + (i < 2 ? 0.5 : -0.5), y - 0.5]), WHITE)}<ellipse cx="5.4" cy="32.4" rx="1.2" ry="2.1" fill="${INK}" transform="rotate(12 5.4 32.4)"/>`);

// The red line along the barge board's foot. x 118..36 to the right, z 45..5 downwards.
const foot = [[118, 19.4], [106, 18.2], [80, 15.6], [60, 13.8], [36, 10.6]];
save("livery-board", 82, 40, area([...foot.map(([x, z]) => [118 - x, 45 - z]), ...[...foot].reverse().map(([x, z]) => [118 - x, 42.5 - z])], RED));

// Vodafone's mark as Ferrari carried it: a white disc, the speech mark in red, the name across it in white on black.
const paths = read("vodafone").match(/<path[\s\S]*?\/>/g);
const mark = (cx, cy, r, fill = RED) => `<g transform="translate(${cx} ${cy}) scale(${r2(r / 114 * 100) / 100}) translate(-254 -101)">${paths[2].replace(/fill="[^"]*"/, `fill="${fill}"`)}</g>`;
const name = ([x, y, w], fill, edge, weight) => { const s = w / 500; const g = (extra) => paths.slice(3).map((p) => p.replace(/fill="[^"]*"/, extra)).join(""); return `<g transform="translate(${x} ${y}) scale(${r2(s * 1000) / 1000}) translate(0 -264)">${edge ? g(`fill="${edge}" stroke="${edge}" stroke-width="${r2(weight / s)}" stroke-linejoin="round"`) : ""}${g(`fill="${fill}"`)}</g>`; };
const disc = (s, r, edge) => `<circle cx="${s}" cy="${s}" r="${r}" fill="${WHITE}"${edge ? ` stroke="${INK}" stroke-width="${edge}"` : ""}/>`;
save("vodafone-disc", 42, 42, `${disc(21, 20, 0.6)}${mark(21, 21, 21.6)}${name([2.6, 18, 36.8], GREY, INK, 1.5)}`);
save("vodafone-disc-name", 16, 16, `${disc(8, 7.8)}${mark(8, 8, 8.4)}${name([2, 7, 12], GREY, "#5a1013", 0.5)}`);
save("vodafone-mark", 16, 16, `${disc(8, 7.8)}${mark(8, 8, 8.8)}`);
save("vodafone-name", 52, 11, name([1, 1, 50], GREY, INK, 1));
save("vodafone-word", 52, 11, name([1, 1, 50], WHITE));
save("vodafone-flap", 20, 13, `${area([[0.4, 0.2], [19.6, 0.2], [18.6, 12.8], [1.4, 12.8]], RED)}${mark(10, 5, 5.2, WHITE)}${name([4, 9.4, 12], WHITE)}`);

// Shell's pecten with the white line round it that sets it off the red.
const shellPaths = read("shell").match(/<path[\s\S]*?\/>/g).join("");
const outline = shellPaths.replace(/fill="[^"]*"/g, `fill="${WHITE}" stroke="${WHITE}" stroke-width="9" stroke-linejoin="round"`);
save("shell-badge", 162, 151, `<g transform="translate(6 6)">${outline}${shellPaths.replace(/#DA291C/gi, RED)}</g>`);
const word = (text, { x = 0, y = 0, scale = 1, colour = RED, weight = 2.3, slant = 0 }) => `<g transform="translate(${x} ${y}) scale(${scale})">${line(text, { colour, weight, slant })}</g>`;
const shell = (x, y, w) => nest("shell", [0, 0, 150, 139], [x, y, w, r2(w * 0.927)]);
save("shell-name", 34, 9.4, `${shell(0.4, 0.6, 8.6)}${word("Shell", { x: 11, y: 8.2, scale: 0.72, weight: 2.4 })}`);

// The rear endplate, x -173..-210 across and z 85..36 down, alike on both sides: Shell's white band, Bridgestone's name,
// AMD's panel. Read from either side, so the text is never mirrored.
save("livery-rearplate", 37, 49, [
  area([[-1, -1], [38, -1], [38, 8.6], [-1, 8.6]], WHITE), shell(5.6, 1.2, 6.4), word("Shell", { x: 13.4, y: 7, scale: 0.6, weight: 2.5 }),
  nest("bridgestone", [0, 0, 1000, 123.4], [3, 11.4, 31, 4.4], null, (t) => t.replace(/fill:#231815/g, `fill:${INK};stroke:${WHITE};stroke-width:26;paint-order:stroke`).replace(/fill:#e60012/g, `fill:${RED};stroke:${WHITE};stroke-width:26;paint-order:stroke`).replace(/stroke-width:1\.1019\d*/g, "")),
  area([[3, 20.4], [34.2, 20.4], [34.2, 29], [3, 29]], WHITE), nest("amd", [0, 0, 800, 190.8], [4.6, 21.6, 28, 6.6]),
].join("\n"));

// Bridgestone's B alone on a white field, leaning, as on the horns and the front wing's shelves.
save("bridgestone-b", 17, 11, `${area([[4, 0.3], [16.7, 0.3], [13, 10.7], [0.3, 10.7]], WHITE)}${nest("bridgestone", [0, 0, 117, 123.4], [4.6, 1.4, 8, 8.2], null, (t) => t.replace(/#231815/g, "#1b2352"))}`);
save("bridgestone-name", 40, 5.4, nest("bridgestone", [0, 0, 1000, 123.4], [0.4, 0.3, 39.2, 4.8]));

// Ferrari's shield: yellow, the Italian colours across its top, the horse and S F.
const shield = (g) => `M0.8 0.8H12.2V9.2Q12.2 13.4 6.5 16.4Q0.8 13.4 0.8 9.2Z${g}`;
save("ferrari-shield", 13, 17, `<clipPath id="s"><path d="${shield("")}"/></clipPath><g clip-path="url(#s)"><rect width="13" height="17" fill="#f6d512"/><rect width="13" height="1.4" fill="#1d8a42"/><rect y="1.4" width="13" height="0.6" fill="${WHITE}"/><rect y="2" width="13" height="0.6" fill="${RED}"/></g><path d="${shield("")}" fill="none" stroke="${INK}" stroke-width="0.6"/>${nest("prancing-horse", [0, 0, 162, 224], [3.1, 3.2, 6.8, 9.2])}${word("S", { x: 2.9, y: 12.8, scale: 0.22, colour: INK, weight: 1.8 })}${word("F", { x: 8.6, y: 12.8, scale: 0.22, colour: INK, weight: 1.8 })}`);
save("ferrari-badge", 6, 8, `<rect width="6" height="8" rx="0.4" fill="#f6d512"/><rect width="2" height="0.8" fill="#1d8a42"/><rect x="2" width="2" height="0.8" fill="${WHITE}"/><rect x="4" width="2" height="0.8" fill="${RED}"/>${nest("prancing-horse", [0, 0, 162, 224], [1, 1.4, 4, 5.6])}`);

// Fiat's four blue tiles; Olympus's name on blue.
save("fiat-tiles", 18, 5.6, `<rect width="18" height="5.6" fill="${WHITE}"/>${[..."FIAT"].map((c, i) => `<rect x="${r2(0.5 + i * 4.3)}" y="0.5" width="4.1" height="4.6" fill="${BLUE}"/>${word(c, { x: r2(0.5 + i * 4.3 + 2.05 - widthOf(c) * 0.19), y: 4.5, scale: 0.38, colour: WHITE, weight: 2.2 })}`).join("")}`);
save("olympus", 24, 5.6, `<rect width="24" height="5.6" fill="${WHITE}"/><rect x="0.4" y="0.4" width="23.2" height="4.8" fill="${BLUE}"/>${word("OLYMPUS", { x: r2(12 - widthOf("OLYMPUS") * 0.18), y: 4.5, scale: 0.36, colour: WHITE, weight: 2.2 })}`);
// Schumacher's number, with a foot and a flag.
save("number-1", 9, 13, `<path fill="${WHITE}" d="M3.2 3.6L0.8 4.4V2.4L4.2 0.4H6V10.6H8.4V12.6H0.8V10.6H3.2Z"/>`);
// The Italian flag on the front wing's pylons.
save("flag-it", 9, 6, `<rect width="3" height="6" fill="#1d8a42"/><rect x="3" width="3" height="6" fill="${WHITE}"/><rect x="6" width="3" height="6" fill="${RED}"/>`);
// The champions' wreath on the airbox, and the ringed E that marks the extinguisher's switch.
save("wreath", 12, 12, `<g transform="translate(6 6)">${Array.from({ length: 14 }, (_, i) => `<ellipse transform="rotate(${25 + i * (310 / 13)}) translate(0 -4.4) rotate(35)" rx="0.5" ry="1.3" fill="${GREY}"/>`).join("")}</g>`.replace("translate(6 6)", "translate(6 6) rotate(180)"));
save("mark-e", 12, 12, `<circle cx="6" cy="6" r="5.3" fill="#e9e9e7" stroke="#e0231c" stroke-width="0.9"/><path fill="none" stroke="#e0231c" stroke-width="1.4" d="M8.2 3H4.3V9H8.2M4.3 6H7.6"/>`);

// The suppliers' names low on the sidepod's flank: two lines, 40 long.
save("suppliers", 42, 11, [
  word("OMR", { x: 4, y: 4.4, scale: 0.38, colour: GREY, weight: 2.4, slant: -10 }), word("MAGNETI", { x: 17, y: 2.4, scale: 0.17, colour: GREY, weight: 2.2 }), word("MARELLI", { x: 17, y: 4.8, scale: 0.17, colour: GREY, weight: 2.2 }), nest("mahle", viewBox("mahle"), [28.6, 1.2, 11, 3], GREY, flat),
  nest("acer", viewBox("acer"), [1, 6.6, 11, 3.4], GREY, flat), nest("skf", viewBox("skf"), [15.4, 6.6, 9, 3], GREY, flat), nest("brembo", viewBox("brembo"), [28, 6.5, 12.4, 3.2], GREY, flat),
].join("\n"));
function viewBox(from) {
  const head = read(from).match(/<svg[^>]*>/)[0];
  const box = head.match(/viewBox="([^"]*)"/);
  return box ? box[1].split(/[\s,]+/).map(Number) : [0, 0, ...["width", "height"].map((k) => parseFloat(head.match(new RegExp(`\\s${k}="([^"]*)"`))[1]))];
}
function flat(t) { return t.replace(/<style[\s\S]*?<\/style>/g, "").replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${GREY}`); }

// ---------- the grooved tyre's sidewall ----------
// A ring 66 across drawn in the 72 of the shared letters: POTENZA and BRIDGESTONE facing each other.
save("tyre-potenza", 72, 72, `${ringText("BRIDGESTONE", 26.4, 0, 0.5, "#e2e2dd", 2.4)}${ringText("POTENZA", 26.4, 180, 0.6, "#e2e2dd", 2.4)}`);
