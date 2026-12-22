// The F2007's livery as artwork for the 3D view: node machines/ferrari-f2007/livery.mjs writes the marks and panels that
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
const NAVY = "#1b2352";
const GREY = "#dcdcd8";

// Marlboro's lettering alone, white with a black shadow, as at Bahrain, Monaco and in China.
const letters = (t) => t.replace(/<rect[^>]*\/>|<polygon[^>]*\/>/g, "");
const marlboro = (box, fill) => nest("marlboro", [50, 316, 1030, 322], box, fill, letters);
const shadowed = ([x, y, w, h], weight) => nest("marlboro", [50, 316, 1030, 322], [x + w * 0.006, y + w * 0.006, w, h], null, (t) => letters(t).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<path /g, `<path fill="${INK}" stroke="${INK}" stroke-width="${weight}" stroke-linejoin="round" `)) + marlboro([x, y, w, h], WHITE);
save("marlboro-white", 107, 36.2, shadowed([1.8, 1.8, 103, 32.2], 22));
// Flattened, for the rear wing's steep back.
save("marlboro-wing", 86, 13.6, `<g transform="scale(0.804 0.376)">${shadowed([1.8, 1.8, 103, 32.2], 22)}</g>`);
save("marlboro-plain", 104, 33.2, marlboro([0.5, 0.5, 103, 32.2], WHITE));

// The white double streaks: on the engine cover's tail (x -96..-136 to the right, z 74..54 downwards) and on the barge
// boards (x 112..42, z 45..9).
const streak = (points, x0, z1) => area(points.map(([x, z]) => [x0 - x, z1 - z]), WHITE);
save("livery-streaks", 40, 20, `${streak([[-97, 72], [-114, 67.6], [-133, 62.8], [-132.6, 60.2], [-114, 66.4]], -96, 74)}${streak([[-104, 67.6], [-116, 63.6], [-129.4, 59.6], [-128, 57.6], [-115, 62.8]], -96, 74)}`);
save("livery-board", 70, 36, `${streak([[89, 32.4], [76, 28.8], [62, 24], [52, 20.4], [51.6, 18.2], [62, 22], [75, 27.4]], 112, 45)}${streak([[79, 26.4], [66, 20.6], [54, 16.2], [42, 13.6], [42, 11.2], [54, 13.8], [66, 18.8]], 112, 45)}`);

// Shell's pecten with the white line round it that sets it off the red.
const shellPaths = read("shell").match(/<path[\s\S]*?\/>/g).join("");
const outline = shellPaths.replace(/fill="[^"]*"/g, `fill="${WHITE}" stroke="${WHITE}" stroke-width="9" stroke-linejoin="round"`);
save("shell-badge", 162, 151, `<g transform="translate(6 6)">${outline}${shellPaths.replace(/#DA291C/gi, RED)}</g>`);
const word = (text, { x = 0, y = 0, scale = 1, colour = RED, weight = 2.3, slant = 0 }) => `<g transform="translate(${x} ${y}) scale(${scale})">${line(text, { colour, weight, slant })}</g>`;
const shell = (x, y, w) => nest("shell", [0, 0, 150, 139], [x, y, w, r2(w * 0.927)]);
save("shell-vpower", 52, 9.4, `${shell(0.4, 0.6, 8.6)}${word("V-Power", { x: 11, y: 8.2, scale: 0.72, colour: WHITE, weight: 2.7, slant: -8 })}`);

// Alice, Telecom Italia's mark: a brushed hand with an eye over the i, drawn here after the photographs (no freely
// licensed artwork was found). 40 x 18.
const brush = (d, w) => `<path fill="none" stroke="${WHITE}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const alice = [
  brush("M1.6 16.2C4.6 11.6 8 6.4 10.8 2.6L12.2 15.4M5 11.4C8 10.4 10.6 10 13 10.2", 2),
  brush("M17.8 2.2C16.8 7 16 11.4 15.8 15.4", 2.1),
  brush("M21.4 8.4C20.8 10.8 20.4 13 20.2 15.4", 2.1),
  brush("M29.4 8C26.2 7.4 24 10 24 12.6C24 15.4 26.6 16.2 29 15", 2.1),
  brush("M32 12.2C35 12 37.6 10.8 37.4 9C37 7 33 7.4 32 11.2C31.2 14.8 34.6 16.8 38.4 14.4", 2),
  brush("M17.8 5.6C20.4 3.4 23.6 3.4 26.4 5.4C23.6 6.8 20.6 6.8 17.8 5.6M19.6 2.6L19 1.6M22 1.8V0.8M24.4 2.4L25 1.4", 0.8), `<circle cx="22.1" cy="5" r="1.1" fill="${WHITE}"/>`,
].join("");
save("alice-brush", 40, 18, alice);

// The rear endplate, x -156..-216 across and z 90..36 down: Shell's white band at its upper front, Bridgestone's name,
// AMD's panel and Alice, each further back than the one above. One drawing for each side.
const FLAT = (t) => t.replace(/fill:#231815/g, `fill:${INK};stroke:${WHITE};stroke-width:26;paint-order:stroke`).replace(/fill:#e60012/g, `fill:${RED};stroke:${WHITE};stroke-width:26;paint-order:stroke`).replace(/stroke-width:1\.1019\d*/g, "");
for (const side of ["n", "f"]) {
  // at(x, w): where a mark w wide begins whose front edge stands at x.
  const at = (x, w) => (side === "n" ? -156 - x : x - w + 216);
  const box = (x, z, w, h, fill) => area([[at(x, w), 90 - z], [at(x, w) + w, 90 - z], [at(x, w) + w, 90 - z + h], [at(x, w), 90 - z + h]], fill);
  save(`livery-rearplate-${side}`, 60, 54, [
    box(-157.6, 87.4, 36, 7.6, WHITE), shell(at(-157.6, 36) + 1.4, 3.4, 6.4), word("V-Power", { x: at(-157.6, 36) + 9, y: 8.8, scale: 0.44, weight: 2.7, slant: -8 }),
    nest("bridgestone", [0, 0, 1000, 123.4], [at(-164, 40), 15.6, 40, 5.2], null, FLAT),
    box(-174.8, 65.4, 36.4, 9.2, WHITE), nest("amd", [0, 0, 800, 190.8], [at(-174.8, 36.4) + 2, 25.7, 32.4, 7.7]),
    `<g transform="translate(${at(-194.6, 20.6)} 38.4) scale(0.515)">${alice}</g>`,
  ].join("\n"));
}

// Ferrari's shield: yellow, the Italian colours across its top, the horse and S F.
const shield = (g) => `M0.8 0.8H12.2V9.2Q12.2 13.4 6.5 16.4Q0.8 13.4 0.8 9.2Z${g}`;
save("ferrari-shield", 13, 17, `<clipPath id="s"><path d="${shield("")}"/></clipPath><g clip-path="url(#s)"><rect width="13" height="17" fill="#f6d512"/><rect width="13" height="1.4" fill="#1d8a42"/><rect y="1.4" width="13" height="0.6" fill="${WHITE}"/><rect y="2" width="13" height="0.6" fill="${RED}"/></g><path d="${shield("")}" fill="none" stroke="${INK}" stroke-width="0.6"/>${nest("prancing-horse", [0, 0, 162, 224], [3.1, 3.2, 6.8, 9.2])}${word("S", { x: 2.9, y: 12.8, scale: 0.22, colour: INK, weight: 1.8 })}${word("F", { x: 8.6, y: 12.8, scale: 0.22, colour: INK, weight: 1.8 })}`);
save("ferrari-badge", 6, 8, `<rect width="6" height="8" rx="0.4" fill="#f6d512"/><rect width="2" height="0.8" fill="#1d8a42"/><rect x="2" width="2" height="0.8" fill="${WHITE}"/><rect x="4" width="2" height="0.8" fill="${RED}"/>${nest("prancing-horse", [0, 0, 162, 224], [1, 1.4, 4, 5.6])}`);

// The badge beside the driver's head, the horse on yellow with a white field for the name.
save("scuderia-tab", 10, 4.6, `<rect width="10" height="4.6" rx="0.3" fill="${WHITE}"/><rect x="0.4" y="0.4" width="3.4" height="3.8" fill="#f6d512"/>${nest("prancing-horse", [0, 0, 162, 224], [1, 0.8, 2.2, 3])}<path stroke="${RED}" stroke-width="0.7" d="M4.6 1.6H9.2M4.6 3H8.2"/>`);
// Bridgestone's B in red and navy on a white field, as on the nose.
save("bridgestone-b", 14, 11, nest("bridgestone", [-9, -9, 135, 141.4], [0.6, 0.2, 10.6, 10.6], null, (t) => t.replace(/stroke-width:1\.1019\d*/g, "").replace(/#231815/g, NAVY).replace(/fill:(#1b2352|#e60012)/g, `fill:$1;stroke:${WHITE};stroke-width:17;paint-order:stroke`)));
save("fiat-word", 12, 7, `<g transform="translate(6 0) scale(0.76 1)">${word("FIAT", { x: r2(-widthOf("FIAT") * 0.29), y: 6.4, scale: 0.58, colour: WHITE, weight: 2.1 })}</g>`);
// Raikkonen's number: a black open 6 edged in white. Martini's bar in navy, its ball only outlined.
const six = (colour, w) => `<path fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="miter" d="M27 4.2H10L5 16.4H21.6L24.2 10.2H7.6"/>`;
save("number-6", 32, 21, `${six(WHITE, 6.4)}${six(INK, 4.4)}${six(WHITE, 1.9)}`);
save("martini-bar", 26, 11.5, nest("martini", [0, 0, 545.674, 240.315], [0.2, 0.2, 25.4, 11.2], null, (t) => t.replace(/<circle fill="#FFDE00"[^>]*\/>/, "").replace(/<circle fill="#DF2A37"([^>]*)\/>/, `<circle fill="none" stroke="${WHITE}" stroke-width="9"$1/>`).replace(/#FFDE00/gi, WHITE).replace(/<rect /, `<rect fill="${NAVY}" stroke="${WHITE}" stroke-width="7" `)));
// The Italian flag on the front wing's pylons.
save("flag-it", 9, 6, `<rect width="3" height="6" fill="#1d8a42"/><rect x="3" width="3" height="6" fill="${WHITE}"/><rect x="6" width="3" height="6" fill="${RED}"/>`);
// The ringed E and N that mark the extinguisher's and the neutral switch.
const ring = (path) => `<circle cx="6" cy="6" r="5.3" fill="#e9e9e7" stroke="#e0231c" stroke-width="0.9"/><path fill="none" stroke="#e0231c" stroke-width="1.4" d="${path}"/>`;
save("mark-e", 12, 12, ring("M8.2 3H4.3V9H8.2M4.3 6H7.6"));
save("mark-n", 12, 12, ring("M4 9V3L8 9V3"));

// The suppliers' names low on the sidepod's flank, 46 long: Mubadala Abu Dhabi over acer, the technical partners behind.
save("suppliers", 47, 18, [
  word("MUBADALA", { x: 4.4, y: 3.8, scale: 0.3, colour: GREY, weight: 1.9 }), word("ABU DHABI", { x: 10, y: 6.6, scale: 0.19, colour: GREY, weight: 2.2 }),
  nest("acer", viewBox("acer"), [0.6, 8.6, 28.4, 8.8], GREY, flat),
  nest("mahle", viewBox("mahle"), [32.6, 1.2, 12, 2.7], GREY, flat), word("OMR", { x: 34, y: 8, scale: 0.3, colour: GREY, weight: 2.4, slant: -10 }),
  nest("skf", viewBox("skf"), [34, 9.4, 9, 3], GREY, flat), nest("brembo", viewBox("brembo"), [32.8, 13.8, 11.6, 3], GREY, flat),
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
