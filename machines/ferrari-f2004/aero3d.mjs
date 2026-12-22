// The F2004's wings and floor: outlines read on the car's own planes from race photographs (sculpt.mjs says how); the
// rules' figures and the builders are shared by the 2004-08 cars (scripts/lib/aero2004.mjs). The wings' sections, what
// lies under the floor and the diffuser were never published: representative. Car coordinates: 10 mm units, x forward,
// y to the left side, z up; nose tip at x = 245, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { curve, floor2004, frontWing2004, rearWing2004 } from "../../scripts/lib/aero2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

// 2004 rules: at most 1,400 mm wide ahead of the front wheels; the middle 500 mm may hang 50 mm lower than the rest.
const FRONT = {
  span: 63.6, inner: 9.4,
  mats: { main: "white", flap: "white", under: "carbon", lip: "red", pylon: "red", plate: "red" },
  lead: curve([[0, 243.2], [20, 243.2], [45, 242.4], [64, 241]]),
  cut1: curve([[0, 221.4], [20, 221.6], [45, 220.4], [64, 219]]),
  cut2: curve([[9, 211], [30, 211.6], [64, 209.4]]),
  trail: curve([[9, 204], [13, 201.6], [18, 197], [26, 195.4], [45, 196.4], [56, 198], [64, 200]]),
  zl: curve([[0, 10.6], [12, 10.8], [26, 14.4], [36, 15.4], [64, 15.6]]),
  z1: curve([[0, 13.2], [12, 13.4], [26, 16.6], [36, 17.8], [64, 18]]),
  z2: curve([[9, 17], [26, 20], [36, 21.4], [64, 21.8]]),
  zt: curve([[9, 21.4], [18, 25.4], [28, 28.8], [45, 29.4], [58, 28.6], [64, 27.6]]),
  brackets: [14, 30, 46, 60],
  adjuster: [209, 32, 24],
  pylon: { y: 7.6, outline: [[238, 12], [224, 13.6], [214, 30.6], [231, 30.6]] },
  plate: { y: 64.4, outline: [[241.4, 12], [185, 12], [186.4, 27.6], [200, 26], [209, 23.4], [219, 21.4], [240.8, 21.2]] },
  folds: [
    // The foot, the curl over the front half and the long shelf that climbs to the rear corner.
    { name: "frontWing.footplate", label: "footplate", x: [184.6, 241], t: 0.7, line: (x) => { const o = curve([[184.6, 69.8], [232, 69.8], [238, 68.6], [241, 66.6]])(x); return [[62.4, 11.9], [65, 11.7], [67.4, 11.7], [o - 0.8, 12], [o, 13]]; } },
    { x: [220, 240.6], t: 0.7, line: (x) => { const h = curve([[220, 25], [226, 29.6], [231.4, 32], [236.4, 31.2], [239.4, 27.6], [240.6, 24]])(x); const i = curve([[220, 63], [230, 59.6], [237, 60.4], [240.6, 62.6]])(x); return [[69.6, 20.6], [66.8, 20.8], [64.6, 21.4], [63.8 + 0.4 * (i - 63.8), 22.6 + 0.4 * (h - 22.6)], [i, h]]; } },
    { x: [186.4, 219], t: 0.7, line: (x) => { const h = curve([[186.4, 34.4], [200, 32.4], [209, 28.4], [219, 24.9]])(x); const o = curve([[186.4, 69.4], [205, 69.6], [219, 67.4]])(x); return [[o, h - 6.4 + 0.08 * (219 - x)], [66.4, h - 2.6], [64, h - 0.6], [62.6, h]]; } },
  ],
  bolts: [[236, 13.6], [214, 13.6], [189, 13.6]],
};
export const frontWing = (CAR, M = model()) => frontWing2004(CAR, FRONT, M);

// 1,000 mm wide at most and 800 mm above the reference plane; two elements above, as the 2004 rules allow, one below.
const REAR = {
  y: 48.8,
  mats: { wing: "white", lip: "red", plate: "red", inner: "carbon2", under: "carbon" },
  elements: [
    [() => [-171.2, 71.4], (y) => [-191.4, 77.4 + 0 * y], 0.1],
    [() => [-189.6, 79], (y) => [-204.6, 84 - 0.5 * Math.max(0, (y - 40) / 9)], 0.1],
  ],
  separators: [0], separator: [[-184, 75.4], [-193, 79.4], [-196, 83.4], [-193, 83.8], [-186, 78.6]],
  beam: [curve([[0, -181], [26, -181], [40, -175], [49, -172]]), curve([[0, -194], [49, -194]])].map((x, i) => (y) => [x(y), [41.4, 46.6][i] + (i ? 0 : 1.6) * Math.max(0, (y - 30) / 19)]),
  plate: [[-173.6, 81], [-175.8, 83.8], [-179, 84.6], [-209.4, 84.5], [-209.5, 36], [-187.6, 36], [-181, 42], [-176, 54], [-173.4, 70]],
  bolts: [[-196, 73.8], [-199, 72.6], [-185, 70.6], [-190.4, 41.4], [-204, 39]],
  pylon: [[-184, 34], [-193, 34], [-194, 74.8], [-187, 73.6]],
};
export const rearWing = (CAR, M = model()) => rearWing2004(CAR, REAR, M);

const FLOOR = {
  step: [[34, 0], [34, 66], [30, 69.6], [-114, 69.6], [-121, 66], [-121, 48], [-152, 48], [-152, 0]],
  ref: [[116, 0], [116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top].
  channels: [[-15, 15, -138, -204, 30], [15.4, 48, -140, -190, 21]],
  fences: [[15.2, -138, -203, 12, 30.6], [26, -146, -190, 10.4, 21.6], [37, -146, -190, 10.4, 21.6], [48, -140, -191, 9.4, 22.6]],
};
export const floorDetails = (CAR, M = model()) => floor2004(CAR, FLOOR, M);

// The sidepods' own page: the pods with their radiators, gills, horns, winglets and exhaust cowls, and the barge boards.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge/.test(name) ? "bargeboard" : /exhaust|tailpipe/.test(name) ? "chimney" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge/.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
