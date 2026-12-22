// The F2007's wings and floor: outlines read on the car's own planes from photographs of 2007 (sculpt.mjs says how); the
// rules' figures and the builders are shared by the 2004-08 cars (scripts/lib/aero2004.mjs). The wings' sections, what
// lies under the floor and the diffuser were never published: representative. Car coordinates: 10 mm units, x forward,
// y to the left side, z up; nose tip at x = 255.6, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { curve, floor2004, frontWing2004, rearWing2004 } from "../../scripts/lib/aero2004.mjs";
import { YF, ccw } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

// 2005-08 rules: the front wing 50 mm higher than in 2004, except in the middle, where it dips under the nose. Three
// elements: the main plane, a flap that crosses under the nose, and one above them from the nose's flanks to the endplates.
const FRONT = {
  span: 64.8, inner: 0,
  mats: { main: "red", flap: "red", under: "carbon", pylon: "red", plate: "red", lip: "paintsilver", edge: "paintsilver" },
  lead: curve([[0, 248], [20, 248], [45, 247.4], [65, 246]]),
  cut1: curve([[0, 229], [20, 229], [45, 228], [65, 226]]),
  trail: curve([[0, 207], [20, 205], [45, 202], [65, 200]]),
  zl: curve([[0, 7.8], [8, 8.8], [15, 12], [20, 15.6], [25, 18], [33, 19.4], [48, 20], [65, 21]]),
  z1: curve([[0, 15.4], [11, 16], [19, 18.4], [29, 21.4], [38, 23.2], [65, 24]]),
  zt: curve([[0, 20.4], [11, 21], [19, 23], [29, 25], [38, 26], [65, 27]]),
  upper: {
    inner: 9.6,
    lead: curve([[9, 246.6], [22, 246.4], [40, 246], [65, 245]]), zl: curve([[9, 35.4], [22, 34.4], [33, 33], [40, 31.4], [48, 30], [65, 29.2]]),
    trail: curve([[9, 216], [31, 216.4], [36, 206], [43, 197], [65, 195]]), zt: curve([[9, 33.6], [24, 32], [31, 30.6], [38, 29.6], [46, 30.6], [65, 33]]),
  },
  brackets: [31, 46, 60],
  adjuster: [214, 36, 31],
  pylon: { y: 9.6, outline: [[244, 10.4], [230, 14.6], [222, 31.4], [241, 30.4]] },
  plate: { y: 65.8, outline: [[247.6, 18.4], [193.4, 18.8], [193.4, 36.8], [210, 37], [226, 36.6], [246, 36.4], [248, 34], [246.6, 27], [248.6, 21]] },
  folds: [
    // The foot, bare carbon, and the shelf turned in along the top.
    { name: "frontWing.footplate", label: "footplate", mat: "carbon2", x: [193.4, 249], t: 0.7, line: (x) => { const o = curve([[193.4, 70.4], [240, 70.4], [246, 69], [249, 67]])(x); return [[63.4, 18.4], [65.6, 18], [67.4, 17.4], [o - 0.8, 17], [o, 17.8]]; } },
    { x: [193.4, 246], t: 0.7, line: (x) => { const i = curve([[193.4, 57.4], [206, 58.6], [222, 62], [246, 64.4]])(x); return [[66, 36.4], [63.6, 37], [i, 37.2]]; } },
  ],
  bolts: [[241, 20.6], [220, 20.4], [198, 20.6]],
};
export function frontWing(CAR, M = model()) {
  frontWing2004(CAR, FRONT, M);
  // The endplate's leading edge is bare silver too, from the foot up and back along the shelf.
  for (const side of [1, -1]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "paintsilver", name: "frontWing.edge", label: "endplate", points: [[248.8, 65.9, 19], [248.4, 65.9, 22], [246.8, 65.9, 27], [248, 65.8, 33.4], [246, 65.6, 36.4], [232, 65.5, 37], [212, 65.6, 37.2], [193.6, 65.7, 37]].map(([x, y, z]) => [x, side * y, z]), r: 0.6 });
  return M;
}

// 2005-08 rules: 150 mm further forward than in 2004; two elements above, one below, on two slim pylons. The main
// element's belly hangs in the middle and thins out towards the endplates.
const REAR = {
  y: 49.4,
  mats: { wing: "red", plate: "red", inner: "carbon2", under: "red" },
  elements: [
    [(y) => [-158, 74 + 4 * (y / 49.4) ** 3], () => [-178, 77.8], 0.16],
    [() => [-175.4, 79.4], () => [-193.6, 88], 0.12],
  ],
  separators: [-30, 0, 30], separator: [[-171, 77.8], [-178, 80.6], [-183, 84.4], [-180, 85], [-173, 81]],
  beam: [[-176, 39.4], [-192, 43]].map((p) => () => p),
  plate: [[-157.4, 73], [-157.4, 86], [-159.4, 88], [-194.4, 88], [-195.6, 84], [-197, 79], [-212.6, 78.8], [-213.4, 73], [-217, 70], [-216.4, 37.6], [-191, 37.6], [-185, 46], [-170, 61]],
  bolts: [[-165, 75], [-204, 76], [-190, 76], [-182, 55], [-196, 41], [-211, 39.8]],
};
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  for (const y of [6.4, -6.4]) M.shape("rearWing", "carbon", YF, ccw([[-166, 34], [-176, 34], [-178, 56], [-172, 74.6], [-163, 73.2], [-168, 56]]), y - 0.5, y + 0.5, { bevel: 0.2, name: "rearWing.pylon", label: "rwpylon" });
  return M;
}

const FLOOR = {
  step: [[42, 0], [42, 60], [36, 69.6], [-114, 69.6], [-121, 66], [-121, 48], [-152, 48], [-152, 0]],
  ref: [[116, 0], [116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[116, 9], [108, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top]. The 2005-08 rules: the
  // outer channels end 125 mm over the reference plane, at the rear axle's line (measured on a photograph from behind);
  // the middle one runs on between two tall fences, its roof representative.
  channels: [[-16, 16, -134, -186, 25], [16.4, 48, -122, -155, 16.5]],
  fences: [[16.4, -134, -186, 9, 44], [27, -130, -157, 9.8, 17.2], [38, -128, -161, 9.6, 17.2], [47.4, -126, -161, 9.4, 17.4]],
};
export const floorDetails = (CAR, M = model()) => floor2004(CAR, FLOOR, M);

// The sidepods' own page: the pods with their radiators, mirrors, vanes, winglets, horns and carbon rear skin, and the barge boards.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge/.test(name) ? "bargeboard" : /heatshield|tailpipe|exhaust/.test(name) ? "chimney" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge/.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
