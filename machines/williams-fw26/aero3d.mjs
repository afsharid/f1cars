// The FW26's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how); the rules'
// figures and the builders are shared by the 2004-08 cars (scripts/lib/aero2004.mjs). The wings' sections, what lies under
// the floor and the diffuser were never published: representative. Car coordinates: 10 mm units, x forward, y to the left
// side, z up; rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { curve, floor2004, frontWing2004, rearWing2004 } from "../../scripts/lib/aero2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

// 2004 rules: at most 1,400 mm wide ahead of the front wheels. The main plane bows forward in the middle and dips at a
// third of the span; one flap crosses the whole car, deep outside the tusks and shallow between them.
const FRONT = {
  span: 65.4,
  mats: { main: "white", flap: "navy", under: "carbon", lip: "carbon2", plate: "carbon2" },
  lead: curve([[0, 246], [16, 245.4], [32, 242.4], [48, 240.4], [66, 239.4]]),
  cut1: curve([[0, 223.4], [22, 223], [40, 221.6], [66, 220.6]]),
  trail: curve([[0, 209.6], [15, 209], [22, 206], [29, 201], [36, 198], [48, 196.6], [60, 197.4], [66, 200]]),
  zl: curve([[0, 12.6], [14, 12.2], [28, 11.2], [40, 12.6], [52, 15.2], [66, 16.2]]),
  z1: curve([[0, 13.8], [14, 13.6], [28, 13.2], [40, 14.6], [52, 17], [66, 18]]),
  zt: curve([[0, 18.8], [15, 19.2], [22, 22], [29, 26.4], [36, 28.8], [48, 29.6], [58, 29.4], [66, 27.6]]),
  brackets: [12, 34, 50, 62],
  adjuster: [206, 26, 23],
  plate: { y: 66.2, outline: [[242, 12], [187, 12], [187.4, 32.6], [198, 31.6], [209, 28], [218, 26.2], [227, 27.6], [234, 30.4], [240.6, 31], [242, 29.6]] },
  folds: [
    { name: "frontWing.footplate", label: "footplate", x: [186, 242], t: 0.7, line: (x) => { const o = curve([[186, 69.8], [232, 69.8], [239, 68.8], [242, 67.2]])(x); return [[64.4, 11.9], [66, 11.7], [67.6, 11.7], [o - 0.6, 12], [o, 13]]; } },
    // The shelf that leaves the plate's outer face, and the skin that curls from its top over the flap's end.
    { mat: "navy", x: [188, 222], t: 0.7, line: (x) => { const z = curve([[188, 30.4], [204, 27.4], [222, 25.4]])(x); return [[66.4, z + 0.6], [67.4, z + 0.2], [68.4, z], [69.2, z], [69.8, z + 0.2]]; } },
    { mat: "navy", x: [188, 214], t: 0.7, line: (x) => { const h = curve([[188, 32.4], [198, 31.4], [209, 27.8], [214, 26.8]])(x); return [[66.2, h], [65, h + 0.5], [63.4, h + 0.3], [61.6, h - 0.5], [60, h - 1.6]]; } },
  ],
  bolts: [[236, 13.8], [214, 13.8], [191, 13.8]],
};
export const frontWing = (CAR, M = model()) => frontWing2004(CAR, FRONT, M);

// 1,000 mm wide at most and 800 mm above the reference plane; two elements above, as the 2004 rules allow, one below.
const REAR = {
  y: 48.8,
  mats: { wing: "white", lip: "white", plate: "white", inner: "carbon2", under: "white" },
  elements: [
    [() => [-172.4, 71.4], () => [-185, 74.2], 0.1],
    [() => [-183.2, 75.6], (y) => [-206.6, 84 - 0.4 * Math.max(0, (y - 40) / 9)], 0.1],
  ],
  separators: [0], separator: [[-180, 73], [-187, 75.4], [-190, 79.6], [-187, 79.4], [-180, 75]],
  beam: [curve([[0, -181], [26, -181], [40, -176], [49, -174]]), curve([[0, -194], [49, -194]])].map((x, i) => (y) => [x(y), [41.4, 46.6][i] + (i ? 0 : 1.6) * Math.max(0, (y - 30) / 19)]),
  plate: [[-172, 82], [-172.6, 84.5], [-211.4, 84.5], [-211.6, 36.4], [-190, 36.4], [-184, 41], [-177, 54], [-173, 70]],
  bolts: [[-198, 81], [-186, 73.8], [-191, 41.4], [-205, 39]],
  pylon: [[-184, 34], [-193, 34], [-195, 74.4], [-188, 73.2]],
};
export const rearWing = (CAR, M = model()) => rearWing2004(CAR, REAR, M);

const FLOOR = {
  step: [[40, 0], [40, 66], [36, 69.6], [-114, 69.6], [-121, 66], [-121, 48], [-152, 48], [-152, 0]],
  ref: [[116, 0], [116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  channels: [[-15, 15, -138, -204, 30], [15.4, 48, -122, -155, 21]],
  fences: [[15.2, -138, -203, 12, 30.6], [26, -130, -157, 10.4, 21.6], [37, -130, -157, 10.4, 21.6], [48, -126, -158, 9.4, 22.6]],
};
export const floorDetails = (CAR, M = model()) => floor2004(CAR, FLOOR, M);

// The sidepods' own page: the pods with their radiators, louvres, horns, winglets, chimneys and exhaust cowls, and the
// vanes ahead of them.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge/.test(name) ? "bargeboard" : /exhaust|tailpipe|chimney/.test(name) ? "chimney" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge/.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
