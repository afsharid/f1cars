// The RB19's livery as artwork for the 3D view: node machines/redbull-rb19/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. The lines, panels and marks were read off photographs of 2023 by casting them
// from their solved cameras onto the model (outlines.mjs, sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model
// unit. The matt blue is the bodywork's material.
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
const RED = PAINT.paintred, YELLOW = PAINT.paintyellow, WHITE = "#f1f2f4", BLACK = "#0c0d10", INK = "#1b1d2c", ORANGE = "#f29a24";
const name = (key, [x, y, w, h], fill, slant = 0, more = "") => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" ${more} d="${d}"/>`; };
const bare = (t) => t.replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)|<!DOCTYPE[^>]*>/g, "").replace(/\s(sodipodi|inkscape):[\w-]+="[^"]*"/g, "");
const flat = (colour) => (t) => bare(t).replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"']*/g, `fill:${colour}`);
// Artwork by its own outline's box: [x, y, w], the height follows.
const mark = (key, box, more = (t) => t) => ([x, y, w, h], fill) => nest(key, box, [x, y, w, h ?? r2((w * box[3]) / box[2])], fill, (t) => flat(fill)(more(t)));
const mobil = mark("mobil", [0, 0, 300, 91.5]), oracle = mark("oracle", [0, 0.28, 230.7, 29.75]), pirelli = mark("pirelli", [0, 0, 189, 41.667]);
const honda = mark("honda", [-1181, 760, 2000, 215]), esso = mark("esso", [45, 54, 140, 50]), siemens = mark("siemens", [0, 0, 210, 50]), cdw = mark("cdw", [0, 0, 892.91, 447.52]);
// Bybit: white with the raised I in orange.
const bybit = ([x, y, w, h]) => nest("bybit", [0, 0, 13547, 4513], [x, y, w, h ?? r2(w * 0.3331)], "", (t) => bare(t.replace(/class="fil0"/g, `fill="${ORANGE}"`).replace(/class="fil1"/g, `fill="${WHITE}"`)));
const p = (d, fill, more = "") => `<path fill="${fill}" d="${d}" ${more}/>`;
const line = (pts, colour, width, more = "") => `<path fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" ${more} d="M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L")}"/>`;
const turned = (w, body) => `<g transform="translate(${w} 0) scale(-1 1)">${body}</g>`;
const both = (key, w, h, body) => { save(`${key}-n`, w, h, body); save(`${key}-f`, w, h, turned(w, body)); };

// ---------- the bull on the cover ----------
// From the side, x 26..-118 and z 110..62: the airbox yellow, the bull red with a yellow outline over the whole cover.
// The far side is its mirror image, but for the number.
const RING = (x, y, r, ry, letter, ring, ink) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="none" stroke="${ring}" stroke-width="0.28"/>${letter(ink)}`;
const one = (x, y) => p(`M${x} ${r2(y + 1.5)}L${r2(x + 3)} ${y}H${r2(x + 10.4)}L${r2(x + 7.6)} ${r2(y + 15.6)}H${r2(x + 1.8)}L${r2(x + 3.7)} ${r2(y + 4.4)}L${r2(x + 1.1)} ${r2(y + 4.6)}Z`, RED);
{
  const bull = p(OUTLINES.bullBack, YELLOW) + p(OUTLINES.bull, RED);
  save("livery-cover-n", 144, 48, bull + one(130.4, 27.4));
  save("livery-cover-f", 144, 48, turned(144, bull) + one(3.2, 27.4));
}
save("e-ring", 7, 4.6, RING(3.5, 2.3, 3.1, 2, (c) => name("ee", [2.7, 1.2, 1.7, 2.2], c), "#c8232c", "#c8232c"));

// ---------- the flanks ----------
// x 80..-84 and z 72..36: the title partner's name, Red Bull behind it, Rokt.
save("livery-pod-n", 164, 36, p(OUTLINES.redbull, RED) + p(OUTLINES.oracle, WHITE) + name("rokt", [42.7, 1.5, 21.7, 5.8], WHITE));
// The far side's names keep their places and read forward too.
save("livery-pod-f", 164, 36, p(OUTLINES.redbullF, RED) + p(OUTLINES.oracleF, WHITE) + name("rokt", [99.6, 1.5, 21.7, 5.8], WHITE));
// The red line along the pod's shoulder, from above: y 44..58 and x 76..-26.
save("livery-line", 14, 102, p("M3 3.4L4.6 3Q5.4 18 6.8 34Q9 56 9.4 72Q9.3 86 7.8 98.4L4.6 97.6Q6.8 86 6.8 72Q6.6 56 4.4 34Q3.4 18 3 3.4Z", RED));
// The tub: Bybit between two red bars. x 188..102 and z 64.6..52.6.
{
  const bars = area([[1, 9.3], [2.5, 6.4], [32.4, 5.8], [30.4, 9]], RED, 0.3) + area([[65, 8.2], [67.6, 5], [82, 4.4], [80.4, 7.6]], RED, 0.3);
  save("livery-tub-n", 86, 12, bars + bybit([33.4, 0.9, 30.3]));
  save("livery-tub-f", 86, 12, turned(86, bars) + bybit([22.3, 0.9, 30.3]));
}

// ---------- the nose ----------
// From the side, x 321..229 and z 58..24. From above, y -18..18 and x 203..321: both bulls' backs meet the yellow, the
// partners' names behind them and Honda Racing's sign ahead.
both("livery-nose", 92, 34, p(OUTLINES.noseBack, YELLOW) + p(OUTLINES.nose, RED));
{
  const Y = (x) => r2(x - 203), P = (pts) => pts.map(([y, x]) => [18 + y, x - 203]), mirror = (pts) => pts.map(([y, x]) => [-y, x]);
  const back = [[5.6, 262.5], [7, 259.7], [9.4, 257], [11.6, 255.8], [13.4, 254], [15, 251.4], [18, 247.6], [18, 282], [14.2, 276.4], [12, 273.6], [10, 270.6], [8.3, 267.8], [6.6, 265]];
  const hoof = [[8.7, 237.4], [11.2, 237.2], [13.6, 238.8], [14.9, 241.2], [15.4, 243], [16.4, 240.6], [18, 239], [18, 245], [15, 246.2], [13, 245.2], [11.6, 243], [10.4, 240.2]], ear = [[10.4, 264.8], [12, 265.6], [13.5, 267.4], [11.8, 266.4]];
  const side = (f) => area(P(f(back)), RED, 0.6) + line(P(f(back)).slice(0, 7), YELLOW, 0.8) + area(P(f(ear)), YELLOW, 0.3) + area(P(f(hoof)), RED, 0.5) + `<g stroke-linecap="round">${line([...P(f(hoof)), P(f(hoof))[0]], YELLOW, 0.75)}</g>`;
  save("livery-nosetop", 36, 118, [
    p(`M0 ${Y(262.7)}H36V${Y(314)}Q31.5 ${Y(318.4)} 27 ${Y(318.6)}Q18 ${Y(319.4)} 9 ${Y(318.6)}Q4.5 ${Y(318.4)} 0 ${Y(314)}Z`, YELLOW), side((a) => a), side(mirror),
    name("cashapp", [9.6, Y(206.9), 16.8, 3.7], WHITE), cdw([8.7, Y(211.6), 18.6, 8.9], WHITE), name("zoom", [9.2, Y(222), 17.6, 4.2], WHITE),
    p(`M9.4 ${Y(234.6)}L12.6 ${Y(229)}L14 ${Y(231)}L13.2 ${Y(231.2)}L12.7 ${Y(232.4)}L11.9 ${Y(232.9)}L10.9 ${Y(234.6)}ZM13.2 ${Y(228.4)}H14L17.2 ${Y(234.6)}H14.9L13.4 ${Y(230.4)}Z`, WHITE),
    name("arctic", [16.4, Y(228.7), 10.2, 2.4], WHITE), name("wolf", [18.4, Y(232), 7.8, 2.4], WHITE),
    pirelli([9.2, Y(237.6), 17.6, 3.9], WHITE), name("infinitum", [9.2, Y(244.2), 17.6, 3.3], WHITE), mobil([9.7, Y(250.4), 12.2, 4.2], WHITE),
    `<rect x="23.1" y="${Y(250.8)}" width="3.6" height="3.7" fill="none" stroke="${WHITE}" stroke-width="0.32"/>`, name("one", [24.2, Y(251.3), 1.5, 2.7], WHITE),
    name("hrc", [13.4, Y(305.4), 9.4, 2.4], INK, -14, `stroke="${INK}" stroke-width="0.7"`), name("racing", [13.2, Y(308.4), 9.2, 0.7], RED),
    `<ellipse cx="18" cy="${Y(314.5)}" rx="3.3" ry="1.1" fill="#a3202b" stroke="${INK}" stroke-width="0.2"/>`, `<ellipse cx="18" cy="${Y(314.5)}" rx="2" ry="0.42" fill="${WHITE}"/>`,
  ].join("\n"));
}

save("livery-tip", 32, 32, `<rect width="32" height="32" fill="${BLACK}"/>`);

// ---------- the scuttle ----------
// From above, y -20..20 and x 100..204, read from ahead: Oracle, the watchmaker's shield and the car's number; behind
// them, read from the cockpit's camera, the two bulls before the sun and the name.
{
  const Y = (x) => r2(x - 100);
  const beast = `<g transform="translate(17.4 0.4) scale(0.135) translate(-16 -7.6)">${p(OUTLINES.bullBack.replace(/M[^Z]*Z/, ""), YELLOW)}<g>${p(OUTLINES.bull, RED)}</g></g>`;
  const pair = `<circle cx="16" cy="4.6" r="3.6" fill="${YELLOW}"/>${beast}<g transform="translate(32 0) scale(-1 1)">${beast}</g>`;
  const ring = (cx) => `<ellipse cx="${cx}" cy="${Y(121.6)}" rx="2.5" ry="3.5" fill="none" stroke="${WHITE}" stroke-width="0.34"/><ellipse cx="${cx}" cy="${Y(121.6)}" rx="2.2" ry="3.2" fill="none" stroke="${RED}" stroke-width="0.2"/><path fill="none" stroke="${RED}" stroke-width="0.46" d="M${cx - 1} ${Y(123.4)}V${Y(119.8)}L${cx + 1} ${Y(123.4)}V${Y(119.8)}"/>`;
  save("livery-scuttle", 40, 104, [
    `<g transform="translate(36 ${Y(128)}) rotate(180) scale(1 0.92)">${pair}<g transform="translate(3.4 13.6) scale(0.252 0.3)">${p(OUTLINES.name, RED)}</g></g>`,
    ring(2.9), ring(37.1), oracle([5.4, Y(132.4), 29.2, 4.6], WHITE),
    nest("tagheuer", [0, 0, 83.08, 71.87], [8.1, Y(140.4), 23.8, 16.6], "", bare),
    p(`M12.6 ${Y(183.6)}L16.6 ${Y(180.2)}H26V${Y(200.6)}H17.4V${Y(187.6)}L14.6 ${Y(188.4)}Z`, RED),
  ].join("\n"));
}

// ---------- the front wing ----------
// From above, y -100..100 and x 262..335: Red Bull across the two lower elements, Bybit on the upper ones, laid along
// the wing's sweep.
{
  const H = 23.73, at = (o, [ax, ay], [ux, uy], w, h, body, x0 = 0) => `<g transform="matrix(${[ax / w, ay / w, -ux / h, -uy / h, o[0] + ux + 100, o[1] + uy - 262].map((v) => Math.round(v * 1e4) / 1e4).join(" ")}) translate(${-x0} 0)">${body}</g>`;
  const half = (from) => p(OUTLINES.name.split("Z").slice(0, -1).filter((q) => { const x = Math.min(...[...q.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => +m[1])); return from ? x > 50 : x < 50; }).map((q) => `${q}Z`).join(""), RED);
  save("livery-flaps", 200, 73, [at([-82, 307.6], [66, 22.4], [11.5, -27], 47.72, H, half(false)), at([28, 331.4], [57, -21.4], [-10.4, -28.6], 46.24, H, half(true), 53.76)].join("\n"));
  save("bybit-flaps", 200, 73, [at([-73, 275.6], [36, 15.4], [3.2, -9.8], 36, 12, bybit([0, 0, 36, 12])), at([37, 291], [36, -15.4], [-3.2, -9.8], 36, 12, bybit([0, 0, 36, 12]))].join("\n"));
}
save("esso-oval", 21.4, 14.8, `<ellipse cx="10.7" cy="7.4" rx="9.7" ry="6.4" fill="none" stroke="${WHITE}" stroke-width="1.6"/>` + esso([3.7, 4.5, 14, 5.9], WHITE));
save("a-one", 14.4, 13.8, name("a", [0.2, 2, 9.6, 11.6], WHITE) + name("one", [10.4, 0.2, 3.8, 8.4], WHITE));

// ---------- the rear wing ----------
save("bybit-wing", 94, 14, bybit([0.2, 0.2, 93.6, 13.6]));
save("oracle-wing", 94, 12.6, oracle([0.2, 0.2, 93.6, 12.2], "#aab3b4"));
// Mobil 1 with the o in red, the framed figure beside it; the brewer's alcohol-free mark below.
save("mobil-1", 47.4, 11, [mobil([0.2, 0.4, 33.4, 10.2], WHITE), `<circle cx="14.5" cy="6.35" r="2.75" fill="none" stroke="${RED}" stroke-width="2.1"/>`, `<rect x="36.2" y="0.7" width="10.6" height="8.7" fill="none" stroke="${WHITE}" stroke-width="0.5"/>`, name("one", [39.8, 1.7, 3.5, 6.7], WHITE)].join("\n"));
save("player", 27, 11.6, [name("player", [0.2, 0.2, 20, 6.6], WHITE), ...[0, 1, 2, 3, 4].map((i) => `<rect x="20.4" y="${r2(0.9 + i * 0.86)}" width="6.2" height="0.5" fill="${WHITE}"/>`), name("zero", [7.6, 6.5, 7.2, 4.8], WHITE), `<path fill="none" stroke="${WHITE}" stroke-width="0.5" d="M4 8.9H7M15.4 8.9H18.6"/>`].join("\n"));

// ---------- marks ----------
save("rauch-orange", 33.6, 12.8, nest("rauch", [0.2, 0.2, 26.6, 12.2], [0.1, 0.1, 33.4, 12.6], "", (t) => t.replace(/#f2c40c/g, "#f0952a").replace(/stroke="#d8161f" stroke-width="0.7"/g, 'stroke="#b5481c" stroke-width="0.26"').replace(/#1c6b34/g, "#3a3416")));
save("castore", 8, 6.4, p("M0.4 0.2Q1.2 0.6 2.2 2Q3 3.2 4 3.5Q5 3.2 5.8 2Q6.8 0.6 7.6 0.2Q7.9 1.6 7.2 2.8Q6 4.4 4 4.5Q2 4.4 0.8 2.8Q0.1 1.6 0.4 0.2ZM1.3 1.2Q1.3 2.6 2.6 3.4Q2.1 2.2 1.3 1.2ZM6.7 1.2Q5.9 2.2 5.4 3.4Q6.7 2.6 6.7 1.2Z", WHITE, 'fill-rule="evenodd"') + name("castore", [0.5, 5.2, 7, 0.9], WHITE));
save("honda-white", 37.6, 5.6, honda([0.2, 0.2, 37.2, 5.2], WHITE));
save("siemens-white", 16.8, 4, siemens([0.1, 0.1, 16.6, 3.8], WHITE));
save("hpe", 10, 6, `<rect x="0.5" y="0.4" width="9" height="2.6" fill="none" stroke="${WHITE}" stroke-width="0.62"/>${name("hpe1", [0.2, 3.7, 9.5, 1.05], WHITE)}${name("hpe2", [0.2, 5, 5.6, 1], WHITE)}`);
save("armorall", 13.4, 3.6, name("armor", [0.6, 0.5, 12.4, 2.9], WHITE, -12));
save("hrc", 13, 3, name("hrc", [0.6, 0.3, 7.4, 2.3], WHITE, -14, `stroke="${WHITE}" stroke-width="0.7"`) + `<g fill="${WHITE}"><rect x="8.6" y="0.5" width="3.6" height="0.4"/><rect x="8.4" y="1.3" width="4.2" height="0.4"/><rect x="8.2" y="2.1" width="3" height="0.4"/></g>`);
save("hard-rock", 10.4, 7, `<circle cx="5.4" cy="3.6" r="3" fill="none" stroke="#c6a26a" stroke-width="0.34"/>` + name("hardrock", [0.3, 1.7, 9.8, 2.7], WHITE));
save("fia", 7, 7, `<circle cx="3.5" cy="3.5" r="3.2" fill="none" stroke="#aeb4bc" stroke-width="0.4"/>` + name("fia", [1.3, 2.4, 4.4, 2.2], "#aeb4bc"));
save("billa", 9, 2.6, name("billa", [0.2, 0.2, 8.6, 2.2], WHITE));
save("sui", 6, 3, `<path fill="none" stroke="${WHITE}" stroke-width="0.34" d="M1.3 0.5Q2.4 1.7 1.3 2.5Q0.2 1.7 1.3 0.5Z"/>` + name("sui", [2.7, 0.7, 3, 1.9], WHITE));

// ---------- the 18-inch slick's sidewall ----------
// Pirelli's P Zero in the red of the soft compound; the band sits close to the tread.
const BAND = "#e2202c", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const bar = (from, to) => `<path d="M${polar(30, from)}A30 30 0 0 1 ${polar(30, to)}" fill="none" stroke="${BAND}" stroke-width="1.9"/>`;
save("tyre-pzero", 72, 72, pirelli([26, 4.6, 20, 4.4], BAND) + ringText("P ZERO", 28.4, 180, 0.42, BAND, 2.3) + bar(27, 153) + bar(207, 333));
