// The RB7's livery as artwork for the 3D view: node machines/redbull-rb7/livery.mjs writes the marks and panels that
// logos.json projects onto the bodywork. Sizes and places were read off the photographs through their solved cameras
// (sculpt.mjs). Model units, 1 = 10 mm; one SVG unit is one model unit unless noted. The navy is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, nester, r2, ringText } from "../../scripts/lib/livery2026.mjs";
import { curve, smooth01, spline } from "../../scripts/lib/body2004.mjs";
import { LETTERING } from "./lettering.mjs";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester((name) => read(name).replace(/ fill="#(231f20|ed1a3b)"/g, ""));
const YELLOW = PAINT.paintyellow, RED = "#d8161f", WHITE = "#f1f3f5", NAVY = PAINT.paintnavy, BLUE = "#2743a6", GREY = "#c3c8d2";
const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => a + i * d);
// A name from lettering.mjs in the box [x, y, width], or with its height given too, stretched to it; `edge` outlines it.
const name = (key, [x, y, w, h], fill, edge) => { const { box, d } = LETTERING[key], s = w / box[2], v = h ? h / box[3] : s; const t = `transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s * 1000) / 1000} ${r2(v * 1000) / 1000}) translate(${-box[0]} ${-box[1]})"`; return (edge ? `<path ${t} fill="${edge[0]}" stroke="${edge[0]}" stroke-width="${r2(edge[1] / s)}" stroke-linejoin="round" d="${d}"/>` : "") + `<path ${t} fill="${fill}" d="${d}"/>`; };
const fade = (id, x0, x1, colour, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(x0)}" y1="0" x2="${r2(x1)}" y2="0">${stops.map(([o, a, c]) => `<stop offset="${o}" stop-color="${c ?? colour}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;

// ---------- the wordmark, bent to a panel ----------
// The outline in redbull.svg (its commands are all absolute: M L H V C Z), each point sent through `to(u, v)`, u and v 0..1.
const WORD = read("redbull").match(/ d="([^"]+)"/)[1];
const bent = (to) => {
  const at = (x, y) => to((x - 0.2) / 144.18, (y - 6.41) / 34.22).map(r2).join(" ");
  let x = 0, y = 0;
  return WORD.replace(/([MLHVCZ])([^MLHVCZ]*)/g, (_, c, args) => {
    const n = args.trim() ? args.trim().split(/[\s,]+/).map(Number) : [];
    if (c === "Z") return "Z";
    if (c === "H") { x = n[0]; return `L${at(x, y)}`; }
    if (c === "V") { y = n[0]; return `L${at(x, y)}`; }
    const p = []; for (let i = 0; i < n.length; i += 2) p.push(at(n[i], n[i + 1]));
    [x, y] = n.slice(-2);
    return c + p.join(" ");
  });
};
const word = (to, w) => { const d = bent(to); return `<path fill="${WHITE}" stroke="${WHITE}" stroke-width="${w}" stroke-linejoin="round" d="${d}"/><path fill="${RED}" fill-rule="evenodd" d="${d}"/>`; };
const boxed = (x, y, w, h) => (u, v) => [x + u * w, y + v * h];

// ---------- the charging bull ----------
// No freely licensed copy of the drinks maker's bull exists: this is an own, simplified drawing on a field 100 x 60, head
// low, one foreleg tucked and the hind legs stretched back. Runs of points are smoothed; runs meet in corners.
const TAIL = [[[23, 25], [16.5, 24], [15.6, 18.6], [19, 13], [16.4, 7.6], [9.6, 1.6]], [[9.6, 1.6], [8.4, 7.4], [11.6, 11], [15, 13]], [[15, 13], [11.4, 18.4], [12.6, 25.4], [21.6, 29.4]]];
const BODY = [
  [[21, 26], [28, 16], [39, 9], [52, 4.6], [64, 5.4], [74, 11], [81, 20], [86, 28.4], [91, 34], [99, 38.6]],
  [[99, 38.6], [94, 41.4], [88.6, 40.2]], [[88.6, 40.2], [87.4, 43], [82, 43.6], [77.6, 47], [73.6, 46], [72.6, 41]],
  [[72.6, 41], [70.6, 48.4], [65.4, 53.6], [56, 57.2], [50.4, 56], [47.4, 51.4]], [[47.4, 51.4], [52, 49.8], [57, 50.6], [61, 48], [60.4, 44.6], [57.6, 41.6]],
  [[57.6, 41.6], [49, 40.2], [40, 40.6], [35.6, 39.4]], [[35.6, 39.4], [33.4, 45.6], [27, 49.2], [19, 50.4], [11, 56.6], [3.6, 58]],
  [[3.6, 58], [1.6, 56.6], [4.6, 51.6]], [[4.6, 51.6], [6, 47.6], [9.6, 46.4], [13, 42.6]], [[13, 42.6], [18.6, 39.4], [20.2, 33], [19.4, 28.6], [21, 26]],
];
const INNER = [[[63.4, 21], [64.4, 28], [61, 33.6], [58.4, 41]], [[34, 26], [35.4, 32], [33.2, 39], [27, 44], [18, 46.6]], [[60, 9.6], [61.6, 12.4], [62, 16.4]], [[73.6, 22.4], [76, 24.4], [77.2, 29]], [[70.6, 33.6], [72.6, 41]], [[85, 32], [88.4, 36.6]], [[5.4, 53], [9.4, 51.4]], [[51.4, 52.6], [54.4, 54.8]]];
const through = (to, runs) => runs.flatMap((run, i) => spline(run, 8).slice(i ? 1 : 0)).map(([u, v]) => to(u, v).map(r2).join(" ")).join("L");
const bull = (to, w, tail = true) => {
  const solid = [...(tail ? [through(to, TAIL)] : []), through(to, BODY)].map((d) => `M${d}Z`);
  return solid.map((d) => `<path fill="${WHITE}" stroke="${WHITE}" stroke-width="${w * 2}" stroke-linejoin="round" d="${d}"/>`).join("") + solid.map((d) => `<path fill="${RED}" d="${d}"/>`).join("") + INNER.map((run) => `<path fill="none" stroke="${WHITE}" stroke-width="${r2(w * 0.72)}" stroke-linecap="round" d="M${through(to, [run])}"/>`).join("") + (([x, y]) => `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(w * 0.62)}" fill="${WHITE}"/>`)(to(78.6, 37));
};
save("bull", 104, 64, bull((u, v) => [u + 2, v + 2.6], 1.9));
save("bulls", 104, 40, `<circle cx="52" cy="21" r="15.4" fill="${YELLOW}"/>${bull((u, v) => [1.5 + u * 0.51, 6 + v * 0.51], 0.9)}${bull((u, v) => [102.5 - u * 0.51, 6 + v * 0.51], 0.9)}`);
// The small badge on the dark plaque of the headrest: the bulls over the name.
save("badge", 104, 72, `${nest("bulls", [0, 0, 104, 40], [0, 0, 104, 40])}<path d="${bent((u, v) => [10 + u * 84, 47 + v * 20])}" fill="#d8161f"/>`);
// The engine cover: x 22..-150 to the right, z 106..52 downwards. The yellow round the airbox, and the bull, bent to the
// falling spine; its back runs over the crest, as on the car.
{
  const at = ([x, z]) => [22 - x, 106 - z];
  save("livery-cover", 172, 54, area([[22, 106], [-28, 106], [-27, 90], [-26, 74], [-23, 69.4], [-12, 68.4], [-5, 68], [-1, 65.4], [22, 65]].map(at), YELLOW) + bull((u, v) => at([1.27 * (u - 99) + 10 * smooth01((38.5 - v) / 25) * smooth01((u - 45) / 25), 75 - 0.86 * (v - 38.5) + 0.062 * (99 - u)]), 1.1, false));
}

// ---------- the flanks ----------
// The nose's three stripes, fading towards the cockpit: x 262..76 to the right, z 70..26 downwards.
{
  const X = (x) => 262 - x, Z = (z) => 70 - z;
  const band = (x0, x1, up, down, fill) => { const xs = steps(x0, x1, 2); return area([...xs.map((x) => [X(x), Z(up(x))]), ...[...xs].reverse().map((x) => [X(x), Z(down(x))])], fill); };
  save("livery-flank", 186, 44, `<defs>${fade("r", X(252), X(84), RED, [[0, 1], [0.8, 1], [0.92, 0.45], [1, 0]])}${fade("b", X(166), X(96), "#2a4ea6", [[0, 0.2], [0.3, 0.9], [0.65, 0.8], [1, 0]])}${fade("g", X(176), X(92), GREY, [[0, 0.5], [0.4, 0.9], [0.85, 0.8], [1, 0]])}</defs>`
    + band(84, 252, curve([[84, 53.6], [110, 55.6], [121, 56.2], [131, 57.8], [150, 59.5], [176, 60.4], [201, 59.6], [218, 57.4], [236, 53.8], [252, 49.6]]), curve([[84, 49], [110, 51.8], [121, 52.6], [131, 54], [150, 56], [176, 57.1], [201, 56.7], [219, 55.4], [236, 52.6], [252, 49]]), "url(#r)")
    + band(96, 166, curve([[96, 49], [118, 49.6], [131, 51.4], [144, 53.3], [166, 55.8]]), curve([[96, 43.5], [118, 45], [131, 47.4], [144, 50], [166, 54.4]]), "url(#b)")
    + band(92, 176, curve([[92, 34.8], [98, 36.8], [111, 41], [124, 44], [137, 46.4], [150, 48.5], [176, 51.4]]), curve([[92, 31.2], [98, 32.2], [111, 35.8], [124, 39.8], [137, 43.2], [150, 46.8], [176, 51]]), "url(#g)"));
  // The yellow's rear edge on the nose's side: x 268..250 to the right, z 58..30 downwards.
  const edge = curve([[30, 264], [33, 261], [35, 258.4], [38, 255.4], [42, 253.8], [48, 254.6], [55, 257], [58, 257]]), zs = steps(30, 58, 1);
  save("livery-nose-side", 18, 28, area([...zs.map((z) => [268 - edge(z), 58 - z]), [0, 0], [0, 28]], YELLOW));
  save("livery-yellow", 36, 9, `<rect width="36" height="9" fill="${YELLOW}"/>`);
}
// The sidepod: the wordmark, tall at the inlet and lower behind, and the bare black tail. Left: x 60..-134 to the right;
// right: x -134..60; z 64..12 downwards.
{
  const top = curve([[56, 59.4], [42, 59], [13, 55.2], [-13.6, 51], [-38, 45.6]]), foot = curve([[56, 26.6], [30, 24], [2, 22.6], [-38, 22]]);
  const lay = (u, v, x) => [x, top(x) + (foot(x) - top(x)) * v];
  for (const [t, X, to] of [["n", (x) => 60 - x, (u, v) => lay(u, v, 54.6 - 91.6 * u)], ["f", (x) => x + 134, (u, v) => lay(u, v, -37 + 91.6 * u)]]) {
    const at = ([x, z]) => [X(x), 64 - z];
    save(`livery-pod-${t}`, 194, 52, area([[-40, 12], [-40, 40], [-41.6, 43.6], [-46, 45.4], [-58, 46.4], [-80, 46.8], [-134, 45], [-134, 12]].map(at), "#111214") + word((u, v) => at(to(u, v)), 2.4));
  }
  // The stripes over its top: x 60..-44 downwards, y 30..60 to the right of the left pod.
  const at = (x, y) => [y - 30, 60 - x], xs = steps(-42, 56, 2);
  const band = (a, b, fill) => area([...xs.map((x) => at(x, a(x))), ...[...xs].reverse().map((x) => at(x, b(x)))], fill);
  const S = (rows) => curve([56, 20, -10, -42].map((x, i) => [x, rows[i]]));
  save("livery-podtop", 30, 104, band(S([35, 33.6, 34.4, 36.4]), S([41.6, 37.6, 36, 37]), RED) + band(S([43, 38.8, 36.8, 37.4]), S([48.4, 41.2, 38.2, 37.9]), BLUE) + band(S([49.8, 42.4, 39, 38.3]), S([55.4, 46, 41.2, 39.4]), WHITE));
}
save("siemens", 30, 14, name("siemens", [1, 0.5, 15.4], WHITE) + name("platform", [2.6, 6.6, 12.6], WHITE) + name("computing", [2.6, 9.8, 16], WHITE) + `<path fill="none" stroke="${WHITE}" stroke-width="0.35" d="M1.9 6.4H1.2V13H1.9"/>`);
save("rauch", 27, 12.6, `<ellipse cx="13.5" cy="6.3" rx="13.3" ry="6.1" fill="${YELLOW}"/><ellipse cx="13.5" cy="6.3" rx="12.4" ry="5.3" fill="none" stroke="${RED}" stroke-width="0.7"/><path fill="${RED}" d="M4.9 4.2C6 3.6 7.6 4.6 7.4 6.6C7.2 8.6 5.6 9.6 4.8 8.9C3.8 9.4 2.5 8.4 2.5 6.6C2.6 4.8 3.9 3.8 4.9 4.2Z"/><path fill="none" stroke="#1c6b34" stroke-width="0.6" d="M4.9 4.2Q4.9 3.2 6 2.8"/>${name("rauch", [8.2, 3.7, 15, 5.2], "#1c6b34")}`);
save("renault", 39, 8, name("renault", [0.5, 0.5, 38], WHITE));
save("vane-number", 6, 12, name("one", [1.2, 1.2, 3.4, 9.6], RED, [WHITE, 0.8]));
save("ring-e", 12, 8, `<ellipse cx="6" cy="4" rx="5.4" ry="3.4" fill="none" stroke="${RED}" stroke-width="0.8"/><ellipse cx="6" cy="4" rx="4.9" ry="2.9" fill="none" stroke="${WHITE}" stroke-width="0.55"/>${name("e", [6.4, 2, 1.1], RED)}`);

// ---------- on top of the nose ----------
// Thin stripes from the front of the cockpit to the last name: y -8..8 across, x 150..240 upwards from the bottom.
save("livery-pinstripes", 16, 90, [[-6.6, 0.9, RED], [-3.4, 0.9, BLUE], [0, 1.8, GREY], [3.4, 0.9, BLUE], [6.6, 0.9, RED]].map(([y, w, c]) => `<rect x="${r2(8 + y - w / 2)}" y="0" width="${w}" height="90" fill="${c}"/>`).join(""));
save("number-1", 15, 13, `<ellipse cx="7.5" cy="6.5" rx="7.1" ry="6.1" fill="${NAVY}"/><ellipse cx="7.5" cy="6.5" rx="6.8" ry="5.8" fill="none" stroke="${WHITE}" stroke-width="0.6"/>${name("one", [6, 2.6, 2.9, 7.8], RED, [WHITE, 0.7])}`);
save("singha", 22, 4.6, name("singha", [0.5, 0.5, 21], WHITE));
save("fxdd", 16, 5, name("fxdd", [0.5, 0.5, 15], WHITE));
{ // Pirelli's lettering without its yellow field.
  const bare = (fill) => (t) => t.replace(/<path[^>]*style="fill:#fee102"[^>]*>/, "").replace(/<path[^>]*style="fill:none[^>]*>/, "").replace(/fill:#[0-9a-f]+/g, `fill:${fill}`);
  save("pirelli-white", 80, 21, nest("pirelli", [0, 0, 800, 208.6], [0, 0, 80, 20.9], "", bare(WHITE)));
  // The soft tyre's sidewall: the maker's name above, the tyre's below, a bar on each side.
  const Y = "#ecc81a", bar = (deg) => `<rect transform="rotate(${deg} 36 36)" x="33.6" y="8.8" width="4.8" height="1.5" fill="${Y}"/>`;
  save("tyre-pzero", 72, 72, nest("pirelli", [0, 0, 800, 208.6], [24, 6.4, 24, 6.3], "", bare(Y)) + ringText("P ZERO", 26.4, 180, 0.62, Y, 2.8) + bar(78) + bar(258));
}
// Pepe Jeans' script without the city under it.
save("pepe-script", 138.2, 39, nest("pepejeans", [0, 0, 1382.43, 390], [0, 0, 138.2, 39], "", (t) => t.replace(/fill:#[0-9a-f]+/g, `fill:${WHITE}`)));
save("infiniti-mark", 144, 75, nest("infiniti", [780, 6, 1440, 750], [0, 0, 144, 75], "#3a3f46"));

// ---------- the wings ----------
// Across each half of the front wing: 58 wide, 54 from the leading edge (below) to the last flap's edge.
save("redbull-wing", 58, 54, word(boxed(3, 4, 52, 45), 3));
// The outer winglets carry one half of it each: "Red" on the car's right, "Bull" on its left.
save("redbull-cascade-f", 20, 26, word(boxed(1.6, 3, 35.6, 19.4), 1.6));
save("redbull-cascade-n", 20, 26, word(boxed(-19.6, 3, 38, 19.4), 1.6));
save("redbull-outlined", 60, 16, word(boxed(1.4, 1.4, 57.2, 13.2), 2));
// The rear wing's endplates outside: 66 long, z 104..46 downwards; left x -148..-214 to the right, right the other way.
for (const [t, X] of [["n", (x) => -148 - x], ["f", (x) => x + 214]]) {
  const at = ([x, z]) => [r2(X(x)), r2(104 - z)], box = (x0, x1, z, h) => [Math.min(X(x0), X(x1)), 104 - z, Math.abs(x1 - x0), h];
  const slant = t === "n" ? -7 : 7, [cx, cy] = at([-190, 62]);
  save(`livery-rearplate-${t}`, 66, 58, `<defs>${fade("r", X(-150), X(-214), RED, [[0, 1], [0.62, 1], [1, 0.12]])}${fade("c", X(-168), X(-214), "#dfe6f2", [[0, 0.95], [0.6, 0.95, "#b9c9e8"], [1, 0.2, "#3b62c4"]])}${fade("u", X(-166), X(-214), "#2c55c8", [[0, 0.95], [1, 0.05]])}</defs>`
    + area([[-148.6, 100.6], [-214, 98.8], [-214, 92.4], [-148.6, 92.4]].map(at), "url(#r)") + nest("total", [0, 0, 40.0913, 7.744757], box(-152, -190, 99.8, 6.8), WHITE)
    + (t === "n" ? nest("infiniti", [780, 6, 1440, 750], box(-154, -167, 90.6, 6.8), WHITE) + nest("infiniti", [0, 1090, 3000, 345], box(-170, -209, 89.4, 4.4), WHITE) : nest("infiniti", [780, 6, 1440, 750], box(-212, -199, 90.6, 6.8), WHITE) + nest("infiniti", [0, 1090, 3000, 345], box(-196, -157, 89.4, 4.4), WHITE))
    + area([[-166, 76], [-190, 80], [-214, 70], [-214, 46], [-196, 46]].map(at), "url(#u)") + area([[-167, 71], [-214, 65], [-214, 53.6], [-176, 58.4]].map(at), "url(#c)")
    + `<g transform="rotate(${slant * -1} ${cx} ${cy})"><path fill="${RED}" fill-rule="evenodd" d="${bent(boxed(cx - 17, cy - 4.6, 34, 8.6))}"/></g>`);
}
save("rearplate-in", 30, 34, `<path fill="${RED}" fill-rule="evenodd" d="${bent(boxed(8, 1, 15, 3.8))}"/>${name("mobile", [2, 6.6, 27], WHITE)}${name("servus", [3, 23, 18], RED)}${name("tv", [22, 25.4, 6], WHITE)}`);
