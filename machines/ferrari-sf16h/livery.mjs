// The SF16-H's livery as artwork for the 3D view: node machines/ferrari-sf16h/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. The lines, panels and marks were read off photographs of 2016 by casting rays
// from their solved cameras onto the model (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit.
// The red, the white cover and the black foot are the bodywork's materials.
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
const RED = PAINT.paintred, WHITE = "#f1f2f3", BLACK = "#17181b", YELLOW = "#f7d51d", GREEN = "#0b8f4a", BANK = "#d8101f", GREY = "#8d9096";
const name = (key, [x, y, w, h], fill, slant = 0, more = "") => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; return `<path transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) skewX(${slant}) translate(${-box[0]} ${-box[1]})" fill="${fill}" ${more} d="${d}"/>`; };
const flat = (colour) => (t) => t.replace(/<style[\s\S]*?<\/style>|<metadata[\s\S]*?<\/metadata>|<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/g, "").replace(/\s(sodipodi|inkscape):[\w-]+="[^"]*"/g, "").replace(/\sfill="(?!none)[^"]*"/g, "").replace(/fill:(?!none)[^;"]*/g, `fill:${colour}`);
// Artwork by its own outline's box: [x, y, w], the height follows.
const mark = (key, box, more = (t) => t) => ([x, y, w, h], fill) => nest(key, box, [x, y, w, h ?? r2((w * box[3]) / box[2])], fill, (t) => flat(fill)(more(t)));
const paths = (keep) => (t) => { let i = -1; return t.replace(/<path[\s\S]*?\/>/g, (p) => (keep(++i) ? p : "")); };
const hublot = mark("hublot", [0, 23.6, 69.27, 13.5]), kaspersky = mark("kaspersky", [0, 0, 443, 97]), mahle = mark("mahle", [1, 1, 153, 32]);
const pirelli = mark("pirelli", [0, 0, 189, 41.667]), rayban = mark("rayban", [7.5, 6, 141.4, 74.2]), skf = mark("skf", [0, 0, 27.5, 6.63]);
const brembo = mark("brembo", [49, 0, 145, 45.2], paths((i) => i === 1));
// The bank's older mark: a low flame and tall letters, weighted a little for the car's bolder cut.
const word = mark("santander", [114.3, 25, 281.3, 54.5], paths((i) => i > 0));
const bank = ([x, y, w], fill) => `<g stroke="${fill}" stroke-width="5" stroke-linejoin="round">${flame([x, r2(y + w * 0.012), r2(w * 0.174), r2(w * 0.15)], fill)}${word([r2(x + w * 0.2), r2(y + w * 0.004), r2(w * 0.796), r2(w * 0.158)], fill)}</g>`;
const flame = mark("santander", [4, 3.8, 87, 79], paths((i) => i === 0));
const claro = mark("claro", [140, 520, 1500, 540], paths((i) => i === 4)), telcel = mark("telcel", [27, 0.4, 73, 20.9], paths((i) => i > 7));
// A measured line, drawn as a smooth curve through its points.
const smooth = (points, n = 90) => {
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const X = curve(at.map((s, i) => [s, points[i][0]])), Y = curve(at.map((s, i) => [s, points[i][1]]));
  return Array.from({ length: n + 1 }, (_, i) => { const s = (at.at(-1) * i) / n; return [X(s), Y(s)]; });
};
const line = (pts, colour, width) => `<path fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round" d="M${pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L")}"/>`;

// ---------- the engine cover ----------
// Seen from the side, x 8..-152 and z 104..54. The two sides are not mirror images: the red leaf's stem stands at the
// front on the left and at the back on the right, so that it reads the same way round on both.
const COVER = {
  n: {
    crest: [[-8, 99], [-12.7, 99.5], [-22.7, 100.9], [-32.7, 101.3], [-42.7, 100.5], [-55.2, 97.9], [-64.6, 95.1], [-74, 91.5], [-83.4, 87], [-92.9, 81.7], [-102.3, 77]],
    tail: [[-13.4, 71.6], [-27, 71.7], [-42, 71.2], [-54.8, 71.4], [-73.8, 72.5], [-92.8, 74.4], [-104.1, 76.3], [-119, 79]],
    foot: [[-13.4, 71.4], [-27.2, 71.5], [-42.3, 70.4], [-56.3, 68.8], [-64.2, 67.6], [-83.1, 64.9], [-102, 62.7], [-120.9, 61.4], [-153, 61.4]],
    leaf: [[[-12.9, 96.8], [-37, 96.9], [-58, 96.2]], [[-58, 96.2], [-54.7, 95.6], [-47.6, 94.2], [-37.6, 90.6], [-29.6, 86], [-23.6, 80.8], [-19.5, 76.6], [-13.6, 72.2]], [[-13.6, 72.2], [-12.9, 75.1], [-12.8, 88.1], [-12.9, 96.8]]],
    panel: [[-60.8, 96.2], [-55.6, 94.6], [-54.4, 93.4], [-54.2, 82], [-54.1, 72]],
    sf: [-23.2, 78.5], shield: [-20.6, 95.4],
  },
  f: {
    crest: [[-8, 98.6], [-12.2, 99.2], [-16.7, 100.1], [-27.2, 101.2], [-36.9, 101.1], [-46.4, 100.2], [-55.8, 98.4], [-65.7, 95.5], [-80.5, 90.3], [-90, 85.5], [-99.2, 80.1], [-104.3, 75.7]],
    tail: [[-18, 72.2], [-57.6, 71.4], [-63.7, 71.7], [-79.2, 72.3], [-91.5, 72.8], [-102.8, 74.7], [-111.2, 76.8], [-119, 78.4]],
    foot: [[-14, 71.8], [-27, 71.5], [-37.5, 70.6], [-43.8, 69.9], [-56, 68.7], [-75.8, 66.3], [-90, 64.4], [-108, 62.7], [-129.2, 61.4], [-153, 61.4]],
    leaf: [[[-61.9, 94.7], [-44.4, 95.2], [-17.7, 94.9]], [[-17.7, 94.9], [-25.6, 92], [-33.8, 88.4], [-41, 85.4], [-49.8, 80], [-54, 75.6], [-59, 70.2], [-64.4, 65.4]], [[-64.4, 65.4], [-61.4, 73.4], [-61.9, 83.3], [-61.9, 94.7]]],
    panel: [[-15.7, 95.2], [-21, 93.4], [-22, 91.6], [-20.8, 82], [-19.2, 76], [-18, 73.4]],
    sf: [-50.6, 76.9], shield: [-55.4, 93.2],
  },
};
const shieldArt = (w) => {
  // The yellow shield under the Italian colours, with the horse and the two letters.
  const k = w / 20;
  return `<g transform="scale(${r2(k * 1000) / 1000})"><path fill="${BLACK}" d="M0.2 4.2Q10 0.8 19.8 4.2Q20.4 18.6 10 26.6Q-0.4 18.6 0.2 4.2Z"/><path fill="${YELLOW}" d="M0.7 4.6Q10 1.5 19.3 4.6Q19.7 18.3 10 25.9Q0.3 18.3 0.7 4.6Z"/>${[[0, GREEN], [0.8, WHITE], [1.6, BANK]].map(([d, c]) => `<path fill="none" stroke="${c}" stroke-width="0.82" d="M0.2 ${2.9 - 0 + d * 0.72}Q10 ${-0.5 + d * 0.72} 19.8 ${2.9 + d * 0.72}"/>`).join("")}${nest("prancing-horse", [0, 0, 162, 224], [4.4, 4.7, 10.8, 15], BLACK)}${name("sf", [6.7, 20.2, 6.6, 2.7], BLACK)}</g>`;
};
const SHIELD = 27 / 20;
for (const side of ["n", "f"]) {
  const c = COVER[side], X = (x) => (side === "n" ? 8 - x : x + 152), P = (pts) => pts.map(([x, z]) => [X(x), 104 - z]);
  const crest = P(smooth(c.crest)), tail = P(smooth(c.tail)), foot = P(smooth(c.foot)), leaf = c.leaf.flatMap((edge) => P(smooth(edge, 40)));
  const [sx, sz] = P([c.sf])[0], [hx, hz] = P([c.shield])[0];
  save(`livery-cover-${side}`, 160, 50, [
    area([...crest, ...P([[-119, 78.8], [-119, 104.4], [-8, 104.4]])], RED),
    area([...tail, ...P([[-153, 86], [-153, 61.4]]), ...[...foot].reverse()], BLACK),
    area([...foot, ...P([[-153, 53.8], [-13.4, 53.8]])], RED),
    line(tail.slice(18), WHITE, 0.6),
    `<g stroke="${WHITE}" stroke-width="2" stroke-linejoin="round">${area(leaf, WHITE)}</g>`,
    line(P(c.panel), GREY, 0.35),
    area(leaf, RED),
    // The team's name between its two bars.
    `<g transform="translate(${r2(sx)} ${r2(sz)})">${name("scuderia", [1.6, 0, 20, 1.75], BLACK, -14, `stroke="${BLACK}" stroke-width="0.5"`)}${name("ferrari", [9.6, 2.3, 18, 1.75], BLACK, -14, `stroke="${BLACK}" stroke-width="0.5"`)}<path fill="${BANK}" d="M22.4 0H28.6L28.2 1.75H22ZM0.6 2.3H9L8.6 4.05H0.2Z"/></g>`,
    `<g transform="translate(${r2(hx - 5.4)} ${r2(hz)})">${shieldArt(10.6)}</g>`,
  ].join("\n"));
}

// ---------- the white band along the tub and the nose ----------
// From the side, x 268..78 and z 54..6: a thin white line, a gap of red, then the white band; black under it.
const TOP = [[78, 26.6], [83, 29.3], [92, 34], [100, 38.3], [108.4, 43.4], [113, 45.6], [120.3, 48.3], [129.4, 49.5], [139.7, 50], [150, 49.7], [160.4, 48.8], [175, 47.3], [188.7, 45.4], [202.5, 42.8], [213.1, 40.5], [223.7, 38.2], [234.2, 35.4], [245, 32.3], [251.5, 30], [255.8, 27.4], [258.8, 23.4], [261.8, 18], [264.4, 12], [265.6, 6]];
const SECOND = [[78, 24.8], [83, 27.4], [92, 32], [100, 36.3], [108.5, 41.5], [113, 43.8], [120.3, 46.7], [129.5, 48], [139.7, 48.5], [150, 48.1], [160.5, 47.2], [175, 45.7], [188.7, 43.8], [202.4, 41.2], [213, 38.9], [223.6, 36.6], [234.2, 33.7], [244.4, 30.6], [250.4, 28.4], [254.2, 26], [257, 22.4], [260.1, 17], [262.7, 11], [263.7, 6]];
const LOW = [[78, 23.4], [83, 26], [92, 29], [99, 30.8], [108.6, 33.3], [117.6, 35.7], [126.5, 37.4], [139.6, 39], [150, 40.2], [163, 41.4], [175, 41.8], [188, 40.9], [202.2, 38.6], [213, 36.7], [223, 34.6], [233.9, 31.9], [243.4, 29], [249, 26.9], [252.4, 24.6], [255.2, 21], [258.2, 15.8], [260.6, 10.6], [261.6, 6]];
{
  const P = (pts, dz = 0) => smooth(pts, 160).map(([x, z]) => [268 - x, 54 - z - dz]);
  const top = P(TOP), second = P(SECOND), low = P(LOW);
  save("livery-band", 190, 48, [
    area([...low, ...[...low.map(([x, y]) => [x, y + 2.6])].reverse()], BLACK),
    area([...second, ...[...low].reverse()], WHITE), line(second, BLACK, 0.12), line(top.map(([x, y]) => [x, y + 0.3]), WHITE, 0.62),
  ].join("\n"));
}
// The same pair of lines along the pod's foot: x 74..-142 and z 40..20.
{
  const foot = smooth([[74, 28.8], [65.5, 28.1], [48.6, 25.8], [33.7, 24.7], [10, 24.7], [-16, 25], [-36, 25.9], [-55, 29.4], [-82, 33.9], [-100, 35.6], [-124, 36.4], [-142, 36.6]], 160).map(([x, z]) => [74 - x, 40 - z]);
  const down = (d) => foot.map(([x, y]) => [x, y + d]);
  save("livery-pod", 216, 20, [area([...down(1.9), ...[...down(6)].reverse()], BLACK), line(down(0.3), WHITE, 0.55), line(down(1.5), WHITE, 0.95)].join("\n"));
}

// ---------- the rear wing's endplates ----------
// x -150..-222 and z 104..40. Left and right carry the same marks, each reading the right way round.
const shell = ([x, y, w], ring) => `${ring ? `<g transform="translate(${r2(x + w / 2)} ${r2(y + w * 0.4633)}) scale(1.13) translate(${r2(-x - w / 2)} ${r2(-y - w * 0.4633)})">${nest("shell", [1, 1, 148, 137], [x, y, w, r2(w * 0.9257)], WHITE, flat(WHITE))}</g>` : ""}${nest("shell", [1, 1, 148, 137], [x, y, w, r2(w * 0.9257)], "", (t) => t.replace(/#DA291C/gi, RED))}`;
// OMR's round sign and three bars into the R.
const omr = ([x, y, w], fill) => `<g transform="translate(${x} ${y}) scale(${r2((w / 30) * 1000) / 1000})"><circle cx="5.2" cy="5.2" r="4.3" fill="none" stroke="${fill}" stroke-width="1.8"/><path fill="${fill}" d="M5.2 2.3L7.6 6.6H2.8ZM11.6 0.1H13.8V10.3H11.6ZM15 0.1H17.2V10.3H15ZM18.4 0.1H20.6V10.3H18.4Z"/><path fill="none" stroke="${fill}" stroke-width="2" d="M21.6 1.1H26.4Q28.6 1.1 28.6 3.2T26.4 5.4H22.6L28.8 10"/></g>`;
for (const side of ["n", "f"]) {
  const X = (x) => (side === "n" ? -150 - x : x + 222);
  const poly = (pts, c) => area(pts.map(([x, z]) => [X(x), 104 - z]), c), start = (a, b) => Math.min(X(a), X(b));
  const low = (d) => [[-176, 45.6 + d], [-185, 49.4 + d], [-200, 55.6 + d], [-222, 64.8 + d]];
  save(`livery-plate-${side}`, 72, 98, [
    poly([[-150, 78], [-150, 90.5], [-222, 90.5], [-222, 78]], WHITE),
    poly([[-150, 36], ...low(-2.6), [-222, 7], [-150, 7]], BLACK),
    poly([...low(0), ...low(-0.8).reverse()], WHITE), poly([...low(-1.6), ...low(-3).reverse()], WHITE),
    ...(side === "n" ? [shell([X(-166.4), 4.6, 7.6], true), name("vpower", [X(-177), 6, 35.6, 6.4], WHITE)] : [shell([X(-212.6), 4.6, 7.6], true), name("vpower", [X(-202.4), 6, 34.8, 6.4], WHITE)]),
    bank([start(-157, -213), 15.4, 56], BANK),
    omr([start(-190.4, -212.4), 27.2, 22], WHITE), mahle([start(-188.2, -212.8), 37.2, 24.6], WHITE),
  ].join("\n"));
}
save("flame-white", 20, 18.9, flame([0.1, 0.05, 19.8, 18.6], WHITE));
save("flame-red", 20, 18.9, flame([0.1, 0.05, 19.8, 18.6], BANK));

// ---------- marks ----------
save("shield", 20, SHIELD * 20, shieldArt(20));
save("shell-pod", 36, 33.6, shell([2.2, 2.2, 31.6], true));
save("shell-nose", 24, 22.4, shell([1.5, 1.5, 21], true));
save("shell-small", 5, 4.7, shell([0.1, 0.05, 4.8]));
save("ups-flat", 20, 23.8, nest("ups", [0, 0, 73.3, 87], [0.1, 0.05, 19.8, 23.6], "", (t) => t.replace(/<path[^>]*#C86E14[^>]*>/g, "")));
save("santander-white", 48, 8, bank([0.2, 0.1, 47.4], WHITE));
save("santander-red", 48, 8, bank([0.2, 0.1, 47.4], BANK));
save("santander-wing", 66, 10.9, bank([0.3, 0.1, 65.2], BANK));
save("weichai", 26, 8.6, name("weichai", [0.8, 0.2, 24.8, 4.4], BLACK, -10) + name("weichaiZh", [6.4, 5.4, 14, 3], BLACK));
save("weichai-white", 27, 8.6, name("weichai", [0.8, 0.2, 25.6, 4.4], WHITE, -10) + name("weichaiZh", [6.4, 5.4, 14, 3], WHITE));
save("alfa", 20, 20, `<circle cx="10" cy="10" r="9.6" fill="none" stroke="${WHITE}" stroke-width="0.6"/><circle cx="10" cy="10" r="6" fill="none" stroke="${WHITE}" stroke-width="0.5"/>${[..."ALFA ROMEO"].map((c, i) => { if (c === " ") return ""; const a = -98 + i * 21.8, { box, d } = LETTERING[`ring${c}`]; return `<path fill="${WHITE}" transform="translate(${r2(10 + 7.8 * Math.sin((a * Math.PI) / 180))} ${r2(10 - 7.8 * Math.cos((a * Math.PI) / 180))}) rotate(${r2(a)}) scale(0.3) translate(${r2(-box[0] - box[2] / 2)} ${r2(box[3] / 2)})" d="${d}"/>`; }).join("")}<path fill="${WHITE}" d="M6.2 5.4H8.3V8.8H9.6V10.9H8.3V14.9H6.2V10.9H4.6V8.8H6.2Z"/><path fill="none" stroke="${WHITE}" stroke-width="1.35" stroke-linecap="round" d="M11.2 6.4C13.4 5 15 6.6 13.6 7.9C12 9.2 10.6 9 11.2 10.4C12 11.6 14.8 10.4 14.6 12C14.2 13.4 11 12.4 11.2 14.2C11.6 15 12.8 14.9 13.4 14.4"/><path fill="${WHITE}" d="M10.3 5.2L12.2 4.9L11.8 6.9L10.6 7.2Z"/>`);
save("hublot-white", 22, 4.4, `<g stroke="${WHITE}" stroke-width="1.1">${hublot([0.2, 0.05, 21.6], WHITE)}</g>`);
save("kaspersky-side", 38, 8.4, kaspersky([0.2, 0.05, 37.6], WHITE));
save("kaspersky-nose", 21, 4.7, kaspersky([0.1, 0.05, 20.8], WHITE));
save("mahle-nose", 20.6, 4.5, mahle([0.1, 0.1, 20.4], WHITE));
save("telcel-nose", 20.6, 6, telcel([0.1, 0.05, 20.4], WHITE));
save("pirelli-nose", 18.4, 5.2, `<rect width="18.4" height="5.2" fill="#f5b81c"/>${pirelli([1.6, 0.95, 15.2], "#7a1010")}`);
save("tnt", 16.6, 6, name("tnt", [1, 0.15, 14.6, 4.1], WHITE, -6) + `<path fill="${WHITE}" d="M0.3 0.15H4V1.3H0.1ZM12.6 0.15H16.5L16.3 1.3H12.6Z"/>` + name("energy", [2.6, 4.8, 11.2, 0.95], WHITE));
save("five", 23, 14, `<g stroke="${BLACK}" stroke-width="1.1" stroke-linejoin="round" paint-order="stroke">${name("five", [4.2, 1, 17.4, 12], WHITE, -14, 'style="paint-order:stroke"')}</g>`);
// The Italian colours with the small shield, along the nose's thumb.
save("thumb", 3.4, 15.4, `<rect width="3.4" height="15.4" fill="${WHITE}"/><rect width="1.13" height="15.4" fill="${GREEN}"/><rect x="2.27" width="1.13" height="15.4" fill="${BANK}"/><rect y="4.6" width="3.4" height="5.4" fill="${YELLOW}"/>${nest("prancing-horse", [0, 0, 162, 224], [0.3, 5, 2.8, 4.4], BLACK)}`);
save("claro-white", 27, 9.7, claro([0, 0, 27], WHITE));
save("singha", 12, 16, `<path fill="${WHITE}" d="M3.1 1.5C4.4 0.3 6 0.6 6.3 2.2C7.4 3 7.2 4.2 6.8 5.2C8.2 5.2 9 5.8 9.3 6.8C10.6 6 9.6 4.6 8.8 3.8C8 2.6 9 1.2 10.4 1.6C11.4 2 11.2 3 10.4 2.9C9.6 2.6 9.4 3.2 9.9 3.8C11.4 5.4 11.2 7.2 9.8 8C10.2 9.2 10.8 10 10.9 11.2H8.6L8.2 9.2C7.2 9.6 6.4 9.6 5.8 9.4L6 11.2H3.4L4 10.4L3.8 8.4L2.2 9.4L1.2 8.4L3 7C2.6 6 2.6 5.2 2.8 4.6L1.3 4.3L1 3.2L2.4 2.8Z"/><path fill="none" stroke="${RED}" stroke-width="0.3" d="M4.6 2.4L5.2 2.6M3.4 4.2C4.4 4.6 5 5.6 4.8 7M6 5.4C5.6 6.4 5.8 7.6 6.6 8.2"/>${name("singha", [0.3, 13, 11.4], WHITE)}`);
save("infor-white", 16, 6, name("infor", [0.2, 0.2, 15.4, 5.4], WHITE));
save("skf-white", 13.4, 3.4, skf([0.1, 0.1, 13.2], WHITE));
save("marelli", 11, 5.6, `<g fill="none" stroke="${WHITE}" stroke-width="0.3"><path d="M0.8 2.8Q5.5 -2.2 10.2 2.8Q5.5 7.8 0.8 2.8Z"/></g>${name("magneti", [2, 1.1, 7, 1.6], WHITE, -5)}${name("marelli", [2, 3, 7, 1.6], WHITE, -5)}`);
save("ngk", 10.4, 5.4, name("ngk", [0.1, 0.1, 10.2, 3.8], WHITE) + name("plugs", [0.3, 4.3, 9.6, 1], WHITE));
save("brembo-white", 16.4, 5.2, brembo([0.1, 0.05, 16.2, 5], WHITE));
save("oxcds", 16.6, 4.2, `<circle cx="2.1" cy="2.1" r="2" fill="${WHITE}"/><path fill="none" stroke="${BLACK}" stroke-width="0.5" d="M1.3 2.6A0.95 0.95 0 1 1 2.9 2.6"/>${name("xcds", [4.6, 0.3, 11.8, 3.6], WHITE)}`);
save("optionrally", 20, 3.4, name("option", [0.5, 0.2, 10.6, 3], WHITE, -8) + name("rally", [11.3, 0.2, 8.2, 3], WHITE, -8));
save("rayban-white", 38, 20.2, rayban([0.2, 0.1, 37.6], WHITE));
save("rayban-red", 11, 5.9, rayban([0.1, 0.05, 10.8], BANK));
save("e-ring", 11, 11, `<circle cx="5.5" cy="5.5" r="5.2" fill="none" stroke="${BANK}" stroke-width="0.3"/>${name("e", [3.6, 2.1, 3.9, 6.8], BANK)}`);
save("vpower-front", 30, 5.4, shell([0.2, 0.4, 4.9]) + name("vpower", [6.6, 0.5, 23, 4.5], WHITE));
save("omr-white", 14, 5, omr([0.1, 0.1, 13.8], WHITE));
save("triangle", 4, 3.6, `<path fill="#f0b323" stroke="#8a6a1a" stroke-width="0.2" d="M2 0.2L3.8 3.4H0.2Z"/><path stroke="#222" stroke-width="0.4" d="M2 1.2V2.3M2 2.6V3"/>`);

// ---------- the slick's sidewall ----------
// Pirelli's P Zero in the yellow of the soft compound, as in the photographs of Malaysia, Japan and Austin.
const BAND = "#f2c81e", polar = (r, deg) => `${r2(36 + r * Math.sin((deg * Math.PI) / 180))} ${r2(36 - r * Math.cos((deg * Math.PI) / 180))}`;
const arc = (from, to) => `<path d="M${polar(28, from)}A28 28 0 0 1 ${polar(28, to)}" fill="none" stroke="${BAND}" stroke-width="2.9"/>`;
save("tyre-pzero", 72, 72, pirelli([22, 5.8, 28, 6.2], BAND) + ringText("P ZERO", 26.6, 180, 0.78, BAND, 3) + arc(43, 134) + arc(226, 317));
