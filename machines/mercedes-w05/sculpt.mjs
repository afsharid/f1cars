// The W05 Hybrid's sculpted bodywork for the 3D view: a nose that falls to a low, wide tip standing on two legs over the
// front wing, a rounded airbox on two thin posts with a cooling inlet at each shoulder, sidepods whose flanks are cut away
// to the floor, and a cover that carries a thin fin and closes round the single tailpipe. Its shape was measured from
// photographs: the cameras of eight were solved together from the wheels, the rules' sizes and points seen in several of
// them, and the outlines below were read on the car's own planes or triangulated between views (Paris, Essen, Malaysia,
// Poznan and London show cars; the Chinese and United States Grands Prix of 2014; the gallery and sources.md). The
// builders are the ones the 2004-13 cars use (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 197, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const SILVER = "silver", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
// The fin's top edge, a straight fall from the airbox's height to the tail; the cover's own crest runs lower.
const finTop = curve([[-152, 63.4], [-101, 82.6], [-55, 101.4], [-46, 103.2], [-24, 103.6]]);
export const SHAPE = {
  tip: 281,
  cockpit: 29,
  mats: { body: SILVER, airbox: SILVER, cover: SILVER, mirror: SILVER, stay: SILVER, pod: SILVER, duct: "black", mast: SILVER, hoop: "black", belt: "beltblue" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 28], [0, 28], [30, 28], [60, 27.4], [80, 26.4], [95, 24.9], [120, 21.6], [153, 18.9], [175, 17.2], [204, 14.9], [225, 13.9], [247, 14.1], [262, 14.7], [272, 14.9], [278, 14.9], [280.2, 14.6], [281, 14]]),
    zb: curve([[-40, 24], [40, 24.4], [93, 25.6], [109, 27], [133, 30.4], [155, 33.4], [185, 33.6], [205, 33], [223, 31.8], [240, 29.8], [256, 29.4], [270, 30.6], [278, 30.8], [281, 30.8]]),
    zt: curve([[-40, 60], [0, 61.6], [40, 62.2], [70, 62.4], [90, 63.4], [100, 64.8], [115, 66], [136, 66.8], [158, 66.6], [175, 65.8], [187, 64.6], [197, 62.8], [206, 60.8], [215, 58], [226, 53.8], [243, 47], [250, 44.2], [261, 40.4], [270, 37.4], [276, 35], [279.4, 33.4], [281, 32.2]]),
  },
  nTop: curve([[-40, 5], [60, 5], [120, 6], [200, 6], [250, 5], [281, 5]]),
  nBot: curve([[-40, 7], [90, 7], [140, 7], [205, 6], [262, 5], [281, 5]]),
  taper: curve([[-40, 0.04], [70, 0.06], [120, 0.1], [180, 0.08], [240, 0.05], [281, 0.02]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 34, x0: 20, x1: 104, w: curve([[20, 15], [30, 17], [50, 17.4], [80, 17.2], [92, 16.6], [98, 14.6], [102, 11], [104, 7]]) },
  screen: [104, 123, 3],
  pitot: [193, 0.4],
  aerials: [[166, 13], [134, 13]],
  // The black arch behind the helmet.
  hoop: [[-8, 18, 56, 80.6, 2.4], [0, 17.6, 56, 81.8, 2.4], [12, 17, 56, 82.8, 2.3], [22, 16.2, 56, 83.4, 2.3], [27, 15, 57, 83, 2.3], [29.4, 13, 59, 81, 2.3]],
  // The box: round-topped, flat below, on two thin posts.
  airbox: {
    front: 18, rear: -8, zc: 95.2, lip: 0.9, n: [2.1, 4.4], neckN: 3.2, wedge: -0.12,
    a: curve([[-8, 9.4], [0, 8.6], [10, 7.9], [18, 7.6]]),
    zb: curve([[-8, 86.4], [2, 87.6], [18, 89.2]]),
    zt: curve([[-8, 104.2], [4, 104], [12, 103.8], [18, 103.2]]),
    neck: [[76, -9, 0, 9], [81, -9, -3, 7], [88, -9, -4, 7]],
  },
  tcam: { x: 4, z: 111.6, half: 12.6, chord: 26, mat: "black", foot: 103.4 },
  mirror: { x: 87, y0: 32, y1: 46, z: 75.6, h: 6, d: 10, sweep: 0.5, stay: [[[93, 29.4, 60.6], [88, 32.6, 73.8], 5, 0.9]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 61, rear: -98, roll: { length: 13, share: 0.3, rise: 0.4 },
    lean: (x, y) => smooth01((x - 30) / 31) * 3 * smooth01((44 - y) / 20),
    inner: curve([[-98, 12], [-60, 15], [20, 24], [61, 25]]),
    yf: curve([[61, 45], [50, 49], [35, 54], [10, 59], [-15, 57], [-35, 51], [-55, 42], [-70, 35], [-80, 30], [-98, 24]]),
    ym: curve([[61, 60], [50, 63.6], [35, 67], [10, 68.4], [-10, 64.6], [-30, 58.4], [-52, 49.4], [-70, 41.4], [-85, 35], [-98, 29.6]]),
    yu: curve([[61, 67], [51, 71.6], [35, 73.2], [20, 73], [7, 71.4], [-11, 66.6], [-29, 60.4], [-52, 51.6], [-70, 44], [-84, 37.6], [-98, 32.4]]),
    yo: curve([[61, 67.2], [51, 71.8], [35, 73.4], [20, 73.2], [7, 71.6], [-11, 66.8], [-29, 60.6], [-52, 51.8], [-70, 44.2], [-84, 37.8], [-98, 32.6]]),
    zb: curve([[61, 23], [50, 21], [35, 18.6], [20, 17.8], [-14, 17.8], [-46, 18.4], [-58, 20], [-68, 26], [-76, 35], [-86, 36.6], [-98, 37]]),
    ze: curve([[61, 52], [50, 53.4], [30, 52.6], [0, 48.6], [-30, 44], [-60, 41.8], [-80, 41.4], [-98, 41.4]]),
    my: curve([[61, 0.66], [0, 0.66], [-30, 0.68], [-60, 0.66], [-98, 0.5]]),
    mz: curve([[61, 0.5], [-10, 0.4], [-40, 0.3], [-98, 0.4]]),
    zm: curve([[61, 63.4], [48, 65], [36, 64.6], [12, 60], [-13, 55], [-43, 51.4], [-67, 48.6], [-98, 46.8]]),
    ys: curve([[61, 28], [40, 30], [4, 31], [-27, 30], [-50, 28], [-67, 26], [-85, 23.4], [-98, 21]]),
    zs: curve([[61, 65], [48, 66], [36, 66], [4, 65.6], [-20, 63.6], [-40, 60.6], [-60, 57.4], [-80, 54], [-98, 51.4]]),
  },
  mouth: { y0: 27.4, y1: 59.6, z0: 37, z1: 58.6, n: 3.4, slant: 0, wedge: 0.4, depth: 3, duct: [[-34, 0.5], [-22, 0.62], [-10, 0.76], [-3, 0.92], [0, 1]] },
  floorstay: 40,
  bayLow: 7,
  radiator: { at: [-26, 13.5], y: [33, 53] },
  // The engine cover: seams on the pods' tops, broad shoulders, a waist, and a crest that sweeps down to the tail.
  cover: {
    rear: -150, front: 4,
    ys: curve([[4, 31], [-27, 30], [-50, 28], [-67, 26], [-85, 23.4], [-98, 21], [-110, 18.6], [-122, 14.8], [-136, 10], [-150, 6.8]]),
    zs: curve([[4, 65], [-20, 62.8], [-40, 60], [-60, 56.8], [-80, 53.4], [-94, 50.6], [-100, 48.4], [-120, 47.6], [-150, 46]]),
    ysh: curve([[4, 23.4], [-20, 21.6], [-50, 18.8], [-80, 16.4], [-104, 14], [-125, 9.4], [-150, 6]]),
    zsh: curve([[4, 73], [-19, 70.6], [-48, 66.4], [-77, 62.6], [-104, 57.4], [-125, 53], [-150, 50.4]]),
    yn: curve([[4, 12], [-20, 11.2], [-50, 9.8], [-80, 7.4], [-110, 4.4], [-130, 3.6], [-150, 3.4]]),
    zn: curve([[4, 78], [-6, 81], [-20, 82], [-50, 80], [-77, 74], [-101, 66], [-120, 60], [-150, 53.4]]),
    yt: curve([[4, 9], [-6, 9], [-20, 8.6], [-40, 7], [-60, 5.6], [-90, 4], [-120, 3], [-150, 2.6]]),
    zt: curve([[4, 79], [-3, 82], [-7.4, 103.4], [-24, 103.2], [-36, 101.8], [-56, 95.7], [-77, 88.2], [-101, 76.8], [-114, 71], [-135, 62.4], [-150, 57]]),
  },
  boards: [
    // The tall board ahead of the pod: silver above, bare carbon below, its foot standing further in than its head.
    { mat: SILVER, name: "podN.vane", x: [64, 83], y: (x, t) => 68 + 0.02 * (x - 64) + 5.4 * smooth01((t - 0.2) / 0.62), z0: curve([[64, 25.4], [83, 28.6]]), z1: curve([[64, 65.6], [83, 66.6]]), t: 0.8, label: "winglet" },
    { mat: "carbon2", name: "podN.vanefoot", x: [63, 86], y: (x, t) => 68 - 1.6 * Math.sin(Math.PI * t), z0: curve([[63, 10.6], [86, 9]]), z1: curve([[63, 25.4], [83, 28.6], [86, 29]]), t: 0.8, label: "winglet" },
    // The three-cornered board beside the tub, silver on its upper part.
    { mat: SILVER, name: "sculpt.bargeboardN", x: [67, 94], y: curve([[67, 36], [80, 33.6], [94, 32.4]]), z0: curve([[67, 22.6], [94, 25.6]]), z1: curve([[67, 23.2], [76, 27.4], [86, 34.4], [94, 39]]), t: 0.8 },
    { mat: "carbon2", name: "sculpt.bargewingN", x: [64, 94], y: curve([[64, 40], [80, 33.6], [94, 32]]), z0: curve([[64, 10.6], [94, 10.6]]), z1: curve([[64, 22], [67, 22.6], [94, 25.6]]), t: 0.8 },
    { mat: "carbon2", name: "sculpt.turningvaneN", x: [150, 182], y: curve([[150, 13], [182, 11]]), z0: curve([[150, 15], [182, 18]]), z1: curve([[150, 35], [182, 35]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [198, 58, 46.8], [203, 14.6, 50.4], 9, 1.4, 0], ["leg", [192, 57, 47], [156.5, 18.4, 50.6], 7, 1.5, 0],
      ["leg", [198, 58.6, 21.6], [206, 9, 34.6], 9, 1.4, 0], ["leg", [192, 58.6, 21.4], [164, 13, 34.6], 7, 1.3, 0],
      ["pushrod", [195, 56, 25], [178, 16.4, 57], 3.4, 2, 0], ["trackrod", [204, 58, 30], [210, 10, 38.6], 3.4, 1.1, 0],
    ],
    // The pull rod runs from the upper wishbone's outer end down to a rocker low on the gearbox.
    rear: [
      ["leg", [-152, 53, 48], [-106, 17, 48.6], 4.6, 1.1, 0], ["leg", [-157, 53, 48], [-180, 9, 44], 4, 1.1, 0],
      ["leg", [-151, 54, 19.6], [-116, 13, 21], 5, 1.2, 0], ["leg", [-158, 54, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-152, 51, 45], [-138, 11.6, 19], 2.4, 1.5, 0], ["trackrod", [-148, 53, 32], [-112, 11, 34], 2.4, 0.9, 0], ["shaft", [-155, 55, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop }) {
    const parts = [];
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    const { a, zb, zt } = SHAPE.tub;
    const tubTop = (x, y) => { const n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };
    // The nose's two legs: its flanks carry on down to the front wing, a hollow between them.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.noselegN", F: ZF, caps: [SILVER, SILVER], stations: range(12.4, 33, 0.8).map((z) => {
      const t = (z - 12.4) / 24.6, x1 = 281.4 - 0.6 * t - 7 * smooth01((z - 28.5) / 4.5), x0 = 262 - 34 * t ** 1.4, y = 16.1 - 1.1 * t, w = 0.6 + 2.6 * smooth01((z - 23) / 10) ** 2;
      return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 3.4, nBot: 3.4, N: 36 }).map(([u, v]) => [u + (x0 + x1) / 2, v + y - w])) };
    }) }));
    // The small inlet in the nose's tip, under its lip.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.noseinlet", F: XF, caps: ["void", "void"], stations: [[274, 1], [281, 0.95], [281.6, 0.8]].map(([x, k]) => ({ s: x, poly: roundPoly(ccw(rounded4(0, 31.4, 8 * k, 2 * k, 0.95 * k))) })) });
    // The camera pods on their arms beside the nose.

    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.nosecamN", F: YF, caps: ["carbon2", "carbon2"], stations: range(17.6, 26, 0.7).map((y) => { const e = Math.min(1, 0.7 + (26 - y) * 0.4); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 9 * e, zb: 47.2 + (1 - e) * 1.2, zt: 51.2 - (1 - e) * 1.2, nTop: 3.4, nBot: 3.4, N: 32 }).map(([u, z]) => [u + 235, z]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.nosearmN", F: YF, caps: [SILVER, SILVER], stations: range(8, 18.4, 0.65).map((y) => { const t = (y - 8) / 10.4, x = 233 + 2 * t, z0 = zt(x) - 1.6, h = 1.2 + 3.4 * smooth01(t * 1.2); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 7.4 + 1.8 * t, zb: z0 * (1 - t) + 47 * t - 0.6, zt: Math.max(z0, z0 * (1 - t) + 47 * t) + h, nTop: 2.2, nBot: 3, N: 32 }).map(([u, z]) => [u + x, z]))) }; }) }));

    // The upright fin on the nose with its two pitot tubes, and the low clear screen ahead of the cockpit.
    parts.push({ kind: "shape", piece: "chassis", mat: SILVER, name: "sculpt.nosefin", F: YF, outline: ccw([[201.6, 60], [197, 68], [194.4, 77.4], [187, 77.8], [186.4, 63]]), s0: -0.55, s1: 0.55, bevel: 0.3 });
    parts.push({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.nosefinfoot", F: XF, caps: [SILVER, SILVER], stations: range(184, 207, 1).map((x) => { const t = (x - 184) / 23, k = Math.sin(Math.PI * Math.min(0.97, Math.max(0.04, t))) ** 0.6; return { s: r3(x), poly: roundPoly(superSection({ a: 2.6 * k, zb: zt(x) - 1, zt: zt(x) + 1.6 * k, nTop: 2, nBot: 3, N: 24 })) }; }) });
    for (const [z, x] of [[75, 195.4], [68.4, 197.6]]) parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.nosepitot", points: [[x - 1, 0, z], [x + 7, 0, z - 0.6]], r: 0.24 });
    // The cockpit's raised sides: black padding inside, the silver skin outside it running back into the engine cover.
    const rim = curve([[-20, 70.6], [-8, 73], [8, 74], [23, 74.4], [36, 74], [42, 72.8], [48, 69.6], [53, 65], [57, 63], [66, 62.4]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.rimpadN", F: XF, caps: ["black", "black"], stations: range(6, 62, 1.5).map((x) => { const w = Math.max(15.6, SHAPE.well.w(Math.max(x, 28)) - 0.6), z = rim(x) + 0.7 * smooth01((60 - x) / 10); return { s: r3(x), poly: roundPoly(ccw(rounded4((w + 26.2) / 2, (z + zt(x) - 4) / 2, 26.2 - w, z - zt(x) + 4, 1.5))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.collarN", F: XF, caps: [SILVER, SILVER], stations: range(-18, 66, 1.5).map((x) => {
      const w = 25.4, ahead = smooth01((x - 46) / 14), base = zt(x) - 2, out = 31.4 * (1 - ahead) + (a(x) - 0.6) * ahead;
      const low = Math.min(base, podTop(Math.min(x, 60), Math.max(out, 31)) - 0.5) * (1 - ahead) + (tubTop(x, Math.min(out, a(x) - 1)) - 0.6) * ahead;
      const z = Math.max(rim(x), base + 0.6), h = z - base, sink = 7 * smooth01((0 - x) / 18) + 3 * smooth01((x - 52) / 12), g = Math.min(2, (out - w) * 0.4);
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w + 0.1, base + 0.7 * h], [w + 0.4 * g, z - 0.04 * h], [w + g, z - 0.3], [w + g + 0.4 * (out - w - g), low + 0.76 * (z - low)], [w + g + 0.72 * (out - w - g), low + 0.4 * (z - low)], [out, low]], 6).map(([y, q]) => [y, q - sink]))) };
    }) }));
    // The airbox's two front posts, and the cooling inlets that hug its shoulders and run back into the cover.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.postN", F: ZF, caps: ["black", "black"], stations: [[78, 11, 7.6, 1.2], [82, 12, 7.2, 1], [87, 13, 6.8, 1], [90, 13.4, 6.6, 1.2]].map(([z, x, y, k]) => ({ s: z, poly: roundPoly(rounded4(x, y, 3.8 * k, 1.1 * k, 0.5 * k)) })) }));
    const ear = (x, k) => { const t = smooth01((5 - x) / 44), h = 1 - 0.75 * t; return superSection({ a: (3.6 - 1.2 * t) * k, zb: 99.4 - 5.6 * k * h, zt: 99.4 + 5.4 * k * h, nTop: 2.2, nBot: 2.6, N: 36 }).map(([y, z]) => [y + 8.2 - 2.4 * t - 0.06 * (z - 99.4) * Math.max(0, z - 99.4), z - 3 * t]); };
    parts.push(...both({ kind: "sweep", piece: "cover", mat: SILVER, name: "cover.earN", F: XF, caps: [SILVER, SILVER], stations: [...range(-38, 4, 1.5), 4.8].map((x) => ({ s: r3(x), poly: roundPoly(ear(x, x > 4.4 ? 0.96 : 1)) })) }));
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "void", name: "cover.earmouthN", F: XF, caps: ["void", "void"], stations: [3, 5].map((x) => ({ s: x, poly: roundPoly(ear(4, 0.74)) })) }));
    // The dark outlet blister on each flank of the cover.
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "carbon2", name: "cover.blisterN", F: XF, caps: ["carbon2", "carbon2"], stations: range(-30, -9, 1).map((x) => { const t = (x + 30) / 21, k = Math.sin(Math.PI * Math.min(0.985, Math.max(0.02, t ** 1.5))) ** 0.6; return { s: r3(x), poly: roundPoly(superSection({ a: 2.4 * k, zb: 88 - 2.8 * k + 1.4 * t, zt: 88 + 2.6 * k + 1.4 * t, nTop: 2.2, nBot: 2.2, N: 28 }).map(([y, z]) => [y + 10.6 - 0.6 * (1 - t), z])) }; }) }));
    // The fin on the cover's spine, and the two small dark outlets beside it.
    parts.push({ kind: "sweep", piece: "cover", mat: "fin", name: "cover.fin", F: XF, caps: ["fin", "fin"], stations: range(-151.6, -30, 1.6).map((x) => { const z0 = SHAPE.cover.zt(x) - 1.4, z1 = Math.max(finTop(x), z0 + 0.8); return { s: r3(x), poly: roundPoly(ccw([[0.35, z0], [0.3, z1 - 0.2], [0, z1], [-0.3, z1 - 0.2], [-0.35, z0]])) }; }) });
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "void", name: "cover.outletN", F: XF, caps: ["void", "void"], stations: range(-114, -101, 1).map((x) => { const z = SHAPE.cover.zt(x), t = (x + 114) / 13, h = 2.6 * Math.sin(Math.PI * (0.1 + 0.8 * t)) ** 0.5; return { s: r3(x), poly: roundPoly(ccw([[0.6, z + 0.12], [2.4, z - 0.3], [3.7, z - h], [3.3, z - h - 0.3], [0.6, z - 0.8]])) }; }) }));
    // Two smooth bulges a side over the suspension, one on the cover's flank, one on the pod's tail.
    const bump = (piece, name, x0, x1, y, z, ry, rz) => parts.push(...both({ kind: "sweep", piece, mat: SILVER, name, F: XF, caps: [SILVER, SILVER], stations: range(x0, x1, 1.2).map((x) => { const t = (x - x0) / (x1 - x0), k = Math.max(0.05, Math.sin(Math.PI * Math.min(0.99, Math.max(0.01, t ** 0.8)))) ** 0.6; return { s: r3(x), poly: roundPoly(superSection({ a: ry * k, zb: z(x) - rz * k, zt: z(x) + rz * k, nTop: 2, nBot: 2, N: 32 }).map(([u, v]) => [u + y(x), v])) }; }) }));
    bump("cover", "cover.bulgeN", -98, -68, curve([[-98, 9.6], [-68, 12.6]]), curve([[-98, 60.4], [-68, 65]]), 5, 4.6);
    bump("podN", "podN.bulgeN", -96, -66, curve([[-96, 23.4], [-66, 27.6]]), curve([[-96, 47], [-66, 49.6]]), 5, 5);
    // The horizontal lip from the board's head to the pod, its two small fences, and the plate under the mirror.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: SILVER, name: "podN.vanestay", label: "winglet", F: YF, caps: [SILVER, SILVER], stations: range(56, 74, 1).map((y) => { const t = (y - 56) / 18; return { s: r3(y), poly: roundPoly(ccw(rounded4(73.6 - 1.4 * (1 - t), 66.2 - 0.9 * (1 - t) ** 2, 14 - 4 * (1 - t), 0.9, 0.4))) }; }) }));
    for (const y of [46, 53]) parts.push(...pair({ ...board("podN", SILVER, "podN.fence", [[52, 64], [60, 63.6], [58, 70], [54.6, 70.4]], y, 0.5), label: "winglet" }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.sidebladeN", F: YF, caps: [SILVER, SILVER], stations: range(24, 37, 1.3).map((y) => { const t = (y - 24) / 13; return { s: r3(y), poly: roundPoly(ccw(rounded4(83 - 3 * t, 60.2, 15 - 7 * t, 0.8, 0.35))) }; }) }));
    parts.push(...both({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.boardstayN", points: [[97, 23.4, 33.4], [93, 32.4, 32.6]], r: 0.35 }));
    // The pod's black foot, from the floor's edge up to the flank, and the dark panel that closes its tail.
    strip("chassis", "carbon2", "sculpt.podfootN", -76, 70, 1.5, (x) => {
      const p = podOutline(Math.min(Math.max(x, -66), 61)), out = curve([[-76, 41], [-60, 50], [-40, 58], [-10, 66], [20, 68], [50, 66], [70, 63]])(x);
      const inn = p[0][0] - 0.6, top = p[0][1] + 1 - 9 * smooth01((x - 60) / 9);
      return range(0, 1, 0.125).map((t) => [out + (inn - out) * t ** 0.8, 10.4 + (top - 10.4) * t ** 2]);
    }, 0.7);
    strip("podN", "carbon2", "podN.tailpanel", -98, -50, 1.5, (x) => {
      const y1 = SHAPE.pod.yo(x) - 0.9, z1 = SHAPE.pod.ze(x);
      return range(0, 1, 0.125).map((t) => [y1 - 9 * (1 - t) ** 1.7, 11 + (z1 - 11) * t]);
    }, 0.7);
    // The tub's underside: bare carbon down to the splitter.
    parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bib", F: XF, caps: ["carbon2", "carbon2"], stations: range(-40, 146, 4).map((x) => { const f = smooth01((x - 90) / 56), w = 22 - 9 * f, zl = 5.4 + 13 * f; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: zl, zt: zb(x) + 1.6, nTop: 7, nBot: 7, N: 32 })) }; }) });
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
export const sculpt = (CAR) => body.sculpt(CAR);
