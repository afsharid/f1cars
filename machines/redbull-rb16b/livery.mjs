// The RB16B's livery as artwork for the 3D view: node machines/redbull-rb16b/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. The lines, panels and marks were read off photographs of 2021 by casting them
// from their solved cameras onto the model (outlines.mjs, sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model
// unit. The blue and the yellow of nose and airbox are the bodywork's materials.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { FLANK, HONDA, LETTERING } from "./lettering.mjs";
import { OUTLINES } from "./outlines.mjs";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const RED = PAINT.mattered, YELLOW = PAINT.matteyellow, BLUE = PAINT.matteblue, WHITE = "#f1f2f4", BLACK = "#0c0d10";
const name = (key, [x, y, w, h], fill, slant = 0, more = "") => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" ${more} d="${d}"/>`; };
const bare = (t) => t.replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)|<!DOCTYPE[^>]*>/g, "").replace(/\s(sodipodi|inkscape):[\w-]+="[^"]*"/g, "");
const flat = (colour) => (t) => bare(t).replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);
// Artwork by its own outline's box: [x, y, w], the height follows.
const mark = (key, box, more = (t) => t) => ([x, y, w, h], fill) => nest(key, box, [x, y, w, h ?? r2((w * box[3]) / box[2])], fill, (t) => flat(fill)(more(t)));
const paths = (keep) => (t) => { let i = -1; return t.replace(/<path[\s\S]*?\/>/g, (p) => (keep(++i) ? p : "")); };
const citrix = mark("citrix", [0, 0, 211.4, 70.8], paths((i) => i !== 6)), mobil = mark("mobil", [0, 0, 300, 91.5]), oracle = mark("oracle", [0, 0, 230.7, 30]);
const pirelli = mark("pirelli", [0, 0, 189, 41.667]), tz = mark("tezos", [0.1, 0.1, 46.7, 63.4]);
const honda = ([x, y, w, h], fill) => `<path transform="translate(${x} ${y}) scale(${r2(w * 10) / 1000} ${r2((h ?? w * 0.1069) * 93.56) / 1000})" fill="${fill}" d="${HONDA}"/>`;
const p = (d, fill, more = "") => `<path fill="${fill}" d="${d}" ${more}/>`;
const line = (pts, colour, width, more = "") => `<path fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" ${more} d="M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L")}"/>`;
const turned = (w, body) => `<g transform="translate(${w} 0) scale(-1 1)">${body}</g>`;
const both = (key, w, h, body) => { save(`${key}-n`, w, h, body); save(`${key}-f`, w, h, turned(w, body)); };

// ---------- the bull on the cover ----------
// From the side, x 14..-102 and z 110..66: red with a yellow outline, its head over the airbox. The far side is its mirror image.
both("livery-cover", 116, 44, p(OUTLINES.bullBack, YELLOW) + p(OUTLINES.bull, RED));

// ---------- the flanks ----------
// x 54..-70 and z 68..18: the name, larger ahead than behind, under a line that falls to the rear.
save("livery-pod-n", 124, 50, turned(124, p(OUTLINES.stripeF, RED)) + p(OUTLINES.redbullN, RED));
save("livery-pod-f", 124, 50, p(OUTLINES.stripeF, RED) + p(OUTLINES.redbullF, RED));
// The cooling outlet's surround behind the name is black: x -68..-134, z 52..14.
both("livery-tail", 66, 38, area([[1.5, 38], [0, 9], [1.6, 3.4], [7, 1.4], [40, 0.6], [66, 0], [66, 38]], BLACK));
for (const side of ["n", "f"]) { const [a, b, c, d] = FLANK[side]; save(`honda-tech-${side}`, 69, 16, `<g transform="${side === "n" ? "translate(0 0.4)" : ""}">${p(a, WHITE)}${p(b, WHITE, `stroke="${WHITE}" stroke-width="0.3"`)}${p(c, WHITE, `stroke="${WHITE}" stroke-width="0.25"`)}<path d="${d}" fill="none" stroke="${WHITE}" stroke-width="0.7"/></g>`); }

// ---------- the nose ----------
// From the side, x 284..220 and z 56..20: the same bull. From above, y -13..13 and x 205..306: both bulls' backs meet the
// yellow, the partners' names behind them and Honda's sign ahead.
both("livery-nose", 64, 36, p(OUTLINES.noseBack, YELLOW) + p(OUTLINES.nose, RED));
{
  const Y = (x) => x - 205, P = (pts) => pts.map(([y, x]) => [13 + y, Y(x)]);
  const back = [[-13, 247.5], [-12, 249.6], [-10.6, 252], [-8.4, 255], [-6.6, 256.9], [-4.9, 258.6], [-4.1, 260.4], [-4.4, 263], [-5.8, 267], [-7.8, 270.4], [-10.3, 273], [-13, 274.6]], ear = [[-10.4, 263.6], [-9.2, 262], [-7.6, 261], [-7.2, 261.6], [-8, 263.4], [-9.4, 264.3], [-10.4, 264.4]];
  const mirror = (pts) => pts.map(([y, x]) => [-y, x]);
  const bulls = [back, mirror(back)].map((b, i) => area(P(b), RED, 0.5) + area(P(i ? mirror(ear) : ear), YELLOW, 0.3) + line(P((i ? mirror(back) : back).slice(0, 5)), YELLOW, 0.75)).join("");
  save("livery-nosetop", 26, 101, [
    `<rect y="${Y(255.6)}" width="26" height="${306 - 255.6}" fill="${YELLOW}"/>`, bulls,
    oracle([4.4, Y(209.6), 17.2, 1.7], WHITE),
    tz([4.7, Y(213.4), 3], WHITE), name("tezos", [8.9, Y(214), 12.6, 3.1], WHITE),
    citrix([4.4, Y(221.1), 17.2, 5.6], WHITE), pirelli([4.6, Y(231), 16.8, 3.6], WHITE),
    name("infinitum", [4.3, Y(238.6), 17.4, 2.9], WHITE), mobil([4.3, Y(245.6), 12, 4], WHITE),
    `<rect x="17.7" y="${Y(245.6)}" width="3.9" height="4" fill="${WHITE}"/>`, name("one", [18.9, Y(246.2), 1.5, 2.8], BLUE),
    `<g fill="none" stroke="${BLACK}"><rect x="7.3" y="${Y(289.4)}" width="11.4" height="9" rx="2.2" stroke-width="0.42"/></g>`,
    p(`M9.4 ${Y(290.4)}Q10.1 ${Y(294.6)} 10.7 ${Y(297.4)}H12Q11.9 ${Y(295.2)} 13 ${Y(295.2)}Q14.1 ${Y(295.2)} 14 ${Y(297.4)}H15.3Q15.9 ${Y(294.6)} 16.6 ${Y(290.4)}H14.7Q14.5 ${Y(292.2)} 14.3 ${Y(293.6)}Q13 ${Y(294)} 11.7 ${Y(293.6)}Q11.5 ${Y(292.2)} 11.3 ${Y(290.4)}Z`, BLACK),
    `<ellipse cx="13" cy="${Y(303.6)}" rx="2.6" ry="1.1" fill="${RED}"/>`,
  ].join("\n"));
}

// ---------- the scuttle ----------
// From above, y -16..16 and x 108..206, read from ahead: the pair of bulls over the name at the windscreen, Honda, the
// watchmaker's shield and the car's number.
const three = (dx, more = "") => `<path transform="translate(${dx} 0)" d="${OUTLINES.three}" ${more}/>`;
const digits = (dx) => `<g fill="${RED}">${three(dx - 15.4)}${three(dx, `stroke="${BLUE}" stroke-width="0.9" paint-order="stroke"`)}</g>`;
const pair = ([x, y, w]) => {
  // Two small bulls head to head before the sun.
  const k = w / 34, one = `<g transform="translate(17.6 1) scale(0.145)">${p(OUTLINES.bull, RED)}</g>`;
  return `<g transform="translate(${x} ${y}) scale(${r2(k * 1000) / 1000})"><circle cx="17" cy="4.4" r="3.9" fill="${YELLOW}"/>${one}<g transform="translate(34 0) scale(-1 1)">${one}</g></g>`;
};
{
  const Y = (x) => x - 108;
  save("livery-scuttle", 32, 98, [
    `<g transform="translate(5.4 ${Y(114.4)}) scale(0.17 0.14) translate(-9 -14)">${p(OUTLINES.redbullF, RED)}</g>`,
    pair([4.6, Y(121.5), 22.8]), honda([4, Y(139.4), 24, 4], WHITE),
    nest("tagheuer", [0, 0, 83.08, 71.87], [5.6, Y(148.4), 20.8, 18.4], "", bare),
    `<g transform="translate(3.2 ${Y(178.4)}) scale(0.84 1.24) translate(-3.8 -2.1)">${digits(0)}</g>`,
  ].join("\n"));
}

// ---------- the front wing ----------
// From above, y -100..100 and x 265..335: the red of the bull and the sun cut into patches that run on from flap to flap.
{
  const patches = [
    [[-95.4, 271.6], [-89.6, 273], [-92.4, 281], [-94, 280]], [[-83.4, 276], [-77.4, 275], [-73.6, 276.4], [-75, 294.6], [-79.6, 294], [-88, 290.6], [-83.2, 286], [-82, 282]],
    [[-78, 294.6], [-70, 296.6], [-65, 299], [-62.4, 303], [-62, 309.6], [-65.6, 308.4], [-69, 304], [-73, 299.6]], [[-54.6, 312], [-53.4, 308.4], [-48, 306.4], [-44, 307.4], [-42.6, 310], [-44, 312]],
    [[-39.4, 311], [-38.2, 305], [-35.2, 301], [-33, 294], [-29.4, 288], [-28.6, 304], [-31.6, 308.6]],
    [[-63.6, 311.6], [-46.8, 315.4], [-34, 311.8], [-35.6, 317], [-40, 320], [-46.4, 322.4], [-47.2, 318], [-50.4, 316.6], [-55.4, 317], [-56.8, 319.6], [-62.4, 318]],
    [[-63, 321], [-56, 323.6], [-45.4, 325.6], [-37.6, 324], [-43, 328.6], [-52, 329.4], [-58, 326]],
    [[29.6, 294.6], [41.6, 294.6], [45, 298], [47, 304], [49, 312.4], [41, 312], [41, 309], [38.2, 307.4], [36, 309], [33.6, 309.4], [28.6, 307.6]],
    [[31, 314.6], [34, 313], [37, 316], [39.4, 322], [35.6, 321.4]], [[42.8, 322.4], [42, 318], [47, 316.4], [57, 314.2], [57.4, 317], [50.4, 320.6]],
    [[54.6, 309.6], [62, 303.2], [63.4, 305], [56, 311.4]], [[60.6, 313], [68, 309.6], [69.4, 312], [62, 315.4]], [[67.6, 300], [79.6, 295.4], [80.4, 298.4], [69, 301.6]],
    [[44, 327], [55, 324], [66, 319.6], [67.4, 322], [61.6, 326], [50.4, 329.2], [43.6, 329.4]], [[76.6, 315], [88, 309.8], [87.4, 312.4], [78.6, 316.4]],
    [[76.6, 277.6], [80, 276.6], [81.2, 284], [76.4, 285.4]], [[84, 276], [92, 273], [93.4, 281], [86.2, 282.4]], [[76.4, 287.4], [82, 286], [84.2, 290.4], [76.4, 293.6]], [[87, 285], [92, 283.4], [92.8, 288.4], [88.2, 286.8]],
  ];
  save("livery-flaps", 200, 70, patches.map((b) => area(b.map(([y, x]) => [y + 100, x - 265]), RED, 0.9)).join("\n"));
}
save("wing-text", 24, 2.6, name("weRace", [0.3, 0.2, 23.4, 2.2], WHITE));
// Mobil 1 with the ring in its o and the framed figure.
save("mobil-1", 52, 13, [mobil([0.4, 0.8, 37.4, 11.6], WHITE), `<g fill="none" stroke="${BLUE}" stroke-width="0.42"><circle cx="16.75" cy="7.55" r="3.05"/></g>`, `<rect x="40" y="0.8" width="11.4" height="11.4" fill="none" stroke="${WHITE}" stroke-width="0.6"/>`, name("one", [43.6, 2.2, 4, 8.6], WHITE)].join("\n"));

// ---------- the rear wing's endplates ----------
// x -158..-230 and z 105..35: black over a red field whose lower edge curls into the fold in ridges, Tezos on the lower plate.
for (const side of ["n", "f"]) {
  const N = side === "n", X = (x) => (N ? -158 - x : x + 230), start = (a, b) => r2(Math.min(X(a), X(b))), P = (pts) => pts.map(([x, z]) => [X(x), 105 - z]);
  const scroll = (x0, z1, r) => { const s = N ? 1 : -1, a = X(x0), b = X(-213.4); return `M${r2(a)} ${105 - 78}C${r2(a + s * 0.4)} ${r2(105 - z1 - r * 0.3)} ${r2(a + s * r * 0.5)} ${r2(105 - z1)} ${r2(a + s * r)} ${r2(105 - z1)}H${r2(b)}`; };
  save(`livery-plate-${side}`, 72, 70, [
    area(P([[-158, 105], [-230, 105], [-230, 35], [-158, 35]]), BLACK),
    area(P([[-158, 91.2], [-200, 91.5], [-230, 92.8], [-230, 67], [-216.4, 66.6], [-216.4, 64.9], [-192, 64.7], [-187.6, 66.4], [-184.6, 69.6], [-185.6, 76.6], [-181.6, 74.4], [-179.4, 69.4], [-178, 67], [-158, 66.6]]), RED),
    `<g fill="none" stroke="#7c1022" stroke-width="0.55" stroke-opacity="0.85">${[[-189.4, 67.2, 9], [-192, 69.4, 8.4], [-194.8, 71.6, 7.4], [-197.8, 73.6, 6]].map((a) => `<path d="${scroll(...a)}"/>`).join("")}</g>`,
    line(P([[-170, 76], [-168.2, 71.6], [-165, 66.6]]), "#3a0a12", 1.3), line(P([[-196, 86], [-212, 88], [-227, 90.8]]), "#7c1022", 0.22), line(P([[-193, 80.4], [-210, 81.6], [-224.6, 84.4]]), "#7c1022", 0.22),
    name("esso", [start(-171.8, -214.6), 16.6, 42.8, 10.6], WHITE),
    name("a", [start(-188, -202) + 0, 1.6, 10.4, 11.4], WHITE, -8), name("one", [start(-188, -202) + 10.4, 1, 4, 7], WHITE, -8),
    tz([start(-171.6, -207.4), 43.6, 6.6, 8.8], WHITE), name("tezos", [start(-171.6, -207.4) + 9.4, 44.6, 26, 6.8], WHITE),
  ].join("\n"));
}
save("honda-wing", 100, 11, honda([0.4, 0.4, 99.2, 10.2], WHITE));

// ---------- marks ----------
save("number-33", 36, 22, digits(0));
save("oracle-white", 60.4, 8.6, oracle([0.2, 0.2, 60, 8.2], WHITE));
both("stripe", 42, 5, area([[0, 1.6], [42, 0.4], [40.4, 3.2], [38.6, 3.4], [0, 4.7]], RED));
save("citrix-white", 21.6, 7.4, citrix([0.2, 0.1, 21.2, 7.1], WHITE));
save("e-ring", 12, 9, `<ellipse cx="6" cy="4.5" rx="5.6" ry="4.1" fill="none" stroke="${WHITE}" stroke-width="0.32"/><path fill="none" stroke="#e8909c" stroke-width="0.3" d="M8.4 2.2H4.6L3.8 7H7.8L8 5.9H5.4L5.6 4.9H7.8L8 3.9H5.8L5.9 3.2H8.2Z"/>`);
save("tezos-panel", 18, 18, tz([5.4, 0.1, 7.8, 10.5], WHITE) + name("tezos", [0.3, 12.2, 17.4, 5.4], WHITE));
save("telcel-white", 31, 9.4, nest("telcel", [27.5, 0.4, 72.2, 20.9], [0.2, 0.2, 30.6, 9], WHITE, flat(WHITE)));
save("tezos-halo", 16.4, 3.6, tz([0.1, 0.1, 2.5], WHITE) + name("tezos", [3.6, 0.5, 9.2, 2.5], WHITE) + tz([13.8, 0.1, 2.5], WHITE));
save("cat", 13, 9, p(OUTLINES.cat, WHITE));
save("rauch-orange", 33, 12, nest("rauch", [0.2, 0.2, 26.6, 12.2], [0.1, 0.1, 32.8, 11.8], "", (t) => t.replace(/#f2c40c/g, "#f3981d").replace(/stroke="#d8161f" stroke-width="0.7"/g, 'stroke="#4a2410" stroke-width="0.26"').replace(/#1c6b34/g, "#2b1a12")));
save("siemens", 16, 3.4, name("siemens", [0.1, 0.2, 15.8, 3], WHITE));
save("armorall", 13.4, 3, name("armor", [0.6, 0.1, 12.4, 2.8], WHITE, -12));
save("hpe", 10, 6, `<rect x="0.5" y="0.4" width="9" height="2.6" fill="none" stroke="${WHITE}" stroke-width="0.62"/>${name("hpe1", [0.2, 3.7, 9.5, 1.05], WHITE)}${name("hpe2", [0.2, 5, 5.6, 1], WHITE)}`);
save("honda-white", 14, 1.7, honda([0.1, 0.1, 13.8, 1.5], WHITE));
save("honda-sign", 5, 4, `<g transform="translate(-6.2 -0.2) scale(0.4)"><rect x="16.6" y="1.4" width="10" height="8" rx="2" fill="none" stroke="${WHITE}" stroke-width="0.6"/><path fill="${WHITE}" d="M18.6 2.4Q19.2 6 19.7 8.4H20.8Q20.7 6.6 21.6 6.6Q22.5 6.6 22.4 8.4H23.5Q24 6 24.6 2.4H23Q22.8 4 22.7 5.2Q21.6 5.5 20.5 5.2Q20.4 4 20.2 2.4Z"/></g>`);
save("mobil-small", 17, 3.4, mobil([0.1, 0.1, 10.8], WHITE) + `<rect x="12" y="0.2" width="3" height="3" fill="${WHITE}"/>` + name("one", [12.9, 0.7, 1.1, 2], BLUE));

// ---------- the slick's sidewall ----------
// Pirelli's P Zero in the red of the soft compound, as on the car in Austria.
const BAND = "#de2233", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const bar = (from, to) => `<path d="M${polar(28.4, from)}A28.4 28.4 0 0 1 ${polar(28.4, to)}" fill="none" stroke="${BAND}" stroke-width="2.6"/>`;
save("tyre-pzero", 72, 72, pirelli([22.4, 5.8, 27.2, 6.4], BAND) + ringText("P ZERO", 26.4, 180, 0.62, BAND, 2.8) + bar(38, 146) + bar(214, 322));
