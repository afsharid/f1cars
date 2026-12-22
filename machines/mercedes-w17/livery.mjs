// The W17's painted livery as artwork for the 3D view, drawn from measurements: node machines/mercedes-w17/livery.mjs
// writes logos/livery-*.svg, which logos.json projects onto the bodywork. Outlines were read off the team's launch
// photographs (square from above and from the side, scaled by the 3,400 mm wheelbase) and corrected for perspective
// as in sculpt.mjs; the tyre markings after the Austrian Grand Prix photographs (the yellow medium). Letterforms here
// are drawn by hand after the photographs. Model units, 1 = 10 mm; one SVG unit is one model unit.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const r2 = (v) => Math.round(v * 100) / 100;
const TEAL = "#00a19a";
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">\n${body}\n</svg>\n`);

// A closed outline with its corners rounded by up to r.
function rounded(points, r = 0) {
  if (!r) return `M${points.map((p) => p.map(r2).join(" ")).join("L")}Z`;
  const n = points.length;
  let d = "";
  points.forEach((p, i) => {
    const step = (q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const t = Math.min(r, l * 0.45) / l;
      return [r2(p[0] + (q[0] - p[0]) * t), r2(p[1] + (q[1] - p[1]) * t)];
    };
    d += `${i ? "L" : "M"}${step(points[(i + n - 1) % n]).join(" ")}Q${p.map(r2).join(" ")} ${step(points[(i + 1) % n]).join(" ")}`;
  });
  return `${d}Z`;
}
const area = (points, fill, r) => `<path fill="${fill}" d="${rounded(points, r)}"/>`;

// ---------- from above: the sidepods' silver field and slanted stripes, the green sweep outside them ----------
// As raced at the Austrian Grand Prix (its photograph from the side): the pod's front is bare carbon, the green starts
// as a tongue on the shoulder and sweeps down into the side strip, and a darker silver follows it in five stripes. The
// launch car carried that field on to the inlet.
// The art's right is the car's left (y), its top the rear: x -115..105, y -90..90, both sides mirrored.
const K = 0.989; // the shoulders stand nearer the camera than the axles
const top = (side) => ([x, y]) => [90 + side * y * K, 32 + (x - 32) * K + 115];
const SILVER = [
  [[42, 40], [40.4, 48], [35, 56.5], [27, 63], [17, 67.6], [9, 70], [8, 69], [20, 56], [30, 43], [36, 38]],
  [[26, 38], [4, 40], [0, 41], [-10, 52], [-19.5, 64], [-19, 66], [0, 69.5], [4, 68], [14, 54], [25, 40]],
  [[-5, 39.5], [-25, 39], [-30, 41], [-35, 50], [-41, 57], [-40, 59], [-27, 62.5], [-23, 61], [-16, 52]],
  [[-35, 37], [-48, 37], [-52, 41], [-59, 50], [-58, 53], [-48, 55.5], [-45, 54], [-40, 47], [-35, 39]],
  [[-53, 34.5], [-63, 32], [-66, 34], [-71, 41], [-75.5, 45], [-73, 47], [-68, 48.5], [-65, 47], [-58, 39]],
];
const GREEN = [[45, 38.5], [43.6, 48.5], [37.6, 58.5], [29, 65.4], [18.6, 70], [8, 71.8], [-10, 69], [-30, 62], [-50, 55], [-70, 47], [-92, 39.5], [-92, 90], [31, 90], [34.5, 77], [40, 71], [47, 64], [53.5, 56], [58, 49], [63.5, 40.5]];
const sides = (points, fill, r) => [1, -1].map((s) => area(points.map(top(s)), fill, r)).join("\n");
save("livery-silver", 180, 220, SILVER.map((p, i) => sides(p, "#8b9097", i ? 2.4 : 1.6)).join("\n"));
save("livery-green", 180, 220, sides(GREEN, TEAL));

// ---------- from the side: 230 wide, from x = 310 (the nose) or 100 (the pods), z 100..0 top to bottom ----------
// Reads are corrected towards the depth y of the surface they lie on.
const side = (y, x0) => {
  const k = 1 + (95 - y) / 1080;
  return ([x, z]) => [x0 - (34 + (x - 34) * k), 100 - (69.5 + (z - 69.5) * k)];
};
const nose = side(14, 310);
const pod = side(70, 100);
const spine = side(12, 100);
// The nose: graphite flank, a black line, the green line above it, hair-thin at the tip and broadening to the cockpit.
const NOSE = PAINT.paintsilver;
const BAND = [[283, 30.5], [270, 35], [260, 38.8], [250, 41.2], [230, 46.3], [215, 50], [150, 60.5], [130, 61.3], [108, 61], [95, 60.5]];
const up = (points, dz) => points.map(([x, z]) => [x, z + dz]);
save("livery-flank", 230, 100, area([...up(BAND.slice(2), -1.1), [96, 60], [88, 51.2], [120, 52], [150, 52.5], [215, 46], [230, 44], [250, 40], [262, 38.3]].map(nose), NOSE));
save("livery-band", 230, 100, [
  area([...up(BAND, 0), [95, 61], [103, 65], [110, 66.2], ...BAND.slice(0, 8).map(([x, z], i) => [x, z + [1.3, 1.5, 1.7, 1.9, 2.2, 2.5, 3.6, 4.4][i]]).reverse()].map(nose), TEAL),
  `<path fill="none" stroke="#0f1114" stroke-width="1.1" d="M${BAND.map(nose).map((p) => p.map(r2).join(" ")).join("L")}"/>`,
].join("\n"));
// The sidepods: black below the green strip's lower edge, so the paint ends in one clean line.
const EDGE = [[86, 60], [62, 60], [52, 57.6], [44, 54.2], [37, 50.6], [30, 48.2], [21, 47], [8, 46.6], [-20, 46.4], [-48, 46.9], [-64, 48.6], [-78, 52], [-96, 58]];
save("livery-podside", 230, 100, area([...EDGE, [-96, 30], [86, 30]].map(pod), "#0f1114"));

// ---------- the rear wing's endplates: a black panel inside a border of bare carbon ----------
// 70 wide round x -198, z 61; the edges are the endplate's own (aero3d.mjs), drawn in by the border's width.
const PANEL = [[-171.4, 90], [-172, 80], [-174.6, 70], [-180, 62], [-187.8, 50], [-193.6, 38.6], [-197.6, 33.4], [-204.4, 33.4], [-207.2, 38], [-212.6, 52], [-218.6, 62], [-223.6, 70], [-224.8, 80], [-224.8, 90]];
save("livery-endplate", 70, 70, area(PANEL.map(([x, z]) => [-198 + 35 - x, 61 + 35 - z]), "#0f1114", 1.2));

// ---------- the engine cover's stars ----------
const star = ([x, z], size) => {
  const d = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 * Math.PI) / 180;
    const l = i % 2 ? size * 0.12 : size;
    d.push([x + l * Math.sin(a), z - l * Math.cos(a)]);
  }
  return area(d, "#a3a8ae");
};
const STARS = [[-53, 83], [-62, 83, 1], [-63, 76], [-70, 78, 1], [-71, 71], [-80, 75, 1], [-63, 68], [-51, 67, 1], [-72, 62], [-80, 66], [-88, 70], [-63, 59], [-81, 59], [-89, 61], [-97, 64.5], [-75, 54, 1], [-87, 54, 1], [-98, 57], [-105, 59], [-113, 60, 1]];
save("livery-stars", 230, 100, STARS.map(([x, z, small]) => star(spine([x, z]), small ? 2.7 : 3.8)).join("\n"));

// ---------- hand-drawn letters ----------
// Strokes on a cap height of 10 (baseline y = 0, up is negative); each: advance width, path.
const GLYPHS = {
  P: [8, "M1.2 0V-8.8H4.6A2.7 2.7 0 0 1 4.6 -3.4H1.2"], R: [8.4, "M1.2 0V-8.8H4.6A2.7 2.7 0 0 1 4.6 -3.4H1.2M4.4 -3.4L7 0"],
  Z: [8.2, "M1 -8.8H6.8L1.2 -1.2H7.2"], E: [7.6, "M6.8 -8.8H1.2V-1.2H6.8M1.2 -5H6"],
  O: [9.6, "M4.8 -8.8A3.6 3.8 0 0 1 4.8 -1.2A3.6 3.8 0 0 1 4.8 -8.8Z"], I: [3.4, "M1.6 0V-10"],
  M: [10.4, "M1.2 0V-8.6L5.2 -3L9.2 -8.6V0"], A: [9, "M0.8 0L4.5 -8.8L8.2 0M2.2 -2.8H6.8"], X: [8.6, "M0.9 0L7.7 -10M0.9 -10L7.7 0"],
  S: [7.8, "M6.7 -8.2C5.4 -9.2 1.4 -9.4 1.4 -7C1.4 -4.6 6.7 -5.4 6.7 -2.9C6.7 -0.7 2.4 -0.8 0.9 -2"],
  y: [7, "M1 -7L3.6 -0.8M6.2 -7L3 0.8Q2.4 2.4 0.6 2.2"], n: [7, "M1.2 0V-7.2M1.2 -4.6Q1.8 -6.2 3.6 -6.2Q5.8 -6.2 5.8 -4V0"],
  t: [5.2, "M2.2 -9.4V-2.4Q2.2 -1 4.6 -1.2M0.4 -6.2H4.6"], i: [3.2, "M1.5 0V-7.2M1.5 -9.8V-8.6"],
  u: [7, "M1.2 -7.2V-3Q1.2 -1 3.4 -1Q5.2 -1 5.8 -2.6M5.8 -7.2V0"], m: [10.6, "M1.2 0V-7.2M1.2 -4.6Q1.8 -6.2 3.4 -6.2Q5.3 -6.2 5.3 -4V0M5.3 -4.4Q5.9 -6.2 7.5 -6.2Q9.4 -6.2 9.4 -4V0"],
  6: [9, "M7.4 -7.4Q6.9 -8.8 4.8 -8.8H4Q1.4 -8.8 1.4 -6.2V-3.6Q1.4 -1.2 4 -1.2H5.2Q7.6 -1.2 7.6 -3.4Q7.6 -5.6 5.2 -5.6H1.6"],
  3: [9, "M1.4 -7.4Q1.9 -8.8 4 -8.8H5Q7.4 -8.8 7.4 -7Q7.4 -5.2 5 -5.2H3.6H5.2Q7.6 -5.2 7.6 -3.2Q7.6 -1.2 5.2 -1.2H3.8Q1.6 -1.2 1.2 -2.8"], " ": [4, ""],
};
const widthOf = (text) => [...text].reduce((w, c) => w + GLYPHS[c][0], 0);
const line = (text, { colour, weight = 2.3, slant = -14 }) => {
  let x = 0;
  return [...text].map((c) => { const g = `<path transform="translate(${r2(x)} 0) skewX(${slant})" fill="none" stroke="${colour}" stroke-width="${weight}" stroke-linejoin="round" d="${GLYPHS[c][1]}"/>`; x += GLYPHS[c][0]; return g; }).join("");
};
save("syntium", 51, 14, `<g transform="translate(1 11)">${line("Syntium", { colour: "#101214", weight: 2 })}</g>`);
save("primax", 53, 11, `<g transform="translate(1 10.4)">${line("PRIMAX", { colour: "#ffffff", weight: 2.4 })}</g>`);
// The car number of the Austrian Grand Prix photograph (Russell's 63): black outline digits.
save("number-63", 21, 12, `<g transform="translate(1.6 11)">${line("63", { colour: "#101214", weight: 2.9, slant: 0 })}${line("63", { colour: NOSE, weight: 1.3, slant: 0 })}</g>`);

// ---------- the tyre's sidewall ----------
// A ring 72 across: PIRELLI above, P ZERO below, a stripe breaking into chequers on each side.
const YELLOW = "#f3cf12";
const polar = (r, deg) => [36 + r * Math.sin((deg * Math.PI) / 180), 36 - r * Math.cos((deg * Math.PI) / 180)];
const sector = (r0, r1, a0, a1) => {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3));
  const arc = (r) => Array.from({ length: n + 1 }, (_, i) => polar(r, a0 + ((a1 - a0) * i) / n));
  return area([...arc(r1), ...arc(r0).reverse()], YELLOW);
};
const ringText = (text, r, mid, scale) => {
  const total = widthOf(text);
  let x = -total / 2;
  return [...text].map((c) => {
    const [w, d] = GLYPHS[c];
    const deg = mid + (((x + w / 2) * scale) / r) * (180 / Math.PI);
    x += w;
    const [px, py] = polar(r, deg);
    return `<path transform="translate(${r2(px)} ${r2(py)}) rotate(${r2(deg)}) scale(${scale}) translate(${-w / 2} 5) skewX(-10)" fill="none" stroke="${YELLOW}" stroke-width="2.5" stroke-linejoin="round" d="${d}"/>`;
  }).join("");
};
const stripes = [90, 270].map((mid) => {
  const out = [sector(29.9, 31.1, mid - 40, mid + 8)];
  for (let i = 0; i < 13; i++) out.push(sector(28.9, 29.9, mid - 34 + i * 3.4, mid - 34 + i * 3.4 + 1.9 + i * 0.03));
  for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) out.push(sector(28.3 + j * 0.95, 29.25 + j * 0.95, mid + 10 + i * 3.4, mid + 13.4 + i * 3.4));
  return out.join("");
});
const pirelli = readFileSync(join(OUT, "pirelli.svg"), "utf8").replace(/<\?xml[^>]*>/, "").replace(/^[\s\S]*?<svg[^>]*>/, "").replace("</svg>", "");
save("tyre-medium", 72, 72, `${stripes.join("\n")}\n${ringText("P ZERO", 28.4, 180, 0.52)}\n<g fill="${YELLOW}" transform="translate(27.3 5) scale(0.092)">${pirelli}</g>`);

// ---------- recoloured marks ----------
// Microsoft's four squares keep their colours on the car; the name beside them is white.
writeFileSync(join(OUT, "microsoft-white.svg"), readFileSync(join(OUT, "microsoft.svg"), "utf8").replace(/#737373/gi, "#ffffff"));
// SAP's shape is black on the silver nose, its letters the paint showing through.
writeFileSync(join(OUT, "sap-black.svg"), readFileSync(join(OUT, "sap.svg"), "utf8").replace("url(#linear-gradient)", "#101214").replace("fill:#fff", `fill:${NOSE}`));
// IWC's initials alone, as on the front wing's endplates; the endplate carries no "Schaffhausen".
writeFileSync(join(OUT, "iwc-initials.svg"), readFileSync(join(OUT, "iwc.svg"), "utf8").replace(/viewBox="[^"]*"/, 'viewBox="0 7 133 32"').replace(/ (width|height)="[\d.]+(px)?"(?=[^>]*viewBox)/g, ""));
// Einhell's name without its square, slanted as on the nose.
writeFileSync(join(OUT, "einhell-word.svg"), readFileSync(join(OUT, "einhell.svg"), "utf8").replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|viewBox)="[^"]*"/g, "")} viewBox="225 40 580 100">`));
