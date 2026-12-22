// The MCL40's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow
// photographs of the car; exact profiles and settings were never published. The 2026 rules set their size (FIA 2026
// Formula 1 Regulations, section C, issue 17, appendix C2): a front wing of up to three elements whose profiles reach
// 675 mm from the centre line, its endplates 680 mm and their footplates 900 mm, the nose standing on two pylons over
// the main plane; a rear wing of up to three elements whose profiles and endplates reach 575 mm, their top 880 mm
// above the reference plane, with no beam wing but a brace between the endplates 310-350 mm up; and the active
// aerodynamics of 2026, by which the FIA's standard electronics drop the rear flap and the front flap into Straight
// Mode on the straights and lift them back into Corner Mode (art. C3.10.10, C3.11.6). A floor whose underside is
// flatter than 2022-25's: a wide central channel that may rise only to 165 mm at the exit, outer tunnels to 250 mm,
// fences at the throat, a raised foot along each edge and a vertical board ahead of each sidepod.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; the front wing's leading edge at x = 312 on
// the centre line, the rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { curve, frontWing2026, floor2026, rearWing2026 } from "../../scripts/lib/aero2026.mjs";

// Read off the Austrian photographs from the side and the front (how: sculpt.mjs): a leading edge that sweeps back more
// than the W17's, endplates that end 50 mm further back, and a long level blade standing out from each endplate.
const FRONT = {
  mats: { main: "spoke", flap: "spoke", flap2: "spoke", plate: "spoke", pylon: "spoke", foot: "spoke", dive: "spoke" },
  lead: curve([[0, 309.4], [10, 307.4], [20, 302.4], [30, 297], [40, 292.4], [50, 289], [61.6, 286.4]]),
  cut1: curve([[0, 294.4], [15, 291], [30, 284.4], [45, 279], [61.6, 274.4]]),
  cut2: curve([[10, 281.4], [15, 279.4], [30, 272], [45, 265], [61.6, 260.4]]),
  trail: curve([[10, 274.4], [14, 270.4], [20, 266], [30, 259], [40, 252.8], [50, 248.2], [61.6, 245]]),
  zl: curve([[0, 8.4], [20, 9.4], [45, 11.4], [61.6, 13]]),
  z1: curve([[0, 10], [20, 11.4], [45, 14.4], [61.6, 16.6]]),
  z2: curve([[10, 14.4], [25, 15.6], [45, 18.8], [61.6, 21.2]]),
  zt: curve([[10, 18.6], [25, 20.4], [45, 24.4], [61.6, 27.6]]),
  plate: [[222.9, 9.6], [286.4, 9.6], [287.4, 13], [286.8, 19], [283.4, 24.4], [277.2, 29.4], [265.4, 36.4], [253.8, 39.4], [244.4, 38.4], [233, 34.8], [231.8, 31], [229.4, 24], [225.8, 15]],
  foot: [220, 270, 285],
  dive: [240, 262, 31, 26],
  adjuster: [[270.4, 54.4, 21.2], [262.4, 54.6, 24.6], [255.4, 54.8, 26]],
  pylon: [[295.4, 8.4, 19.6], [291.4, 11.4, 11]],
  bolts: [[278.4, 14], [266.4, 13.4], [254.4, 13.4], [242.4, 14]],
};
export const frontWing = (CAR, M = model()) => frontWing2026(CAR, FRONT, M);

// The endplate measured on the same photographs: its front edge falls back in one line from the main plane to the foot.
const REAR = {
  mats: { main: "paintblack", flap: "paintorange", flap2: "paintorange", plate: "carbon2", ring: "polish" },
  main: [[-173, 77.6], [-197, 79.8], 0.12, 0.09],
  flap: [[-194.6, 80.8], [-211.6, 85.4], 0.1, 0.08],
  flap2: [[-209.4, 86], [-223, 91.6], 0.09, 0.07],
  yOut: curve([[29.5, 42.5], [40, 46], [52, 50.4], [62, 54.4], [70, 56.8], [77, 57.5], [92, 57.5]]),
  xf: curve([[29.5, -201], [38, -197.6], [50, -190.6], [62, -183.4], [72, -177.4], [82, -172.4], [92, -169.2]]),
  xr: curve([[29.5, -207], [39, -212.6], [52, -216.6], [60, -219.6], [70, -226], [77, -229.6], [92, -229.4]]),
};
export const rearWing = (CAR, M = model()) => rearWing2026(CAR, REAR, M);

// ---------- sidepods: radiator cores ----------
export function sidepodDetails(CAR, M = model()) {
  // The core stands in the duct behind the mouth, leaning back with the lip: a dark matrix of thin fins.
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    const span = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    for (let i = 0; i < 16; i++) {
      const [y0, y1] = span(36 + i * 1.5, 36.2 + i * 1.5);
      M.box(piece, "black", [60, y0, 44], [62.4, y1, 62], { r: 0.05, name: `${piece}.fin`, label: "radiator" });
    }
    for (let k = 0; k < 6; k++) {
      const [y0, y1] = span(35, 59.6);
      M.box(piece, "steel", [60.4, y0, 45.4 + k * 3.1], [62.6, y1, 45.7 + k * 3.1], { r: 0.05, name: `${piece}.tube`, label: "radiator" });
    }
  }
  return M;
}

// The boards ahead of the pods, on the side view: one tall plate from the pod's foot to 1,130 mm behind the axle's line,
// its front edge a post, over two low slats. The floor's plan is taken as the W17's (not photographed from above).
const FLOOR = {
  half: [[136, 12], [120, 20], [100, 32], [84, 47], [70, 61], [58, 70], [46, 69], [30, 66.5], [10, 65], [-116, 65], [-121, 56.5], [-150, 54]],
  boardY: curve([[48, 73], [62, 75.6], [80, 79.4], [104, 84], [119, 84.6]]),
  boards: [
    ["chassis.board", 52, 100, () => 17, curve([[52, 27.6], [62, 30.6], [76, 36], [86, 44], [92, 46.4], [100, 46.8]]), 0, 0.6, "spoke"],
    ["chassis.boardpost", 101, 113, () => 17, curve([[101, 46.6], [113, 45.2]]), 0.5, 1.6, "spoke"],
    ["chassis.slat", 52, 116, () => 13.4, () => 15.4, 1.8],
    ["chassis.slat", 50, 118, () => 8, curve([[50, 11.4], [108, 12.2], [118, 10.8]]), 2.8],
  ],
  posts: [76, 92, 108],
  deflector: [[-117, 19], [-106, 18.4], [-94, 14.6], [-84, 11.6], [-78, 10.6]],
  boardStay: [[107, 23, 38], [107, 82, 37]],
};
export const floorDetails = (CAR, M = model()) => floor2026(CAR, FLOOR, M);
