// Sculpted bodywork of the R26 for the 3D view: smooth swept surfaces measured on photographs. How they were measured
// (sources.md): the Austrian photograph from the side had its camera solved from the wheels' centres, tops and contact points
// (known from the 3,400 mm wheelbase and the tyres), and the outlines were read back through it onto the plane each lies in;
// widths come from the Austrian photograph from ahead, the Chinese one of the car in its garage and the Australian and
// Belgian three-quarter views. Seen from the side the car's points agree to about 20 mm. Heights over 600 mm read a few per
// cent tall against the rules' limits and were drawn in by that much. Depths the photographs do not show are estimated.
// Units 10 mm, x forward, y to the left, z up from the ground; front axle x = 185, rear axle x = -155.
import { blade, body2026, both, curve, haloFlare, headPads, skinY } from "../../scripts/lib/body2026.mjs";

export * from "../../scripts/lib/body2026.mjs";

// Audi's Titanium as it looks in daylight, a warm grey; the drawing keeps its own.
export const TITANIUM = "#878684";

const r3 = (v) => Math.round(v * 1000) / 1000;

// Monocoque and nose, one surface: half-width, underside and top along x. A slim, flat-topped nose that falls in one line
// to a low blunt tip level with the front wing's leading edge.
export const TUB = {
  a: curve([[-40, 31], [0, 32], [45, 32.5], [66, 31], [80, 28.6], [94, 26], [106, 24], [130, 21.4], [156, 18.6], [186, 15.6], [202, 14.2], [221, 13], [252, 11.6], [284, 10.8], [296, 10.4], [303, 9.8], [307, 8.6], [309, 7], [309.8, 5], [310.4, 2.4]]),
  zb: curve([[-40, 6], [58, 6], [70, 12], [82, 22], [95, 29], [115, 32], [142, 32.6], [180, 32], [216, 30.8], [243, 29], [261, 27], [277, 23.6], [293, 19.8], [302, 19.6], [307, 20.8], [309.6, 22.4], [310.4, 23.6]]),
  zt: curve([[-40, 70], [-12, 73], [4, 76.5], [10, 77], [18, 74], [30, 69.8], [42, 68], [62, 67.4], [80, 68], [90, 69], [104, 70.4], [115, 71], [128, 70.8], [150, 69.2], [161, 68.4], [185.5, 65], [205, 62], [223.5, 57.8], [240, 53.2], [252.6, 49.2], [271, 42.9], [288.6, 36.8], [299, 32.7], [305.6, 28.9], [308.4, 26.6], [309.8, 25.2], [310.4, 24.4]]),
};
// The body's outer skin behind the inlets. The inlet is a narrow upright slot beside the tub; behind it the skin swells
// forward and out into one broad flank with no undercut to speak of. The shoulder's crease falls to the rear and meets the
// floor's edge 970 mm behind the origin; what stands behind that is the black body round the gearbox.
export const POD = {
  front: 88,
  rear: -152,
  yo: curve([[-152, 12], [-130, 16.6], [-118, 21], [-108, 27], [-97, 36], [-80, 46], [-60, 55.5], [-40, 62], [-27, 65], [0, 68], [25, 69], [42, 68.6], [54, 66], [62, 62], [70, 56], [77, 49.6], [83, 43.6], [88, 39]]),
  zm: curve([[-152, 48], [-130, 42], [-118, 34], [-108, 28], [-97, 24.6], [-80, 24.6], [-47, 29], [-24, 32], [0, 35], [20, 37], [42, 39], [60, 43], [76, 47], [88, 50.6]]),
  ys: curve([[-152, 10], [-130, 13.6], [-118, 17], [-108, 21], [-97, 27], [-80, 34], [-58, 40.6], [-47, 43], [-24, 44.6], [0, 43.6], [25, 42.4], [47, 41], [60, 39], [72, 35], [80, 32], [88, 30]]),
  zs: curve([[-152, 50.6], [-130, 46], [-118, 39.6], [-108, 33.6], [-97, 29], [-81, 32.4], [-58, 40.4], [-47, 44.4], [-24, 50], [0, 56.4], [25, 60.4], [47, 62], [60, 63], [72, 63.6], [84, 62.8], [88, 61.4]]),
  yf: curve([[-152, 9], [-130, 12], [-118, 16], [-108, 22], [-97, 31], [-80, 41], [-60, 50], [-40, 56], [-24, 59], [0, 61.4], [20, 62], [42, 61], [54, 58], [62, 53.6], [70, 48], [77, 42.4], [88, 34]]),
  zb: curve([[-152, 46], [-130, 37], [-118, 26], [-108, 15], [-97, 10.6], [-80, 9.5], [42, 9.5], [47, 10.6], [54, 15.6], [62, 21.6], [70, 26], [77, 30], [84, 35], [88, 39.4]]),
  inner: curve([[-152, 8.4], [-130, 11.6], [-115, 14.5], [-100, 17.5], [-80, 25.6], [-60, 29.2], [-44, 32.6], [72, 32.7], [80, 29.4], [88, 26.8]]),
};
// The engine cover over the seam: its shoulder, the foot of the spine and the spine's top. A fat back that falls in one line
// from the airbox to the gearbox, a thin fin standing on it.
export const COVER = {
  front: 8,
  rear: -152,
  ysh: curve([[-152, 8.4], [-130, 13.4], [-110, 18.6], [-90, 22.6], [-60, 26], [-25, 28.4], [8, 29]]),
  zsh: curve([[-152, 58], [-120, 63.4], [-92, 67], [-53, 71], [-26, 74], [8, 77.4]]),
  yn: curve([[-152, 4.6], [-120, 6.4], [-98, 8.6], [-74, 11], [-50, 12.8], [-26, 13], [-12, 9], [8, 8]]),
  zn: curve([[-152, 60], [-140, 63.4], [-120, 69], [-98, 76.4], [-74, 84.6], [-58, 88], [-45, 89], [-24, 88], [-14, 82], [8, 79]]),
  zt: curve([[-152, 62.4], [-140, 66.4], [-120, 72.8], [-98, 81.4], [-74, 91.6], [-60, 96.4], [-45, 99], [-26, 99.6], [-18, 92], [-10, 84], [8, 80]]),
};

const nTop = curve([[-40, 3.2], [40, 4.2], [80, 5], [160, 6], [250, 5.6], [290, 4], [310.4, 2.4]]);
const nBot = curve([[-40, 7], [70, 6], [100, 4.4], [200, 4], [310.4, 2.4]]);
const taper = curve([[-40, 0.12], [60, 0.05], [100, 0.1], [200, 0.1], [310.4, 0.04]]);
const wellW = curve([[6, 22], [44, 22.5], [58, 20], [74, 18], [84, 13]]);
// The mouth's outer end sweeps back.
const lean = (x, y) => (x <= 60 ? 0 : ((x - 60) / 28) * -4 * (Math.max(0, y - 30) / 10) ** 1.5);

export const SHAPE = {
  tub: TUB, pod: POD, cover: COVER, nTop, nBot, taper, lean,
  coverMid: [0.4, 0.5],
  well: { w: wellW, x0: 6, x1: 84, floor: 38 },
  // The front of the car is bare Titanium; the black rear, the red block between and the black underside are artwork projected
  // on (logos.json, livery.mjs).
  mats: { body: "metaltitanium", top: "metaltitanium", accent: "metaltitanium", halo: "metaltitanium", halolip: "metaltitanium", mirror: "metaltitanium", airbox: "metaltitanium", throat: "void", lip: "paintred", tcam: "paintblack", cover: "metaltitanium", pod: "metaltitanium" },
  top: () => false,
  haloR: 2.7, tip: 310.4, pitot: [187, 63.6, 17], aerials: [156], aerialH: 19, nosecam: { x: 209, z: 44, y: [[11.6, 1], [23, 1], [23.8, 0.8]] },
  ring: [[4, 26, 70], [16, 28.6, 75], [30, 30, 77.4], [42, 30, 80.4], [54, 28.2, 84], [64, 23.4, 86.8], [72, 15, 89], [77, 6.4, 90.2], [78, 0, 90.4]],
  strut: [[114, 69], [104.4, 76], [95.6, 82.6], [87.4, 88.8], [81, 92], [76.5, 92.4], [74.6, 90], [78, 86.6], [84.6, 83], [90.6, 79], [94.4, 75.4], [96.2, 72], [96.4, 68.4]],
  mirror: { x: 91, z: 75, y0: 51, y1: 72.4, foot: [[80, 58, 62], [85, 59, 73]], arm: { x: 88, z: 70.4, y0: 24, y1: 52, chord: 4.4 } },
  // The mouth is a triangle with round corners standing on its point, a red lip round it and two struts that spread from its top.
  airbox: {
    a: curve([[-58, 4], [-46, 9.6], [-34, 12.4], [-20, 13.2], [-6, 12.8], [8, 12.2]]),
    b: curve([[-58, 88], [-46, 82], [-34, 78.6], [-24, 78.6], [-12, 81.4], [8, 84.8]]),
    t: curve([[-58, 96.6], [-46, 98.8], [-34, 99.8], [-20, 100.4], [-4, 100.6], [8, 100]]),
    rear: -58, front: 8, zc: 91.6, legs: [[74, 8.4], [80, 6.6], [87, 5.6]], struts: [6, 0.9, 1.9], strutMat: "metaltitanium", wedge: 0.3, lipR: 0.42,
  },
  tcam: { x: -5.6, z: 108, stalk: [[99, 15], [102, 13.6], [106.4, 12]] },
  fin: { top: [[-58, 97], [-71, 96.2], [-90, 92.4], [-109, 89.4], [-128, 87.2], [-138.6, 86.6], [-140.4, 85], [-144, 72.6], [-148, 63]], foot: [-146, -56] },
  mouth: [33.4, 51],
  louvres: [],
  header: [-12, 44, 32],
  dip: -9,
  sis: [[55, 53.6, 10, 5.2, 57], [44, 15.5, 11, 5, 53]],
  // Pushrods at both ends (Audi's specification). Front: the upper wishbone's legs spread from high on the tub; the rear as
  // the rules leave it, representative.
  members: { front: [
    ["uwbfront", [181, 57, 50], [196, 14.6, 58.6], 5.6, 2.2, 0.05],
    ["uwbrear", [179, 57, 50], [146, 19, 53.6], 6, 2.2, 0.1],
    ["lwbfront", [189, 57.5, 25], [198, 13.6, 34], 6, 2.2],
    ["lwbrear", [184, 57.5, 24.5], [148, 18, 35], 5.6, 2.2],
    ["steer", [198, 57, 36], [201, 13.4, 42], 4.4, 2.1],
    ["push", [185, 55, 27], [172, 15.6, 58.4], 3.4, 2.2],
  ], rear: [
    ["uwbfront", [-153, 50, 48.5], [-124, 18, 45.5], 5.4, 2.1, 0.1],
    ["uwbrear", [-157, 50, 48.5], [-176, 11, 41.5], 5.4, 2.1, 0.1],
    ["lwbfront", [-153, 50, 24], [-124, 13, 24], 5.4, 2.1],
    ["lwbrear", [-158, 50, 23.5], [-178, 10, 19], 5.4, 2.1],
    ["toe", [-166, 50, 34], [-178, 10, 31], 3.4, 1.8],
    ["push", [-152, 49, 27], [-138, 12, 45], 3, 2.1],
    ["shaft", [-155, 50, 36], [-155, 13, 36], 8.5, 5.2],
  ] },
};

// The eight upright gills on the cover's flank, front edge x, foot and top: they grow towards the rear.
export const GILLS = [[-32, 54.8, 58.2], [-36.5, 53.1, 60.8], [-40.6, 52, 62], [-46.2, 51.1, 64.2], [-51.5, 50, 65.2], [-57, 48.4, 66], [-62.6, 46.6, 66.4], [-68.2, 44.8, 66.2]];
const XF = { o: [0, 0, 0], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] };
// What only this car carries: the gills, the winglet under each mirror, the camera bar's aerials, the red line round each inlet and the cooling ear on
// each side of the airbox.
SHAPE.extra = ({ coverOutline, podOutline }) => {
  const parts = [];
  const skinAt = (x, z) => Math.max(skinY(coverOutline(x).outer.slice(0, 50), z), 8);
  for (const [x, z0, z1] of GILLS) {
    const rows = Array.from({ length: 9 }, (_, i) => i / 8);
    // A lip that leaves the skin at its front edge and stands open 26 mm to the rear.
    const strip = (at, h) => {
      const inner = rows.map((t) => { const z = z0 + (z1 - z0) * t; return [skinAt(at, z) - 0.5, z]; });
      const outer = [...rows].reverse().map((t) => { const z = z0 + (z1 - z0) * t; return [skinAt(at, z) + 0.05 + h * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.8)) ** 0.6, z]; });
      return [...inner.reverse(), ...outer.reverse()].map(([y, z]) => [r3(y), r3(z)]);
    };
    const depth = Math.min(4.6, 2.4 + (z1 - z0) * 0.14);
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "metaltitanium", name: "sculpt.gillN", F: XF, caps: ["void", null], stations: [[x - depth, 2.4], [x - depth * 0.5, 1.7], [x, 0.1]].map(([s, h]) => ({ s: r3(s), poly: strip(s, h) })) }));
  }
  parts.push(...both(blade("chassis", "metaltitanium", "sculpt.mirrorwingN", [73, 45, 63.4], [71, 62, 67.4], 17, 0.9)));
  for (const [x, y] of [[-1, 3.4], [-8, -1], [-3, -5.4]]) parts.push({ kind: "lathe", piece: "chassis", mat: "black", name: "sculpt.tcamfin", F: { o: [x, y, 109.4], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, profile: [[0, 1.1], [1.6, 0.7], [3.4, 0.45], [3.6, 0.05]] });
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.airboxearN", F: XF, caps: ["carbon", "void"], stations: [[-24, 0.25], [-20, 0.8], [-14, 1], [-7, 1], [-4, 0.9]].map(([x, k]) => ({ s: x, poly: Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [r3(12.8 + 4.6 * k * Math.cos(a)), r3(91.4 + 1.9 * k * Math.sin(a))]; }) })) }));
  // The red line round the sidepod's mouth.
  const rim = podOutline(POD.front).map(([y, z]) => [SHAPE.mouth[0] + (y - SHAPE.mouth[0]) * 0.965, SHAPE.mouth[1] + (z - SHAPE.mouth[1]) * 0.9]).map(([y, z]) => [r3(POD.front + 0.7 + lean(POD.front, y)), r3(y), r3(z)]);
  for (const s of [1, -1]) parts.push({ kind: "tube", piece: s > 0 ? "podN" : "podF", mat: "paintred", name: `sculpt.podlip${s > 0 ? "N" : "F"}`, points: [...rim, rim[0]].map(([x, y, z]) => [x, s * y, z]), r: 0.32 });
  parts.push(haloFlare("metaltitanium"), ...headPads(TUB.zt(16) + 0.2));
  return parts;
};
export const { sculpt } = body2026(SHAPE);
