// The SF16-H's sculpted bodywork for the 3D view: a short nose whose thumb hangs between two thin legs, an airbox on slim
// posts with small wings at its sides, a tall white cover that falls to a black tail, and sidepods that run back into a
// narrow spine over a low ledge. Its shape was measured from photographs: the cameras of eight were solved together from
// the wheels, the rules' sizes and points seen in several of them, and the outlines below were read on the car's own
// planes or triangulated between views (races and practice sessions of 2016 and a show car; the gallery and sources.md).
// The builders are the ones the 2004-13 cars use (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 195, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const RED = "paintred", WHITE = "paintwhite", BLACK = "paintblack", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
// The lower edge of the white band under the tub's flank; below it the tub is bare carbon.
const BAND = curve([[60, 26], [98, 31.9], [112, 36.1], [124, 38.5], [144, 41.5], [163, 42.2], [185, 41.4]]);
export const SHAPE = {
  tip: 289.4,
  cockpit: 32,
  mats: { body: RED, airbox: WHITE, cover: WHITE, mirror: RED, stay: RED, pod: RED, duct: "black", mast: RED, hoop: WHITE, belt: "suede" },
  tubPaint: { mat: "carbon2", at: (x, y, z) => x > 96 && x < 178 && z < BAND(x) - 1.6, fine: [266, 276] },
  // Monocoque and nose: half-width, underside, top. The nose's box ends at x = 268; only the thumb goes on.
  tub: {
    a: curve([[-40, 27], [40, 30], [70, 31.4], [92, 31], [106, 26.2], [120, 23.4], [140, 21], [160, 19.2], [180, 17.9], [209, 16.7], [226, 15.9], [240, 15.3], [255, 15.2], [269.2, 15.2], [270.6, 14.8], [271.6, 13.2], [272.4, 9.4], [273.2, 7.2], [275, 6.5], [284, 5.9], [287, 5], [288.6, 3.4], [289.4, 1.8]]),
    zb: curve([[-40, 25], [60, 24], [96, 24], [108, 24.6], [117, 27], [124, 30.2], [134, 31.7], [150, 32.8], [165, 33.6], [176, 36.4], [186, 39], [198, 39.2], [210, 37.4], [225, 34.4], [233.5, 32.2], [248, 27.6], [258, 26.4], [268.6, 25.4], [271.2, 24.4], [272.2, 20], [273.4, 16.6], [275, 15.6], [280, 15], [286, 15.2], [288.6, 16.6], [289.4, 18]]),
    zt: curve([[-40, 62], [0, 64.4], [40, 66], [70, 67], [92, 68.4], [107, 69.6], [124, 70.4], [144, 70.2], [164, 69.7], [174, 68.9], [184, 67.1], [193, 64.2], [203.5, 60.6], [213.5, 56.6], [226, 51.2], [235.3, 46.8], [248.2, 40.4], [258.2, 35.7], [270.6, 29.8], [277, 26.4], [283, 23.2], [287, 21.4], [288.6, 20.4], [289.4, 19.6]]),
  },
  nTop: curve([[-40, 5], [60, 5], [120, 5], [180, 5.4], [230, 6.4], [270, 6.4], [273, 4], [276, 3], [289.4, 2.4]]),
  nBot: curve([[-40, 6], [100, 5], [140, 3.4], [180, 4], [215, 7], [270, 8], [273, 5], [275, 3.4], [289.4, 2.4]]),
  taper: curve([[-40, 0.02], [80, 0.03], [120, 0.08], [170, 0.08], [230, 0.02], [289.4, 0]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 34, x0: 22, x1: 111, w: curve([[22, 14.4], [34, 15.4], [52, 16.4], [84, 17], [97, 16.2], [104, 13.6], [109, 9.6], [111, 6.4]]) },
  pitot: [199.8, 10.4],
  aerials: [[186, 9], [128, 10]],
  // The white hump behind the helmet, from the headrest up to the posts.
  hoop: [[-10, 13.6, 56, 80.4, 2.6], [2, 13.2, 56, 80.8, 2.6], [14, 12.4, 56, 80.8, 2.6], [22, 11.6, 56, 80, 2.6], [28, 10.8, 56, 78.6, 2.6], [31, 9.6, 57, 77, 2.6]],
  // The box: an arched mouth on a flat sill, on slim posts with daylight behind them.
  airbox: {
    front: 21.6, rear: -9, zc: 93, lip: 0.84, n: [2.3, 3.6], neckN: 3, wedge: -0.06,
    a: curve([[-9, 10.4], [4, 9.2], [21.6, 8.4]]),
    zb: curve([[-9, 80], [4, 84], [11, 88], [21.6, 88.8]]),
    zt: curve([[-9, 99.8], [4, 101.6], [14, 102.6], [21.6, 102.7]]),
    neck: [[74, -11, 9, 15], [78, -11, 9.6, 12], [83, -11, 10, 10.2], [90, -11, 11, 9.4]],
  },
  tcam: { x: 11.4, z: 111, half: 12.8, chord: 17, mat: "black", foot: 102.4 },
  mirror: { x: 92.6, y0: 32, y1: 47.6, z: 75.6, h: 6.2, d: 9.4, sweep: 0.42, stay: [[[94, 31.4, 61], [92.6, 33.4, 74], 8.4, 1]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 64, rear: -149, roll: { length: 14, share: 0.34, rise: 0.4 },
    lean: (x, y) => smooth01((x - 30) / 34) * 5 * smooth01((60 - y) / 26),
    inner: curve([[-149, 2], [-120, 6], [-95, 11], [-60, 15], [20, 23], [64, 27]]),
    yf: curve([[64, 60], [50, 64.6], [35, 66], [15, 66], [-5, 63.4], [-25, 59.6], [-45, 54.8], [-65, 49.6], [-85, 45], [-105, 42], [-120, 39], [-135, 34], [-149, 29]]),
    ym: curve([[64, 64], [50, 67.6], [35, 68.8], [15, 68.6], [-5, 66], [-25, 62.2], [-45, 57.8], [-65, 53.4], [-85, 49.6], [-105, 46.6], [-120, 44], [-135, 39], [-149, 33]]),
    yu: curve([[64, 64.6], [50, 68], [35, 69], [15, 68.6], [-5, 66], [-25, 62.2], [-45, 57.8], [-65, 53.6], [-85, 50.2], [-105, 47.6], [-120, 45], [-135, 40], [-149, 34]]),
    yo: curve([[64, 64.8], [50, 68.2], [35, 69.2], [15, 68.8], [-5, 66.2], [-25, 62.4], [-45, 58], [-65, 53.8], [-85, 50.4], [-105, 47.8], [-120, 45.2], [-135, 40.2], [-149, 34.2]]),
    zb: curve([[64, 26.4], [49, 24], [34, 22.8], [14, 22.4], [-16, 22.8], [-28, 23.4], [-45, 25.3], [-63, 28.5], [-82, 31.7], [-100, 33.8], [-123, 35.5], [-149, 37]]),
    ze: curve([[64, 55], [50, 54.6], [35, 53.6], [15, 52], [-5, 50.4], [-25, 48.6], [-45, 47], [-65, 46], [-85, 45.2], [-105, 44.6], [-120, 44.4], [-149, 43.6]]),
    my: curve([[64, 0.74], [35, 0.74], [0, 0.7], [-45, 0.64], [-85, 0.56], [-110, 0.5], [-149, 0.46]]),
    mz: curve([[64, 0.56], [30, 0.5], [-20, 0.46], [-60, 0.44], [-100, 0.44], [-149, 0.46]]),
    zm: curve([[64, 65.6], [50, 65.4], [35, 63.8], [15, 61], [-5, 58.4], [-25, 55.6], [-45, 53], [-65, 51.4], [-85, 51.2], [-105, 52], [-120, 51.4], [-135, 49.6], [-149, 47.6]]),
    ys: curve([[64, 29.4], [13, 29.4], [-5, 28.4], [-13, 26.8], [-30, 24], [-45, 21.6], [-65, 18.6], [-85, 16], [-105, 13], [-120, 10.8], [-135, 9], [-149, 7.6]]),
    zs: curve([[64, 68.4], [50, 68], [33, 68.8], [13, 69.6], [4, 70.6], [-12, 71.4], [-30, 70.2], [-45, 68.8], [-64, 66.8], [-83, 64.2], [-102, 62.3], [-120, 61.3], [-149, 60.4]]),
  },
  mouth: { y0: 31.6, y1: 61, z0: 39, z1: 56.4, n: 3.4, slant: 0, wedge: 0.46, depth: 3.2, duct: [[-34, 0.5], [-22, 0.62], [-10, 0.76], [-3, 0.92], [0, 1]] },
  floorstay: 40,
  bayLow: 7,
  radiator: { at: [-26, 13.5], y: [33, 53] },
  // The engine cover: seams, shoulders, a crest that peaks behind the panel and falls in a straight line to the tail.
  cover: {
    rear: -149, front: -7,
    ys: curve([[-7, 27.8], [-13, 26.6], [-30, 23.8], [-45, 21.4], [-65, 18.4], [-85, 15.8], [-105, 12.8], [-120, 10.6], [-135, 8.8], [-149, 7.4]]),
    zs: curve([[-7, 71.2], [-12, 71.5], [-30, 70.3], [-45, 68.9], [-64, 66.9], [-83, 64.3], [-102, 62.4], [-120, 61.4], [-149, 60.5]]),
    ysh: curve([[-7, 16.4], [-15, 16], [-30, 15.4], [-55, 14], [-75, 11.8], [-100, 9], [-120, 7], [-149, 4.6]]),
    zsh: curve([[-7, 76], [-15, 76.6], [-30, 77], [-55, 76.4], [-75, 73.2], [-100, 68.4], [-120, 65.6], [-149, 62.6]]),
    yn: curve([[-7, 10.8], [-15, 10.6], [-30, 10.4], [-50, 9.8], [-58, 9], [-75, 7.4], [-100, 5.6], [-120, 4.4], [-149, 3]]),
    zn: curve([[-7, 84], [-15, 85.4], [-30, 87.4], [-50, 88.4], [-58, 86.6], [-75, 81.8], [-100, 74.4], [-120, 69.6], [-149, 63.6]]),
    yt: curve([[-7, 7.4], [-15, 6.2], [-30, 4.4], [-46, 2.4], [-55, 1.5], [-75, 1.4], [-120, 1.2], [-149, 1.1]]),
    zt: curve([[-7, 100], [-16, 101.2], [-28, 101.9], [-48, 102.1], [-54.8, 102.3], [-64.7, 99.1], [-74.1, 95.7], [-83.5, 91.8], [-92.9, 87.8], [-102.4, 84.4], [-111.8, 81], [-125.9, 75.8], [-135.3, 72.2], [-149, 67]]),
  },
  boards: [
    // The curved plates inside the white bargeboard, and the two turning vanes under the nose.
    { mat: "carbon2", name: "sculpt.bargewingN", x: [90, 112], y: curve([[90, 33], [100, 26.6], [112, 21]]), z0: curve([[90, 10.6], [112, 10.6]]), z1: curve([[90, 24], [104, 25], [112, 21]]), t: 0.7 },
    { mat: "carbon2", name: "sculpt.bargewingN", x: [126.8, 128.8], y: curve([[126, 14], [130, 14]]), z0: curve([[126, 10.4], [130, 10.4]]), z1: curve([[126, 32], [130, 32]]), t: 0.8 },
    { mat: "carbon2", name: "sculpt.turningvaneN", x: [174, 198], y: curve([[174, 12.6], [198, 8.6]]), z0: curve([[174, 14], [198, 17]]), z1: curve([[174, 37.4], [186, 40], [198, 40]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [198, 58, 48], [206, 15.6, 52.4], 8.6, 1.5, 0], ["leg", [190, 58, 47.6], [178, 16.6, 57], 6, 1.6, 0],
      ["leg", [196, 58.6, 21.6], [206, 9, 38.6], 9, 1.4, 0], ["leg", [190, 58.6, 21.4], [168, 15.4, 38], 8, 2, 0],
      ["pushrod", [193, 56, 25], [183, 17, 57], 3.6, 2.2, 0], ["trackrod", [202, 58, 38], [208, 13, 45], 3.4, 1.2, 0],
    ],
    // The pull rod runs from the upper wishbone's outer end down to a rocker low on the gearbox. The upper arm passes
    // through the slot in the pod's tail.
    rear: [
      ["leg", [-152, 53, 47.6], [-114, 20, 48], 4.6, 1.1, 0], ["leg", [-157, 53, 47.6], [-180, 9, 45], 4, 1.1, 0],
      ["leg", [-151, 54, 19.6], [-116, 13, 21], 5, 1.2, 0], ["leg", [-158, 54, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-152, 51, 45], [-138, 11.6, 19], 2.4, 1.5, 0], ["trackrod", [-148, 53, 32], [-112, 11, 33], 2.4, 0.9, 0], ["shaft", [-155, 55, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverOutline }) {
    const parts = [];
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    const upright = (piece, mat, name, z0, z1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: ZF, caps: [mat, mat], stations: range(z0, z1, step).map((z) => ({ s: r3(z), poly: roundPoly(sheet(line(z), t)) })), ...extra }));
    const { a, zb, zt } = SHAPE.tub;
    const tubTop = (x, y) => { const n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };

    // ---- nose ----
    // Its two legs: the box's flanks carry on down to the front wing, a hollow and the thumb between them.
    const legF = curve([[11.4, 277.6], [16, 276.4], [21, 273.4], [25, 270.6], [28.6, 268.4], [32, 262], [36, 252]]), legR = curve([[11.4, 270.4], [16, 265.8], [20, 260], [24, 253], [28, 246], [32, 238], [36, 232]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.noselegN", F: ZF, caps: [RED, RED], stations: range(11.4, 36, 0.9).map((z) => {
      const x1 = legF(z), x0 = legR(z), w = 0.75 + 1.4 * smooth01((z - 20) / 8);
      return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 3.4, nBot: 3.4, N: 40 }).map(([u, v]) => { const x = u + (x0 + x1) / 2; return [x, a(Math.min(x, 262)) + 0.12 + v - w]; })) };
    }) }));
    // Behind each leg a carbon plate runs back under the nose.
    parts.push(...pair(board("chassis", "carbon2", "sculpt.nosepylonN", [[270, 12], [262, 15.6], [253, 20], [232, 18.7], [227.6, 22], [225, 27], [223, 38], [250, 31], [262, 23]], 13.6, 0.8)));
    // A camera pod on a short red stalk at each side of the nose, above the upper wishbone.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.nosecamN", F: YF, caps: ["black", "black"], stations: range(15.4, 28.2, 0.8).map((y) => { const e = Math.min(1, 0.7 + (28.2 - y) * 0.4), t = (y - 15.4) / 12.8; return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 8.4 * e, zb: 51.8 + (1 - e) * 1.4, zt: 55.8 - (1 - e) * 1.4, nTop: 2.6, nBot: 3.2, N: 32 }).map(([u, z]) => [u + 222 - 1.2 * t, z]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.nosecamfootN", F: YF, caps: [RED, RED], stations: range(12, 19.6, 0.8).map((y) => { const e = 1 - 0.55 * smooth01((y - 15) / 4.6); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 7.4 * e, zb: 53.8 - 6 * e, zt: 54.6, nTop: 3, nBot: 2.4, N: 28 }).map(([u, z]) => [u + 220, z]))) }; }) }));
    // The bent pitot tube over the red mast.
    parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.nosepitot", points: [[201.4, 0, 62], [201.4, 0, 75], [202.2, 0, 76], [212, 0, 75.2]], r: 0.26 });
    // The small red ramp ahead of the wheel's top.
    parts.push({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.scuttle", F: XF, caps: [RED, RED], stations: range(111.4, 124.4, 1).map((x) => { const t = (124.4 - x) / 13; return { s: r3(x), poly: roundPoly(superSection({ a: 2 + 3.6 * t, zb: zt(x) - 2, zt: zt(x) - 0.2 + 3.6 * t ** 1.3, nTop: 2.4, nBot: 6, N: 28 })) }; }) });

    // ---- cockpit ----
    // The raised sides: a broad white collar, its flank a black panel, that steps down ahead of the helmet to a low rim.
    const rim = curve([[-12, 72.4], [3, 74], [18, 75.6], [33, 76.5], [44, 76.4], [48.8, 75.2], [52.7, 71.8], [56.7, 69.4], [62.6, 68.6], [82, 68.8], [98, 69.4], [112, 70]]);
    const low = curve([[-13, 72], [4, 71], [13, 69.8], [33, 68.6], [53, 67.2], [70, 66.4], [112, 68.4]]);
    const outer = curve([[-12, 27.4], [4, 28.6], [20, 29.6], [44, 29.8], [54, 30], [70, 30.6], [92, 30.2], [106, 25.6], [112, 23.4]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: WHITE, name: "sculpt.collarN", F: XF, caps: [WHITE, WHITE], stations: [...range(-6, 40, 2), ...range(41, 62, 0.75), ...range(63, 109, 2)].map((x) => {
      const w = SHAPE.well.w(Math.max(24, x)) + 0.2, base = zt(x) - 3, out = outer(x), z = Math.max(rim(x), tubTop(x, Math.min(w, a(x) - 1)) + 0.5), l = Math.min(low(x), z - 0.4), h = z - base, k = smooth01((z - l) / 6);
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w, base + 0.7 * h], [w + 0.5, z - 0.5], [w + 1.8, z], [w + 0.6 * (out - w), z - 0.1 - 0.5 * k], [out - 1.6 * k - 0.6, z - 0.5 - 0.7 * k], [out - 0.5 * k, z - 0.35 * (z - l) - 0.5], [out, l]], 5))) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.collarpanelN", F: XF, caps: [BLACK, BLACK], stations: [...range(-6, 40, 2), ...range(41, 62, 0.75), ...range(63, 109, 2)].map((x) => {
      const z = rim(x), l = low(x), out = outer(x), k = smooth01((z - l) / 6), top = z - 0.6 - 0.9 * k;
      return { s: r3(x), poly: roundPoly(sheet([[out + 0.2, l - 1], [out + 0.12 - 0.2 * k, l + 0.4 * (top - l)], [out - 0.7 * k, l + 0.75 * (top - l)], [out - 1.3 * k, top]], 0.5)) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.rimpadN", F: XF, caps: ["black", "black"], stations: range(24, 100, 1.5).map((x) => { const w = SHAPE.well.w(x) + 0.1, z = rim(x) - 0.9; return { s: r3(x), poly: roundPoly(ccw(rounded4(w, (z + 56) / 2, 1.4, z - 56, 0.6))) }; }) }));
    // The pad on the hump's face.
    parts.push({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.humppad", F: XF, caps: ["pad", "pad"], stations: [[30, 1], [32.4, 1], [33.2, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 8.4 * k, zb: 58, zt: 56 + 18.6 * k, nTop: 2.6, nBot: 5, N: 36 })) })) });

    // ---- airbox ----
    // The camera's broad foot, the thin blades behind it, and the posts under the mouth.
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcambase", F: ZF, caps: ["black", "black"], stations: [[101.6, 13, -4, 21.6, 3.4], [103.2, 13, -2, 21, 2.6], [105, 13, 2, 20, 1.9], [110, 13, 4, 19, 1.6]].map(([z, , x0, x1, v]) => ({ s: z, poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -v, zt: v, nTop: 2.6, nBot: 2.6, N: 32 }).map(([q, w]) => [q + (x0 + x1) / 2, w])) })) });
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcambladeN", F: YF, caps: ["black", "black"], stations: range(0.2, 12.8, 1.05).map((y) => { const t = y / 12.8; return { s: r3(y), poly: roundPoly(ccw([[5 - 7 * t, 102.4 - 0.4 * t], [4.4 - 7 * t, 102.8 - 0.4 * t], [-6 - 4 * t, 101.4 - 0.4 * t], [-6 - 4 * t, 101 - 0.4 * t]])) }; }) }));
    for (const y of [-3.6, 3.6]) parts.push({ kind: "shape", piece: "chassis", mat: "black", name: "sculpt.tcamfin", F: YF, outline: ccw([[13, 112], [14, 116], [11.6, 116.4], [9, 112]]), s0: y - 0.4, s1: y + 0.4, bevel: 0.1 });
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: WHITE, name: "sculpt.postN", F: ZF, caps: [WHITE, WHITE], stations: [[78, 19.6, 6.8, 1.3], [81, 19.2, 6.8, 1], [86, 18.6, 6.6, 1], [90, 18.2, 6.4, 1.3]].map(([z, x, y, k]) => ({ s: z, poly: roundPoly(rounded4(x, y, 3.2 * k, 1.3 * k, 0.6 * k)) })) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: WHITE, name: "sculpt.post", F: ZF, caps: [WHITE, WHITE], stations: [[78, 19.6, 1.3], [81, 19.4, 1], [86, 19, 1], [90, 18.6, 1.2]].map(([z, x, k]) => ({ s: z, poly: roundPoly(rounded4(x, 0, 3 * k, 1 * k, 0.45 * k)) })) });
    // The Italian colours round the mouth: a green band at the lip, a thin red one behind it.
    const A = SHAPE.airbox, egg = (x, off) => superSection({ a: A.a(x) + off, zb: A.zb(x) - off, zt: A.zt(x) + off, nTop: A.n[0], nBot: A.n[1], N: 56 }).map(([y, z]) => [y * (1 + (A.wedge * (z - A.zc)) / (A.zt(x) - A.zc)), z]);
    const hoopBand = (mat, name, x0, x1) => parts.push({ kind: "sweep", piece: "chassis", mat, name, F: XF, caps: ["open", "open"], stations: range(x0, x1, 0.7).map((x) => { const o = egg(x, 0.07), i = egg(x, -0.35); return { s: r3(x), poly: roundPoly([...o, o[0], i[0], ...[...i].reverse()]) }; }) });
    hoopBand("paintgreen", "sculpt.airbandgreen", 19, 21.8);
    hoopBand(RED, "sculpt.airbandred", 14.8, 16.9);
    // The small black wings at the box's sides: a rounded nose, a sharp swept tail.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.airwingN", F: YF, caps: ["black", "carbon2"], stations: range(7.6, 20.6, 1).map((y) => { const t = (y - 7.6) / 13, x1 = 14.6 - 8.4 * t, x0 = -5.4 - 2 * t, h = 2.6 - 0.8 * t, zc = 91.6 + 0.2 * t; return { s: r3(y), poly: roundPoly(ccw(spline([[x0, zc - 0.5], [x0 + 0.5 * (x1 - x0), zc - h * 0.9], [x1 - 2.4, zc - h * 0.7], [x1, zc + 0.2], [x1 - 2.6, zc + h], [x0 + 0.45 * (x1 - x0), zc + h * 0.7], [x0, zc - 0.1]], 5))) }; }) }));

    // The front brakes' round scoops, open to the front between the wheel and the nose.
    const scoop = (x, d) => { const t = (212 - x) / 14, yc = 48.6 + 11 * t * t + 1.5 * t, h = 8 - 1.6 * t - d, w = 5.4 - 1.4 * t - d; return spline(range(0, 330, 30).map((a) => { const r = (a * Math.PI) / 180, c = Math.cos(r), q = Math.sin(r); return [yc + w * Math.sign(c) * Math.abs(c) ** 0.8, 34.6 + h * Math.sign(q) * Math.abs(q) ** 0.8]; }), 3); };
    parts.push(...both({ kind: "sweep", piece: "frontN", mat: "carbon", name: "frontN.scoop", F: XF, caps: ["open", "open"], stations: range(198, 212, 1).map((x) => { const o = scoop(x, 0), i = scoop(x, 0.45); return { s: r3(x), poly: roundPoly([...o, o[0], i[0], ...[...i].reverse()]) }; }) }),
      ...both({ kind: "sweep", piece: "frontN", mat: "void", name: "frontN.scoopbore", F: XF, caps: ["void", "void"], stations: [198.4, 200, 202, 204, 206].map((x) => ({ s: x, poly: roundPoly(scoop(x, 0.5)) })) }));

    // ---- sidepods ----
    // Ten louvres in a row on each pod's inner shoulder, beside the panel.
    const shoulder = (x, y) => { const o = podOutline(x); let z = 0; for (let i = 0; i < o.length; i++) { const p = o[i], q = o[(i + 1) % o.length]; if ((p[0] - y) * (q[0] - y) <= 0 && p[0] !== q[0]) z = Math.max(z, p[1] + ((q[1] - p[1]) * (y - p[0])) / (q[0] - p[0])); } return z; };
    for (let i = 0; i < 10; i++) { const x = 44 - 3.8 * i, line = (dx, off) => range(0, 1, 0.25).map((t) => { const y = 33.4 + 3.4 * t; return [r3(x + dx - 1.4 * t), r3(y), r3(shoulder(x + dx, y) + off)]; }); parts.push(...both({ kind: "tube", piece: "podN", mat: RED, name: "podN.gill", points: line(0, -0.1), r: 0.7 }), ...both({ kind: "tube", piece: "podN", mat: "void", name: "podN.gillslit", points: line(-0.9, 0), r: 0.36 })); }
    // The shelf that runs forward from the inlet's upper lip to the deflector.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: RED, name: "podN.shelf", F: YF, caps: [RED, RED], stations: range(34, 70.6, 1.22).map((y) => { const t = (y - 34) / 36.6, x1 = 70 + 16 * t ** 1.2, x0 = 60, z = 67.6 - 2.6 * t; return { s: r3(y), poly: roundPoly(ccw([[x0, z - 4 + 2.6 * t], [x1 - 0.6, z - 1.1 + 0.3 * t], [x1, z - 0.4], [x1 - 0.8, z + 0.2], [x0 + 3, z + 0.1], [x0, z - 0.4]])) }; }) }));
    // The pod's black foot under the white line, from the floor up to the flank; it carries the partners' names.
    const foot = (x) => podOutline(Math.min(Math.max(x, -147), 63))[0];
    const under = curve([[-147, 24], [-120, 33], [-90, 41], [-60, 49.6], [-30, 57.6], [0, 63], [30, 64], [50, 62], [66, 57]]);
    strip("chassis", BLACK, "sculpt.podfootN", -147, 66, 1.5, (x) => { const [y, z] = foot(x), top = z + 0.5; return range(0, 1, 0.125).map((t) => [under(x) + (y - 0.4 - under(x)) * t ** 0.7, 10.4 + (top - 10.4) * t]); }, 0.7);
    // The slot in the tail that the upper wishbone passes through, under a small lip.
    const slot = (z) => { const o = podOutline(-122); let y = 0; for (let i = 1; i < 40; i++) if ((o[i - 1][1] - z) * (o[i][1] - z) <= 0) y = Math.max(y, o[i][0]); return y; };
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.slot", F: XF, caps: ["void", "void"], stations: range(-138, -115, 1.5).map((x) => { const t = (x + 138) / 23, k = 0.2 + 1.9 * Math.sqrt(1 - t ** 3), y = slot(47) - 1.2 - 0.18 * (-115 - x); return { s: r3(x), poly: roundPoly(rounded4(y, 46.6 + 1.2 * t, 6, 2 * k, 0.9 * Math.min(1, k))) }; }) }));
    // The dark opening at the tail round the tailpipe.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.tailopen", F: XF, caps: ["void", "void"], stations: [-149.4, -148.8].map((x) => { const p = podOutline(-149), cy = 16, cz = 46; return { s: x, poly: roundPoly(p.map(([y, z]) => [Math.max(0.2, y - 1 * Math.sign(y - cy) * Math.min(1, Math.abs(y - cy) / 6)), z - 1 * Math.min(1, Math.max(-1, (z - cz) / 5))])) }; }) }));

    // ---- deflectors and boards ----
    // The tall red deflector ahead of the pod, joined to the shelf at its top, on a black foot that turns in to the floor.
    const front = curve([[10.6, 83.4], [28, 83.6], [50, 82.4], [60, 82.6], [65, 85.6]]), rear = curve([[10.6, 66], [14, 65], [25, 67.4], [65, 67.6]]);
    const at = (x, z) => { const u = (84 - x) / 17, out = 66.4 + 4.6 * u, k = smooth01((z - 9) / 18); return (58 + 6 * u) * (1 - k) + out * k; };
    const vane = (z) => range(0, 1, 0.1).map((q) => { const x = rear(z) + (front(z) - rear(z)) * q; return [x, at(x, z)]; });
    const edge = (x) => 28.2 - (84 - x) * 0.17;
    upright("chassis", RED, "podN.vane", 25.2, 65, 0.8, vane, 0.9, { label: "winglet" });
    upright("chassis", "carbon2", "podN.vanefoot", 10.6, 25.2, 0.85, vane, 0.9, { label: "winglet" });
    strip("chassis", WHITE, "podN.vaneline", 67.8, 83.4, 1.2, (x) => [[at(x, edge(x) - 1.8), edge(x) - 1.8], [at(x, edge(x) - 0.2), edge(x) - 0.2]], 1.06, { label: "winglet" });
    // The strut between the deflector and the pod's flank.
    parts.push(...both({ kind: "tube", piece: "chassis", mat: RED, name: "podN.vanestrut", label: "winglet", points: [[66, 58, 46], [71, 64, 47], [76, 69, 47]], r: 0.9 }));
    // The white bargeboard: tall at the front, swept out to the floor's edge, cut away along its top.
    const bRear = curve([[10.6, 83], [22.6, 83], [27, 84], [31, 86], [34.6, 89.4], [36.8, 93]]), bFront = curve([[10.6, 107], [13, 105.6], [17, 102.6], [25, 99.8], [31, 98.9], [36.8, 98.2]]);
    const bAt = (x) => 51.4 - 27 * ((x - 83) / 23) ** 0.86;
    upright("chassis", WHITE, "sculpt.bargeboardN", 12.6, 36.8, 0.8, (z) => range(0, 1, 0.1).map((q) => { const x = bRear(z) + (bFront(z) - bRear(z)) * q; return [x, bAt(Math.max(83, x))]; }), 0.8);
    upright("chassis", "paintgreen", "sculpt.bargelineN", 13.8, 14.8, 0.5, (z) => range(0, 1, 0.1).map((q) => { const x = bRear(z) + (bFront(z) - bRear(z)) * q; return [x, bAt(Math.max(83, x))]; }), 0.96);
    upright("chassis", RED, "sculpt.bargelineN", 10.8, 12.6, 0.6, (z) => range(0, 1, 0.1).map((q) => { const x = bRear(z) + (bFront(z) - bRear(z)) * q; return [x, bAt(Math.max(83, x))]; }), 0.96);
    // The splitter's upright ends, and the tub's underside: bare carbon down to it.
    parts.push(...pair(board("chassis", "carbon2", "sculpt.splitterN", [[146, 5], [161, 4.6], [156.6, 15.8], [148.8, 16.4], [146.6, 12.6]], 12, 0.8)));
    parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bib", F: XF, caps: ["carbon2", "carbon2"], stations: range(-40, 122, 3).map((x) => { const f = smooth01((x - 84) / 38), w = 24 - 9 * f; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: 5.4, zt: zb(Math.min(x, 118)) + 2.4, nTop: 7, nBot: 7, N: 32 })) }; }) });
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
export const sculpt = (CAR) => body.sculpt(CAR);
