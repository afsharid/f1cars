// The W08 EQ Power+'s sculpted bodywork for the 3D view: a long, narrow nose that ends in a rounded thumb over two short legs,
// an airbox on a slim black neck, a cover that falls away under a full-height fin, and undercut sidepods behind an arch
// and three upright vanes. Its shape was measured from photographs: the cameras of ten were solved together from the
// published wheelbase, the wheels, the rules' widths and points seen in several of them, and the outlines below were read
// on the car's own planes or triangulated between views (races and practice sessions of 2017 and a show car; the gallery
// and sources.md). The builders are the ones the 2004-13 cars use (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 217.6, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const SILVER = "silver", TEAL = "paintteal", BLACK = "paintblack", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
// Where the teal flank gives way to black underneath.
export const LOWER = curve([[60, 30], [86, 34], [101, 37], [117, 39.5], [150, 42], [182, 43], [210, 44], [237, 43], [253, 38.6], [268, 32], [284, 26], [298, 22.6]]);
export const SHAPE = {
  tip: 327.4,
  cockpit: 46,
  mats: { body: SILVER, airbox: SILVER, cover: SILVER, mirror: SILVER, stay: SILVER, pod: SILVER, duct: "black", mast: "carbon2", hoop: BLACK, belt: "suede", pad: "black" },
  tubPaint: { mat: BLACK, at: (x, y, z) => x > 60 && x < 300 && z < LOWER(x) - 1.4, fine: [294, 302] },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 26], [0, 27], [30, 29.4], [60, 32.6], [90, 30], [111, 26.5], [130, 24], [160, 21], [180, 18.6], [200, 16.6], [215, 15.8], [235, 14], [260, 12.8], [280, 12.4], [300, 11.8], [310, 11.2], [316, 10.6], [320, 9.7], [323, 8.3], [325, 6.7], [326.6, 4.5], [327.4, 2.2]]),
    zb: curve([[-40, 24], [60, 22], [100, 22], [120, 25.5], [140, 28], [160, 30], [180, 32], [200, 33], [211, 33.4], [223, 35.4], [233, 35.4], [243, 33.6], [262, 29.7], [280, 27.4], [288, 25], [302, 20.8], [310, 18.4], [316, 17.2], [321, 16.8], [325, 16.7], [327.4, 17.2]]),
    zt: curve([[-40, 60], [0, 61], [40, 62.4], [80, 64.4], [108, 66.5], [121, 68.2], [137, 69], [153, 69], [170, 68.9], [186, 67.8], [195, 66.2], [204, 63.6], [215, 60], [231, 54], [248, 48.6], [264, 43], [281, 37.8], [295, 33], [305, 29.3], [315.5, 25.3], [318, 24], [322, 21.9], [325, 20.2], [327.4, 18]]),
  },
  nTop: curve([[-40, 5], [120, 5], [170, 5], [220, 5], [290, 4.6], [312, 3.8], [327.4, 2.4]]),
  nBot: curve([[-40, 6], [100, 5], [150, 3.6], [200, 4], [250, 4.4], [300, 5], [318, 4], [327.4, 2.6]]),
  taper: curve([[-40, 0.02], [120, 0.04], [180, 0.05], [240, 0.02], [327.4, 0]]),
  well: { floor: 34, x0: 36, x1: 126, w: curve([[36, 14.4], [48, 15.6], [66, 16.6], [98, 17], [111, 16.2], [118, 13.8], [123, 10], [126, 6.4]]) },
  pitot: [204, 1],
  aerials: [[186, 12]],
  // The black block behind the helmet.
  hoop: [[12, 14, 56, 78, 2.6], [24, 13.6, 56, 79, 2.6], [34, 12.8, 56, 79, 2.6], [40, 12, 56, 78, 2.6], [44, 10.8, 56, 76, 2.6], [46, 9.4, 57, 74, 2.6]],
  // The box: a rounded mouth that leans over a black neck.
  airbox: {
    front: 35.6, rear: 7, zc: 93, lip: 0.86, n: [2.5, 2.5], neckN: 2.8, wedge: 0.04, split: 87,
    a: curve([[7, 9.6], [18, 9.4], [30, 9.4], [35.6, 9.1]]),
    zb: curve([[7, 73], [13, 75.6], [20, 79.4], [28, 83], [35.6, 84.6]]),
    zt: curve([[7, 101.2], [18, 101.4], [30, 101.8], [35.6, 101.4]]),
    neck: [[66, 4, 38, 13.4], [72, 4, 36.6, 11.6], [77, 4, 34.6, 10.6], [82, 4, 32.6, 9.6], [87, 4, 32, 9]],
  },
  tcam: { x: 23, z: 111, half: 15, chord: 13, mat: "black", foot: 101.4 },
  mirror: { x: 95, y0: 36, y1: 50.6, z: 72.6, h: 6, d: 8.6, sweep: 0.16, stay: [[[91, 29.4, 64], [94, 37, 70.6], 7, 1.1]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 73, rear: -134, roll: { length: 14, share: 0.4, rise: 0.4 },
    lean: (x, y) => smooth01((x - 40) / 32) * 4 * smooth01((62 - y) / 28),
    inner: curve([[-134, 2], [-120, 5], [-95, 9.6], [-60, 14], [20, 21], [73, 23]]),
    yf: curve([[73, 52], [62, 57], [51, 60], [35, 60.6], [19, 58.4], [5, 55], [-11, 50.4], [-37, 44], [-59, 40], [-88, 34], [-110, 28.6], [-134, 22]]),
    ym: curve([[73, 59], [62, 65], [51, 68], [35, 68.4], [19, 64.8], [5, 60.6], [-11, 55.4], [-37, 47.6], [-59, 43.8], [-88, 37.6], [-110, 31.6], [-134, 25.6]]),
    yu: curve([[73, 64], [62, 69.4], [50, 70.8], [36, 70.4], [24, 68], [16, 65.4], [2, 61.4], [-10, 57.4], [-22, 53.2], [-38, 48.8], [-50, 46.2], [-60, 44.7], [-70, 42.6], [-83, 39.7], [-99, 35.4], [-111, 31.9], [-125, 28.1], [-134, 26.2]]),
    yo: curve([[73, 64.2], [62, 69.6], [50, 71], [36, 70.6], [24, 68.2], [16, 65.6], [2, 61.6], [-10, 57.6], [-22, 53.4], [-38, 49], [-50, 46.4], [-60, 44.9], [-70, 42.8], [-83, 39.9], [-99, 35.6], [-111, 32.1], [-125, 28.3], [-134, 26.4]]),
    zb: curve([[73, 36.6], [66, 30], [51, 21.6], [35, 18.5], [19, 16.6], [5, 15], [-11, 16.4], [-37, 19], [-59, 22.8], [-88, 25.9], [-134, 28]]),
    ze: curve([[73, 50.4], [50, 49], [20, 46.6], [0, 46], [-20, 46.6], [-38, 48], [-60, 49.6], [-80, 48.6], [-99, 46.4], [-134, 43.4]]),
    my: curve([[73, 0.62], [35, 0.6], [0, 0.58], [-40, 0.6], [-85, 0.58], [-134, 0.5]]),
    mz: curve([[73, 0.5], [30, 0.36], [0, 0.34], [-40, 0.4], [-90, 0.46], [-134, 0.5]]),
    zm: curve([[73, 58.6], [53, 57.4], [37, 56], [21, 54], [0, 52.4], [-20, 52.6], [-38, 53.6], [-59, 55], [-80, 53.2], [-99, 51], [-134, 48.6]]),
    ys: curve([[73, 28.6], [40, 28.4], [8, 27.4], [-5.5, 27], [-24.7, 25], [-52.6, 21.8], [-71.9, 17.4], [-98, 13], [-120, 9.4], [-134, 7]]),
    zs: curve([[73, 63.6], [40, 65], [8, 65.6], [-5.5, 65.6], [-24.7, 62], [-52.6, 58.1], [-71.9, 55.1], [-98, 53.5], [-134, 53]]),
  },
  mouth: { y0: 30.6, y1: 62.4, z0: 40.6, z1: 56.2, n: 3.4, slant: 0, wedge: 0.42, depth: 3.2, duct: [[-34, 0.5], [-22, 0.62], [-10, 0.76], [-3, 0.92], [0, 1]] },
  floorstay: 42,
  bayLow: 7,
  radiator: { at: [-22, 13.5], y: [31, 45] },
  // The engine cover under the fin: seams, shoulders and a crest that falls steeply behind the airbox to the slim tail.
  cover: {
    rear: -158, front: 8,
    ys: curve([[8, 27.2], [-5.5, 26.8], [-24.7, 24.8], [-52.6, 21.6], [-71.9, 17.2], [-98, 12.8], [-120, 9.2], [-134, 6.8], [-158, 5.4]]),
    zs: curve([[8, 65.8], [-5.5, 65.7], [-24.7, 62.1], [-52.6, 58.2], [-71.9, 55.2], [-98, 53.6], [-134, 53], [-158, 55]]),
    ysh: curve([[8, 19.8], [3, 19.9], [-16, 20.4], [-38, 19.6], [-52, 17.6], [-65, 15.4], [-85, 13], [-100, 10.8], [-120, 8.2], [-134, 6.8], [-158, 5.2]]),
    zsh: curve([[8, 70.4], [-16, 70.4], [-38, 69], [-52, 66.4], [-65, 63.6], [-85, 60.4], [-100, 59], [-134, 58], [-158, 58.4]]),
    yn: curve([[8, 11.6], [-16, 13.6], [-38, 13.8], [-50, 12.2], [-66, 10], [-86, 7.4], [-102, 5.8], [-134, 4.8], [-158, 3.8]]),
    zn: curve([[8, 79.6], [-16, 80.4], [-38, 80], [-50, 77.6], [-66, 72.4], [-86, 67.6], [-102, 65], [-134, 63], [-158, 61.4]]),
    yt: curve([[8, 9.2], [-10, 8.6], [-24, 7.4], [-38, 5], [-50, 3.4], [-70, 2.4], [-102, 1.8], [-134, 2], [-158, 1.8]]),
    zt: curve([[8, 101], [-6, 101.2], [-20, 101.2], [-32, 100], [-40, 98], [-50, 94.3], [-54, 91.5], [-70, 82], [-86, 76], [-102, 71.6], [-113, 69], [-136, 67.5], [-149, 66.3], [-158, 64.8]]),
  },
  boards: [
    { mat: "carbon2", name: "sculpt.turningvaneN", x: [176, 206], y: curve([[176, 16], [206, 11]]), z0: curve([[176, 11], [206, 15]]), z1: curve([[176, 33], [206, 35]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [218, 59, 54.6], [221, 15, 57], 9, 1.5, 0], ["leg", [212, 59, 54.4], [194, 17.4, 60.4], 9, 1.5, 0],
      ["leg", [222, 60, 30], [224, 12.6, 38], 5, 1.4, 0], ["leg", [213, 60, 29.6], [211, 13, 37], 5, 1.4, 0],
      ["pushrod", [214, 57, 32], [204, 15.8, 57.4], 3.8, 2, 0], ["trackrod", [226, 59, 40], [230, 11.6, 44], 3.2, 1.2, 0],
    ],
    // The upper rear wishbone is a broad flat wing; the pull rod runs from its outer end down to a rocker low on the gearbox.
    rear: [
      ["leg", [-160, 58, 53.4], [-174, 6.6, 60.4], 13, 1.5, 0], ["leg", [-150, 58, 52], [-116, 10, 50], 4.4, 1.1, 0],
      ["leg", [-151, 59, 19.6], [-116, 13, 21], 5, 1.2, 0], ["leg", [-158, 59, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-152, 56, 50], [-138, 11.6, 19], 2.4, 1.5, 0], ["trackrod", [-148, 58, 32], [-112, 11, 33], 2.4, 0.9, 0], ["shaft", [-155, 60, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline }) {
    const parts = [];
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    const upright = (piece, mat, name, z0, z1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: ZF, caps: [mat, mat], stations: range(z0, z1, step).map((z) => ({ s: r3(z), poly: roundPoly(sheet(line(z), t)) })), ...extra }));
    const { a, zb, zt } = SHAPE.tub;
    const tubTop = (x, y) => { const n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };

    // ---- nose ----
    // Two short legs under the tip, an open duct between them.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.noselegN", F: ZF, caps: [SILVER, SILVER], stations: range(11.4, 24, 0.7).map((z) => {
      const t = (z - 11.4) / 12.6, x1 = 321.4 - 1.6 * t - 6 * smooth01((z - 20) / 4), x0 = 296 - 4 * t, w = 0.7 + 0.8 * t;
      return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 3.4, nBot: 3.4, N: 40 }).map(([u, v]) => { const x = u + (x0 + x1) / 2; return [x, Math.min(a(x) - 0.9, 9.4) + v]; })) };
    }) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.noseduct", F: XF, caps: ["void", "void"], stations: [[298, 1], [319, 1], [320.4, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(rounded4(0, 15.2, 15 * k, 5 * k, 1.4 * k)) })) });
    // The black cape under the nose: a curved plate a side that hangs from its lower edge.
    strip("chassis", "carbon2", "sculpt.capeN", 226, 299, 1.5, (x) => { const t = (x - 226) / 73, h = 9 * Math.sin(Math.PI * Math.min(0.96, 0.1 + 0.86 * (1 - t))) ** 0.7, y = a(x) - 1.6; return range(0, 1, 0.2).map((q) => [y + 1.4 * q * q - 3 * (1 - t) * q, zb(x) + 1.6 - (h + 1.6) * q]); }, 0.7);
    // A camera pod on a silver stalk at each side of the nose.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.nosecamN", F: YF, caps: ["black", "black"], stations: range(19.4, 34.2, 0.8).map((y) => { const e = Math.min(1, 0.7 + (34.2 - y) * 0.4), t = (y - 19.4) / 14.8; return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 7.4 * e, zb: 48.6 + (1 - e) * 1.4, zt: 52.6 - (1 - e) * 1.4, nTop: 2.8, nBot: 3.2, N: 32 }).map(([u, z]) => [u + 252 - 1.2 * t, z]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.nosecamfootN", F: YF, caps: [SILVER, SILVER], stations: range(10.4, 22, 0.8).map((y) => { const e = 1 - 0.35 * smooth01((y - 14) / 8), t = smooth01((y - 10.4) / 9); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 5 * e, zb: 47.4 + 2.4 * t, zt: 49.4 + 2.4 * t, nTop: 3, nBot: 2.6, N: 28 }).map(([u, z]) => [u + 250.6, z - (1 - t) * 0.33 * u]))) }; }) }));
    // The tall black mast on the nose's crown, with the pitot tube on it.
    parts.push({ kind: "shape", piece: "chassis", mat: "black", name: "sculpt.nosemast", F: YF, outline: ccw([[224, 55.4], [220.6, 60], [217.4, 68], [216, 76.6], [212.4, 76.6], [211.4, 70], [210, 62], [208, 60.6]]), s0: -0.6, s1: 0.6, bevel: 0.3 });
    parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.nosepitot", points: [[214.4, 0, 75.4], [222.4, 0, 75.2]], r: 0.26 });
    // The long carbon blade beside the tub, from its flank out toward the pod's arch.
    const tip = curve([[110, 45], [120, 41.4], [132, 36], [146, 29], [158, 23.6], [167, 20.4]]);
    strip("chassis", "carbon2", "sculpt.sidebladeN", 110, 167, 1.5, (x) => { const o = tip(x), w = 9 * smooth01((x - 106) / 14), i = Math.max(o - w, a(x) - 1.6), up = 1.5 * smooth01((130 - x) / 20); return range(0, 1, 0.2).map((t) => [Math.min(i, o - 0.6) + (o - Math.min(i, o - 0.6)) * t, 51 + 0.6 * Math.sin(Math.PI * t) + up * t]); }, 0.7);

    // ---- cockpit ----
    // The raised sides: silver outside, black inside, stepping down ahead of the helmet.
    const rim = curve([[4, 70.4], [16, 73], [30, 75], [48, 75.6], [58, 75.2], [63, 73.4], [67, 70.4], [72, 68], [80, 66.8], [98, 66.8], [112, 67.8], [126, 69]]);
    const low = curve([[4, 67], [40, 66], [73, 64], [90, 62.4], [126, 66]]);
    const outer = curve([[4, 26.8], [30, 28], [60, 29.4], [76, 29.6], [92, 28.6], [108, 25.6], [126, 22.6]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.collarN", F: XF, caps: [SILVER, SILVER], stations: [...range(8.5, 54, 1.75), ...range(55, 76, 0.75), ...range(77.5, 124, 2)].map((x) => {
      const w = SHAPE.well.w(Math.max(38, x)) + 0.2, base = zt(x) - 3, out = outer(x), z = Math.max(rim(x), tubTop(x, Math.min(w, a(x) - 1)) + 0.4), l = Math.min(low(x), z - 0.4), h = z - base, k = smooth01((z - l) / 6), g = w + 2.4 + 2.6 * k;
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w, base + 0.7 * h], [w + 0.5, z - 0.5], [w + 1.8, z], [g + 0.16 * (out - g), z - 0.2 - 0.6 * k], [g + 0.55 * (out - g), l + 0.72 * (z - l)], [g + 0.84 * (out - g), l + 0.34 * (z - l)], [out, l]], 5))) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.rimpadN", F: XF, caps: ["black", "black"], stations: range(38, 114, 1.5).map((x) => { const w = SHAPE.well.w(x) + 0.1, z = rim(x) - 0.9; return { s: r3(x), poly: roundPoly(ccw(rounded4(w, (z + 56) / 2, 1.4, z - 56, 0.6))) }; }) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.humppad", F: XF, caps: ["pad", "pad"], stations: [[44, 1], [47.4, 1], [48.2, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 8.4 * k, zb: 58, zt: 56 + 16.6 * k, nTop: 2.6, nBot: 5, N: 36 })) })) });
    // A small silver upright beside the cockpit ahead of each mirror.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.mirrorfinN", F: ZF, caps: [SILVER, SILVER], stations: range(62, 74.4, 1).map((z) => { const t = (z - 62) / 12.4; return { s: r3(z), poly: roundPoly(rounded4(101 + 0.5 * t, 27.4 + 5 * t ** 1.4, 7.4 - 2.4 * t, 1.1, 0.5)) }; }) }));

    // ---- airbox ----
    // Two struts lean together in the mouth.
    for (const s of [1, -1]) parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.airstrut", F: ZF, caps: ["black", "black"], stations: [[85.6, 5.2], [93, 3.6], [100.6, 2]].map(([z, y]) => ({ s: z, poly: roundPoly(rounded4(29, s * y, 7, 1, 0.45)) })) });
    // The camera's broad foot and the two small fins on it.
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcambase", F: ZF, caps: ["black", "black"], stations: [[100.6, 12, 30, 3.6], [102.4, 13.6, 29.4, 2.8], [105, 16, 29, 2], [110, 18, 29, 1.7]].map(([z, x0, x1, v]) => ({ s: z, poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -v, zt: v, nTop: 2.6, nBot: 2.6, N: 32 }).map(([q, w]) => [q + (x0 + x1) / 2, w])) })) });
    for (const y of [-7, 7]) parts.push({ kind: "shape", piece: "chassis", mat: "black", name: "sculpt.tcamfin", F: YF, outline: ccw([[28, 112], [27, 115.6], [24.4, 115.8], [22, 112]]), s0: y - 0.4, s1: y + 0.4, bevel: 0.1 });

    // ---- the fin and the T-wing ----
    const finTop = curve([[6, 101], [-6, 101.5], [-22, 102], [-42, 102.2], [-73, 102.8], [-110, 103.5], [-147, 104.3]]);
    // From the cover's crest up to its own top; its rear edge leans.
    const finFoot = curve([[-147.2, 103.6], [-146.8, 95], [-144.2, 85], [-142.5, 74], [-141.4, 66]]);
    parts.push({ kind: "sweep", piece: "cover", mat: "finsilver", name: "cover.fin", F: XF, caps: ["finsilver", "finsilver"], stations: [...range(-147, -141.5, 0.5), ...range(-140, -20, 1.5)].map((x) => { const z0 = Math.max(SHAPE.cover.zt(x) - 2.4, x < -141.4 ? finFoot(x) : 0), z1 = finTop(x), w = 0.6 * smooth01((x + 148) / 3) + 0.05; return { s: r3(x), poly: roundPoly(ccw([[w, z0], ...range(1, 8, 1).map((i) => [w, z0 + ((z1 - 0.4 - z0) * i) / 8]), [w * 0.5, z1], [-w * 0.5, z1], ...range(1, 8, 1).map((i) => [-w, z1 - 0.4 - ((z1 - 0.4 - z0) * i) / 8]), [-w, z0]])) }; }) });
    parts.push({ kind: "sweep", piece: "cover", mat: "black", name: "cover.finslot", F: XF, caps: ["black", "black"], stations: range(-118, -46, 3).map((x) => ({ s: x, poly: roundPoly(rounded4(0, finTop(x) + 0.1, 1.5, 1.1, 0.4)) })) });
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "void", name: "cover.outletN", F: XF, caps: ["void", "void"], stations: range(-122, -112, 1).map((x) => { const z = SHAPE.cover.zt(x), t = (x + 122) / 10, h = 1.5 * Math.sin(Math.PI * (0.1 + 0.8 * t)) ** 0.5; return { s: r3(x), poly: roundPoly(ccw([[0.7, z + 0.2], [2, z - 0.1], [3.1, z - h], [2.7, z - h - 0.4], [0.7, z - 0.8]])) }; }) }));
    // The black pylon behind the fin on a silver foot, and the two-element wing on it with its drooped tips.
    parts.push({ kind: "sweep", piece: "cover", mat: SILVER, name: "cover.pylonfoot", F: ZF, caps: [SILVER, SILVER], stations: range(63, 75, 1).map((z) => { const t = (z - 63) / 12; return { s: r3(z), poly: roundPoly(superSection({ a: 6.4 - 3.2 * t, zb: -(1.9 - 1 * t), zt: 1.9 - 1 * t, nTop: 2.2, nBot: 2.2, N: 32 }).map(([u, v]) => [u - 146.4 - 0.6 * t, v])) }; }) });
    parts.push({ kind: "sweep", piece: "cover", mat: "carbon2", name: "cover.twingpylon", F: ZF, caps: ["carbon2", "carbon2"], stations: range(70, 102, 2).map((z) => { const x0 = curve([[70, -150], [75, -150.6], [85, -152.4], [93, -155.4], [102, -156.4]])(z), x1 = curve([[70, -143], [85, -145.4], [95, -148], [102, -148.4]])(z); return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -0.6, zt: 0.6, nTop: 2.4, nBot: 2.4, N: 32 }).map(([u, v]) => [u + (x0 + x1) / 2, v])) }; }) });
    for (const [x, c, z] of [[-150.4, 5, 101.8], [-156, 4.4, 102.8]]) parts.push({ kind: "sweep", piece: "cover", mat: "carbon2", name: "cover.twing", F: YF, caps: ["carbon2", "carbon2"], stations: range(-41, 41, 2).map((y) => { const v = Math.abs(y); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: c / 2, zb: -0.55, zt: 0.5, nTop: 2, nBot: 2, N: 24 }).map(([u, q]) => [u + x - 0.02 * v, q + z - 2.2 * smooth01((v - 35) / 7) ** 2 - 0.12 * u]))) }; }) });
    parts.push(...pair({ ...board("cover", "carbon2", "cover.twingtipN", [[-147, 101.6], [-159.4, 102.6], [-159.8, 98.4], [-155, 95.8], [-148.4, 97.4]], 41.3, 0.7) }));

    // The tail below the seam: a black shell that carries the pods' lines back round the exhaust.
    parts.push({ kind: "sweep", piece: "cover", mat: BLACK, name: "cover.tailshell", F: XF, caps: [BLACK, "void"], stations: range(-157, -120, 1.5).map((x) => { const t = (x + 157) / 37, w = SHAPE.cover.ys(x) + 0.5, zs = SHAPE.cover.zs(x); return { s: r3(x), poly: roundPoly(superSection({ a: w + 5 * t, zb: 45.6 - 4 * t, zt: zs + 0.2, nTop: 6, nBot: 2.6, N: 40 })) }; }) });

    // ---- sidepods ----
    // Six louvres in a dark slot on each pod's inner shoulder.
    const shoulder = (x, y) => { const o = podOutline(x); let z = 0; for (let i = 0; i < o.length; i++) { const p = o[i], q = o[(i + 1) % o.length]; if ((p[0] - y) * (q[0] - y) <= 0 && p[0] !== q[0]) z = Math.max(z, p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0])); } return z; };
    const gy = curve([[30.7, 33.4], [46, 32], [61.4, 30.8]]);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.gillslot", F: XF, caps: ["void", "void"], stations: range(30.7, 61.4, 1.2).map((x) => { const t = (x - 30.7) / 30.7, w = 1.7 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t))) ** 0.4, y = gy(x); return { s: r3(x), poly: roundPoly(sheet(range(-1, 1, 0.5).map((q) => [y + q * w, shoulder(x, y + q * w) + 0.12]), 0.35)) }; }) }));
    for (let i = 0; i < 6; i++) { const x = 57 - 4.3 * i, y = gy(x); parts.push(...both({ kind: "tube", piece: "podN", mat: SILVER, name: "podN.gill", points: range(-1, 1, 0.5).map((q) => [r3(x - 1.2 * q), r3(y + q * 1.9), r3(shoulder(x, y + q * 1.9) + 0.2)]), r: 0.5 })); }
    // The arch ahead of the pod: a silver shelf from the cockpit's side that turns down into the tall panel with the name.
    const path = spline([[29.6, 61], [37, 64.4], [48, 65.4], [62, 65], [72, 63.8], [77.4, 60.6], [79.4, 55.4], [79, 46], [78, 36], [77, 27]], 6);
    const run = [0]; for (let i = 1; i < path.length; i++) run.push(run[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const L = run.at(-1), on = (s) => { let i = 1; while (i < run.length - 1 && run[i] < s) i++; const u = (s - run[i - 1]) / (run[i] - run[i - 1] || 1); return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * u, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * u]; };
    const lead = curve([[0, 89.4], [0.2, 91.6], [0.36, 91.4], [0.48, 88.4], [0.56, 85.6], [0.62, 85.2], [1, 84.6]]), trail = curve([[0, 78], [0.12, 70], [0.3, 66], [1, 64.6]]);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: SILVER, name: "podN.arch", label: "winglet", F: XF, caps: [SILVER, SILVER], stations: range(64.6, 91.4, 0.6).map((x) => {
      let t0 = 0, t1 = 1; while (t0 < 0.3 && (trail(t0) > x || lead(t0) < x)) t0 += 0.01; while (t1 > t0 + 0.02 && lead(t1) < x) t1 -= 0.01;
      return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.025).map((q) => on(L * (t0 + (t1 - t0) * q))), 0.9)) };
    }) }));
    // The stay between the panel and the pod.
    parts.push(...both({ kind: "tube", piece: "podN", mat: "steel", name: "podN.archstay", label: "winglet", points: [[70, 63, 40], [73, 71, 41], [75, 78, 41.4]], r: 0.4 }));
    // Two more upright vanes ahead of it, teal above, bare carbon below, each foot turned in under the car.
    for (const [x0, x1, top, k] of [[86.4, 101, 52.4, 0], [103, 117.4, 53.2, 1]]) {
      const y = (z) => 79.8 - 0.4 * k - 12 * (1 - smooth01((z - 6) / 16)) ** 1.6, line = (z) => range(0, 1, 0.1).map((q) => [x0 + 1.2 * smooth01((z - 44) / 9) + (x1 - x0 - 3.4 * smooth01((24 - z) / 16)) * q, y(z) - 1.1 * q + 0.5 * Math.sin(Math.PI * q)]);
      upright("chassis", "carbon2", "podN.vane", 25, top, 0.9, line, 0.8, { label: "winglet" });
      upright("chassis", "carbon2", "podN.vanefoot", 7.6, 25, 0.87, line, 0.8, { label: "winglet" });
    }
    // The foot wing below them.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "podN.footwing", label: "winglet", F: YF, caps: ["carbon2", "carbon2"], stations: range(62, 82, 1).map((y) => { const t = (y - 62) / 20; return { s: r3(y), poly: roundPoly(ccw(sheet([[98 + 18 * t ** 1.4, 7.2 + 0.6 * t], [92 + 14 * t, 8.2 + 0.6 * t], [84 + 8 * t, 9.8]], 0.7))) }; }) }));

    // ---- boards ----
    // The great black board behind the front wheel, stepped down at its rear, slits along its foot.
    const by = curve([[104, 54], [120, 51.4], [140, 50.2], [166, 49.8]]);
    strip("chassis", "carbon2", "sculpt.bargeboardN", 104, 166, 1, (x) => { const z1 = curve([[104, 30], [113, 32], [118, 41], [121, 46.6], [140, 50], [158, 52.6], [162, 52.6], [166, 49]])(x), z0 = curve([[104, 10.4], [140, 11], [158, 13], [166, 20]])(x); return range(0, 1, 0.125).map((q) => [by(x) + 1.6 * (1 - q) ** 2 - 1.4 * smooth01((q - 0.8) / 0.2), z0 + (z1 - z0) * q]); }, 0.8);
    for (let i = 0; i < 9; i++) { const x = 108 + 5.2 * i; parts.push(...both({ kind: "tube", piece: "chassis", mat: "void", name: "sculpt.bargeslitN", points: [[x, by(x) + 1.7, 11.2], [x + 1.6, by(x) + 1.2, 16.4], [x + 4.6, by(x) + 0.7, 20.6]], r: 0.5 })); }
    // Its serrated wing along the floor's front edge: six small plates, each a step further out.
    for (let i = 0; i < 6; i++) { const x = 112 + 8 * i, y = 63 - 2.2 * i; parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bargewingN", F: YF, caps: ["carbon2", "carbon2"], stations: range(50.6, y, 1).map((q) => { const t = (q - 50.6) / (y - 50.6); return { s: r3(q), poly: roundPoly(ccw(sheet([[x + 8.6 - 2 * t, 8 + 0.6 * t], [x + 4, 8.8 + 1.4 * t], [x, 10.4 + 2.4 * t]], 0.55))) }; }) })); }
    parts.push(...both({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.boardstayN", points: [[150, 22, 38], [150, 49.6, 38]], r: 0.4 }));

    // ---- under the pods and the tub ----
    const foot = (x) => podOutline(Math.min(Math.max(x, -132), 70))[0];
    const under = curve([[-132, 30], [-110, 38], [-88, 45], [-59, 52], [-37, 57], [-11, 62], [5, 64], [30, 66], [50, 64], [72, 58]]);
    strip("chassis", "black", "sculpt.podfootN", -132, 70, 1.5, (x) => { const [y, z] = foot(x), top = z + 0.6; return range(0, 1, 0.125).map((t) => [under(x) + (y - 0.4 - under(x)) * t ** 0.6, 10.3 + (top - 10.3) * t ** 1.4]); }, 0.7);
    parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bib", F: XF, caps: ["carbon2", "carbon2"], stations: range(-40, 150, 4).map((x) => { const f = smooth01((x - 90) / 60), w = 23 - 10 * f; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: 5.4, zt: zb(x) + 1.6, nTop: 7, nBot: 7, N: 32 })) }; }) });
    // The dark opening at the pods' tail.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.tailopen", F: XF, caps: ["void", "void"], stations: [-134.4, -133.8].map((x) => ({ s: x, poly: roundPoly(podOutline(-134).map(([y, z]) => [Math.max(0.2, y - 1 * Math.sign(y - 15) * Math.min(1, Math.abs(y - 15) / 6)), z - 1 * Math.min(1, Math.max(-1, (z - 40) / 5))])) })) }));
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
// The library's small pitot blade goes: on this car the tube sits on the nose's mast.
export const sculpt = (CAR) => body.sculpt(CAR).filter((p) => p.name !== "sculpt.pitot");
