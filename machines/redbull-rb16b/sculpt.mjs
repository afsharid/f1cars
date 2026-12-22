// The RB16B's sculpted bodywork for the 3D view: a nose that ends in a lip over a black duct between two short legs, the
// curved horns where nose and scuttle meet, the halo, a flat shelf over the high inlet with the partner's panel at its end,
// a cover that rises to the airbox and falls in one straight fin, and flanks drawn in hard above a flaring foot. Its shape
// was measured from photographs: the cameras of twelve were solved together from the wheels, the rules' widths and points
// seen in several of them; the photographs were then laid on the car's own planes and the outlines read there, or
// triangulated between views (races of 2021 and two show cars; the gallery and sources.md). The builders are the ones the
// 2004-13 cars use (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 210, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const BLUE = "matteblue", RED = "mattered", YELLOW = "matteyellow", HALO = "matteblue", BLACK = "black", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
// Where the nose's yellow ends: an edge across the top that runs forward down the sides, behind the bulls' heads.
export const SHAPE = {
  tip: 305.4,
  cockpit: 46,
  mats: { body: BLUE, airbox: YELLOW, cover: BLUE, mirror: BLUE, stay: "carbon2", pod: BLUE, duct: "black", mast: "carbon2", hoop: YELLOW, belt: "suede", pad: "black" },
  tubPaint: { mat: YELLOW, fine: [252, 260], at: (x, y, z) => x > (z < 31 ? 264 : 256.4) },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 28], [0, 30], [30, 31], [60, 31], [90, 28.4], [111, 25], [130, 23], [150, 21.4], [170, 19.8], [190, 18], [200, 16.8], [212, 14.8], [222, 13.8], [235, 13], [250, 12.5], [280, 12], [296, 11.6], [302, 11.2], [304.4, 10.6], [305.4, 9.8]]),
    zb: curve([[-40, 20], [40, 26], [66, 31], [90, 35], [110, 37.4], [130, 38.6], [150, 39.6], [170, 39.8], [190, 37.6], [205, 33], [220, 28], [235, 25], [250, 24], [262, 22.4], [276, 20.6], [290, 20.8], [300, 21.8], [304.4, 23], [305.4, 24]]),
    zt: curve([[-40, 62], [0, 64], [40, 65.6], [80, 67.6], [104, 69.4], [116, 69.6], [130, 69.6], [150, 69], [170, 68.4], [184, 67.8], [196, 66.6], [203, 64.8], [208, 61.4], [214, 57.4], [222, 54], [230, 51], [240, 47.6], [250, 44.6], [260, 41.2], [270, 37.8], [280, 34.2], [290, 30.8], [298, 28], [303, 26.4], [305, 25.6], [305.4, 25.2]]),
  },
  nTop: curve([[-40, 5], [120, 5], [170, 5.4], [220, 6.6], [285, 6.6], [305.4, 6]]),
  nBot: curve([[-40, 6], [100, 5], [150, 4.4], [200, 5], [250, 6], [305.4, 7]]),
  taper: curve([[-40, 0.02], [120, 0.05], [180, 0.06], [240, 0.02], [305.4, 0]]),
  well: { floor: 34, x0: 36, x1: 114, w: curve([[36, 14.6], [48, 16], [66, 17.4], [88, 17.4], [100, 16.2], [106, 13.8], [111, 10], [114, 6.4]]) },
  pitot: [204, 1],
  aerials: [[137, 12]],
  // The headrest's block behind the helmet.
  hoop: [[-4, 15.4, 56, 82, 2.6], [10, 15.4, 56, 82, 2.6], [22, 15, 56, 81, 2.6], [32, 14.2, 56, 79.4, 2.6], [40, 13.2, 57, 77.6, 2.6], [44, 11.4, 58, 75.4, 2.6]],
  // The box: a wide oval mouth, upright, over a neck that runs back and down.
  airbox: {
    front: 28.8, rear: 4, zc: 97, lip: 0.84, n: [2.6, 2.4], neckN: 2.6, wedge: 0.02,
    a: curve([[4, 12.2], [16, 12.8], [28.8, 12.8]]),
    zb: curve([[4, 78], [12, 83], [20, 86.4], [28.8, 88]]),
    zt: curve([[4, 105.8], [18, 106.2], [28.8, 106.2]]),
    neck: [[70, -4, 34, 16], [76, -4, 31, 15], [80, -3, 27.6, 13.4], [84, -2, 25.6, 12], [88.4, 0, 25, 11.4]],
  },
  tcam: { x: 14.6, z: 114.6, half: 13.6, chord: 19, mat: "black", foot: 106 },
  mirror: { x: 95, y0: 49, y1: 63.4, z: 78.6, h: 6.4, d: 8, sweep: 0.12, stay: [[[86, 53, 68.6], [92, 54.6, 76], 5, 0.8]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 52, rear: -133, roll: { length: 7, share: 0.3, rise: 0.3 },
    // Below the inlet's lip the pod's face falls back.
    lean: (x, y, z) => -9 * smooth01((x - 24) / 28) * smooth01((53 - z) / 14),
    inner: curve([[-133, 4], [-120, 6], [-95, 10], [-60, 14], [20, 21], [52, 23]]),
    yf: curve([[52, 54], [23, 55.6], [0, 54.6], [-20, 52], [-40, 47.6], [-65, 41.6], [-86, 34.8], [-103, 25.4], [-118, 18.6], [-133, 14]]),
    ym: curve([[52, 60.4], [23, 58.8], [0, 54.6], [-20, 48], [-40, 39], [-65, 33.2], [-86, 31.6], [-103, 26], [-118, 22], [-133, 18]]),
    yu: curve([[52, 62.4], [23, 59.4], [0, 54.8], [-20, 46.6], [-34, 38.8], [-47, 32.8], [-60, 30.8], [-90, 29.8], [-110, 28.8], [-133, 27.6]]),
    yo: curve([[52, 62.8], [23, 60], [0, 55.6], [-20, 48.4], [-34, 42.6], [-47, 39], [-60, 36.8], [-90, 33.4], [-110, 31.8], [-133, 29.6]]),
    zb: curve([[52, 15], [0, 16], [-40, 20.6], [-70, 24.4], [-95, 29], [-115, 34], [-133, 39]]),
    ze: curve([[52, 57.6], [23, 56.4], [0, 55], [-20, 57], [-40, 61], [-60, 63.4], [-90, 60.6], [-110, 58], [-133, 55]]),
    my: curve([[52, 0.66], [0, 0.6], [-40, 0.55], [-133, 0.5]]),
    mz: curve([[52, 0.5], [0, 0.4], [-40, 0.42], [-133, 0.5]]),
    zm: curve([[52, 65.4], [23, 64.4], [0, 63.6], [-20, 65.4], [-40, 66.6], [-60, 66.6], [-90, 63.4], [-110, 60.4], [-133, 57]]),
    ys: curve([[52, 31], [30, 34.6], [8, 37], [-14, 36], [-40, 31.6], [-60, 28.4], [-90, 24.6], [-120, 21.6], [-133, 20]]),
    zs: curve([[52, 66.6], [30, 66.6], [8, 68], [-14, 69.4], [-40, 69.4], [-60, 68.6], [-90, 65], [-110, 61.8], [-133, 58.4]]),
  },
  mouth: { y0: 29, y1: 60.6, z0: 54, z1: 65.6, n: 4.4, slant: 0, wedge: 0.04, depth: 2.6, duct: [[-40, 0.4], [-28, 0.55], [-16, 0.74], [-6, 0.92], [0, 1]] },
  header: [-8, 41, 28],
  floorstay: 38,
  bayLow: 7,
  radiator: { at: [-26, 13.5], y: [29, 43] },
  // The engine cover under the fin: seams, shoulders and a crest that falls in one long line to the exhaust.
  cover: {
    rear: -148, front: 8,
    ys: curve([[8, 37.3], [-14, 36.2], [-40, 31.6], [-60, 28.4], [-90, 24.6], [-120, 21.6], [-133, 20], [-148, 12]]),
    zs: curve([[8, 68.2], [-14, 69.6], [-40, 69.6], [-60, 68.8], [-90, 65.2], [-110, 62], [-133, 58.6], [-148, 58]]),
    ysh: curve([[8, 33], [-14, 29], [-40, 23.4], [-60, 20], [-90, 16.4], [-120, 13.6], [-148, 8]]),
    zsh: curve([[8, 77], [-14, 76.6], [-40, 75], [-60, 73.2], [-90, 68.6], [-120, 63.6], [-148, 61.4]]),
    yn: curve([[8, 15.4], [-14, 15.4], [-40, 13.4], [-60, 11.4], [-90, 8.4], [-120, 6.6], [-148, 5]]),
    zn: curve([[8, 82], [-14, 84.4], [-40, 83.4], [-60, 81.4], [-90, 75.6], [-120, 68.4], [-148, 65]]),
    yt: curve([[8, 12.9], [-4, 11.8], [-14, 10.2], [-30, 7.4], [-45, 5.4], [-60, 4], [-90, 2.7], [-120, 2.3], [-148, 2.2]]),
    zt: curve([[8, 106.6], [-14, 106.6], [-30, 105.4], [-45, 102.8], [-60, 98.8], [-75, 94], [-90, 88.4], [-105, 82.6], [-120, 77.4], [-135, 73.4], [-148, 71.6]]),
  },
  boards: [],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [210.4, 59, 54.4], [214.9, 15.6, 55.4], 9, 1.5, 0], ["leg", [204.4, 59, 54.2], [186.9, 17.8, 59], 9, 1.5, 0],
      ["leg", [214.4, 60, 30], [220.9, 13, 42.6], 5, 1.4, 0], ["leg", [205.4, 60, 29.6], [201.9, 14, 45.6], 5, 1.4, 0],
      ["pushrod", [206.4, 57, 32], [193.9, 16.6, 56.4], 3.8, 2, 0], ["trackrod", [218.4, 59, 40], [224.9, 12.6, 46.4], 3.2, 1.2, 0],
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
    // The two legs under the lip: the nose's flanks carried on down to the wing, their front edges leaning back.
    const legFront = curve([[8.4, 311], [13, 309.8], [17.6, 308.6], [21, 306.8], [24, 305.2], [26.6, 304]]), legRear = curve([[8.4, 292], [13, 289], [17, 284], [19.6, 277], [26.6, 275]]);
    const leg = (mat, name, z0, z1, off, t) => parts.push(...both({ kind: "sweep", piece: "chassis", mat, name, F: ZF, caps: [mat, mat], stations: range(z0, z1, 0.6).map((z) => { const xf = legFront(z), xr = legRear(z); return { s: r3(z), poly: roundPoly(superSection({ a: (xf - xr) / 2, zb: -t, zt: t, nTop: 4, nBot: 4, N: 40 }).map(([u, v]) => [u + (xf + xr) / 2, a(Math.min(303, u + (xf + xr) / 2)) - 0.66 + off + v])) }; }) }));
    leg(YELLOW, "sculpt.noselegN", 16.6, 26.4, 0, 0.55);
    leg("carbon2", "sculpt.nosepylonN", 8.4, 16.8, -0.15, 0.5);
    // Between them the black duct: a rounded box with an oval mouth, and dark behind it.
    const thumb = (x) => superSection({ a: 7.4 - 1.4 * smooth01((x - 312) / 7) ** 2, zb: 11.6 + 1.6 * smooth01((x - 312) / 7) ** 2, zt: 21.6 - 0.12 * (x - 296) - 1.4 * smooth01((x - 312) / 7) ** 2, nTop: 3, nBot: 3, N: 48 });
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.nosethumb", F: XF, caps: ["black", "black"], stations: range(282, 319, 1).map((x) => ({ s: r3(x), poly: roundPoly(thumb(x)) })) });
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.nosethumbmouth", F: XF, caps: ["void", "void"], stations: [[318, 1], [319.1, 1]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 4.4 * k, zb: 14.2, zt: 17.4, nTop: 2.6, nBot: 2.6, N: 40 })) })) });
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.noseduct", F: XF, caps: ["void", "void"], stations: [[284, 1], [302.6, 1]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 10.4 * k, zb: 13, zt: 23.6, nTop: 5, nBot: 5, N: 40 })) })) });
    for (const s of [1, -1]) parts.push({ kind: "shape", piece: "chassis", mat: "black", name: "sculpt.noseductfin", F: YF, outline: ccw([[298, 24], [306.6, 24.6], [316, 20.4], [312, 19.4], [298, 20]]), s0: s * 3.4 - 0.3, s1: s * 3.4 + 0.3, bevel: 0.1 });
    // The cape: a dark curved plate a side that hangs from the nose's lower edge and turns out toward its foot.
    const capeLow = curve([[206, 13], [226, 12.4], [240, 12.6], [255, 13.4], [265, 14.6], [271, 17.2], [275, 22], [277.4, 27]]);
    strip("chassis", "carbon2", "sculpt.capeN", 206, 277, 1.4, (x) => { const z0 = Math.max(zb(x) + 2.6, Math.min(27.4, zb(x) + 2.6 + 4 * smooth01((x - 262) / 14))), z1 = Math.min(z0 - 0.6, capeLow(x)), y = a(x) + 0.1; return range(0, 1, 0.1).map((q) => [y - 1.6 * smooth01(q * 3) * smooth01((270 - x) / 12) + 4.6 * q * q * smooth01((272 - x) / 26), z0 + (z1 - z0) * q]); }, 0.7);
    // The camera pods: flat housings on short brackets.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "matteblue", name: "sculpt.nosecamN", F: YF, caps: ["matteblue", "matteblue"], stations: range(16, 28.8, 0.8).map((y) => { const e = Math.min(1, 0.72 + (28.8 - y) * 0.4, 0.8 + (y - 16) * 0.3); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 8.6 * e, zb: 46 - 1.8 * e, zt: 46 + 1.8 * e, nTop: 2.4, nBot: 2.6, N: 32 }).map(([u, z]) => [u + 235.6, z - 0.02 * u]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.nosecamfootN", F: YF, caps: ["carbon2", "carbon2"], stations: range(11.6, 17, 0.8).map((y) => ({ s: r3(y), poly: roundPoly(ccw(superSection({ a: 5.6, zb: 45, zt: 46.8, nTop: 3, nBot: 2.6, N: 28 }).map(([u, z]) => [u + 235, z]))) })) }));
    // The horns where the nose meets the scuttle: curved blades that turn up and out over a dark opening a side.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLUE, name: "sculpt.hornN", F: XF, caps: [BLUE, BLUE], stations: range(195, 210, 0.75).map((x) => { const t = (x - 195) / 15, k = Math.sin(Math.PI * Math.min(0.95, 0.12 + 0.72 * t)) ** 0.7, y0 = a(x) - 2.6; return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y0 + (3.2 + 2.6 * k) * q, tubTop(x, Math.min(a(x) - 0.6, y0)) - 0.6 + (0.6 + 6.8 * k * (1 - 0.35 * t)) * q ** 1.7]), 0.6)) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.hornductN", F: XF, caps: ["void", "void"], stations: range(196, 208, 1).map((x) => { const k = Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, (x - 195.6) / 12.8))) ** 0.5; return { s: r3(x), poly: roundPoly(rounded4(a(x) - 0.5, 57.6, 1.3, 5.4 * k + 0.4, 0.4)) }; }) }));
    // The slot across the scuttle's front edge, the outlet of the duct from the nose.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.sductslot", F: YF, caps: ["void", "void"], stations: range(-6.4, 6.4, 0.8).map((y) => ({ s: r3(y), poly: roundPoly(ccw(sheet([[203.6, 64.8], [207.8, 61.8]], 0.5))) })) });
    // The pitot tubes on their thin T-shaped mast.
    for (const [x0, x1, r] of [[183.4, 183, 0.5], [178, 181, 0.24]]) parts.push({ kind: "tube", piece: "chassis", mat: "black", name: "sculpt.nosemast", points: [[x0, 0, 67], [x1, 0, 81]], r });
    parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.nosepitot", points: [[177.6, 0, 81.2], [188.6, 0, 81.2]], r: 0.26 });

    // ---- cockpit ----
    // The raised sides: red outside, black inside; behind the helmet they swell into the halo's feet.
    const rim = curve([[2, 80], [16, 80.2], [30, 80], [44, 79.4], [52, 78.4], [58, 76.2], [64, 73.6], [70, 72], [78, 71.2], [90, 70.6], [104, 70.2], [116, 69.8]]);
    const low = curve([[4, 68.4], [40, 68], [58, 67.6], [73, 65.6], [90, 63.4], [116, 65]]);
    const outer = curve([[4, 37.2], [20, 36.8], [40, 35.4], [56, 33.6], [76, 31], [92, 28.6], [108, 25.4], [116, 24.2]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLUE, name: "sculpt.collarN", F: XF, caps: [BLUE, BLUE], stations: [...range(5, 50, 1.75), ...range(51, 72, 0.75), ...range(73.5, 112.5, 2)].map((x) => {
      const w = SHAPE.well.w(Math.max(38, x)) + 0.2, base = zt(x) - 3, out = outer(x), z = Math.max(rim(x), tubTop(x, Math.min(w, a(x) - 1)) + 0.4), l = Math.min(low(x), z - 0.4), h = z - base, k = smooth01((z - l) / 6), g = w + 2.4 + 7 * k;
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w, base + 0.7 * h], [w + 0.5, z - 0.5], [w + 1.8, z], [g + 0.2 * (out - g), z - 0.2 - 0.6 * k], [g + 0.68 * (out - g), l + 0.74 * (z - l)], [g + 0.92 * (out - g), l + 0.34 * (z - l)], [out, l]], 5))) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.rimpadN", F: XF, caps: ["black", "black"], stations: range(38, 104, 1.5).map((x) => { const w = SHAPE.well.w(x) + 0.1, z = rim(x) - 0.9; return { s: r3(x), poly: roundPoly(ccw(rounded4(w, (z + 56) / 2, 1.4, z - 56, 0.6))) }; }) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.humppad", F: XF, caps: ["pad", "pad"], stations: [[42, 1], [46, 1], [46.8, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 9.6 * k, zb: 58, zt: 56 + 17 * k, nTop: 2.6, nBot: 5, N: 36 })) })) });

    // The arm that ties each mirror to the cockpit's side.
    parts.push(...both({ kind: "tube", piece: "chassis", mat: "carbon2", name: "sculpt.mirrorarmN", points: [[98, 22, 73.6], [97, 38, 74], [96, 50, 74.6]], r: 0.42 }));

    // ---- halo ----
    // One thick tube, flattened into a blade along its sides by the fairing on its outer face.
    const ring = [[12, 31.4, 75], [24, 32, 77.6], [36, 32.2, 79.6], [48, 32, 81.4], [58, 31.4, 82.8], [68, 30.4, 84.4], [78, 28, 86.2], [87, 23.6, 87.8], [93, 16.6, 88.6], [96.6, 8.6, 88.8], [97.6, 0, 88.8]];
    const ringAt = (t) => { const f = t * (ring.length - 1), j = Math.min(ring.length - 2, Math.floor(f)), u = f - j; return [0, 1, 2].map((c) => ring[j][c] + (ring[j + 1][c] - ring[j][c]) * u); };
    for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat: HALO, name: "sculpt.halo", points: spline(ring.map(([x, y]) => [x, y]), 4).map(([x, y], i, l) => [r3(x), r3(s * y), r3(ringAt(i / (l.length - 1))[2])]), r: 2.7 });
    for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat: HALO, name: "sculpt.halofairing", points: spline(ring.slice(2).map(([x, y]) => [x, y]), 4).map(([x, y], i, l) => [r3(x + 0.9 * smooth01((x - 70) / 20)), r3(s * (y + 0.7 * smooth01(y / 14))), r3(ringAt((2 + (i / (l.length - 1)) * (ring.length - 3)) / (ring.length - 1))[2] + 1.5)]), r: 2 });
    // The centre strut: a thin blade that widens under the ring.
    parts.push({ kind: "sweep", piece: "chassis", mat: HALO, name: "sculpt.halostrut", F: ZF, caps: [HALO, HALO], stations: range(67, 90, 0.8).map((z) => { const x1 = curve([[65, 134.6], [68, 130.6], [74, 122.6], [80, 114.8], [85, 107.6], [90, 98.8]])(z), x0 = curve([[65, 118], [68, 116.4], [74, 113], [80, 107], [84, 100.6], [90, 93]])(z), w = 1.25 + 6.6 * smooth01((z - 79) / 9) ** 2; return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 2.3, nBot: 2.3, N: 36 }).map(([u, v]) => [u + (x0 + x1) / 2, v])) }; }) });

    // ---- airbox ----
    // A small window opens behind the neck.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.neckwindowN", F: XF, caps: ["void", "void"], stations: range(8.6, 20.6, 1).map((x) => { const k = Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, (x - 8) / 13.2))) ** 0.35; return { s: r3(x), poly: roundPoly(rounded4(12.6, 84, 2.6, 2.4 * k, 0.7 * k)) }; }) }));
    // The camera's foot and the two small fins on it.
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcambase", F: ZF, caps: ["black", "black"], stations: [[105.4, 5, 25.4, 4], [107.4, 5.6, 25, 3], [110.4, 5.4, 24.4, 2.4], [114.4, 5, 23.6, 2]].map(([z, x0, x1, v]) => ({ s: z, poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -v, zt: v, nTop: 2.6, nBot: 2.6, N: 32 }).map(([q, w]) => [q + (x0 + x1) / 2, w])) })) });
    for (const [x, y] of [[19, 5.6], [19, -5.6], [9, 5.6], [9, -5.6]]) parts.push({ kind: "shape", piece: "chassis", mat: "black", name: "sculpt.tcamfin", F: YF, outline: ccw([[x + 1.6, 115.6], [x + 0.6, 118.4], [x - 0.8, 118.4], [x - 1.4, 115.6]]), s0: y - 0.35, s1: y + 0.35, bevel: 0.1 });

    // ---- the fin ----
    const finTop = curve([[8, 105.6], [-10, 106.8], [-30, 107.8], [-50, 108.6], [-71, 109], [-74, 108.6], [-100, 99.6], [-125, 90.8], [-143, 84.4], [-145, 83.8]]);
    parts.push({ kind: "sweep", piece: "cover", mat: BLUE, name: "cover.fin", F: XF, caps: [BLUE, BLUE], stations: [...range(-145, -76, 1), ...range(-75, -20, 1.2)].map((x) => { const z0 = SHAPE.cover.zt(x) - 2.4, z1 = Math.max(z0 + 1.2, finTop(x)), w = 0.6 * smooth01((x + 146.6) / 3) + 0.05; return { s: r3(x), poly: roundPoly(ccw([[w, z0], ...range(1, 8, 1).map((i) => [w, z0 + ((z1 - 0.4 - z0) * i) / 8]), [w * 0.5, z1], [-w * 0.5, z1], ...range(1, 8, 1).map((i) => [-w, z1 - 0.4 - ((z1 - 0.4 - z0) * i) / 8]), [-w, z0]])) }; }) });

    // The tail: a wide dark mouth under the cover's end lets the radiators' air out.
    parts.push({ kind: "sweep", piece: "cover", mat: "void", name: "cover.tailmouth", F: XF, caps: ["void", "void"], stations: [-133.4, -120].map((x) => { const t = (x + 133.4) / 13.4; return { s: r3(x), poly: roundPoly(superSection({ a: 26.4 + t, zb: 40.6 - 2 * t, zt: 56.4 + 1.4 * t, nTop: 4, nBot: 3, N: 48 })) }; }) });
    // The narrower collar from the mouth to the exhaust.
    parts.push({ kind: "sweep", piece: "cover", mat: BLUE, name: "cover.tailshell", F: XF, caps: [BLUE, "void"], stations: range(-147.6, -118, 1.6).map((x) => { const w = SHAPE.cover.ys(x) - 0.4; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: 56, zt: SHAPE.cover.zs(x) + 0.6, nTop: 5, nBot: 3, N: 40 })) }; }) });

    // ---- sidepods ----
    const shoulder = (x, y) => { const o = podOutline(x); let z = 0; for (let i = 0; i < o.length; i++) { const p = o[i], q = o[(i + 1) % o.length]; if ((p[0] - y) * (q[0] - y) <= 0 && p[0] !== q[0]) z = Math.max(z, p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0])); } return z; };
    // The shelf over the inlet: a flat wing from the cockpit's side straight out past the pod, its tip turned up.
    const shelfZ = (y) => 67.2 + 0.8 * smooth01((y - 34) / 40);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: BLUE, name: "podN.shelf", label: "winglet", F: YF, caps: [BLUE, BLUE], stations: range(26, 84, 1).map((y) => { const x1 = 82 - 6.4 * smooth01((y - 30) / 54), x0 = 50 + 5.4 * smooth01((y - 34) / 26), z = shelfZ(y); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: (x1 - x0) / 2, zb: -0.7, zt: 0.7, nTop: 2.6, nBot: 2.6, N: 40 }).map(([u, q]) => [u + (x0 + x1) / 2, z + q - 0.0012 * u * u]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: BLUE, name: "podN.shelftip", label: "winglet", F: XF, caps: [BLUE, BLUE], stations: range(56, 75.4, 0.95).map((x) => { const t = (x - 56) / 19.4; return { s: r3(x), poly: roundPoly(sheet([[83.4, 67.4 - 0.08 * Math.abs(x - 66)], [84.4, 68.6], [84.9, 69.8 + 1.8 * (1 - t)]], 0.6)) }; }) }));
    // Under it a second, narrower wing at the inlet's lower lip carries the partner's upright panel.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: BLUE, name: "podN.lowershelf", label: "winglet", F: YF, caps: [BLUE, BLUE], stations: range(34, 84, 1).map((y) => { const x1 = 70 + 4 * smooth01((y - 40) / 40), x0 = 47 + 10 * smooth01((y - 56) / 12); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: (x1 - x0) / 2, zb: -0.8, zt: 0.8, nTop: 2.6, nBot: 2.6, N: 40 }).map(([u, q]) => [u + (x0 + x1) / 2, 53.4 + q - 0.001 * u * u]))) }; }) }));
    const panelY = (z) => 84.2 - 1.6 * smooth01((40 - z) / 16);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: BLUE, name: "podN.panel", label: "winglet", F: ZF, caps: [BLUE, BLUE], stations: range(23.4, 58.4, 0.9).map((z) => { const e = 1.6 * smooth01((z - 56.4) / 2) ** 2 + 1.6 * smooth01((25.6 - z) / 2.2) ** 2; return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.1).map((q) => [55.4 + e + (20.4 - 2 * e) * q, panelY(z) - 0.5 * Math.sin(Math.PI * q)]), 0.7)) }; }) }));
    // Its foot: stacked small blades turned in under the car.
    for (let i = 0; i < 5; i++) { const z = 22.6 - 2.5 * i; parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "podN.panelfoot", label: "winglet", F: YF, caps: ["carbon2", "carbon2"], stations: range(64 + i, 84 - 0.5 * i, 1).map((y) => ({ s: r3(y), poly: roundPoly(ccw(sheet([[79 - i, z - 1.2], [71, z], [61 + i, z + 0.8]], 0.55))) })) })); }
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "podN.panelstay", label: "winglet", F: ZF, caps: ["carbon2", "carbon2"], stations: range(11, 25, 0.9).map((z) => ({ s: r3(z), poly: roundPoly(sheet([[60, 82.4], [65, 82.7], [70, 82.4]], 0.6)) })) }));
    // The seam where the pod's removable top meets its flank, and the rivets along it.
    parts.push(...both({ kind: "tube", piece: "podN", mat: "carbon2", name: "podN.seam", label: "pod", points: range(-3, 48, 3).map((x) => { const y = 51 - 6 * smooth01((x - 10) / 40); return [r3(x), r3(y), r3(shoulder(x, y) + 0.02)]; }), r: 0.1 }));

    // ---- boards ----
    // The tall main board behind the front wheel, low in the middle where the fruit juice's oval sits.
    const top = curve([[97, 16], [102, 25], [108, 32], [118, 35.6], [140, 36.6], [156, 36], [166, 33]]), by = (x, z) => 32 - 0.15 * (x - 100) + 5.4 * smooth01((22 - z) / 14) * smooth01((150 - x) / 40);
    strip("chassis", BLACK, "sculpt.bargeboardN", 97, 166, 1.15, (x) => { const z0 = 8.6, z1 = Math.max(z0 + 1.2, top(x)); return range(0, 1, 0.1).map((q) => { const z = z0 + (z1 - z0) * q; return [by(x, z), z]; }); }, 0.8);
    // A flat black panel stands up on the tub's flank behind the wishbones.
    upright("chassis", "carbon2", "sculpt.flankboardN", 36, 54, 0.9, (z) => range(0, 1, 0.25).map((q) => [146.4 + 11.4 * q, 23.4 - 0.12 * (11.4 * q) + 0.3 * smooth01((z - 40) / 10)]), 0.8);
    // The boomerang: a swept wing over the board, from the tub out to the upright fence behind the wheel, with slats behind.
    for (const [i, dx, dz, mat] of [[0, 0, 0, "black"], [1, -8.4, 1.4, "black"], [2, -14.6, 2.6, "black"]]) parts.push(...both({ kind: "sweep", piece: "chassis", mat, name: "sculpt.boomerangN", F: YF, caps: [mat, mat], stations: range(26, 89.4, 1.2).map((y) => { const t = (y - 26) / 63.4, x = 158 - 50 * t ** 1.25 + dx * (1 - 0.35 * t), z = 37.6 + 5.4 * t + dz * (1 - 0.7 * t), c = (i ? 5.6 : 7.4) - 1.6 * t; return { s: r3(y), poly: roundPoly(ccw(sheet([[x, z], [x - c / 2, z + 0.5], [x - c, z + 1.7]], 0.6))) }; }) }));
    upright("chassis", BLUE, "sculpt.bargefenceN", 9, 43.6, 1.1, (z) => { const x1 = 107 - 1.4 * smooth01((30 - z) / 20) + 4 * smooth01((18 - z) / 9), c = 9.4 - 2 * smooth01((z - 20) / 24); return range(0, 1, 0.2).map((q) => [x1 - c * q, 89.4 - 3.2 * smooth01((24 - z) / 14) - 0.8 * q]); }, 0.75);
    // Turning vanes inside, a comb of low blades along the floor's front, and the stacked slats between fence and panel.
    for (const [x0, x1, y, h] of [[124, 150, 40, 18], [112, 136, 48, 15.4]]) upright("chassis", "black", "sculpt.turningvaneN", 9, h, 1.3, (z) => range(0, 1, 0.125).map((q) => [x0 + (x1 - x0) * q + 4 * smooth01((z - 20) / 20), y + 2.4 * Math.sin(Math.PI * q) - 5 * q + 3 * smooth01((18 - z) / 10)]), 0.7);
    for (let i = 0; i < 6; i++) { const z = 34 - 4.2 * i; parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.bargewingN", F: YF, caps: ["black", "black"], stations: range(56, 87.4 - 0.4 * i, 1.2).map((y) => { const t = (y - 56) / 31; return { s: r3(y), poly: roundPoly(ccw(sheet([[98 - 3 * t, z - 0.8], [91 - 2 * t, z], [83 - t, z + 0.9]], 0.5))) }; }) })); }
    for (let i = 0; i < 7; i++) { const x = 112 + 7 * i; upright("chassis", "carbon2", "sculpt.bargefinN", 7.4, 15.4 - 0.5 * i, 0.9, (z) => range(0, 1, 0.25).map((q) => [x + 4 * q - 0.25 * (z - 7), 62 - 1.6 * i - 2 * q]), 0.5); }
    parts.push(...both({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.boardstayN", points: [[132, 22, 40], [131, 34, 39]], r: 0.4 }));

    // ---- under the pods and the tub ----
    // The black flank below the paint, with the partners' names, runs down to the floor.
    const foot = (x) => { let u = Math.min(Math.max(x, -132), 51.9); while (u < 51.9 && u + SHAPE.pod.lean(u, 0, podOutline(u)[0][1]) < x) u += 0.25; return podOutline(u)[0]; };
    strip("chassis", BLUE, "sculpt.podfootN", -130, 40, 1.5, (x) => { const [y, z] = foot(x), top2 = z + 0.6, out = y - 0.5 - 1.6 * smooth01((x + 60) / -40), low2 = out - 1 - 5 * smooth01((-40 - x) / 50); return range(0, 1, 0.125).map((t) => [low2 + (out - low2) * t ** 0.7 + (t < 0.2 ? 1.6 * (1 - t * 5) : 0), 10.3 + (top2 - 10.3) * t]); }, 0.7);
    // Its front, wrapped round under the inlet to the tub.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.podfootfrontN", F: ZF, caps: ["black", "black"], stations: range(10.2, 24, 0.9).map((z) => ({ s: r3(z), poly: roundPoly(sheet(spline([[39, foot(39)[0] - 0.8], [43, 53], [47, 46], [52, 37], [60, 29], [72, 24]], 4), 0.7)) })) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bib", F: XF, caps: ["carbon2", "carbon2"], stations: range(-40, 164, 4).map((x) => { const f = smooth01((x - 90) / 60), w = 24 - 12 * f; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: 5.4, zt: zb(x) + 1.4, nTop: 7, nBot: 7, N: 32 })) }; }) });
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
// The library's small pitot blade goes: on this car the tubes sit on their own mast.
export const sculpt = (CAR) => body.sculpt(CAR).filter((p) => p.name !== "sculpt.pitot");
