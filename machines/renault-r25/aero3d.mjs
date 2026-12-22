// The R25's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how); the rules'
// figures and the builders are shared by the 2004-08 cars (scripts/lib/aero2004.mjs). The wings' sections, what lies under
// the floor and the diffuser were never published: representative. Car coordinates: 10 mm units, x forward, y to the left
// side, z up; rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { curve, floor2004, frontWing2004, rearWing2004 } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, both, ccw, pair, r3, range, roundPoly, sheet } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

// The main plane dips in the middle and climbs to a third of the span; outboard an upper plane bridges it from a fence to
// the endplate's top. One flap behind, deep outside the pylons.
const FRONT = {
  span: 65.6,
  mats: { main: "navy", flap: "blue", under: "carbon", lip: "carbon2", plate: "navy", pylon: "navy" },
  lead: curve([[0, 246.6], [14, 246.4], [30, 245], [48, 244.6], [66, 246]]),
  cut1: curve([[0, 223], [22, 222.6], [40, 221.6], [66, 220.6]]),
  trail: curve([[0, 206], [15, 205], [22, 202], [30, 198.4], [40, 196.6], [54, 196], [66, 197]]),
  zl: curve([[0, 8], [8, 8.6], [14, 11], [22, 16.4], [30, 20], [40, 21.4], [52, 20.8], [66, 17.6]]),
  z1: curve([[0, 11.4], [8, 12], [14, 14.4], [22, 19.4], [30, 23], [40, 24.6], [52, 24.6], [66, 22]]),
  zt: curve([[0, 23], [15, 23.4], [22, 26.4], [30, 33], [38, 37], [50, 38.4], [60, 38.4], [66, 37.6]]),
  brackets: [13, 34, 48, 60],
  adjuster: [204, 30, 28],
  pylon: { y: 10.6, outline: [[246, 12.4], [246.6, 18], [244.6, 26], [238, 32], [214, 34], [200, 34], [206, 27], [217, 21], [222, 13]] },
  plate: { y: 66.2, outline: [[246.6, 13], [187, 13], [189.6, 17], [193, 24], [198, 33], [196.8, 43.4], [214, 39.8], [219, 37], [222.4, 32], [228, 29.4], [240, 29.4], [246.8, 27]] },
  folds: [
    { name: "frontWing.footplate", label: "footplate", x: [186.6, 246], t: 0.7, line: (x) => { const o = curve([[186.6, 70.6], [224, 70], [240, 68.4], [246, 67.2]])(x); return [[66, 17], [67, 15], [68, 13.8], [o - 0.8, 13], [o, 12.4]]; } },
  ],
  bolts: [[238, 15.4], [214, 15.4], [195, 15.4]],
};
export function frontWing(CAR, M = model()) {
  frontWing2004(CAR, FRONT, M);
  // The upper planes: each stands on a fence at a third of the span and rolls into the endplate's top.
  const shelf = (x) => { const t = (246 - x) / 24; const rise = 3.4 * Math.sin(Math.min(1, t) * Math.PI * 0.5); return [[26.8, 30.6 + rise], [36, 31.4 + rise], [48, 31 + rise], [57, 30 + rise * 0.9], [62.6, 28.4 + rise * 0.75], [65.4, 26 + rise * 0.5], [66.2, 23]]; };
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "navy", name: "frontWing.shelfN", label: "fwshelf", F: XF, caps: ["navy", "navy"], stations: range(222, 246, 1).map((x) => ({ s: r3(x), poly: roundPoly(sheet(shelf(x), 0.9)) })) }));
  M.parts.push(...pair({ kind: "shape", piece: "frontWing", mat: "carbon2", name: "frontWing.fence", label: "fwshelf", F: YF, outline: ccw([[245.6, 19], [245.8, 31], [236, 33], [224, 34], [223, 23.4]]), s0: 26.4, s1: 27.2, bevel: 0.2 }));
  return M;
}

// 1,000 mm wide at most. The 2005 rules moved the wing forward; its endplates step down behind it.
const REAR = {
  y: 48.8,
  mats: { wing: "navy", lip: "navy", plate: "navy", inner: "carbon2", under: "carbon2" },
  elements: [
    [() => [-153.6, 77], () => [-172, 78.8], 0.1],
    [() => [-170, 80.2], () => [-191, 93], 0.1],
  ],
  separators: [-24, 0, 24], separator: [[-168, 77.6], [-172.6, 79.4], [-176, 84], [-173, 84], [-167.6, 79.6]],
  beam: [curve([[0, -178], [26, -178], [40, -174], [49, -172]]), curve([[0, -192], [49, -192]])].map((x, i) => (y) => [x(y), [42.6, 48][i] + (i ? 0 : 1.6) * Math.max(0, (y - 30) / 19)]),
  plate: [[-152.6, 74], [-152.4, 90], [-154, 93.6], [-190, 93.6], [-192.6, 88], [-194.4, 82.4], [-211, 80.4], [-208.6, 38], [-179, 37.4], [-172, 45], [-162, 58]],
  bolts: [[-198, 78], [-160, 76], [-184, 90], [-186, 41.4], [-203, 41]],
  pylon: [[-176, 34], [-187, 34], [-186, 81], [-172, 78.6], [-167, 77.4]],
};
export const rearWing = (CAR, M = model()) => rearWing2004(CAR, REAR, M);

// The 2005 rules: the diffuser at most 125 mm above the reference plane outside its central part.
const FLOOR = {
  step: [[50, 0], [50, 46], [82, 71], [44, 73], [30, 71.6], [-112, 71.6], [-121, 66], [-121, 48], [-152, 48], [-152, 0]],
  ref: [[121, 0], [121, 9], [113, 15.4], [64, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[121, 9], [113, 15.4], [64, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  channels: [[-15, 15, -138, -200, 30], [15.4, 48, -122, -155, 16.5]],
  fences: [[15.2, -138, -199, 12, 30.6], [26, -130, -157, 9.8, 17.2], [37, -130, -157, 9.8, 17.2], [48, -126, -158, 9.4, 18]],
};
export const floorDetails = (CAR, M = model()) => floor2004(CAR, FLOOR, M);

// The sidepods' own page: the pods with their radiators, louvres, horns, winglets and exhaust cowls, and the
// vanes ahead of them.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge/.test(name) ? "bargeboard" : /exhaust|tailpipe|chimney/.test(name) ? "chimney" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge/.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
