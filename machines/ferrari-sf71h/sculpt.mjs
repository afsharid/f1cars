// The SF71H's sculpted bodywork for the 3D view: a nose that ends in a rounded thumb between two ducts, the halo over the
// cockpit, a shelf from the cockpit's side that turns down into the tall panel with the name, the high, flat inlet behind it
// over a deep undercut, an oval airbox, and a cover whose fin falls straight to the number. Its shape was measured from
// photographs: the cameras of eleven were solved together from the published wheelbase, the wheels, the rules' widths and
// points seen in several of them, and the outlines below were read on the car's own planes or triangulated between views
// (tests and races of 2018 and a museum car; the gallery and sources.md). The builders are the ones the 2004-13 cars use
// (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 207.1, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const RED = "paintred", GREY = "paintgrey", BLACK = "paintblack", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
// The grey band's upper edge along the tub's underside: a wedge that starts behind the front wheel and sinks to the pods.
export const LOWER = curve([[-40, 24], [47, 28.6], [66, 33.6], [80, 38.4], [92, 42.2], [104, 45.8], [118, 48.2], [133, 49], [150, 48.8], [162, 48.5]]);
export const SHAPE = {
  tip: 313.5,
  cockpit: 46,
  mats: { body: RED, airbox: RED, cover: RED, mirror: RED, stay: RED, pod: RED, duct: "black", mast: "carbon2", hoop: RED, belt: "suede", pad: "black" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 27], [0, 29], [30, 31], [60, 31.6], [90, 28.6], [111, 24.6], [130, 22.8], [150, 21.2], [178, 18.8], [211, 16.7], [236, 15.8], [262, 15.2], [280, 15.2], [290, 15.4], [296, 15], [299, 13], [302, 10.6], [306, 9.2], [309, 8.1], [311, 6.8], [312.6, 4.8], [313.5, 2.4]]),
    zb: curve([[-40, 20], [47, 24.6], [66, 28.4], [80, 32.4], [92, 35.8], [104, 38.8], [118, 40], [132, 41.8], [148, 47.6], [160, 48.4], [180, 48.8], [200, 47.6], [224, 43.8], [238, 38.8], [258, 31.6], [277, 26.6], [288, 23.4], [296, 18.4], [301, 14.6], [306, 13.2], [310, 13.2], [312.6, 14.4], [313.5, 16.4]]),
    zt: curve([[-40, 60], [0, 62], [40, 63.4], [80, 64.4], [100, 65.2], [120, 66.4], [134, 67.1], [160, 68], [178, 67.7], [190, 66.8], [202, 64.6], [211, 60.9], [227, 53.7], [252, 44], [268.5, 36.8], [284, 31], [291, 28.6], [299, 26.2], [305, 24.4], [309, 22.8], [311.6, 21.2], [313, 19.6], [313.5, 18.6]]),
  },
  nTop: curve([[-40, 5], [120, 5.4], [170, 6], [220, 6.4], [285, 6], [297, 4.4], [304, 3], [313.5, 2.3]]),
  nBot: curve([[-40, 6], [100, 5], [150, 4], [200, 4.4], [250, 5], [285, 5], [298, 4], [304, 3], [313.5, 2.4]]),
  taper: curve([[-40, 0.02], [120, 0.04], [180, 0.05], [240, 0.02], [313.5, 0]]),
  well: { floor: 34, x0: 36, x1: 116, w: curve([[36, 14.6], [48, 16], [66, 17.4], [88, 17.6], [101, 16.4], [108, 13.8], [113, 10], [116, 6.4]]) },
  pitot: [204, 1],
  aerials: [[196, 7], [161, 22], [138, 6]],
  // The headrest's block behind the helmet.
  hoop: [[-4, 15.4, 56, 80, 2.6], [10, 15.4, 56, 80, 2.6], [22, 15, 56, 79, 2.6], [32, 14.2, 56, 77.6, 2.6], [40, 13.2, 57, 76.4, 2.6], [44, 11.4, 58, 74.6, 2.6]],
  // The box: an oval mouth that leans over a short neck.
  airbox: {
    front: 28, rear: 4, zc: 95.6, lip: 0.88, n: [2.7, 2.5], neckN: 2.8, wedge: 0.02,
    a: curve([[4, 10], [16, 10.6], [28, 10.9]]),
    zb: curve([[4, 80], [12, 83], [20, 85.6], [28, 87]]),
    zt: curve([[4, 103.6], [18, 103.8], [28, 103.6]]),
    neck: [[70, -4, 34, 14.6], [76, -4, 30, 13.4], [80, -3, 26.4, 11], [84, -2, 24.6, 9.6], [88, 0, 24.4, 9]],
  },
  tcam: { x: 14.6, z: 112.4, half: 13.6, chord: 20, mat: "black", foot: 103.4 },
  mirror: { x: 88, y0: 29.4, y1: 48, z: 76.6, h: 6.8, d: 9, sweep: 0.12, stay: [[[79.5, 28.2, 85.4], [86.4, 32.6, 77.4], 9.5, 2.2]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 76, rear: -146, roll: { length: 12, share: 0.35, rise: 0.4 },
    // Below the inlet's lip the pod's face falls far back: the undercut.
    lean: (x, y, z) => -19 * smooth01((x - 34) / 42) * smooth01((51 - z) / 16),
    inner: curve([[-146, 2], [-120, 5], [-95, 9.6], [-60, 14], [20, 21], [76, 23]]),
    yf: curve([[76, 58], [60, 62], [47, 64], [25, 63.6], [9, 62], [-5, 58.4], [-15, 55.8], [-23, 53], [-36, 48.4], [-50, 43.6], [-66, 38], [-81, 33.6], [-97, 29.6], [-115, 26.4], [-130, 23.6], [-146, 20.6]]),
    ym: curve([[76, 66], [60, 67], [47, 67], [25, 65.6], [9, 63.6], [-5, 58.8], [-15, 56.2], [-23, 53.8], [-36, 49], [-50, 43.8], [-66, 37.8], [-81, 33.2], [-97, 29], [-115, 26.2], [-130, 23.6], [-146, 20.6]]),
    yu: curve([[76, 73.4], [60, 72], [47, 70.4], [27, 68], [9, 65.4], [-5, 58.6], [-15, 55.6], [-23, 53], [-36, 48], [-50, 42.4], [-66, 35.6], [-81, 30.6], [-97, 26.8], [-115, 25.4], [-130, 23.2], [-146, 20.4]]),
    yo: curve([[76, 73.6], [60, 72.2], [47, 70.6], [27, 68.2], [9, 65.6], [-5, 58.8], [-15, 55.8], [-23, 53.2], [-36, 48.2], [-50, 42.6], [-66, 35.8], [-81, 30.8], [-97, 27], [-115, 25.6], [-130, 23.4], [-146, 20.6]]),
    zb: curve([[76, 27], [47, 24.6], [25, 25], [0, 26.4], [-20, 27.8], [-47, 28.8], [-67, 30.4], [-86, 32.6], [-111, 36], [-132, 40], [-146, 42.6]]),
    ze: curve([[76, 58], [47, 56.4], [27, 55.4], [0, 52.6], [-20, 50.4], [-36, 48.4], [-60, 47.4], [-81, 46.6], [-97, 46], [-115, 47.6], [-130, 49.2], [-146, 50]]),
    my: curve([[76, 0.66], [35, 0.62], [0, 0.58], [-40, 0.58], [-85, 0.56], [-146, 0.5]]),
    mz: curve([[76, 0.5], [30, 0.4], [0, 0.38], [-40, 0.42], [-90, 0.46], [-146, 0.5]]),
    zm: curve([[76, 65.4], [47, 64.8], [27, 63.8], [9, 62.6], [-5, 61], [-23, 59.4], [-36, 58.6], [-60, 57.4], [-81, 55.8], [-97, 53.2], [-115, 52.4], [-146, 52.4]]),
    ys: curve([[76, 31], [40, 34], [8, 36.4], [-8, 35], [-24, 31.6], [-40, 27.4], [-60, 22.6], [-76, 19.4], [-97, 16.4], [-120, 14.6], [-146, 13]]),
    zs: curve([[76, 65.8], [40, 66], [8, 67.8], [-8, 66.2], [-24, 64.2], [-40, 62.6], [-60, 61.8], [-76, 60.8], [-97, 57], [-120, 54.6], [-146, 53.6]]),
  },
  mouth: { y0: 31.6, y1: 72, z0: 51.4, z1: 64.8, n: 4.4, slant: 0, wedge: 0.06, depth: 2.6, duct: [[-40, 0.4], [-28, 0.55], [-16, 0.74], [-6, 0.92], [0, 1]] },
  floorstay: 38,
  bayLow: 7,
  radiator: { at: [-22, 13.5], y: [31, 45] },
  // The engine cover under the fin: seams, shoulders and a crest that falls in one long line to the flat tail.
  cover: {
    rear: -152, front: 8,
    ys: curve([[8, 36.7], [-8, 35], [-24, 31.4], [-40, 27.2], [-60, 22.4], [-76, 19.2], [-97, 16.2], [-120, 14.4], [-152, 12.6]]),
    zs: curve([[8, 68], [-8, 66.4], [-24, 64.4], [-40, 62.8], [-60, 62], [-76, 61], [-97, 57.2], [-120, 54.8], [-152, 53.8]]),
    ysh: curve([[8, 31.6], [-8, 28.4], [-24, 24.2], [-40, 20], [-60, 16.4], [-76, 13.8], [-97, 11.2], [-120, 9.2], [-152, 7.6]]),
    zsh: curve([[8, 75.7], [-8, 73.2], [-24, 70], [-40, 67.8], [-60, 67], [-76, 65.8], [-97, 60.8], [-120, 57.2], [-152, 55.6]]),
    yn: curve([[8, 11.8], [-8, 13], [-24, 13.4], [-40, 12.6], [-60, 10.4], [-76, 8.4], [-97, 6], [-120, 4.8], [-152, 4]]),
    zn: curve([[8, 79], [-8, 78.6], [-24, 78], [-40, 77], [-60, 74.8], [-76, 71.8], [-97, 64.6], [-120, 59.4], [-152, 57.4]]),
    yt: curve([[8, 9.6], [-10, 9.2], [-24, 8.2], [-40, 6.6], [-58, 4.4], [-76, 3], [-97, 2.4], [-120, 2.2], [-152, 2]]),
    zt: curve([[8, 103.4], [-10, 103.4], [-26, 102.6], [-40, 100.8], [-50, 97.8], [-58, 94.6], [-70, 88.6], [-82, 81.6], [-94, 74.6], [-106, 68.4], [-118, 63.8], [-130, 61.6], [-152, 60.6]]),
  },
  boards: [],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [207.5, 59, 54.4], [212, 15.6, 55.4], 9, 1.5, 0], ["leg", [201.5, 59, 54.2], [184, 17.8, 59], 9, 1.5, 0],
      ["leg", [211.5, 60, 30], [218, 13, 42.6], 5, 1.4, 0], ["leg", [202.5, 60, 29.6], [199, 14, 45.6], 5, 1.4, 0],
      ["pushrod", [203.5, 57, 32], [191, 16.6, 56.4], 3.8, 2, 0], ["trackrod", [215.5, 59, 40], [222, 12.6, 46.4], 3.2, 1.2, 0],
    ],
    rear: [
      ["leg", [-160, 58, 53.4], [-176, 6.6, 58], 10, 1.5, 0], ["leg", [-150, 58, 52], [-120, 10, 49], 4.4, 1.1, 0],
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
    // The two ducts beside the thumb: an outer wall that carries on from the nose's flank and runs down to the wing.
    const legFront = curve([[9.6, 299.6], [13, 300.6], [18, 301.8], [22, 302.2], [24.6, 301], [26.2, 297]]), legRear = curve([[9.6, 285.6], [14, 284.6], [20, 283], [26.2, 281]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.noselegN", F: ZF, caps: [RED, RED], stations: range(9.6, 26.2, 0.7).map((z) => {
      const x1 = legFront(z), x0 = legRear(z), y = 14.7 + 0.9 * Math.sin(Math.PI * smooth01((z - 9.6) / 16)), w = 0.8 + 0.3 * smooth01((z - 18) / 8);
      return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 3, nBot: 3, N: 40 }).map(([u, v]) => [u + (x0 + x1) / 2, y + v - 0.03 * (u + (x1 - x0) / 2)])) };
    }) }));
    // The arch over each duct, from the thumb's shoulder out to the wall, and the dark inside.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.nosearchN", F: YF, caps: [RED, RED], stations: range(6, 15.6, 0.6).map((y) => { const t = (y - 6) / 9.6, top = 25.7 - 0.7 * t ** 2 - 1.6 * smooth01((t - 0.8) / 0.2), x1 = 302.6 - 2.6 * t ** 2; return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 7, zb: top - 2.6, zt: top, nTop: 2.6, nBot: 2.4, N: 32 }).map(([u, z]) => [u + x1 - 7, z - 0.32 * u]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.noseductN", F: XF, caps: ["void", "void"], stations: [[290, 0.9], [301, 1]].map(([x, k]) => ({ s: x, poly: roundPoly(rounded4(11.4, 17.4, 6 * k, 11.6 * k, 2.2)) })) }));
    // The black cape under the nose: a curved plate a side that hangs from its lower edge.
    strip("chassis", "carbon2", "sculpt.capeN", 222, 286, 1.5, (x) => { const t = (x - 222) / 64, h = 10 * Math.sin(Math.PI * Math.min(0.96, 0.1 + 0.86 * (1 - t))) ** 0.7, y = a(x) - 1.6; return range(0, 1, 0.2).map((q) => [y + 1.4 * q * q - 3 * (1 - t) * q, zb(x) + 1.6 - (h + 1.6) * q]); }, 0.7);
    // The camera pods: flat black housings on short red brackets.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.nosecamN", F: YF, caps: ["black", "black"], stations: range(18.6, 32, 0.8).map((y) => { const e = Math.min(1, 0.72 + (32 - y) * 0.4, 0.8 + (y - 18.6) * 0.3); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 8 * e, zb: 43.8 - 1.7 * e, zt: 43.8 + 1.9 * e, nTop: 3.2, nBot: 3.4, N: 32 }).map(([u, z]) => [u + 235, z - 0.02 * u]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.nosecamfootN", F: YF, caps: [RED, RED], stations: range(13.6, 20, 0.8).map((y) => { const e = 1 - 0.3 * smooth01((y - 14) / 5); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 6 * e, zb: 43.8 - 1.4 * e, zt: 43.8 + 1.2 * e, nTop: 3, nBot: 2.6, N: 28 }).map(([u, z]) => [u + 234.6, z]))) }; }) }));
    // The red mast on the nose's crown with the pitot tubes on it.
    parts.push({ kind: "shape", piece: "chassis", mat: RED, name: "sculpt.nosemast", F: YF, outline: ccw([[212.6, 58.6], [212.2, 66], [212, 76.4], [207.8, 76.7], [207.4, 68], [205, 61.4], [203.6, 61.4]]), s0: -0.65, s1: 0.65, bevel: 0.3 });
    for (const [z, l] of [[75, 11], [67.6, 9.6]]) parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.nosepitot", points: [[211, 0, z], [212 + l, 0, z - 0.8]], r: 0.24 });
    // The horizontal blade along the tub's flank, broadening toward its rear.
    const tip = curve([[108, 34], [114, 32.6], [122, 30.4], [132, 27.6], [142, 24.6], [152, 21.8]]);
    strip("chassis", RED, "sculpt.sidebladeN", 108, 151, 1.4, (x) => { const o = tip(x), z = 58 + 6.6 * smooth01((x - 104) / 40), i = a(x) - 1.6; return range(0, 1, 0.2).map((t) => [i + (o - i) * t, z + 0.5 * Math.sin(Math.PI * t)]); }, 0.8);

    // The grey band along the tub's underside, laid on its skin.
    const skinY = (x, z) => { const m = (zb(x) + zt(x)) / 2, n = SHAPE.nBot(x); return a(x) * Math.max(0, 1 - (Math.max(0, m - z) / (m - zb(x))) ** n) ** (1 / n); };
    strip("chassis", GREY, "sculpt.tubbandN", 40, 151, 1.5, (x) => { const z1 = LOWER(x), z0 = zb(x) - 0.25; return range(0, 1, 0.0625).map((q) => { const z = z1 + (z0 - z1) * q ** 0.8; return [skinY(x, Math.max(z, zb(x) + 0.01)) * (q > 0.97 ? 0.75 : 1) + 0.12, z]; }); }, 0.45);

    // ---- cockpit ----
    // The raised sides: red outside, black inside; behind the helmet they swell into the halo's feet.
    const rim = curve([[2, 77.8], [16, 77.6], [30, 77.2], [44, 76.8], [52, 76], [58, 74], [63, 71.4], [68, 69], [76, 67.4], [90, 66.6], [104, 66.6], [116, 66.9]]);
    const low = curve([[4, 68], [40, 67.6], [58, 66.6], [73, 63.6], [90, 61], [116, 63]]);
    const outer = curve([[4, 36.6], [20, 36.4], [40, 35], [56, 33.6], [76, 31.4], [92, 28.8], [108, 25.4], [116, 24]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.collarN", F: XF, caps: [RED, RED], stations: [...range(5, 50, 1.75), ...range(51, 72, 0.75), ...range(73.5, 114.5, 2)].map((x) => {
      const w = SHAPE.well.w(Math.max(38, x)) + 0.2, base = zt(x) - 3, out = outer(x), z = Math.max(rim(x), tubTop(x, Math.min(w, a(x) - 1)) + 0.4), l = Math.min(low(x), z - 0.4), h = z - base, k = smooth01((z - l) / 6), g = w + 2.4 + 7 * k;
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w, base + 0.7 * h], [w + 0.5, z - 0.5], [w + 1.8, z], [g + 0.2 * (out - g), z - 0.2 - 0.6 * k], [g + 0.68 * (out - g), l + 0.74 * (z - l)], [g + 0.92 * (out - g), l + 0.34 * (z - l)], [out, l]], 5))) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.rimpadN", F: XF, caps: ["black", "black"], stations: range(38, 104, 1.5).map((x) => { const w = SHAPE.well.w(x) + 0.1, z = rim(x) - 0.9; return { s: r3(x), poly: roundPoly(ccw(rounded4(w, (z + 56) / 2, 1.4, z - 56, 0.6))) }; }) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.humppad", F: XF, caps: ["pad", "pad"], stations: [[42, 1], [46, 1], [46.8, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 9.6 * k, zb: 58, zt: 56 + 17 * k, nTop: 2.6, nBot: 5, N: 36 })) })) });

    // Each mirror's housing is open at the front: a dark slot behind a red rim.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.mirrorductN", F: YF, caps: ["void", "void"], stations: range(31.4, 46.2, 1.2).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(88 - (y - 29.4) * 0.12 + 4.3, 76.6, 0.9, 3.4, 0.3))) })) }));

    // ---- halo ----
    const ring = [[14, 31, 71], [24, 32, 73.4], [36, 32.4, 75.2], [48, 32.2, 77.8], [58, 31.6, 80.2], [68, 30.6, 82.8], [78, 28.2, 85.6], [87, 23.6, 87.6], [93, 16.6, 88.3], [96, 8.6, 88.4], [96.8, 0, 88.4]];
    for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat: RED, name: "sculpt.halo", points: spline(ring.map(([x, y]) => [x, y]), 4).map(([x, y], i, l) => { const j = Math.min(ring.length - 2, Math.floor((i / (l.length - 1)) * (ring.length - 1))), u = (i / (l.length - 1)) * (ring.length - 1) - j; return [r3(x), r3(s * y), r3(ring[j][2] + (ring[j + 1][2] - ring[j][2]) * u)]; }), r: 2.35 });
    // Its fairing: a thin lip that stands over the tube's front and sides, black behind.
    const lip = [[44, 32.8, 79.8], [58, 32.4, 83], [70, 31.2, 86.4], [80, 28.2, 89.2], [89, 23, 91], [95, 15.4, 91.7], [97.8, 7.6, 91.9], [98.4, 0, 91.9]];
    const lipAt = (t) => { const f = t * (lip.length - 1), j = Math.min(lip.length - 2, Math.floor(f)), u = f - j; return [0, 1, 2].map((c) => lip[j][c] + (lip[j + 1][c] - lip[j][c]) * u); };
    for (const [mat, dz, r, k] of [[RED, 0, 0.75, 1], ["carbon2", -0.7, 0.8, 0.965]]) for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat, name: mat === RED ? "sculpt.halolip" : "sculpt.halolipin", points: range(0, 1, 1 / 28).map((t) => { const [x, y, z] = lipAt(Math.min(1, t)); return [r3(k < 1 ? 40 + (x - 40) * k : x), r3(s * y * k), r3(z + dz)]; }), r });
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.halofairingN", F: XF, caps: [RED, RED], stations: range(50, 98, 0.75).map((x) => {
      // The web between the tube and its lip: follows both from the side to the front.
      let t = 0; while (t < 1 && lipAt(t)[0] < x) t += 0.01; const [, y, z] = lipAt(Math.min(1, t)), yr = Math.max(0.6, y - 0.2);
      return { s: r3(x), poly: roundPoly(rounded4(yr, z - 1.9, 1.3, 3.8, 0.5)) };
    }) }));
    // The centre strut: a thin blade that widens under the ring.
    parts.push({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.halostrut", F: ZF, caps: [RED, RED], stations: range(65, 90, 0.8).map((z) => { const x1 = curve([[65, 134.6], [68, 130.6], [74, 122.6], [80, 114.8], [85, 107.6], [90, 98.8]])(z), x0 = curve([[65, 118], [68, 116.4], [74, 113], [80, 107], [84, 100.6], [90, 93]])(z), w = 1.25 + 6.6 * smooth01((z - 79) / 9) ** 2; return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 2.3, nBot: 2.3, N: 36 }).map(([u, v]) => [u + (x0 + x1) / 2, v])) }; }) });

    // ---- airbox ----
    // Two struts lean together in the mouth; a window opens behind the neck.
    for (const s of [1, -1]) parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.airstrut", F: ZF, caps: ["black", "black"], stations: [[88, 6.4], [95, 4], [102.6, 1.8]].map(([z, y]) => ({ s: z, poly: roundPoly(rounded4(22, s * y, 7, 1, 0.45)) })) });
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.neckwindowN", F: XF, caps: ["void", "void"], stations: range(8.6, 20.6, 1).map((x) => { const k = Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, (x - 8) / 13.2))) ** 0.35; return { s: r3(x), poly: roundPoly(rounded4(9.9, 82.2, 2.6, 3 * k, 0.8 * k)) }; }) }));
    // The camera's foot and the two small fins on it.
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcambase", F: ZF, caps: ["black", "black"], stations: [[103, 5, 25.4, 4], [105, 5.6, 25, 3], [108, 5.4, 24.4, 2.2], [112, 5, 23.6, 1.9]].map(([z, x0, x1, v]) => ({ s: z, poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -v, zt: v, nTop: 2.6, nBot: 2.6, N: 32 }).map(([q, w]) => [q + (x0 + x1) / 2, w])) })) });
    for (const [x, y] of [[19, 5.6], [19, -5.6], [9, 5.6], [9, -5.6]]) parts.push({ kind: "shape", piece: "chassis", mat: "black", name: "sculpt.tcamfin", F: YF, outline: ccw([[x + 1.6, 113.4], [x + 0.6, 116.4], [x - 0.8, 116.4], [x - 1.4, 113.4]]), s0: y - 0.35, s1: y + 0.35, bevel: 0.1 });

    // ---- the fin and the T-wing ----
    // Red ahead, white behind: the white part carries the tricolour stripes and the number.
    const finTop = curve([[4, 103.7], [-14, 103.9], [-40, 104.7], [-60, 105.4], [-78, 105.8], [-80, 105.4], [-100, 97.9], [-125, 88.9], [-149, 80.2], [-152, 79.2]]);
    parts.push({ kind: "sweep", piece: "cover", mat: RED, name: "cover.fin", F: XF, caps: [RED, RED], stations: [...range(-152, -82, 1), ...range(-81, -14, 1.2)].map((x) => { const z0 = SHAPE.cover.zt(x) - 2.4, z1 = Math.max(z0 + 1.2, finTop(x)), w = 0.6 * smooth01((x + 153.6) / 3) + 0.05; return { s: r3(x), poly: roundPoly(ccw([[w, z0], ...range(1, 8, 1).map((i) => [w, z0 + ((z1 - 0.4 - z0) * i) / 8]), [w * 0.5, z1], [-w * 0.5, z1], ...range(1, 8, 1).map((i) => [-w, z1 - 0.4 - ((z1 - 0.4 - z0) * i) / 8]), [-w, z0]])) }; }) });
    // The black bracket behind the number and the T-wing: one thin arched plane that droops to its tips.
    parts.push({ kind: "shape", piece: "cover", mat: "carbon2", name: "cover.twingfoot", F: YF, outline: ccw([[-149.6, 78.6], [-155.6, 76.6], [-157, 73.6], [-156, 64.6], [-150.4, 63.4]]), s0: -0.9, s1: 0.9, bevel: 0.25 });
    parts.push({ kind: "sweep", piece: "cover", mat: "black", name: "cover.twing", F: YF, caps: ["black", "black"], stations: range(-39, 39, 1.5).map((y) => { const v = Math.abs(y), z = curve([[0, 76], [12, 75.2], [26, 72.8], [37.4, 69.4], [39, 68.8]])(v), c = 6.4 - 0.05 * v - 2 * smooth01((v - 33) / 6); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: c / 2, zb: -0.5, zt: 0.45, nTop: 2, nBot: 2, N: 24 }).map(([u, q]) => [u - 154.4 + 0.02 * v, q + z + 0.14 * u]))) }; }) });

    // The tail below the seam: a black shell that carries the pods' lines back round the exhaust.
    parts.push({ kind: "sweep", piece: "cover", mat: BLACK, name: "cover.tailshell", F: XF, caps: [BLACK, "void"], stations: range(-151, -116, 1.5).map((x) => { const t = (x + 151) / 35, w = SHAPE.cover.ys(x) + 0.5, zs = SHAPE.cover.zs(x); return { s: r3(x), poly: roundPoly(superSection({ a: w + 5 * t, zb: 43.6 - 4 * t, zt: zs - 0.8, nTop: 6, nBot: 2.6, N: 40 })) }; }) });

    // ---- sidepods ----
    const shoulder = (x, y) => { const o = podOutline(x); let z = 0; for (let i = 0; i < o.length; i++) { const p = o[i], q = o[(i + 1) % o.length]; if ((p[0] - y) * (q[0] - y) <= 0 && p[0] !== q[0]) z = Math.max(z, p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0])); } return z; };
    // The slot with its slanted louvres below the watchmaker's name.
    const gy = (x) => 38.6 + 0.02 * (40 - x);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.gillslot", F: XF, caps: ["void", "void"], stations: range(20, 48, 1.2).map((x) => { const t = (x - 20) / 28, w = 1.9 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t))) ** 0.35, y = gy(x); return { s: r3(x), poly: roundPoly(sheet(range(-1, 1, 0.5).map((q) => [y + q * w, shoulder(x, y + q * w) + 0.14]), 0.35)) }; }) }));
    for (let i = 0; i < 6; i++) { const x = 44 - 4.2 * i, y = gy(x); parts.push(...both({ kind: "tube", piece: "podN", mat: RED, name: "podN.gill", points: range(-1, 1, 0.5).map((q) => [r3(x - 1.6 * q), r3(y + q * 2), r3(shoulder(x, y + q * 2) + 0.2)]), r: 0.42 })); }
    // The divider in the inlet: a red wedge that parts the upper mouth beside the cockpit from the lower one outboard.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: RED, name: "podN.divider", F: XF, caps: [RED, RED], stations: [[62, 0.86], [72, 1], [77.4, 1], [78.6, 0.86]].map(([x, k]) => ({ s: x, poly: roundPoly(ccw([[72.4, 65], [51.6, 65], [50.9, 61.6], [50.9, 57], [52.4, 53.6], [54.8, 51.2], [57.4, 52.4], [58.4, 54.6], [63, 57.4], [69, 59.6], [72.4, 60.6]].map(([y, z]) => [57 + (y - 57) * k, 60 + (z - 60) * k]))) })) }));
    // The shelf over the inlet, from the cockpit's side out and down into the panel with the name.
    const path = spline([[29.6, 66], [44, 66.7], [60, 66.9], [71, 66.6], [77.4, 65], [80.4, 61.4], [81.4, 56], [82.2, 45], [82, 34], [81, 24.2]], 6);
    const run = [0]; for (let i = 1; i < path.length; i++) run.push(run[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const L = run.at(-1), on = (s) => { let i = 1; while (i < run.length - 1 && run[i] < s) i++; const u = (s - run[i - 1]) / (run[i] - run[i - 1] || 1); return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * u, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * u]; };
    let T = 0; while (on(L * T)[1] > 51 || T < 0.4) T += 0.005;
    const lead = curve([[0, 81.6], [0.3, 80], [0.44, 77.4], [T, 77.2]]);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: RED, name: "podN.arch", label: "winglet", F: XF, caps: [RED, "carbon2"], stations: [...range(55.8, 77, 0.75), ...range(77.4, 81.4, 0.5)].map((x) => { let t1 = 1; if (x > 77) { t1 = 0.44; while (t1 > 0.03 && lead(t1) < x) t1 -= 0.01; } const b = 1.5 * smooth01((60.4 - x) / 4); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.025).map((q) => { const [y, z] = on(L * t1 * q); return [y, z + (z < 40 ? b * 0.2 : 0)]; }), 0.9)) }; }) }));
    // The panel's forward half, stepped ahead below the inlet; its front edge is bare carbon.
    const corner = (x) => 1.8 * smooth01((x - 100.4) / 3.8) ** 2;
    const face = (x, t0 = T) => range(0, 1, 0.05).map((q) => { const [y, z] = on(L * (t0 + (1 - t0) * q)); return [y - 0.5 * smooth01((x - 92) / 12), z + (q > 0.5 ? 1 : -0.3) * corner(x)]; });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: RED, name: "podN.panel", label: "winglet", F: XF, caps: [RED, RED], stations: range(77, 102.4, 0.85).map((x) => ({ s: r3(x), poly: roundPoly(sheet(face(x), 0.9)) })) }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "podN.paneledge", label: "winglet", F: XF, caps: ["carbon2", "carbon2"], stations: range(102.3, 104.6, 0.45).map((x) => ({ s: r3(x), poly: roundPoly(sheet(face(x), 1)) })) }));
    parts.push(...both({ kind: "tube", piece: "podN", mat: "carbon2", name: "podN.paneledge", label: "winglet", points: range(77.6, 103, 2).map((x) => [r3(x), 81.9, 51.3]), r: 0.45 }));
    // Its foot: a small carbon wing turned in under the car, and the stay to the pod.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "podN.panelfoot", label: "winglet", F: ZF, caps: ["carbon2", "carbon2"], stations: range(12.6, 25, 0.9).map((z) => { const t = (25 - z) / 12.4, x1 = 101 + 7 * t, x0 = 82 + 6 * t; return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [x0 + (x1 - x0) * q, 80.6 - 4.6 * t ** 1.5 + 0.8 * Math.sin(Math.PI * q)]), 0.7)) }; }) }));
    parts.push(...both({ kind: "tube", piece: "podN", mat: "steel", name: "podN.archstay", label: "winglet", points: [[62, 66, 40], [66, 74, 40.6], [70, 81.4, 40.8]], r: 0.4 }));
    // The dark opening in the shelf ahead of the pod's crown: blunt and wide inboard, drawn out to a point outboard and rearward.
    const slotBack = curve([[38.8, 68.4], [40.4, 64.6], [43.5, 62.8], [48, 63], [52.6, 63.8], [56, 64.8], [58.6, 66.4]]), slotFront = curve([[38.8, 69.6], [40.4, 74], [43.5, 77.4], [47, 79], [50.5, 79], [54, 76.4], [56.6, 71.6], [58.6, 67.2]]);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.shelfslot", label: "winglet", F: YF, caps: ["void", "void"], stations: range(38.8, 58.6, 0.6).map((y) => ({ s: r3(y), poly: roundPoly(ccw(sheet(range(0, 1, 0.25).map((q) => [slotFront(y) + (slotBack(y) - slotFront(y)) * q, 67.32]), 0.3))) })) }));

    // ---- boards ----
    // The great black board behind the front wheel: high at the front, its rear edge falling in a curve; two slots and slits.
    const top = curve([[105.6, 17], [111, 21.6], [117, 28.4], [122.4, 35.7], [129, 45.2], [135, 50.2], [143, 53.2], [157, 53.6]]), by = (x, z) => 43.6 + 4.6 * smooth01((z - 26) / 22) + 2.4 * smooth01((26 - z) / 14) - 2 * smooth01((x - 120) / 36) * smooth01((30 - z) / 14);
    strip("chassis", BLACK, "sculpt.bargeboardN", 105.8, 157, 1.024, (x) => { const z0 = 14.6 - 1.4 * smooth01((x - 106) / 20), z1 = Math.max(z0 + 1.2, top(x)); return range(0, 1, 0.1).map((q) => { const z = z0 + (z1 - z0) * q; return [by(x, z), z]; }); }, 0.8);
    for (const [x, z0, z1] of [[136.4, 28, 46], [150.6, 21, 47.4]]) parts.push(...both({ kind: "tube", piece: "chassis", mat: "void", name: "sculpt.bargeslotN", points: range(0, 1, 0.1).map((t) => { const z = z0 + (z1 - z0) * t; return [r3(x - 0.6 * (1 - t) ** 3 * 4), r3(by(x, z) + 0.42), r3(z)]; }), r: 0.42 }));
    // Three tall inner vanes behind it and the small vertical ones along the floor's leading edge.
    for (const [x0, x1, y, h] of [[120, 146, 34, 38], [112, 134, 27.6, 35]]) upright("chassis", "carbon2", "sculpt.turningvaneN", 9, h, 1.3, (z) => range(0, 1, 0.125).map((q) => [x0 + (x1 - x0) * q + 4 * smooth01((z - 20) / 20), y + 2.4 * Math.sin(Math.PI * q) - 5 * q + 3 * smooth01((18 - z) / 10)]), 0.7);
    for (let i = 0; i < 6; i++) { const x = 118 + 6.4 * i; upright("chassis", "carbon2", "sculpt.bargefinN", 7.4, 16.6 - 0.4 * i, 0.9, (z) => range(0, 1, 0.25).map((q) => [x + 3.6 * q - 0.25 * (z - 7), 51 + 0.4 * i - 1.6 * q]), 0.5); }
    // Its serrated wing along the floor's front edge: plates that step outward toward the rear.
    for (let i = 0; i < 6; i++) { const x = 103 + 8 * i, y = 67 - 2.4 * i; parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bargewingN", F: YF, caps: ["carbon2", "carbon2"], stations: range(45, y, 1).map((q) => { const t = (q - 45) / (y - 45); return { s: r3(q), poly: roundPoly(ccw(sheet([[x + 8.6 - 2 * t, 8 + 0.6 * t], [x + 4, 8.8 + 1.4 * t], [x, 10.4 + 2.8 * t]], 0.55))) }; }) })); }
    parts.push(...both({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.boardstayN", points: [[144, 20, 42], [144, 47, 38]], r: 0.4 }));

    // ---- under the pods and the tub ----
    // The black flank below the paint, with the partners' names, runs down to the floor.
    const foot = (x) => { let u = Math.min(Math.max(x, -144), 75.9); while (u < 75.9 && u + SHAPE.pod.lean(u, 0, podOutline(u)[0][1]) < x) u += 0.25; return podOutline(u)[0]; };
    strip("chassis", "black", "sculpt.podfootN", -142, 56, 1.5, (x) => { const [y, z] = foot(x), top2 = z + 0.6, out = y - 0.5 - 1.6 * smooth01((x + 60) / -40), low2 = out - 1 - 5 * smooth01((-40 - x) / 50); return range(0, 1, 0.125).map((t) => [low2 + (out - low2) * t ** 0.7 + (t < 0.2 ? 1.6 * (1 - t * 5) : 0), 10.3 + (top2 - 10.3) * t]); }, 0.7);
    // Its front, wrapped round under the inlet to the tub.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.podfootfrontN", F: ZF, caps: ["black", "black"], stations: range(10.2, 27.4, 0.9).map((z) => ({ s: r3(z), poly: roundPoly(sheet(spline([[55, foot(55)[0] - 0.8], [57.6, 54], [59, 46], [61, 37], [66, 28], [74, 23]], 4), 0.7)) })) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bib", F: XF, caps: ["carbon2", "carbon2"], stations: range(-40, 148, 4).map((x) => { const f = smooth01((x - 80) / 60), w = 24 - 12 * f; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: 5.4, zt: zb(x) + 1.4, nTop: 7, nBot: 7, N: 32 })) }; }) });
    // The dark opening at the pods' tail.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.tailopen", F: XF, caps: ["void", "void"], stations: [-146.4, -145.8].map((x) => ({ s: x, poly: roundPoly(podOutline(-146).map(([y, z]) => [Math.max(0.2, y - 1 * Math.sign(y - 12) * Math.min(1, Math.abs(y - 12) / 6)), z - 1 * Math.min(1, Math.max(-1, (z - 47) / 4))])) })) }));
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
// The library's small pitot blade goes: on this car the tubes sit on the nose's mast.
export const sculpt = (CAR) => body.sculpt(CAR).filter((p) => p.name !== "sculpt.pitot");
