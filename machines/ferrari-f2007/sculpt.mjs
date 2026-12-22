// The F2007's sculpted bodywork for the 3D view: the wide flat nose, the vanes ahead of the pods, the winglets and horns, and
// the tall sail of an engine cover. Its shape was measured from photographs of 2007: the cameras of eight were solved
// together from the wheels, the car's published sizes and points seen in several of them, and the outlines below were read
// on the car's own planes or triangulated between views (Silverstone, Monaco, Spa and Interlagos in 2007, and chassis 259
// and 260 on show; the gallery and sources.md). The builders are shared by the 2004-08 cars (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 158.5, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

export const SHAPE = {
  tip: 255.6,
  mats: { body: "red", airbox: "red", cover: "red", mirror: "red", pod: "red", duct: "black", mast: "steel" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 31], [-8, 31], [20, 30.6], [42, 29.4], [62, 27], [94, 23], [118, 19.4], [146, 16], [172, 15], [204, 14.3], [225, 13.6], [242, 12.6], [250.6, 11.2], [252.8, 9.6], [254.8, 6.3], [255.6, 2.5]]),
    zb: curve([[-40, 10], [62, 10], [94, 16.6], [126, 28], [156, 32.6], [188, 33.4], [214, 32], [235, 28.6], [250, 26.6], [253.6, 27.4], [255.6, 29.4]]),
    zt: curve([[-40, 60], [-20, 61.4], [40, 61], [52, 61], [66, 61.8], [82, 62.8], [106, 63.2], [134, 62.8], [160, 61.6], [175, 60], [189, 57.8], [204, 54.8], [218, 51], [232, 45.8], [245, 39.2], [252.6, 34], [255.6, 31]]),
  },
  nTop: curve([[-40, 5], [30, 4.4], [62, 4.6], [100, 6.4], [150, 7.4], [208, 6.4], [240, 3.6], [255.6, 2.2]]),
  nBot: curve([[-40, 7], [90, 5], [140, 5], [214, 4.8], [242, 3.6], [255.6, 2.2]]),
  taper: curve([[-40, 0.06], [40, 0.12], [94, 0.18], [150, 0.1], [230, 0.1], [255.6, 0.1]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 36, x0: -11, x1: 59, w: curve([[-11, 17], [0, 21], [20, 22], [38, 20], [50, 15], [56, 10], [59, 5]]) },
  screen: [58, 78, 2.6],
  // No keel: the lower wishbones meet the tub itself.
  pitot: [160, 9],
  aerials: [[116, 13], [90, 5]],
  // The block behind the head, then the neck and the tall oval of a mouth.
  hoop: [[-26, 15.6, 58, 78, 2.4], [-20, 15.4, 58, 78, 2.4], [-15, 14.4, 58, 77.2, 2.4], [-13, 12.6, 60, 75.4, 2.4], [-12.2, 10, 62, 73, 2.4]],
  airbox: {
    front: -23.6, rear: -41, zc: 92.4, lip: 0.89, n: [2.4, 3.2], wedge: -0.05, neckN: 4.6,
    a: curve([[-41, 8.8], [-32, 8.4], [-26, 8], [-23.6, 7.7]]),
    zb: curve([[-41, 80], [-32, 81.4], [-26, 82.6], [-23.6, 83.4]]),
    zt: curve([[-41, 100.8], [-34, 102], [-26, 102.6], [-23.6, 102.2]]),
    neck: [[58, -41, -13, 21], [63, -41, -15.4, 17.6], [68, -41, -18.6, 14.4], [73, -41, -21.4, 11.6], [78, -41, -23, 9.8], [85, -41, -23.6, 8.4]],
  },
  tcam: { x: -31, z: 107.6, half: 12.8, chord: 12, mat: "black", foot: 101.4 },
  // On the sidepods, each on a leaning stay.
  mirror: { x: 38, y0: 58, y1: 72, z: 71.4, h: 6.8, d: 12, sweep: 0.16, stay: [[[19, 60, 58.4], [31, 63, 69.6], 4.2, 1.3]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 33, rear: -121,
    // The inlet leans: its inner end stands well ahead of the shoulder.
    lean: (x, y) => smooth01((x + 4) / 34) * (8 * smooth01((48 - y) / 18) - 4 * smooth01((y - 50) / 15)), roll: { length: 18, share: 0.42, rise: 0.4 },
    inner: curve([[-121, 7], [-112, 8], [-60, 15], [33, 24]]),
    yf: curve([[33, 49], [16, 56], [2, 61], [-12, 62.4], [-30, 60.4], [-55, 51], [-75, 39], [-92, 29.6], [-108, 24], [-121, 21]]),
    ym: curve([[33, 57], [14, 62], [2, 65], [-12, 65.4], [-30, 63], [-55, 53.4], [-75, 41.4], [-92, 31.6], [-108, 25.4], [-121, 22]]),
    yu: curve([[33, 70.6], [10, 70.8], [-8, 69], [-28, 65.4], [-45, 60], [-62, 52], [-78, 43], [-93, 33.6], [-108, 27], [-121, 23]]),
    yo: curve([[33, 70.8], [10, 71], [-8, 69.6], [-24, 68.4], [-40, 67.8], [-62, 68], [-80, 69], [-92, 69], [-100, 65.6], [-108, 60.6], [-114, 56.4], [-121, 52]]),
    zb: () => 10.6,
    ze: curve([[33, 53], [18, 50], [8, 45.4], [-4, 40.4], [-13.5, 38.5], [-30, 37.8], [-50, 35.4], [-62, 35.4], [-75, 37.2], [-91, 40], [-104, 42.8], [-114, 45.4], [-121, 47]]),
    // Middle of the top: how far out (share) and how high.
    my: curve([[33, 0.82], [0, 0.8], [-24, 0.74], [-45, 0.64], [-70, 0.56], [-112, 0.55]]),
    mz: curve([[33, 0.62], [-20, 0.62], [-70, 0.5], [-112, 0.4]]),
    zm: curve([[33, 60.6], [10, 60], [-10, 58.4], [-26, 55.6], [-42, 50.4], [-60, 45.4], [-80, 42], [-95, 43.4], [-112, 46], [-121, 47]]),
    ys: curve([[33, 29], [0, 28.6], [-30, 27], [-60, 25], [-85, 23], [-98, 21.8], [-112, 18], [-121, 16.6]]),
    zs: curve([[33, 61.2], [0, 61], [-20, 59.6], [-45, 56], [-70, 52.4], [-85, 50.8], [-98, 49.8], [-108, 47], [-121, 44]]),
  },
  mouth: { y0: 31.8, y1: 54.4, z0: 34.6, z1: 54.8, n: 4, slant: 0.34, depth: 3 },
  radiator: { at: [-27, 12.5] },
  // The engine cover: shoulders beside the head, a waist, and the crest that falls almost straight to the rear wing.
  cover: {
    rear: -155, front: -27,
    ys: curve([[-27, 29.6], [-34, 28.4], [-41, 26.4], [-60, 25], [-85, 23], [-98, 21.8], [-112, 18], [-135, 14.6], [-155, 11]]),
    zs: curve([[-27, 59], [-34, 58], [-41, 56.6], [-52, 55], [-70, 52.4], [-85, 50.8], [-98, 49.8], [-108, 47], [-121, 44], [-135, 42], [-155, 40]]),
    ysh: curve([[-27, 23], [-41, 21.6], [-55, 19.4], [-75, 17.4], [-85, 17], [-98, 15.6], [-112, 12.4], [-125, 10.6], [-145, 9.4], [-155, 7.6]]),
    zsh: curve([[-27, 69.6], [-34, 67.8], [-41, 65.6], [-55, 62], [-70, 58], [-85, 56], [-98, 54.6], [-112, 52], [-125, 50.4], [-145, 49], [-155, 46]]),
    yn: curve([[-27, 14.8], [-41, 10.4], [-60, 7.8], [-85, 5], [-119, 2.4], [-155, 1.3]]),
    zn: curve([[-27, 70.6], [-41, 69], [-60, 67], [-85, 63.4], [-119, 58.6], [-140, 54], [-155, 49.4]]),
    yt: curve([[-27, 13], [-41, 7.6], [-60, 5.2], [-85, 2.4], [-119, 1], [-155, 0.6]]),
    zt: curve([[-27, 71.4], [-34, 73], [-39.8, 76], [-40.6, 100.6], [-49.5, 101], [-62, 100.6], [-71, 99.8], [-80, 96.8], [-91, 90.4], [-102, 84.8], [-115, 78.8], [-128, 73.4], [-140, 69.6], [-148, 66], [-155, 61.8]]),
  },
  // Barge boards: a tall board whose foot leans back from its leading edge and whose top steps down to the floor's corner,
  // and a low vane ahead of it.
  boards: [
    { mat: "red", x: [42, 112], y: curve([[42, 69], [52, 60.6], [62, 52.6], [80, 44], [96, 39], [112, 36]]), z0: curve([[42, 9.8], [60, 10], [82, 10.8], [90, 15], [98, 20], [110, 27.4], [112, 29]]), z1: curve([[42, 16.6], [47, 19.4], [60, 25], [68, 30.4], [77, 37.4], [86, 42], [98, 43.6], [109, 43.6], [112, 41.4]]), t: 0.8 },
    { mat: "red", name: "sculpt.bargefootN", x: [102, 131], y: curve([[102, 45], [131, 39]]), z0: curve([[102, 9.6], [131, 11.4]]), z1: curve([[102, 18.6], [128, 20.4], [131, 19.4]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [161, 57, 43.6], [176, 14, 44.6], 13, 1.9, 0], ["leg", [157, 57, 43.4], [136, 16.4, 45], 4.4, 1.1, 0],
      ["leg", [161, 57.6, 23.6], [170, 14, 33.6], 4.6, 1.1, 0], ["leg", [156, 57.6, 23.4], [128, 15.6, 31], 4.4, 1.1, 0],
      ["pushrod", [158.5, 55, 25.6], [152, 16, 57], 3, 1.9, 0], ["trackrod", [151, 57, 25.4], [146, 15, 30.4], 2.6, 0.9, 0],
    ],
    rear: [
      ["leg", [-152, 51, 46], [-122, 11, 41], 4.6, 1.1, 0], ["leg", [-157, 51, 46], [-178, 9, 41], 4, 1.1, 0],
      ["leg", [-151, 52, 19.6], [-116, 12, 20], 5, 1.2, 0], ["leg", [-158, 52, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-153, 49, 21.6], [-146, 10.4, 44], 2.6, 1.7, 0], ["trackrod", [-165, 51, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 53, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, coverOutline, podTop, coverTop }) {
    const parts = [];
    // Two camera housings stand out from either side of the nose.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.noseplateN", F: YF, caps: ["red", "red"], stations: [12, 15.6].map((y) => ({ s: y, poly: roundPoly(ccw(rounded4(187.4, 54.4, 12.4, 4, 1.7))) })) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.nosecamN", F: YF, caps: ["black", "black"], stations: [[15.4, 1], [25, 1], [26, 0.9], [26.4, 0.76]].map(([y, k]) => ({ s: y, poly: roundPoly(ccw(rounded4(187.4, 54.4, 12 * k, 3.6 * k, 1.5 * k))) })) }));
    // A flat blade runs out from the tub's shoulder ahead of the cockpit, widest at its rear corner.
    const blade = { root: (x) => SHAPE.tub.a(x) - 2.4, out: curve([[62, 40.4], [64, 42.4], [69, 42.4], [92, 31.4], [114, 21]]) };
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.scuttlebladeN", F: XF, caps: ["red", "red"], stations: range(62, 114, 1).map((x) => { const a = blade.root(x), b = blade.out(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.2).map((t) => [a + (b - a) * t, 60.6 + (3.6 * t * (114 - x)) / 45]), 0.7)) }; }) }));
    // The cockpit's raised sides climb to the block behind the head and sink into the engine cover.
    const rim = curve([[-40, 59], [-34, 64], [-27, 68.6], [-17, 69.6], [-6, 68.2], [5, 65.8], [15, 63], [25, 61.2], [40, 60.6]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.collarN", F: XF, caps: ["red", "red"], stations: range(-40, 24, 1.5).map((x) => {
      const w = SHAPE.well.w(Math.max(x, -4)) + 0.3, base = SHAPE.tub.zt(x) - 1.4, z = Math.max(rim(x), base + 0.6), h = z - base, out = Math.max(w + 4, 29.6 + 8 * smooth01((20 - x) / 26)), low = Math.min(base, podTop(x, out) - 0.5), sink = 3 * smooth01((-29 - x) / 9);
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w + 0.1, base + 0.7 * h], [w + 1.2, z - 0.05 * h], [w + 3, z], [w + 3 + 0.36 * (out - w - 3), low + 0.72 * (z - low)], [w + 3 + 0.7 * (out - w - 3), low + 0.28 * (z - low)], [out, low]], 6).map(([y, q]) => [y, q - sink]))) };
    }) }));
    // Ahead of the inlet the pod's inner side runs forward and fades into the cockpit's flank.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "sculpt.podrootN", label: "pod", F: XF, caps: ["red", "red"], stations: range(34, 76, 1.5).map((x) => { const t = smooth01((x - 40) / 36), a = SHAPE.tub.a(x); return { s: r3(x), poly: roundPoly(superSection({ a: 7, zb: 12 + 12 * t, zt: 61 - 2.4 * t, nTop: 3, nBot: 2.4, N: 40 }).map(([y, z]) => [y + a - 5.2 - 2.6 * t + (31.8 - a - 1.8) * (1 - t) ** 1.5, z])) }; }) }));
    // The upright vane at the pod's front outer corner; its foot turns in under the shoulder and holds it to the pod.
    const vz1 = curve([[29, 49], [31, 54.6], [34, 56.8], [59, 57], [62.6, 55], [64, 51.4]]), vz0 = curve([[29, 47], [33, 42], [38, 39.6], [52, 39.6], [59, 42.4], [64, 47.4]]);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.vane", label: "winglet", F: XF, caps: ["red", "red"], stations: range(29, 64, 1).map((x) => { const a = vz0(x), b = vz1(x), k = smooth01((56 - x) / 20) * smooth01((x - 28.4) / 6); return { s: r3(x), poly: roundPoly(sheet(spline([[69.8 - 10.8 * k, a + 3 * k], [69.8 - 6.4 * k, a - 1.6 * k], [69.6 - 1.6 * k, a - 0.6 * k], [69.9, a + 0.2 * (b - a)], [70, a + 0.6 * (b - a)], [69, b]], 5), 0.8)) }; }) }));
    // The shoulder's edge ends in a small upright plate ahead of the rear tyre.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.hornplate", label: "flipup", F: XF, caps: ["red", "red"], stations: range(-117.4, -98, 1).map((x) => { const y = SHAPE.pod.yo(x) - 0.4, z0 = SHAPE.pod.ze(x) - 0.7, z1 = curve([[-117.4, 53.4], [-112, 52], [-106, 48.4], [-98, 42.4]])(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.25).map((t) => [y - 0.6 * t, z0 + (z1 - z0) * t]), 0.8)) }; }) }));
    // Inboard of it an arched horn climbs over the tyre's front: red within, bare carbon towards the tyre.
    const fin = (name, mat, d) => parts.push(...both({ kind: "sweep", piece: "podN", mat, name, label: "flipup", F: XF, caps: [mat, mat], stations: range(-153, -110, 1).map((x) => { const z0 = curve([[-153, 63.6], [-142, 62.6], [-131, 58.6], [-120, 48.6], [-110, 46]])(x), z1 = curve([[-153, 66], [-150, 68.4], [-142, 70.4], [-129, 70], [-121, 65.4], [-115, 57.4], [-110, 48.6]])(x), y = curve([[-153, 42.6], [-125, 43.6], [-100, 45]])(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.2).map((t) => [y - 2.4 * (1 - t) ** 1.6 + d, z0 + (z1 - z0) * t]), 0.6)) }; }) }));
    fin("podN.fin", "red", 0);
    fin("podN.finout", "carbon2", 0.5);
    // The winglet: an upright plate that begins on the shoulder, a shelf that joins it to the pod's top and a lip turned in
    // at its rear corner.
    parts.push(...pair(board("podN", "red", "podN.winglet", [[-7, 53], [-14, 57], [-26, 60.6], [-41, 63.2], [-57.6, 64.4], [-58, 66.2], [-77.6, 66.8], [-76.6, 49.6], [-51.4, 50.2], [-48.4, 54.4], [-40, 54], [-26, 52.4], [-12, 51]], 70, 0.8, { label: "winglet" })));
    const edge = curve([[-60, 64.4], [-41, 63], [-26, 60.4], [-14, 56.8], [-7, 54]]);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.winglet", label: "winglet", F: XF, caps: ["red", "red"], stations: range(-60, -8, 1.5).map((x) => { const yi = curve([[-60, 47], [-40, 50], [-20, 56], [-8, 62]])(x), zi = podTop(x, yi) - 0.5; return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((t) => [yi + (69.8 - yi) * t, zi + (edge(x) - zi) * Math.sin((t * Math.PI) / 2) ** 0.8]), 0.7)) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.winglet", label: "winglet", F: XF, caps: ["red", "red"], stations: range(-77.2, -60, 1.5).map((x) => ({ s: r3(x), poly: roundPoly(sheet([[69.8, 66.4], [66, 66.9], [61, 66.4 + (x + 60) * 0.02]], 0.7)) })) }));
    // Slits across the pod's top let the radiators' air out: a dark strip under a raised red lip.
    const slit = (lip, x, y0, y1) => { const at = (y, d) => Math.max(...[podTop(x + d, y), coverTop(x + d, y)].filter(Number.isFinite)); const strip = (name, m, a, b, up) => parts.push(...both({ kind: "sweep", piece: "podN", mat: m, name, label: "pod", F: YF, caps: [m, m], stations: range(y0, y1, (y1 - y0) / 10).map((y) => { const e = Math.sin((Math.PI * (y - y0)) / (y1 - y0)) ** 0.4, h = 0.1 + 0.9 * e; return { s: r3(y), poly: roundPoly(ccw([[x + a * h, at(y, a * h) - 0.5], [x + b * h, at(y, b * h) - 0.5], [x + b * h, at(y, b * h) + up * e + 0.05], [x + a * h, at(y, a * h) + 0.12]])) }; }) })); strip("podN.slit", "void", 1.6, -0.7, 0.14); strip("podN.slat", lip, -0.7, -2, 1); };
    for (const [x, y0, y1] of [[-20, 41, 51], [-26, 36, 51], [-32, 31, 50.4], [-38, 30, 49.6], [-44, 29.4, 48.4], [-50, 29, 46], [-56, 29, 43.6]]) slit("red", x, y0, y1);
    // Behind the shoulder the skin round the exhausts is bare carbon, open at its rear end; the tailpipe lies low in it.
    const patch = (x0, x1, y0, y1, lift) => range(x1, x0, 1.5).map((x) => { const t = (2 * (x - (x0 + x1) / 2)) / (x0 - x1); const w = Math.max(0.01, 1 - Math.abs(t) ** 2.6) ** (1 / 2.6); const c = (y0 + y1) / 2, h = ((y1 - y0) / 2) * w; return { s: r3(x), poly: roundPoly(sheet(range(c - h, c + h, (2 * h) / 10).map((y) => [y, Math.max(...[podTop(x, y), coverTop(x, y)].filter(Number.isFinite)) + lift]), 0.24)) }; });
    const outer = curve([[-121, 47], [-112, 51], [-104, 55], [-92, 59], [-72, 61]]), skinPatch = range(-119, -71, 1.5).map((x) => { const a = 20, b = outer(x), k = smooth01((-70.4 - x) / 3); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.08).map((t) => { const y = a + (a + (b - a) * (0.4 + 0.6 * k) - a) * t; return [y, Math.max(...[podTop(x, y), coverTop(x, y)].filter(Number.isFinite)) + 0.14]; }), 0.24)) }; });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "sculpt.heatshieldN", F: XF, caps: ["carbon2", "carbon2"], stations: skinPatch }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.exhaustwell", F: XF, caps: ["void", "void"], stations: patch(-84, -112, 23, 37, 0.3) }));
    // The cover's red stops short of its foot there: below a line that climbs to the tail it is bare carbon too.
    const line = curve([[-155, 58.6], [-140, 58.4], [-114, 57.4], [-85, 56.6], [-66, 55.4], [-59, 54], [-56, 53.2]]);
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "carbon2", name: "sculpt.coverfootN", F: XF, caps: ["carbon2", "carbon2"], stations: range(-154.6, -56, 1.5).map((x) => {
      const near = coverOutline(x).outer.filter(([y], i) => i < 40 && y > 0), end = near.findIndex(([, z]) => z > line(x));
      const low = near.slice(0, Math.max(2, end)); if (end > 0) { const [a, b] = [near[end - 1], near[end]]; const t = (line(x) - a[1]) / (b[1] - a[1]); low.push([a[0] + (b[0] - a[0]) * t, line(x)]); }
      const run = low.reduce((l, p, i) => [...l, i ? l[i - 1] + Math.hypot(p[0] - low[i - 1][0], p[1] - low[i - 1][1]) : 0], []);
      const skin = range(0, 1, 0.1).map((t) => { const d = t * run.at(-1); let i = 1; while (i < run.length - 1 && run[i] < d) i++; const u = (d - run[i - 1]) / (run[i] - run[i - 1] || 1); return [low[i - 1][0] + (low[i][0] - low[i - 1][0]) * u + 0.14, low[i - 1][1] + (low[i][1] - low[i - 1][1]) * u + 0.06]; });
      return { s: r3(x), poly: roundPoly(sheet(skin, 0.24)) };
    }) }));
    parts.push(...both({ kind: "tube", piece: "podN", mat: "steel", name: "sculpt.tailpipeN", points: [[-72, 30, 44], [-80, 30, 47.4], [-88, 30, 48.6], [-97.6, 30, 49.4]], r: 3.4 }));
    for (const [t, s] of [["N", 1], ["F", -1]]) parts.push({ kind: "lathe", piece: `pod${t}`, mat: "void", name: `sculpt.tailpipe${t}`, F: { o: [-97.6, s * 30, 49.4], a: [-0.9965, 0, 0.083], u: [0, 1, 0], v: [-0.083, 0, -0.9965] }, profile: [[0.05, 0.05], [0.05, 2.9]] });
    // Under the shelf the flank's rear end is bare carbon.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "sculpt.flankN", F: XF, caps: ["carbon2", "carbon2"], stations: range(-121.2, -91, 1.5).map((x) => { const low = podOutline(Math.max(x, -121)).slice(0, 10); return { s: r3(x), poly: roundPoly(sheet(low.map(([y, z]) => [y + 0.2, z]), 0.3)) }; }) }));
    // Louvres in the carbon beside the exhaust.
    for (const x of [-76, -82, -88, -94, -100]) slit("carbon", x, 45, outer(x) - 1.4);
    // The camera housing's black middle, and small fins either side of the airbox.
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcam", F: YF, caps: ["black", "black"], stations: [-5, 5].map((y) => ({ s: y, poly: roundPoly(ccw(rounded4(-31, 107.6, 12.4, 3.2, 1.4))) })) });
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "red", name: "sculpt.bladeN", F: YF, caps: ["red", "red"], stations: range(4, 16.6, 1).map((y) => { const t = (y - 4) / 12.6; return { s: r3(y), poly: roundPoly(ccw(rounded4(-57 - 3 * t, 97.6, 22 - 7 * t, 0.8, 0.38))) }; }) }));
    // The plenum over the trumpets, slim under the cover, and the pipes from the collectors to the tailpipes (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "ferrari-tipo-056-2007:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-87, -41, 2.6).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-87, 6], [-80, 8], [-58, 11], [-41, 9]])(x), zb: 50, zt: curve([[-87, 51.4], [-75, 54.6], [-58, 60], [-41, 65]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    for (const side of [1, -1]) parts.push({ kind: "lathe", piece: "engine", mat: "chrome", name: "sculpt.collector", label: "ferrari-tipo-056-2007:collector", F: { o: [-94, side * 24.6, 21], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[0, 5], [3, 4.6], [6, 2.6]] });
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.uppipeN", points: [[-98, 20, 22], [-104, 17.4, 23.6], [-106, 16, 28], [-103, 18, 33], [-97, 22, 36.6], [-88, 29.4, 39], [-76, 30, 41.4], [-72, 30, 44]], r: 2.5 }));
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
// The mirrors stand on the pods and come off with them.
export const sculpt = (CAR) => body.sculpt(CAR).map((part) => (/^sculpt\.mirror/.test(part.name) ? { ...part, piece: part.name.endsWith("F") ? "podF" : "podN" } : part));
