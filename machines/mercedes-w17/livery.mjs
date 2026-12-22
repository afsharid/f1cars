// The W17's painted livery as artwork for the 3D view, drawn from measurements: node machines/mercedes-w17/livery.mjs
// writes logos/livery-*.svg, which logos.json projects onto the bodywork. Outlines were read off the team's launch
// photographs (square from above and from the side, scaled by the 3,400 mm wheelbase) and corrected for perspective
// as in sculpt.mjs; the tyre markings after the Austrian Grand Prix photographs (the yellow medium). Letterforms here
// are drawn by hand after the photographs. Model units, 1 = 10 mm; one SVG unit is one model unit.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, line, r2, tyreArt } from "../../scripts/lib/livery2026.mjs";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const TEAL = "#00a19a";
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">\n${body}\n</svg>\n`);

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

save("syntium", 51, 14, `<g transform="translate(1 11)">${line("Syntium", { colour: "#101214", weight: 2 })}</g>`);
save("primax", 53, 11, `<g transform="translate(1 10.4)">${line("PRIMAX", { colour: "#ffffff", weight: 2.4 })}</g>`);
// The car number of the Austrian Grand Prix photograph (Russell's 63): black outline digits.
save("number-63", 21, 12, `<g transform="translate(1.6 11)">${line("63", { colour: "#101214", weight: 2.9, slant: 0 })}${line("63", { colour: NOSE, weight: 1.3, slant: 0 })}</g>`);

// ---------- the tyre's sidewall ----------
save("tyre-medium", 72, 72, tyreArt(readFileSync(join(OUT, "pirelli.svg"), "utf8")));

// ---------- recoloured marks ----------
// Microsoft's four squares keep their colours on the car; the name beside them is white.
writeFileSync(join(OUT, "microsoft-white.svg"), readFileSync(join(OUT, "microsoft.svg"), "utf8").replace(/#737373/gi, "#ffffff"));
// SAP's shape is black on the silver nose, its letters the paint showing through.
writeFileSync(join(OUT, "sap-black.svg"), readFileSync(join(OUT, "sap.svg"), "utf8").replace("url(#linear-gradient)", "#101214").replace("fill:#fff", `fill:${NOSE}`));
// IWC's initials alone, as on the front wing's endplates; the endplate carries no "Schaffhausen".
writeFileSync(join(OUT, "iwc-initials.svg"), readFileSync(join(OUT, "iwc.svg"), "utf8").replace(/viewBox="[^"]*"/, 'viewBox="0 7 133 32"').replace(/ (width|height)="[\d.]+(px)?"(?=[^>]*viewBox)/g, ""));
// Einhell's name without its square, slanted as on the nose.
writeFileSync(join(OUT, "einhell-word.svg"), readFileSync(join(OUT, "einhell.svg"), "utf8").replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|viewBox)="[^"]*"/g, "")} viewBox="225 40 580 100">`));
