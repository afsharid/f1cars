// The R26's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow photographs of the
// car (how they were read: sculpt.mjs); exact profiles and settings were never published. The 2026 rules set their size (FIA
// 2026 Formula 1 Regulations, section C, issue 17, appendix C2): a front wing of up to three elements whose profiles reach
// 675 mm from the centre line, its endplates 680 mm and their footplates 900 mm, the nose standing on two pylons over the
// main plane; a rear wing of up to three elements whose profiles and endplates reach 575 mm, their top 880 mm above the
// reference plane, with a brace between the endplates' feet in place of a beam wing; active aerodynamics, by which the FIA's
// standard electronics drop the rear flap and the front flap into Straight Mode on the straights (art. C3.10.10, C3.11.6).
// Car coordinates: 10 mm units, x forward, y to the left side, z up; the front wing's leading edge at x = 310 on the centre
// line, the rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { curve, floor2026, frontWing2026, rearWing2026 } from "../../scripts/lib/aero2026.mjs";

// Titanium flaps over a black main plane, between black endplates; the leading edge dips under the nose and rises again before the endplates.
const FRONT = {
  mats: { main: "spoke", flap: "metaltitanium", flap2: "metaltitanium", plate: "spoke", pylon: "carbon", foot: "spoke", dive: "spoke" },
  lead: curve([[0, 309.8], [10, 308.4], [25, 302.6], [35, 297.4], [45, 291.8], [61.6, 285.4]]),
  cut1: curve([[0, 294.4], [15, 290.4], [30, 284], [45, 278.6], [61.6, 274]]),
  cut2: curve([[10, 281], [15, 279], [30, 271.8], [45, 264.8], [61.6, 260]]),
  trail: curve([[10, 273.4], [14, 269.6], [20, 265.4], [30, 258.6], [40, 252.6], [50, 248], [61.6, 245]]),
  zl: curve([[0, 8.4], [12, 9], [25, 11], [38, 12.8], [50, 13], [61.6, 12.6]]),
  z1: curve([[0, 10], [12, 10.8], [25, 13], [38, 15.2], [50, 16.2], [61.6, 16.6]]),
  z2: curve([[10, 14.6], [25, 17], [38, 19.2], [50, 20.6], [61.6, 21.2]]),
  zt: curve([[10, 20], [25, 23], [38, 25.4], [50, 27], [61.6, 27.8]]),
  plate: [[225.4, 9.8], [285.2, 9.8], [285, 13], [282.7, 22], [278.2, 30], [270, 34.8], [261.6, 36.2], [246, 36.2], [232.6, 35.4], [231, 27.4], [228.4, 20]],
  foot: [223, 268, 279],
  dive: [252, 276, 29.6, 29],
  adjuster: [[276, 38, 19.6], [268, 38, 25], [258, 38, 28.4]],
  pylon: [[296, 7.6, 20.6], [292, 10.8, 11.4]],
  bolts: [[276.4, 14.6], [262.4, 14.6], [248.4, 14.6], [235.4, 14.6]],
};
export const frontWing = (CAR, M = model()) => frontWing2026(CAR, FRONT, M);

// Upright endplates over the wing, all black, that lean in hard below it; their feet stand higher than the W17's.
const REAR = {
  mats: { main: "paintblack", flap: "paintblack", flap2: "paintblack", plate: "spoke", ring: "polish" },
  main: [[-173, 77.6], [-197, 79.8], 0.12, 0.09],
  flap: [[-194.6, 80.8], [-211.6, 85.4], 0.1, 0.08],
  flap2: [[-209.4, 86], [-223, 91.6], 0.09, 0.07],
  z0: 33.4,
  yOut: curve([[33, 42.6], [42, 45.4], [52, 49.4], [62, 54], [70, 57], [76, 57.5], [92, 57.5]]),
  xf: curve([[33, -199], [42, -196], [52, -188.6], [62, -180.4], [70, -174.6], [80, -171], [89, -171], [92, -174]]),
  xr: curve([[33, -212], [39.4, -215.4], [53, -220.4], [64, -225], [75.6, -229.8], [92, -229.8]]),
};
export const rearWing = (CAR, M = model()) => rearWing2026(CAR, REAR, M);

// ---------- sidepods: radiator cores ----------
export function sidepodDetails(CAR, M = model()) {
  // The core stands across the pod behind the mouth: a dark matrix of thin fins.
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    const span = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    for (let i = 0; i < 16; i++) {
      const [y0, y1] = span(34.6 + i * 1.2, 34.8 + i * 1.2);
      M.box(piece, "black", [50, y0, 26], [54, y1, 57], { r: 0.05, name: `${piece}.fin`, label: "radiator" });
    }
    for (let k = 0; k < 10; k++) {
      const [y0, y1] = span(34, 53.4);
      M.box(piece, "steel", [50.4, y0, 27.4 + k * 3.1], [54.2, y1, 27.7 + k * 3.1], { r: 0.05, name: `${piece}.tube`, label: "radiator" });
    }
  }
  return M;
}

// The boards ahead of the pods, on the side view: a tall silver post, NinjaOne's slat floating behind it, two slats below and a
// raised foot. The floor's plan is taken as the W17's (not photographed from above).
const FLOOR = {
  half: [[136, 12], [120, 20], [100, 32], [84, 47], [70, 61], [58, 70], [46, 69], [30, 66.5], [10, 65], [-116, 65], [-121, 56.5], [-150, 54]],
  boardY: curve([[48, 73], [62, 75.6], [80, 79.4], [104, 84], [119, 84.6]]),
  boards: [
    ["chassis.board", 63, 112, curve([[63, 24.6], [112, 24.8]]), curve([[63, 26.4], [70, 30.4], [80, 34.6], [96, 34.4], [112, 33.4]]), 0, 0.8, "spoke"],
    ["chassis.boardpost", 111, 117, () => 11, () => 45, 0.5, 1.2, "metaltitanium"],
    ["chassis.slat", 56, 112, () => 19, curve([[56, 20.8], [112, 21.8]]), 1.6],
    ["chassis.slat", 54, 114, () => 14, curve([[54, 16.6], [114, 17]]), 2.2],
    ["chassis.slat", 52, 119, () => 7, curve([[52, 9.8], [75, 10.8], [112, 12.8], [119, 13.4]]), 3],
  ],
  posts: [70, 90],
  deflector: [[-117, 17], [-106, 16.4], [-94, 13.6], [-84, 11.4], [-78, 10.6]],
  boardStay: [[110, 23, 40], [113, 82, 42]],
};
export const floorDetails = (CAR, M = model()) => floor2026(CAR, FLOOR, M);
