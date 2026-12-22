// Sculpted bodywork of the W17 for the 3D view: smooth swept surfaces measured on photographs, not adapted from
// another car. How it was measured (sources.md): the team's launch photographs show the car square from the side, from
// above and from the front. They were scaled by the wheelbase (3,400 mm) and corrected for perspective (parts on the
// centre line stand further from the side camera than the wheels do, about 9% smaller); the body's outlines were read
// off that grid every 100-200 mm. The Austrian Grand Prix photographs in the gallery give the race details (the louvres
// in the sidepods' shoulders). Depths the photographs do not show, such as the undercut's inner wall, are estimated.
// Units 10 mm, x forward, y to the left, z up from the ground; front axle x = 185, rear axle x = -155.

import { body2026, curve, smooth01 } from "../../scripts/lib/body2026.mjs";

export * from "../../scripts/lib/body2026.mjs";

// Monocoque and nose, one surface: half-width, underside and top along x.
export const TUB = {
  a: curve([[-40, 31], [0, 32], [45, 32.5], [66, 31], [80, 28.5], [94, 25.5], [106, 24], [130, 22], [156, 20], [186, 17.3], [202, 15.6], [220, 14], [250, 12.3], [280, 10.4], [292, 10], [299, 9.6], [303, 8.6], [305, 6.8], [306.3, 4]]),
  zb: curve([[-40, 6], [58, 6], [70, 12], [82, 22], [95, 29.5], [110, 32], [130, 31], [160, 28.5], [200, 26], [250, 22.5], [285, 18.5], [300, 17.2], [304, 17.8], [306.3, 20]]),
  zt: curve([[-40, 70], [-12, 73], [4, 76.5], [10, 77], [18, 73.5], [30, 68], [42, 66], [62, 65.8], [80, 67.6], [95, 68.4], [106, 67.9], [130, 67], [160, 65.6], [182, 63.4], [210, 57.4], [236, 51], [247, 47.7], [258, 44], [269, 40.7], [280, 37.2], [291, 32.8], [299, 28.8], [303.5, 26], [306.3, 23]]),
};
// The body's outer skin behind the inlets: the shoulder line (widest point), the seam between sidepod and engine cover,
// the foot on the floor.
export const POD = {
  front: 76,
  rear: -152,
  yo: curve([[-152, 23.6], [-140, 25.2], [-130, 27.3], [-120, 30.2], [-110, 33.7], [-100, 37.6], [-90, 41.6], [-80, 46], [-70, 51], [-60, 55.5], [-50, 60.4], [-40, 64.3], [-30, 67], [-20, 69], [-10, 70.4], [0, 71.5], [10, 72.3], [25, 72.8], [45, 72.8], [56, 71.8], [66, 69], [76, 65.5]]),
  zm: curve([[-152, 50], [-110, 49.5], [-80, 48], [-40, 47.5], [0, 48], [38, 49], [50, 51.5], [62, 55], [76, 58]]),
  ys: curve([[-152, 12], [-120, 17], [-100, 22], [-80, 28], [-60, 33.5], [-45, 36.3], [-30, 37.4], [0, 37.2], [14, 35.5], [25, 34], [45, 33], [76, 30]]),
  zs: curve([[-152, 55], [-110, 56.5], [-80, 58], [-45, 60.8], [-20, 62.2], [0, 63], [25, 64], [45, 64.8], [76, 65]]),
  yf: curve([[-152, 21], [-120, 26], [-100, 33], [-80, 40], [-60, 47], [-40, 52], [-20, 55.5], [0, 57.5], [20, 58], [40, 56], [56, 52], [76, 40]]),
  zb: curve([[-152, 45], [-130, 40], [-115, 31], [-100, 19], [-88, 11], [-70, 9.5], [46, 9.5], [54, 17], [62, 29], [70, 38.5], [76, 44]]),
  inner: curve([[-152, 11.5], [-130, 13], [-115, 14.5], [-100, 17.5], [-80, 25.6], [-60, 29.2], [-44, 32.6], [76, 32.7]]),
};
// The engine cover over the seam: its shoulder, the foot of the spine and the spine's top.
export const COVER = {
  front: 8,
  rear: -156,
  ysh: curve([[-156, 7], [-130, 8.5], [-100, 11], [-80, 14.5], [-55, 20], [-25, 25.5], [8, 28.5]]),
  zsh: curve([[-156, 56.2], [-120, 58.2], [-93, 60.4], [-67, 67.4], [-35, 73.4], [8, 78]]),
  yn: curve([[-156, 4.2], [-110, 4], [-80, 5.2], [-50, 8], [-26, 11.5], [-12, 8], [8, 8]]),
  zn: curve([[-156, 57], [-120, 61], [-93, 67], [-67, 76], [-40, 83], [-24, 84], [-14, 80], [8, 79]]),
  zt: curve([[-156, 57.6], [-139, 60.8], [-123, 65], [-101, 73.5], [-79, 83], [-57, 92], [-41, 97.6], [-26, 98.6], [-18, 90], [-10, 81.5], [8, 79.4]]),
};

// The cockpit surface at x: section and well.
const nTop = curve([[-40, 3.2], [40, 4.2], [80, 5], [160, 5.5], [250, 5], [290, 4], [306.3, 2.4]]);
const nBot = curve([[-40, 7], [70, 6], [100, 4], [200, 3.6], [306.3, 2.6]]);
const taper = curve([[-40, 0.12], [60, 0.05], [100, 0.12], [200, 0.1], [306.3, 0.04]]);
const wellW = curve([[6, 22], [40, 22.5], [50, 19], [66, 17.5], [76, 13]]);
// The mouth is not square to the car: the lower lip stands ahead of the upper one and the outer end sweeps back.
const lean = (x, y, z) => {
  const w = smooth01((x - 40) / 36);
  return w * (0.58 * Math.max(0, 63 - z) - 11 * (Math.max(0, y - 46) / 20) ** 2);
};

export const SHAPE = {
  tub: TUB, pod: POD, cover: COVER, nTop, nBot, taper, lean,
  well: { w: wellW, x0: 6, x1: 76, floor: 38 },
  // Silver over the top of the nose and the tub back to the cockpit's middle, black (carbon) sides; the Petronas line
  // and the silver flank with the AMG name are artwork projected from the side (logos.json, livery.mjs).
  mats: { body: "paintblack", top: "paintsilver", accent: "paintteal", halo: "paintblack", halolip: "paintteal", mirror: "carbon", airbox: "paintblack", lip: "paintteal", tcam: "carbon", cover: "paintblack", pod: "paintblack" },
  top: (x, i) => x > 78 && x < 304 && i >= 9 && i <= 39,
  tip: 306.3, hatch: [141, 159], pitot: [174, 63], aerials: [153, 113], nosecam: { x: 212, z: 46, y: [[13, 1], [24.5, 1], [25.3, 0.8]] },
  ring: [[2, 25, 65], [14, 27.6, 71.5], [24, 28.6, 75.2], [36, 28.6, 79.8], [47, 26.8, 83.2], [57, 22, 85.7], [65, 14, 87.1], [69.6, 6, 87.7], [70.4, 0, 87.8]],
  strut: [[108, 66.8], [104.5, 70.6], [98, 77], [90, 83], [81, 87.8], [73.5, 90.1], [69, 90], [68.4, 86], [73, 84.6], [80, 81.4], [86, 76], [89.5, 71], [91, 66.8]],
  mirror: { x: 81.5, z: 73, y0: 48.5, y1: 67.5, foot: [[75, 57, 62.4], [77, 58.5, 70.6]], arm: { x: 82.6, z: 68.8, y0: 23, y1: 49, chord: 8.2 } },
  // The mouth is 160 mm wide.
  airbox: {
    a: curve([[-58, 3], [-46, 8.6], [-34, 11.4], [-24, 11.6], [-8, 9.6], [5.7, 8.2]]),
    b: curve([[-58, 88], [-46, 82], [-34, 77.6], [-24, 78], [-12, 81.8], [5.7, 83.6]]),
    t: curve([[-58, 95.4], [-46, 97.4], [-34, 98.6], [-20, 99.3], [-4, 99.2], [5.7, 97.8]]),
    rear: -58, front: 5.7, zc: 90.7, legs: [[75, 7], [79, 5.4], [84.5, 5]],
  },
  tcam: { x: -9, z: 106.8, stalk: [[98, 14], [101, 12], [105.5, 11]] },
  fin: { top: [[-41, 98.6], [-58, 96.4], [-78, 93], [-101, 89.2], [-122, 85.8], [-131, 84.2], [-133.4, 80], [-138.6, 68], [-138.6, 60]], foot: [-138, -42] },
  mouth: [47, 55],
  // The summer races' louvres (gallery photographs, Austria): two banks a side.
  louvres: [[30, 9], [-34, 6]],
  // Side impact structures: one high behind the inlet, one low in the floor (x, z, width, height, reach).
  sis: [[57, 53, 10, 5.6, 59], [47, 15.5, 11, 5, 55]],
  // Front: the upper wishbone's front leg runs almost straight across, its rear leg drops back to the tub (anti-dive); the
  // pushrod climbs from the upright's foot to the tub; the lower wishbone and the track rod share the line ahead of the
  // axle. Rear: both wishbones' rear legs mount lower than the front ones (anti-lift, The Race), a pushrod, the track rod
  // and the drive shaft in its shroud.
  members: { front: [
    ["uwbfront", [181, 57, 51], [188, 16.6, 58], 6, 1.5, 0.05],
    ["uwbrear", [179, 57, 51], [147, 20, 55], 6.5, 1.5, 0.1],
    ["lwbfront", [189, 57.5, 24], [196, 15.4, 30.5], 6.5, 1.5],
    ["lwbrear", [184, 57.5, 23.5], [150, 18.6, 31], 6, 1.5],
    ["steer", [197, 57, 32], [200, 15, 36.5], 4.6, 1.4],
    ["push", [185, 55, 26], [175, 17.6, 56], 3.4, 1.5],
  ], rear: [
    ["uwbfront", [-153, 50, 48.5], [-126, 20, 45.5], 5.4, 1.4, 0.1],
    ["uwbrear", [-157, 50, 48.5], [-176, 11, 41.5], 5.4, 1.4, 0.1],
    ["lwbfront", [-153, 50, 24], [-124, 13, 24], 5.4, 1.4],
    ["lwbrear", [-158, 50, 23.5], [-178, 10, 19], 5.4, 1.4],
    ["toe", [-166, 50, 34], [-178, 10, 31], 3.4, 1.2],
    ["push", [-152, 49, 27], [-138, 12, 47], 3, 1.4],
    ["shaft", [-155, 50, 36], [-155, 13, 36], 8.5, 5.2],
  ] },
};
export const { sculpt } = body2026(SHAPE);
