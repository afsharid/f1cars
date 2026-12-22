// The W17's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes are
// measured on photographs of the car (how: sculpt.mjs, sources.md); exact profiles and settings were never published. The 2026 rules set their size (FIA 2026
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

// The front wing's outlines are read off the plan-view photograph; the heights off the side and front views.
const FRONT = {
  mats: { main: "paintblack", flap: "paintblack", flap2: "carbon", plate: "paintblack", tip: "paintteal", pylon: "paintblack" },
  lead: curve([[0, 304.5], [10, 303], [20, 300], [30, 296.6], [40, 293], [50, 289.6], [61.6, 286.4]]),
  cut1: curve([[0, 289.5], [15, 287], [30, 283.4], [45, 279.6], [61.6, 275]]),
  cut2: curve([[10, 277], [15, 276], [30, 270.6], [45, 264], [61.6, 259.5]]),
  trail: curve([[10, 270], [14, 266.8], [20, 263.6], [30, 257.5], [40, 251.5], [50, 246.8], [61.6, 243.4]]),
  zl: curve([[0, 9.2], [20, 9.4], [45, 11], [61.6, 12.4]]),
  z1: curve([[0, 10.6], [20, 11.4], [45, 14], [61.6, 16]]),
  z2: curve([[10, 14.4], [25, 15.2], [45, 18.2], [61.6, 20.6]]),
  zt: curve([[10, 18.2], [25, 19.6], [45, 23.8], [61.6, 27.2]]),
  plate: [[222.5, 10.2], [288, 10.2], [289.4, 14], [289, 20], [287, 26], [282.4, 30.8], [274, 35], [263, 38.8], [251, 40.9], [240, 41.4], [232, 41.4], [231.4, 37], [230, 28], [226, 18]],
  foot: [219, 270, 287],
  dive: [240, 272, 31.6, 15],
  adjuster: [[270, 54.4, 20.6], [262, 54.6, 24], [255, 54.8, 25.4]],
  pylon: [[287, 8.8, 20.5], [285, 11.6, 11.2]],
  bolts: [[278, 16], [262, 20], [246, 24]],
};
export const frontWing = (CAR, M = model()) => frontWing2026(CAR, FRONT, M);

// Measured: the leading edge 180 mm behind the rear axle, the trailing edge 690 mm, the top 910 mm above the ground (880 mm
// above the car's reference plane, the rules' limit).
const REAR = {
  mats: { main: "paintblack", flap: "paintblack", flap2: "paintblack", plate: "carbon2", flash: "paintteal", ring: "paintlime" },
  main: [[-173, 77.6], [-197, 79.8], 0.12, 0.09],
  flap: [[-194.6, 80.8], [-211.6, 85.4], 0.1, 0.08],
  flap2: [[-209.4, 86], [-223, 91.6], 0.09, 0.07],
  yOut: curve([[29.5, 42.5], [40, 44.6], [52, 48.6], [62, 53], [70, 56], [77, 57.3], [92, 57.5]]),
  xf: curve([[29.5, -199], [38, -192], [50, -186], [62, -178], [70, -172.6], [80, -170], [92, -169.4]]),
  xr: curve([[29.5, -205], [38, -209], [52, -214.6], [62, -220.6], [70, -225.6], [80, -226.6], [92, -226.6]]),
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

// The floor's plan is measured on the photograph from above, the boards ahead of the pods on the side and plan views: a tall
// upper board that tapers back to a point at the pod's foot, under it a deep slat and two thin ones.
const FLOOR = {
  half: [[136, 12], [120, 20], [100, 32], [84, 47], [70, 61], [58, 70], [46, 69], [30, 66.5], [10, 65], [-116, 65], [-121, 56.5], [-150, 54]],
  boardY: curve([[48, 73], [62, 75.6], [80, 80.4], [104, 86.8], [119, 86.4]]),
  boards: [
    ["chassis.board", 50, 113, curve([[50, 25.2], [66, 24.4], [74, 24], [119, 24]]), curve([[50, 25.9], [73, 36], [119, 36.2]]), 0],
    ["chassis.slat", 58, 113, () => 17, curve([[58, 21], [70, 23], [119, 23]]), 0.8],
    ["chassis.slat", 52, 113, () => 13.6, () => 16, 1.8],
    ["chassis.slat", 50, 119, () => 9.6, curve([[50, 11.4], [108, 12.6], [119, 11]]), 2.8],
  ],
  posts: [76, 92, 108],
  boardStay: [[107, 23, 34], [107, 86, 33]],
};
export const floorDetails = (CAR, M = model()) => floor2026(CAR, FLOOR, M);
