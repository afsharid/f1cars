// The MP4-23's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how); the rules'
// figures and the builders are shared by the 2004-08 cars (scripts/lib/aero2004.mjs). The wings' sections, what lies
// under the floor and the diffuser were never published: representative. Car coordinates: 10 mm units, x forward,
// y to the left side, z up; nose tip at x = 250.6, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { curve, floor2004, frontWing2004, range, rearWing2004 } from "../../scripts/lib/aero2004.mjs";
import { YF, aerofoil, ccw, r3, roundPoly } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

// 2005-08 rules: the front wing 50 mm higher than in 2004, except in the middle, where it dips under the nose. A silver
// main plane, one broad red flap behind it, and the silver bridge that crosses over the nose from endplate to endplate.
const FRONT = {
  span: 57.4, inner: 0,
  mats: { main: "silver", flap: "orange", under: "carbon", pylon: "silver", plate: "silver" },
  lead: curve([[0, 250], [10, 249.6], [20, 247], [40, 245], [60, 243]]),
  cut1: curve([[0, 234], [12, 233.4], [22, 231], [40, 229], [60, 227]]),
  trail: curve([[0, 214], [9, 210.6], [16, 207], [22, 202], [28, 193.4], [33, 190], [60, 188.4]]),
  zl: curve([[0, 9.8], [8, 11], [13, 15], [18, 19], [26, 21.8], [38, 22], [47, 23.6], [60, 26.4]]),
  z1: curve([[0, 16.6], [10, 17.4], [17, 21.6], [26, 24.4], [38, 25.2], [50, 27.4], [60, 29.4]]),
  zt: curve([[0, 27], [9, 31.6], [16, 33.4], [22, 35.4], [28, 38.6], [34, 39.6], [48, 39.4], [60, 38]]),
  brackets: [24, 42, 56],
  adjuster: [206, 52, 36],
  pylon: { y: 10.4, outline: [[238.6, 16.8], [222, 20.6], [213, 33.6], [231, 33.6], [237, 27]] },
  plate: { y: 57.8, outline: [[247, 19.6], [245.6, 18.4], [190.4, 18.8], [189.6, 37.6], [191.6, 40.8], [204, 40.8], [226, 40.4], [243, 40], [247.4, 37.6]] },
  folds: [
    // The foot, bare carbon, turned out to the wing's full width.
    { name: "frontWing.footplate", label: "footplate", mat: "carbon2", x: [191, 246], t: 0.7, line: (x) => { const o = curve([[191, 70], [236, 70], [243, 66], [246, 61]])(x); return [[56.6, 18.8], [58.8, 18.5], [62, 19.2], [(62 + o) / 2 + 1, 20.4], [o - 0.8, 19.2], [o, 16.8]]; } },
    // The outer winglet half way up the plate.
    { x: [203, 238], t: 0.7, line: (x) => { const o = curve([[203, 70], [226, 70], [238, 66]])(x), z = curve([[203, 34.6], [220, 31.4], [238, 29.6]])(x); return [[57.8, z - 0.4], [(57.8 + o) / 2, z], [o, z + 0.6]]; } },
  ],
  bolts: [[241, 21.4], [220, 21.4], [198, 21.4], [238, 37], [196, 37]],
};
// The bridge: full width, broad at the endplates and drawn in to a slim band over the nose.
const BRIDGE = { lead: curve([[0, 235], [12, 236.4], [24, 240.4], [36, 242.8], [60, 243.2]]), trail: curve([[0, 227], [14, 226.4], [24, 224.4], [36, 222], [60, 219.6]]), zl: curve([[0, 41.4], [10, 41], [18, 39], [28, 35.6], [38, 34.4], [60, 35.4]]), zt: curve([[0, 43.4], [10, 42.8], [18, 40.8], [28, 38], [38, 37.6], [60, 40]]) };
export function frontWing(CAR, M = model()) {
  frontWing2004(CAR, FRONT, M);
  const at = (y) => { const v = Math.abs(y), x0 = BRIDGE.lead(v), x1 = BRIDGE.trail(v), z0 = BRIDGE.zl(v), z1 = BRIDGE.zt(v); return { le: x0, chord: Math.hypot(x0 - x1, z1 - z0), z: z0, incidence: (Math.atan2(z1 - z0, x0 - x1) * 180) / Math.PI, thickness: 0.08, camber: 0.05 }; };
  M.parts.push({ kind: "sweep", piece: "frontWing", mat: "silver", name: "frontWing.bridge", label: "bridge", F: YF, caps: ["silver", "silver"], stations: range(-57.3, 57.3, 1.432).map((y) => ({ s: r3(y), poly: roundPoly(aerofoil(at(y))) })) });
  // The black trim along the slot between main plane and flap, and the vane under the nose.
  for (const side of [1, -1]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.slot", label: "fwmain", points: range(0, 57.2, 2.2).map((y) => [r3(FRONT.cut1(y) + 0.5), r3(side * y), r3(FRONT.z1(y) + 0.7)]), r: 0.8 });
  M.shape("frontWing", "alu", YF, ccw([[249, 9.6], [240, 11.6], [236, 21.6], [240, 21.8]]), -0.25, 0.25, { bevel: 0.1, name: "frontWing.vane", label: "pylon" });
  return M;
}

// 2005-08 rules: 150 mm further forward than in 2004; two elements above, one below, on two slim pylons.
const REAR = {
  y: 49.4,
  mats: { wing: "orange", plate: "silver", inner: "carbon2", under: "orange", beam: "silver" },
  elements: [
    [(y) => [-151, 75.6 + 1.6 * (y / 49.4) ** 3], () => [-170, 78.6], 0.14],
    [() => [-167.6, 80.2], () => [-186.4, 88], 0.12],
  ],
  separators: [-30, 0, 30], separator: [[-164.6, 78.4], [-169.6, 80.4], [-172, 82.6], [-171, 83.4], [-166, 81.4]],
  beam: [[-172, 41], [-189, 45]].map((p) => () => p),
  plate: [[-149.6, 74], [-149.6, 88], [-151, 89], [-186.6, 89], [-188.6, 85.4], [-192, 82.4], [-209, 81.8], [-209.8, 39], [-192.6, 39], [-184, 50.6], [-172, 60.4], [-156, 67.4], [-151.4, 70]],
  louvres: [[-167, -152.6, 84.6, 1.2], [-167, -152.6, 81.4, 1.2]],
  bolts: [[-153, 78], [-153, 74.6], [-158, 73.4], [-170, 79], [-176, 80], [-196, 42], [-206, 42]],
};
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  for (const y of [6.4, -6.4]) M.shape("rearWing", "carbon", YF, ccw([[-164, 36], [-175, 36], [-176, 56], [-168, 76], [-159, 75.2], [-165, 56]]), y - 0.5, y + 0.5, { bevel: 0.2, name: "rearWing.pylon", label: "rwpylon" });
  return M;
}

const FLOOR = {
  step: [[42, 0], [42, 60], [34, 70], [-114, 70], [-121, 66], [-121, 48], [-152, 48], [-152, 0]],
  ref: [[116, 0], [116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top]. The 2005-08 rules: the
  // outer channels end 125 mm over the reference plane at the rear axle's line; the middle one runs on (representative).
  channels: [[-16, 16, -134, -186, 25], [16.4, 48, -122, -155, 16.5]],
  fences: [[16.4, -134, -186, 9, 40], [27, -130, -157, 9.8, 17.2], [38, -128, -161, 9.6, 17.2], [47.4, -126, -161, 9.4, 17.4]],
};
export const floorDetails = (CAR, M = model()) => floor2004(CAR, FLOOR, M);

// The sidepods' own page: the pods with their radiators, blades, winglets, shells and exhaust cowls, and the barge boards.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge/.test(name) ? "bargeboard" : /heatshield|tailpipe|cowl/.test(name) ? "chimney" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge/.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
