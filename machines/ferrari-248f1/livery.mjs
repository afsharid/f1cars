// The 248 F1's livery as artwork for the 3D view: node machines/ferrari-248f1/livery.mjs writes the marks and panels that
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
// The same word edged in white, as on the nose, and small with its red roof, as beside the cockpit.
const edged = (box, weight) => nest("marlboro", [50, 316, 1030, 322], box, null, (t) => letters(t).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<path /g, `<path fill="${WHITE}" stroke="${WHITE}" stroke-width="${weight}" stroke-linejoin="round" `)) + marlboro(box, INK);
save("marlboro-edged", 107, 36.2, edged([2, 2, 103, 32.2], 38));
save("marlboro-small", 34, 9, `${area([[0.4, 0.4], [7.6, 0.4], [7.6, 8.4], [4, 4.6], [0.4, 8.4]], WHITE)}${area([[1, 1], [7, 1], [7, 6.9], [4, 3.7], [1, 6.9]], RED)}${edged([9.4, 1, 23.8, 7.44], 50)}`);
save("marlboro-roof", 11, 10.6, `${area([[0.2, 0.2], [10.8, 0.2], [10.8, 6.6], [5.5, 2.4], [0.2, 6.6]], RED)}${marlboro([0.2, 7.1, 10.6, 3.3], INK)}`);

// The white panel on the engine cover, up to the crest, edged in black along its foot; its front corner is cut off.
// x -38..-116 to the right, z 104..58 downwards.
const panel = [[-55, 96.4], [-55, 112], [-114.6, 112], [-114.6, 61.5], [-40, 64.9], [-39.6, 88.4]].map(([x, z]) => [-38 - x, 104 - z]);
const foot0 = [[-39.4, 64.3], [-115.2, 60.8], [-115.2, 63], [-39.4, 66]].map(([x, z]) => [-38 - x, 104 - z]);
save("livery-cover", 78, 46, `${area(foot0, INK)}${area(panel, WHITE)}`);

// The red line along the barge board's foot. x 120..38 to the right, z 45..5 downwards.
const foot = [[120, 17.4], [106, 16.8], [80, 15.2], [60, 14], [38, 13]];
save("livery-board", 82, 40, area([...foot.map(([x, z]) => [120 - x, 45 - z]), ...[...foot].reverse().map(([x, z]) => [120 - x, 42.7 - z])], RED));

// Vodafone's mark as Ferrari carried it: a white disc, the speech mark in red, the name across it in white on black.
const paths = read("vodafone").match(/<path[\s\S]*?\/>/g);
const mark = (cx, cy, r, fill = RED) => `<g transform="translate(${cx} ${cy}) scale(${r2(r / 114 * 100) / 100}) translate(-254 -101)">${paths[2].replace(/fill="[^"]*"/, `fill="${fill}"`)}</g>`;
const name = ([x, y, w], fill, edge, weight) => { const s = w / 500; const g = (extra) => paths.slice(3).map((p) => p.replace(/fill="[^"]*"/, extra)).join(""); return `<g transform="translate(${x} ${y}) scale(${r2(s * 1000) / 1000}) translate(0 -264)">${edge ? g(`fill="${edge}" stroke="${edge}" stroke-width="${r2(weight / s)}" stroke-linejoin="round"`) : ""}${g(`fill="${fill}"`)}</g>`; };
const disc = (s, r, edge) => `<circle cx="${s}" cy="${s}" r="${r}" fill="${WHITE}"${edge ? ` stroke="${INK}" stroke-width="${edge}"` : ""}/>`;
save("vodafone-disc", 42, 42, `${disc(21, 20, 0.6)}${mark(21, 21, 21.6)}${name([2.6, 18, 36.8], GREY, INK, 1.5)}`);
save("vodafone-disc-name", 16, 16, `${disc(8, 7.8)}${mark(8, 8, 8.4)}${name([2, 7, 12], GREY, "#5a1013", 0.5)}`);
save("vodafone-mark", 16, 16, `${disc(8, 7.8)}${mark(8, 8, 8.8)}`);
save("vodafone-name", 52, 11, name([1, 1, 50], GREY, INK, 1));
save("vodafone-flap", 24, 9, `${mark(12, 3, 3)}${name([4, 6, 16], RED)}`);

// Shell's pecten with the white line round it that sets it off the red.
const shellPaths = read("shell").match(/<path[\s\S]*?\/>/g).join("");
const outline = shellPaths.replace(/fill="[^"]*"/g, `fill="${WHITE}" stroke="${WHITE}" stroke-width="9" stroke-linejoin="round"`);
save("shell-badge", 162, 151, `<g transform="translate(6 6)">${outline}${shellPaths.replace(/#DA291C/gi, RED)}</g>`);
const word = (text, { x = 0, y = 0, scale = 1, colour = RED, weight = 2.3, slant = 0 }) => `<g transform="translate(${x} ${y}) scale(${scale})">${line(text, { colour, weight, slant })}</g>`;
const shell = (x, y, w) => nest("shell", [0, 0, 150, 139], [x, y, w, r2(w * 0.927)]);
save("shell-vpower", 52, 9.4, `${shell(0.4, 0.6, 8.6)}${word("V-Power", { x: 11, y: 8.2, scale: 0.72, weight: 2.7, slant: -8 })}`);

// The rear endplate, x -154..-210 across and z 93..36 down: Shell's white band at its upper front, Bridgestone's name,
// AMD's panel at the rear edge. One drawing for the left side (front to the left) and one for the right.
const FLAT = (t) => t.replace(/fill:#231815/g, `fill:${INK};stroke:${WHITE};stroke-width:26;paint-order:stroke`).replace(/fill:#e60012/g, `fill:${RED};stroke:${WHITE};stroke-width:26;paint-order:stroke`).replace(/stroke-width:1\.1019\d*/g, "");
for (const [side, X] of [["n", (x, w) => -154 - x], ["f", (x, w) => x - w + 210]]) {
  // X(x, w): where a mark w wide begins whose front edge stands at x.
  const at = (x, w) => (side === "n" ? X(x) : X(x, w));
  const flip = (points) => points.map(([x, z]) => [side === "n" ? -154 - x : x + 210, 93 - z]);
  save(`livery-rearplate-${side}`, 56, 57, [
    area(flip([[-153, 95], [-196, 95], [-196, 79.4], [-153, 78]]), WHITE),
    shell(side === "n" ? 2 : 21, 7.4, 6), word("V-Power", { x: side === "n" ? 9.2 : 28.2, y: 12.4, scale: 0.42, weight: 2.7, slant: -8 }),
    nest("bridgestone", [0, 0, 1000, 123.4], [at(-161, 38), 21.6, 38, 5], null, FLAT),
    area([[at(-171.5, 35), 29.2], [at(-171.5, 35) + 35, 29.2], [at(-171.5, 35) + 35, 37.6], [at(-171.5, 35), 37.6]], WHITE), nest("amd", [0, 0, 800, 190.8], [at(-171.5, 35) + 3.2, 30.2, 28.6, 6.6]),
  ].join("\n"));
}

// Bridgestone's B alone on a white field, leaning, as on the horns and the front wing's shelves.
save("bridgestone-b", 17, 11, `${area([[4, 0.3], [16.7, 0.3], [13, 10.7], [0.3, 10.7]], WHITE)}${nest("bridgestone", [0, 0, 117, 123.4], [4.6, 1.4, 8, 8.2], null, (t) => t.replace(/#231815/g, INK))}`);

// Ferrari's shield: yellow, the Italian colours across its top, the horse and S F.
const shield = (g) => `M0.8 0.8H12.2V9.2Q12.2 13.4 6.5 16.4Q0.8 13.4 0.8 9.2Z${g}`;
save("ferrari-shield", 13, 17, `<clipPath id="s"><path d="${shield("")}"/></clipPath><g clip-path="url(#s)"><rect width="13" height="17" fill="#f6d512"/><rect width="13" height="1.4" fill="#1d8a42"/><rect y="1.4" width="13" height="0.6" fill="${WHITE}"/><rect y="2" width="13" height="0.6" fill="${RED}"/></g><path d="${shield("")}" fill="none" stroke="${INK}" stroke-width="0.6"/>${nest("prancing-horse", [0, 0, 162, 224], [3.1, 3.2, 6.8, 9.2])}${word("S", { x: 2.9, y: 12.8, scale: 0.22, colour: INK, weight: 1.8 })}${word("F", { x: 8.6, y: 12.8, scale: 0.22, colour: INK, weight: 1.8 })}`);
save("ferrari-badge", 6, 8, `<rect width="6" height="8" rx="0.4" fill="#f6d512"/><rect width="2" height="0.8" fill="#1d8a42"/><rect x="2" width="2" height="0.8" fill="${WHITE}"/><rect x="4" width="2" height="0.8" fill="${RED}"/>${nest("prancing-horse", [0, 0, 162, 224], [1, 1.4, 4, 5.6])}`);

// Bridgestone's B in black edged in white, as on the nose and the front wing's middle.
save("bridgestone-b-edged", 12, 12, nest("bridgestone", [-8, -8, 133, 139.4], [0.4, 0.2, 11.2, 11.6], null, (t) => t.replace(/stroke-width:1\.1019\d*/g, "").replace(/#231815/g, INK).replace(/fill:#e60012/g, `fill:${INK}`).replace(/fill:(#17181a)/g, `fill:$1;stroke:${WHITE};stroke-width:16;paint-order:stroke`)));
// Fiat's name in white, as on the horns and the nose.
const fiat = (colour, x, y, scale) => word("FIAT", { x, y, scale, colour, weight: 3 });
save("fiat-word", 16, 7, fiat(WHITE, r2(8 - widthOf("FIAT") * 0.32), 6, 0.64));
// Schumacher's number on a white disc; the case of Martini's mark, white on the red.
save("number-5", 14, 14, `<circle cx="7" cy="7" r="6.7" fill="${WHITE}"/>${word("5", { x: r2(7 - widthOf("5") * 0.44), y: 11.3, scale: 0.88, colour: INK, weight: 2.6 })}`);
save("martini-ball", 26, 11.5, nest("martini", [0, 0, 545.674, 240.315], [0.2, 0.2, 25.4, 11.2], null, (t) => t.replace(/#FFDE00/gi, WHITE).replace(/#(000000|000|1a1a1a|231f20)/gi, BLUE)));
// The Italian flag on the front wing's pylons.
save("flag-it", 9, 6, `<rect width="3" height="6" fill="#1d8a42"/><rect x="3" width="3" height="6" fill="${WHITE}"/><rect x="6" width="3" height="6" fill="${RED}"/>`);
// The ringed E and N that mark the extinguisher's and the neutral switch.
const ring = (path) => `<circle cx="6" cy="6" r="5.3" fill="#e9e9e7" stroke="#e0231c" stroke-width="0.9"/><path fill="none" stroke="#e0231c" stroke-width="1.4" d="${path}"/>`;
save("mark-e", 12, 12, ring("M8.2 3H4.3V9H8.2M4.3 6H7.6"));
save("mark-n", 12, 12, ring("M4 9V3L8 9V3"));

// The suppliers' names low on the sidepod's flank: two lines, 40 long.
save("suppliers", 42, 11, [
  nest("acer", viewBox("acer"), [1, 1, 11, 3.4], GREY, flat), nest("skf", viewBox("skf"), [15.4, 1.2, 9, 3], GREY, flat), nest("brembo", viewBox("brembo"), [28, 1.1, 12.4, 3.2], GREY, flat),
  word("OMR", { x: 2.6, y: 10, scale: 0.38, colour: GREY, weight: 2.4, slant: -10 }), word("MAGNETI", { x: 15.4, y: 8, scale: 0.17, colour: GREY, weight: 2.2 }), word("MARELLI", { x: 15.4, y: 10.4, scale: 0.17, colour: GREY, weight: 2.2 }), nest("mahle", viewBox("mahle"), [28.6, 6.9, 11, 3], GREY, flat),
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
