// The MCL38's livery as artwork for the 3D view: node machines/mclaren-mcl38/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. The colours' borders and the marks' places were read off photographs from the
// 2024 Dutch Grand Prix by casting them from their solved cameras onto the model (sculpt.mjs). Model units, 1 = 10 mm; one
// SVG unit is one model unit. The bare matt anthracite is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, tyreArt } from "../../scripts/lib/livery2026.mjs";
import { edge } from "./aero3d.mjs";
import { LETTERING } from "./lettering.mjs";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${[body].flat(9).join("\n")}\n</svg>\n`);
const nest = nester(read);
const ORANGE = PAINT.paintorange, NAVY = "#1a2140", WHITE = "#f1f2f4", BLACK = "#121317", INK = "#1b1f30", PALE = "#e6dcd6", SILVER = "#ffffff";
const name = (key, [x, y, w, h], fill, slant = 0, more = "") => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" ${more} d="${d}"/>`; };
const bare = (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/g, "").replace(/\s(sodipodi|inkscape):[\w-]+="[^"]*"/g, "").replace(/;?--darkreader[^;"]*/g, "");
const flat = (colour) => (t) => bare(t).replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"']*/g, `fill:${colour}`).replace(/stroke:(?!none)[^;"']*/g, `stroke:${colour}`);
// Artwork by its own outline's box, in one colour: ([x, y, w, h], fill).
const mark = (key, box) => ([x, y, w, h], fill) => nest(key, box, [x, y, w, h ?? r2((w * box[3]) / box[2])].map(r2), fill, flat(fill));
const okx = mark("okx", [0, 0, 157.4, 44.2]), cisco = mark("cisco", [0, 0, 216, 114]), dell = mark("delltech", [0, 0, 22.8, 7.6]), technologies = mark("delltech", [23.6, 0, 48.4, 9.2]);
const pirelli = mark("pirelli", [0, 0, 189, 41.667]), mille = mark("richardmille", [0, 0, 360, 28]), dpword = mark("dpworld-word", [0, 0, 334, 48]), workday = mark("workday", [0, 0, 133.33, 53.37]), arrow = mark("arrow", [0, 0, 174, 35]);
const ball = (cx, cy, r, ry = r) => nest("chrome", [0, 0, 48, 48], [r2(cx - r), r2(cy - ry), r2(2 * r), r2(2 * ry)], "", bare);
const p = (d, fill, more = "") => `<path fill="${fill}" d="${d}" ${more}/>`;
const lineOf = (d, colour, width, more = "") => p(d, "none", `stroke="${colour}" stroke-width="${width}" ${more}`);

// Chrome's name, the ball for its o: 46.6 wide, capitals 7.5 high, the baseline at 7.5.
const chrome = (fill) => name("ch", [0, 0, 17.66, 7.52], fill) + ball(22.6, 4.86, 4.1, 3.1) + name("me", [27.6, 2, 15.64, 5.48], fill);
const CHROME = [43.3, 7.6];
// The shop's sign: a framed 7 over its name.
const sign = (ink) => `<rect x="0.5" y="0.5" width="9" height="9" rx="1" fill="none" stroke="${ink}" stroke-width="0.7"/>` + p("M2.4 1.7H7.8V3.4Q5.7 5.6 5.5 8.6H3.5Q3.9 5.4 5.7 3.5H2.4Z", ink) + `<rect x="1.4" y="4.7" width="7.2" height="2" fill="${ORANGE}"/>` + name("eleven", [1.7, 4.95, 6.6, 1.5], ink);

// ---------- the sides ----------
// Everything seen from the side in one drawing, its axes the car's (x forward, z up), cut into sheets below. On the far
// side the panels are mirrored and the names read forward: put() lays a mark w long and h high between x front and
// x rear, its top at zf over the front end and zr over the rear.
function side(far, sheet, layer) {
  const X = (x) => r2(far ? x + 300 : 300 - x), Z = (z) => r2(110 - z);
  const poly = (pts, fill, r) => area(pts.map(([x, z]) => [X(x), Z(z)]), fill, r);
  const put = (front, rear, zf, zr, body, [w, h], height, lean = 0) => {
    const long = front - rear, [x0, z0, z1] = far ? [rear, zr, zf] : [front, zf, zr];
    return `<g transform="matrix(${[long / w, (z0 - z1) / w, 0, height / h, X(x0), Z(z0)].map((v) => Math.round(v * 1e4) / 1e4).join(" ")}) skewX(${lean})">${body}</g>`;
  };
  const text = (key, fill) => name(key, [0, 0, LETTERING[key].box[2]], fill), size = (key) => LETTERING[key].box.slice(2);
  const word = (key, fill, front, rear, zf, zr, height, lean) => put(front, rear, zf, zr, text(key, fill), size(key), height, lean);
  const all = {
    cover: { panel: [
    // The airbox and the cover's shoulder; the cover's rear and the crest.
    poly([[9.2, 112], [9.2, 104], [8.8, 95.2], [-40.5, 93], [-44, 96], [-48, 99.3], [-54, 102], [-54, 112]], ORANGE),
    poly([[-112, 92], [-112, 81], [-104.5, 73.2], [-96, 71], [-88, 68], [-82, 67.4], [-74, 62.2], [-64, 55.6], [-53, 48], [-50, 46], [-50, 43], [-90, 32], [-148, 32], [-148, 92]], ORANGE),
    ], marks: [
    word("seven", BLACK, 1, -36.5, 101.6, 100.2, 5.6),
    `<ellipse cx="${X(-2.5)}" cy="${Z(81.8)}" rx="4.8" ry="4.8" fill="none" stroke="#d5252c" stroke-width="0.75"/>`, name("ee", [X(-2.5) - 2, Z(81.8) - 2.7, 4.1, 5.4], "#d5252c"),
    put(-15, -92.5, 91, 89, chrome(WHITE), CHROME, 14.4),
    put(-90, -112.5, 65.2, 64.4, dell([0, 0, 22.8, 7.6], BLACK), [22.8, 7.6], 5.8), put(-88.4, -109.5, 58.6, 57.8, technologies([0, 0, 48.4, 9.2], BLACK), [48.4, 9.2], 3.8),
    word("cadence", BLACK, -61.4, -82, 56, 55.2, 4.2, -10), put(-61.4, -82, 56, 55.2, `<rect x="6.6" y="0" width="5" height="1.1" fill="${BLACK}"/>`, size("cadence"), 4.2, -10),
    word("number", BLACK, -114, -130, 78.6, 77.4, 13.4),
    put(30.5, 13, 71.6, 71.2, cisco([0, 0, 216, 114], WHITE), [216, 114], 9.6),
    ] },
    pod: { panel: [
    // The pod: the orange nose with the shop's name, the exchange's mark, the orange wedge.
    poly([[34, 58.3], [39.5, 55], [46, 50.2], [52, 45.4], [56.5, 43.8], [61, 44], [74, 48], [96, 53.4], [96, 60], [87, 60.8], [60, 60.4]], ORANGE),
    poly([[-20.5, 34.2], [-31, 40.5], [-38.5, 45.6], [-43, 46.9], [-51, 47], [-100, 34.4], [-86, 37.4], [-71, 39], [-55, 38], [-40, 36.6]], ORANGE),
    ], text: [word("seven", BLACK, 82.4, 47, 60, 58.4, 6.4)], marks: [
    put(37.5, -24.5, 56.2, 51.6, okx([0, 0, 157.4, 44.2], WHITE), [157.4, 44.2], 16.4),
    ] },
    tub: { panel: [
    // The tub and the nose: the orange over the top edge, the partners on the panel below.
    poly([[147, 76], [147, 66.5], [156, 59.5], [158, 58], [180, 57.9], [200, 57.5], [205, 54], [210, 52.9], [230, 49.4], [250, 45.6], [270, 41.8], [284, 38.4], [297.4, 35.2], [297.4, 76]], ORANGE),
    poly([[154.4, 61.4], [158.6, 57.8], [160.4, 51.2], [121, 49.6], [113, 55], [112.6, 57.6], [140, 60.4]], NAVY, 0.6),
    ], marks: [
    put(148.6, 115.6, 64.2, 66.2, mille([0, 0, 360, 28], WHITE), [360, 28], 3.4, -10),
    put(156.6, 149.4, 57.4, 57.3, nest("dpworld-emblem", [0, 0, 196, 128], [0, 0, 196, 128], "", bare), [196, 128], 5.6),
    put(148, 119, 57.6, 57.1, dpword([0, 0, 334, 48], WHITE), [334, 48], 4.5),
    word("bahrain", WHITE, 111.4, 101.6, 53.6, 53.4, 1.5),
    word("mclaren", WHITE, 197, 175, 49.4, 50.2, 3.4), put(174.6, 169.6, 50.6, 50.7, nest("speedmark", [0, 0, 20, 10], [0, 0, 20, 10], "", bare), [20, 10], 2.4),
    // The federation's badge below the nose: two rings and its letters.
    [-2.6, 2].map((q) => `<circle cx="${r2(X(225.4) + q)}" cy="${Z(41)}" r="3.1" fill="none" stroke="#c3c9d6" stroke-width="0.42"/>`), `<circle cx="${r2(X(225.4) + 2)}" cy="${Z(41)}" r="3.6" fill="none" stroke="#c3c9d6" stroke-width="0.5" stroke-dasharray="0.36 0.3"/>`, name("fia", [X(225.4) - 4.4, Z(43), 9, 4], "#d3d8e2"),
    ] },
  };
  return all[sheet][layer];
}
for (const [tag, far] of [["n", false], ["f", true]]) for (const [sheet, front, rear, top, low] of [["cover", 36, -134, 110, 30], ["pod", 92, -104, 72, 30], ["tub", 300, 96, 76, 26]]) for (const [kind, layers] of sheet === "pod" ? [["livery", ["panel", "text"]], ["marks", ["marks"]]] : [["livery", ["panel", "marks"]]]) {
  save(`${kind}-${sheet}-${tag}`, front - rear, top - low, `<g transform="translate(${far ? -(rear + 300) : -(300 - front)} ${-(110 - top)})">${layers.flatMap((layer) => side(far, sheet, layer)).flat(9).join("\n")}</g>`);
}

// ---------- the nose from above ----------
// y -24..24 and x 104..324; the names read from ahead.
{
  const Y = (x) => r2(x - 104), U = (y) => r2(24 + y), P = (pts) => pts.map(([y, x]) => [U(y), Y(x)]);
  const both = (half) => P([...half, ...half.slice().reverse().map(([y, x]) => [-y, x])]);
  const at = (key, y0, y1, x0, x1, fill = BLACK, slant = 0) => name(key, [U(y0), Y(x0), y1 - y0, x1 - x0], fill, slant);
  const feather = (i) => `<path transform="translate(${U(-0.2)} ${Y(276.4)}) rotate(${-75 + i * 30})" d="M-0.12 -1L-0.92 -4.6Q-0.8 -5.5 0 -5.5Q0.8 -5.5 0.92 -4.6L0.12 -1Z" fill="${BLACK}"/>`;
  save("livery-nosetop", 48, 220, [
    area(both([[0, 110], [-7, 118], [-13, 130], [-16.6, 137], [-17.6, 146], [-18, 157], [-24, 159], [-24, 297], [-12, 297], [-0.01, 302.6]]), ORANGE),
    area(both([[-24, 297], [-24, 312], [-11, 312], [-0.01, 316.2]]).concat(P([[24, 297], [12, 297], [0, 302.6], [-12, 297]])), NAVY),
    at("number", -10.5, 9, 147.5, 166.5), at("steve", -7, 6, 179.6, 180.9),
    `<rect x="${U(-9)}" y="${Y(192.2)}" width="17.6" height="7.2" fill="none" stroke="${BLACK}" stroke-width="0.4"/>`, at("hilton", -7.2, 6.8, 193.6, 197.7), at("stay", -8.6, 8, 200.6, 202),
    at("alteryx", -8.4, 7.4, 214.8, 219.4), area(P([[7, 223.4], [9, 223.4], [9, 224.8], [7, 224.8]]), "#233a7c"),
    at("webex", -8, 7, 227.2, 231.1), at("cisco", -4.4, 3.4, 232.3, 233.5),
    `<ellipse cx="${U(-0.5)}" cy="${Y(246.6)}" rx="7.3" ry="5.6" fill="none" stroke="${BLACK}" stroke-width="0.36"/>`, p(`M${U(-7.3)} ${Y(248)}Q${U(-0.5)} ${Y(250.4)} ${U(6.3)} ${Y(248)}A7.3 5.6 0 0 1 ${U(-7.3)} ${Y(248)}Z`, BLACK),
    at("estrella", -5.6, 1.8, 242.6, 245.2), at("galicia", -5, 4.8, 245, 248.2), `<circle cx="${U(3.6)}" cy="${Y(243.6)}" r="1.1" fill="none" stroke="${BLACK}" stroke-width="0.4"/>`,
    at("fxpro", -7.4, 6.4, 259.8, 264.4), [0, 1, 2, 3, 4, 5].map(feather), at("cnbc", -6, 5.6, 277.4, 280.4),
    pirelli([U(-6), Y(287.6), 11.2, 3.2], BLACK),
    ball(U(-1), Y(308.6), 5.3, 5), `<svg x="${U(-4.4)}" y="${Y(317.4)}" width="6.8" height="3" viewBox="0 0 20 10" preserveAspectRatio="none">${read("speedmark").match(/<path[\s\S]*?\/>/)[0]}</svg>`,
    [-13.4, 13.4].map((y) => `<circle cx="${U(y)}" cy="${Y(212)}" r="1.5" fill="${BLACK}"/><circle cx="${U(y)}" cy="${Y(212)}" r="0.6" fill="#7e8087"/>`),
  ]);
}

// ---------- the front wing ----------
// From above, y -100..100 and x 262..335. The three upper elements carry orange fields inside bare carbon edges; the
// exchange's letters run across the first two, Chrome's name along the main plane. Names read from ahead.
{
  let clips = ""; const field = (s, y0, y1, i, front, rear) => { const ys = Array.from({ length: 13 }, (_, k) => y0 + ((y1 - y0) * k) / 12), X = (y, t) => { const [a] = edge(i, y), [b] = edge(i + 1, y); return a + (b - a) * t; }; const drawn = area([...ys.map((y) => [100 + s * (y + (y < y0 + 1 ? 1.6 : 0)), X(y, front) - 262]), ...ys.slice().reverse().map((y) => [100 + s * y, X(y, rear) - 262])], ORANGE, 0.5); clips += drawn; return drawn; };
  const lay = ([y, x], [ay, ax], [uy, ux], [w, h], body) => `<g transform="matrix(${[ay / w, ax / w, -uy / h, -ux / h, y + uy + 100, x + ux - 262].map((v) => Math.round(v * 1e4) / 1e4).join(" ")})">${body}</g>`;
  save("livery-flaps", 200, 73, [
    [1, -1].flatMap((s) => [field(s, 21, 76, 1, 0.4, 0.95), field(s, 20, 75, 2, 0.12, 0.94), field(s, 20.5, 74, 3, 0.2, 0.94)]),
    `<clipPath id="fields">${clips}</clipPath><g clip-path="url(#fields)">`, lay([25.4, 305], [47, -23], [-1.8, -8.2], [157.4, 44.2], okx([0, 0, 157.4, 44.2], INK)), lay([-72.4, 282], [47, 23], [1.8, -8.2], [157.4, 44.2], okx([0, 0, 157.4, 44.2], INK)), "</g>",
  ]);
  save("livery-fwmain", 200, 73, [lay([33, 326.8], [37, -14.8], [-1.6, -5.2], CHROME, chrome(WHITE)), lay([-70, 312], [37, 14.8], [1.6, -5.2], CHROME, chrome(WHITE))]);
}
// The endplate from the side, x 306..256 and z 50..8.
for (const far of [false, true]) {
  const X = (x) => r2(far ? x - 256 : 306 - x), Z = (z) => r2(50 - z);
  save(`livery-fwplate-${far ? "f" : "n"}`, 50, 42, [
    area([[262, 28.7], [262, 46.7], [272, 46.3], [278, 45.4], [283.4, 42.2], [289.2, 36], [295.2, 28], [298.8, 22.9]].map(([x, z]) => [X(x), Z(z)]), ORANGE, 0.5),
    `<g transform="translate(${far ? X(270) : X(280)} ${Z(46)}) scale(0.98 0.86)">${sign(BLACK)}</g>`,
    `<g fill="${WHITE}">${[0, 1, 2, 3].map((i) => `<rect x="${r2((far ? X(259.4) : X(274.6)) + i * 1.5)}" y="${r2(Z(21.6))}" width="0.8" height="2.2"/>`).join("")}</g>`,
  ]);
}
save("arrow-pale", 17.4, 3.5, arrow([0.05, 0.05, 17.3, 3.4], PALE));

// ---------- the rear wing ----------
// The flap from ahead, y -64..64 and z 98..84; the main plane from above, y -64..64 and x -206..-166.
save("livery-rwflap", 128, 14, [
  area([[16.4, 1.7], [111.6, 1.7], [111.6, 11.4], [16.4, 11.4]], ORANGE, 0.4), area([[0, 1.6], [12.4, 1.6], [12.4, 12.4], [0, 12.4]], ORANGE), area([[115.6, 1.6], [128, 1.6], [128, 12.4], [115.6, 12.4]], ORANGE),
  okx([18.4, 3, 35.4, 7.3], INK), okx([73.4, 3, 35.4, 7.3], INK), [17.4, 63, 110.6].flatMap((x) => [2.6, 10.6].map((y) => `<circle cx="${x}" cy="${y}" r="0.42" fill="${BLACK}"/>`)),
]);
{
  const w = LETTERING.accel.box[2] + 5 + LETTERING.with.box[2];
  save("livery-rwmain", 128, 40, [
    area([[0, 8], [128, 8], [128, 40], [96, 40], [90, 34.4], [82, 31.4], [64, 30.6], [46, 31.4], [38, 34.4], [32, 40], [0, 40]], ORANGE, 0.5),
    `<g transform="translate(26 21) scale(${r2((88 / w) * 1000) / 1000} 0.98)">${name("accel", [0, 0, LETTERING.accel.box[2]], BLACK, -16)}${name("with", [LETTERING.accel.box[2] + 5, 0, LETTERING.with.box[2]], BLACK, -16)}</g>`,
  ]);
}
save("darktrace-wing", 94, 9.4, nest("darktrace", [0, 0, 135.27, 16], [0.2, 0.2, 93.6, 9], SILVER, (t) => flat(SILVER)(t)));
// The endplate from the side, x -168..-228 and z 88..36; the partner's diamonds beside its name.
for (const far of [false, true]) {
  const X = (x) => r2(far ? x + 228 : -168 - x), Z = (z) => r2(88 - z);
  const gem = (u, v) => `M${r2(u)} ${r2(v - 1)}L${r2(u + 1.6)} ${r2(v)}L${r2(u)} ${r2(v + 1)}L${r2(u - 1.6)} ${r2(v)}Z`;
  const box = [[-1.6, 0], [1.6, 0], [-1.6, 2], [1.6, 2], [0, 3.6]].map(([u, v]) => gem(u, v)).join("");
  const run = (front, rear, zf, zr, body, long) => { const [x0, z0, z1] = far ? [rear, zr, zf] : [front, zf, zr]; return `<g transform="matrix(${[(front - rear) / long, (z0 - z1) / long, 0, 1, X(x0), Z(z0)].map((v) => Math.round(v * 1e4) / 1e4).join(" ")})">${body}</g>`; };
  save(`livery-rwplate-${far ? "f" : "n"}`, 60, 52, [
    area([[-186.6, 56], [-222.6, 72.2], [-222.6, 90], [-168, 90], [-175.4, 87], [-176.4, 76], [-179.8, 69], [-183.6, 62]].map(([x, z]) => [X(x), Z(z)]), ORANGE),
    run(-181.4, -219.4, 78.4, 77, p(box, NAVY, `transform="translate(3.4 1.2) scale(1 0.98)"`) + name("dropbox", [8.4, 0.3, 29.4, 5.6], NAVY), 38),
    workday([far ? X(-224.4) : X(-208), Z(53), 16.4, 7.2], WHITE),
  ]);
}
save("dark-d", 17, 15, [`<clipPath id="letter"><path d="M0 0H15V8.6L13.4 15H0Z"/></clipPath><g clip-path="url(#letter)">`, nest("darktrace", [0, 0, 16.2, 16], [0.2, 0.2, 14.6, 14.6], SILVER, flat(SILVER)), "</g>"]);

// ---------- marks ----------
save("chrome-ball", 10, 10, ball(5, 5, 4.9));
// Yellow on a black strip between two yellow lines.
save("dewalt-yellow", 28, 7.4, [`<rect x="0" y="0.3" width="28" height="0.7" fill="#f7c313"/><rect x="0" y="6.4" width="28" height="0.7" fill="#f7c313"/>`, nest("dewalt-word", [0, 0, 820, 160], [2.4, 1.6, 23.2, 4.2], "", flat("#f7c313"))]);
save("vmware", 22, 4, [name("vm", [0.3, 0.8, 8.2, 2.8], WHITE), name("ware", [8.7, 0.86, 12.6, 2.74], WHITE)]);
save("senna", 7, 8, [lineOf("M5.4 0.8Q2.2 0.7 1.9 1.7Q1.8 2.5 3.6 2.9Q5.4 3.4 5.2 4.2Q4.8 5.2 1.7 5.1", WHITE, 0.55), lineOf("M5 1.7Q3 1.6 2.9 2M4.1 4.1Q3.9 4.5 2 4.4", WHITE, 0.3), name("senna", [0.8, 6.3, 5.4, 1], WHITE)]);
save("seven-white", 14, 2.4, name("seven", [0.2, 0.3, 13.6, 1.8], WHITE));
save("estrella-white", 14, 2.4, [name("estrella", [0.2, 0.2, 5.8, 1.6], WHITE), name("galicia", [6.6, 0.2, 5.4, 2], WHITE), `<circle cx="13" cy="1.1" r="0.7" fill="none" stroke="${WHITE}" stroke-width="0.3"/>`]);

// ---------- the wheels ----------
// Chrome's colours in quarters round the cover, 34 across; the sidewall in the yellow of the medium compound.
{
  const pt = (r, deg) => `${r2(17 + r * Math.cos((deg * Math.PI) / 180))} ${r2(17 + r * Math.sin((deg * Math.PI) / 180))}`;
  const quarter = (from, colour) => p(`M${pt(14.7, from)}A14.7 14.7 0 0 1 ${pt(14.7, from + 90)}L${pt(9, from + 90)}A9 9 0 0 0 ${pt(9, from)}Z`, colour);
  save("livery-wheel", 34, 34, [[140, "#2f6fe0"], [230, "#2c9b4c"], [-40, "#f3c51c"], [50, "#dd3a2c"]].map(([a, c]) => quarter(a, c)).concat(`<circle cx="17" cy="17" r="6.9" fill="none" stroke="${PAINT.chromelime}" stroke-width="3.4"/>`));
}
save("tyre-medium", 72, 72, tyreArt(read("pirelli")));
