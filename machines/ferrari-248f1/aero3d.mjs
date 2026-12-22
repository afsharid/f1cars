// The 248 F1's wings and floor: outlines read on the car's own planes from photographs of 2006 (sculpt.mjs says how); the
// rules' figures and the builders are shared by the 2004-08 cars (scripts/lib/aero2004.mjs). The wings' sections, what
// lies under the floor and the diffuser were never published: representative. Car coordinates: 10 mm units, x forward,
// y to the left side, z up; nose tip at x = 244.8, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { curve, floor2004, frontWing2004, rearWing2004 } from "../../scripts/lib/aero2004.mjs";
import { YF, ccw } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

// 2005-06 rules: the front wing 50 mm higher than in 2004, except in the middle, where it dips under the nose.
const FRONT = {
  span: 64.8, inner: 9.8,
  mats: { main: "white", flap: "white", under: "carbon", pylon: "red", plate: "red" },
  lead: curve([[0, 243.4], [20, 243], [45, 241], [65, 238.4]]),
  cut1: curve([[0, 221.4], [20, 221.6], [45, 220.6], [65, 219]]),
  cut2: curve([[9, 210], [30, 210], [65, 208.6]]),
  trail: curve([[9, 199], [14, 197], [26, 196], [45, 196], [65, 196.6]]),
  zl: curve([[0, 7.5], [6, 8.4], [13, 10.5], [24, 17], [35, 20.3], [52, 20], [65, 19.6]]),
  z1: curve([[0, 12.6], [10, 14.4], [24, 18.4], [36, 21.6], [52, 21.8], [65, 21.8]]),
  z2: curve([[9, 17.4], [24, 21.4], [36, 23.6], [52, 25.4], [65, 26]]),
  zt: curve([[9, 20.4], [15, 21.8], [25, 22.9], [37, 25.8], [54, 29.6], [65, 30.5]]),
  brackets: [16, 31, 46, 60],
  adjuster: [208, 33, 24.4],
  pylon: { y: 8.8, outline: [[238, 10], [222, 12.5], [212, 29.6], [232, 29.6]] },
  plate: { y: 65.8, outline: [[238, 12.6], [184, 12.6], [184.4, 36.3], [199, 36.3], [213, 37.6], [236.6, 36.6], [237.8, 34], [234.6, 28], [236, 20]] },
  folds: [
    // The foot, a flick low at the rear corner and the shelf turned in along the top.
    { name: "frontWing.footplate", label: "footplate", x: [184, 238], t: 0.7, line: (x) => { const o = curve([[184, 70], [230, 70], [235, 68.8], [238, 67]])(x); return [[63.4, 12.6], [65.6, 12.4], [67.4, 12.2], [o - 0.8, 12.2], [o, 13]]; } },
    { x: [184, 201], t: 0.7, line: (x) => { const t = curve([[184, 1], [194, 0.7], [201, 0.1]])(x); return [[66, 16], [68, 16.2 + 0.4 * t], [66.4 + 3.4 * t, 17 + 1.4 * t]]; } },
    { x: [184.4, 200], t: 0.7, line: (x) => { const i = curve([[184.4, 58.5], [196, 59.4], [200, 62]])(x); return [[66, 36.2], [63.6, 36.9], [i, 37.2]]; } },
  ],
  bolts: [[232, 14.4], [212, 14.2], [189, 14.2]],
};
export const frontWing = (CAR, M = model()) => frontWing2004(CAR, FRONT, M);

// 2005-06 rules: 150 mm further forward than in 2004; two elements above, one below, on two slim pylons.
const REAR = {
  y: 49.4,
  mats: { wing: "white", lip: "red", plate: "red", inner: "carbon2", under: "carbon" },
  elements: [
    [() => [-156, 76], () => [-174, 79.6], 0.1],
    [() => [-171.4, 81], () => [-190, 86.6], 0.1],
  ],
  separators: [0], separator: [[-168, 78.4], [-176, 81], [-180, 84], [-177, 84.6], [-170, 81.2]],
  beam: [[-172, 53.4], [-188, 57.6]].map((p) => () => p),
  plate: [[-154.4, 72], [-154.4, 85], [-156.4, 87.2], [-190.4, 87.2], [-191.6, 83], [-193, 77.8], [-209.2, 77.6], [-209.5, 71.6], [-209.5, 37], [-186, 37], [-178, 46], [-166, 60]],
  bolts: [[-162, 74.6], [-199, 74.6], [-186, 75], [-178, 55], [-190, 41], [-204, 39.4]],
};
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  for (const y of [6.4, -6.4]) M.shape("rearWing", "carbon", YF, ccw([[-166, 34], [-176, 34], [-178, 56], [-172, 80], [-163, 78], [-168, 56]]), y - 0.5, y + 0.5, { bevel: 0.2, name: "rearWing.pylon", label: "rwpylon" });
  return M;
}

const FLOOR = {
  step: [[34, 0], [34, 62], [30, 69.6], [-114, 69.6], [-121, 66], [-121, 48], [-152, 48], [-152, 0]],
  ref: [[116, 0], [116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top]. The 2005-06 rules: the
  // outer channels end 125 mm over the reference plane; the middle one, higher, is representative.
  channels: [[-15, 15, -138, -200, 30], [15.4, 48, -140, -188, 16.5]],
  fences: [[15.2, -138, -199, 12, 30.6], [26, -146, -188, 9.8, 17.2], [37, -146, -188, 9.8, 17.2], [48, -140, -189, 9.4, 18]],
};
export const floorDetails = (CAR, M = model()) => floor2004(CAR, FLOOR, M);

// The sidepods' own page: the pods with their radiators, mirrors, winglets, horns and carbon rear skin, and the barge boards.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge/.test(name) ? "bargeboard" : /heatshield|tailpipe|exhaust/.test(name) ? "chimney" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge/.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
