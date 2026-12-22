// The 248 F1's sculpted bodywork for the 3D view: the wide flat nose, the pods with their undercut, winglets and horns, and
// the crest that falls to the rear wing. Its shape was measured from photographs of the 2006 season: the cameras of six were
// solved together from the wheels, the car's published sizes and points seen in several of them, and the outlines below
// were read on the car's own planes (Montreal, Indianapolis, Sepang and Monaco in 2006, and the car at Suzuka in 2018; the
// gallery and sources.md). The builders are shared by the 2004-08 cars (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 150, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

export const SHAPE = {
  tip: 244.8,
  mats: { body: "red", airbox: "red", cover: "red", mirror: "red", pod: "red", mast: "steel" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 31], [-8, 31], [20, 30.6], [42, 29.4], [60, 27], [90, 23], [110, 19.2], [137, 15.7], [163, 14.8], [195, 14.4], [215, 13.8], [232, 12.8], [240, 11.6], [242, 10], [244, 6.5], [244.8, 2.5]]),
    zb: curve([[-40, 10], [60, 10], [90, 16], [120, 26], [150, 31], [180, 33], [205, 32], [225, 28.6], [240, 26.4], [243, 27], [244.8, 29]]),
    zt: curve([[-40, 60], [-20, 61.4], [40, 61], [50, 61], [62, 61.4], [77, 62.4], [101, 63], [131, 62.6], [155, 61.5], [170, 60.6], [184, 58.9], [199, 55.8], [213.5, 51.2], [227, 44.7], [235.5, 39.8], [242.8, 33.9], [244.8, 30.8]]),
  },
  nTop: curve([[-40, 5], [30, 4.4], [60, 4], [150, 4.4], [200, 4.4], [230, 3.6], [244.8, 2.2]]),
  nBot: curve([[-40, 7], [90, 5], [140, 5], [205, 4.8], [232, 3.6], [244.8, 2.2]]),
  taper: curve([[-40, 0.06], [40, 0.12], [90, 0.2], [150, 0.16], [220, 0.14], [244.8, 0.1]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 36, x0: -11, x1: 59, w: curve([[-11, 17], [0, 21], [20, 22], [38, 20], [50, 15], [56, 10], [59, 5]]) },
  screen: [58, 78, 2.6],
  keel: { x: [112, 180], a: curve([[112, 3.4], [135, 5], [160, 4.8], [170, 3.8], [180, 2]]), z: curve([[112, 15], [130, 16], [152, 17.4], [168, 20.6], [180, 30]]) },
  pitot: [157, 12],
  aerials: [[110, 13], [87, 5]],
  // The block behind the head, then the neck and the pointed egg of a mouth.
  hoop: [[-26, 15.6, 58, 78, 2.4], [-20, 15.4, 58, 78, 2.4], [-15, 14.4, 58, 77.2, 2.4], [-13, 12.6, 60, 75.4, 2.4], [-12.2, 10, 62, 73, 2.4]],
  airbox: {
    front: -24.4, rear: -41, zc: 91.4, lip: 0.8, n: [1.8, 2.6], wedge: -0.26, neckN: 4.6,
    a: curve([[-41, 8.8], [-32, 8.2], [-26, 7.6], [-24.4, 7.2]]),
    zb: curve([[-41, 78], [-32, 79.6], [-26, 81], [-24.4, 81.8]]),
    zt: curve([[-41, 99.6], [-34, 101.8], [-26, 103], [-24.4, 102.8]]),
    neck: [[58, -41, -13, 21], [63, -41, -15.4, 17.6], [68, -41, -18.6, 14.4], [73, -41, -21.4, 11.6], [78, -41, -23.2, 9.6], [83, -41, -24.2, 8.2]],
  },
  tcam: { x: -35, z: 106, half: 13, chord: 15, mat: "red", foot: 100.6 },
  // On the sidepods, each on a leaning stay.
  mirror: { x: 39, y0: 57, y1: 72, z: 71.8, h: 6.2, d: 11, sweep: 0.16, stay: [[[31, 62, 58.6], [37, 63.6, 69.6], 4.6, 1.3]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 27, rear: -121, roll: { length: 18, share: 0.42, rise: 0.4 },
    inner: curve([[-121, 7], [-112, 8], [-60, 15], [27, 24]]),
    yf: curve([[27, 49], [14, 56], [2, 61], [-12, 62.4], [-30, 60.4], [-55, 52.5], [-80, 41], [-100, 31.5], [-112, 27], [-121, 23]]),
    ym: curve([[27, 57], [14, 62], [2, 65], [-12, 65.4], [-30, 63], [-55, 55], [-80, 43.6], [-100, 33.5], [-112, 28.4], [-121, 24]]),
    yu: curve([[27, 70.6], [10, 70.8], [-8, 69], [-28, 65.4], [-45, 60], [-62, 53], [-80, 45], [-100, 35], [-112, 29], [-121, 24.6]]),
    yo: curve([[27, 70.8], [10, 71], [-8, 69.6], [-24, 68.4], [-40, 67.8], [-62, 68], [-80, 69], [-95, 69.8], [-112, 70], [-117, 69.4], [-118.6, 60], [-121, 51]]),
    zb: () => 10.6,
    ze: curve([[27, 53], [18, 50], [8, 45.4], [-4, 40.4], [-13.5, 38.5], [-30, 37.8], [-58, 37.4], [-83, 38.2], [-95, 42.2], [-107, 48.4], [-117, 56.8], [-121, 60]]),
    // Middle of the top: how far out (share) and how high.
    my: curve([[27, 0.82], [0, 0.8], [-24, 0.74], [-45, 0.64], [-70, 0.56], [-112, 0.55]]),
    mz: curve([[27, 0.62], [-20, 0.62], [-70, 0.5], [-112, 0.4]]),
    zm: curve([[27, 60.6], [10, 60], [-10, 58.4], [-26, 55.6], [-42, 50.4], [-60, 45.4], [-80, 42], [-95, 43], [-112, 48], [-121, 51]]),
    ys: curve([[27, 29], [0, 28.6], [-30, 27], [-60, 25], [-85, 23], [-98, 21.8], [-112, 18], [-121, 16.6]]),
    zs: curve([[27, 61.2], [0, 61], [-20, 59.6], [-45, 56], [-70, 52.4], [-85, 50.8], [-98, 49.8], [-108, 47], [-121, 44]]),
  },
  mouth: { y0: 31.4, y1: 51.6, z0: 32.4, z1: 53, n: 3.6, slant: 0.5, depth: 3 },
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
    yt: curve([[-27, 13], [-41, 7.2], [-60, 4.6], [-85, 2.2], [-119, 1], [-155, 0.6]]),
    zt: curve([[-27, 71.4], [-34, 73], [-39.8, 76], [-40.6, 99.4], [-49.5, 99], [-62, 97.8], [-69, 94.8], [-79, 89.9], [-93, 85], [-108, 79.3], [-122.5, 74.4], [-137, 70.2], [-147, 65.8], [-155, 61.4]]),
  },
  // White barge boards: a tall board curving from inside the front wheel out to the floor's edge, with a red line along
  // its foot, a fin on its outer corner and a low extension ahead of it.
  boards: [
    { mat: "white", x: [38, 106.5], y: curve([[38, 69], [48, 60.6], [57, 52.6], [75, 44], [90, 39], [106.5, 36]]), z0: curve([[38, 9.7], [60, 10.4], [80, 11.6], [106.5, 14.4]]), z1: curve([[38, 22], [43, 25.6], [56, 31.6], [68, 37.3], [78, 40.4], [87, 41.7], [100, 42.2], [104.4, 40.6], [106.5, 36]]), t: 0.8 },
    { mat: "white", name: "sculpt.bargefootN", x: [96, 120], y: curve([[96, 41], [120, 37]]), z0: curve([[96, 10.7], [120, 12.6]]), z1: curve([[96, 19.8], [118, 20.6], [120, 19.4]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [152, 57, 45.6], [171, 13, 44], 7.4, 1.3, 0], ["leg", [149, 57, 45.4], [128, 15.6, 45], 4.4, 1.1, 0],
      ["leg", [152, 57.6, 20.6], [166, 3.6, 22], 5, 1.1, 0], ["leg", [148, 57.6, 20.4], [122, 4.4, 18], 4.4, 1.1, 0],
      ["pushrod", [150, 55, 22.6], [143, 15.6, 57], 3, 1.9, 0], ["trackrod", [158, 56, 42.4], [163, 13.4, 41], 2.6, 0.9, 0],
    ],
    rear: [
      ["leg", [-152, 51, 46], [-122, 11, 41], 4.6, 1.1, 0], ["leg", [-157, 51, 46], [-178, 9, 41], 4, 1.1, 0],
      ["leg", [-151, 52, 19.6], [-116, 12, 20], 5, 1.2, 0], ["leg", [-158, 52, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-153, 49, 21.6], [-146, 10.4, 44], 2.6, 1.7, 0], ["trackrod", [-165, 51, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 53, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, coverOutline, podTop, coverTop }) {
    const parts = [];
    // Two camera housings stand on small plates either side of the nose.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.nosecamN", F: YF, caps: ["black", "black"], stations: [[14, 1], [24.6, 1], [25.6, 0.9], [26, 0.76]].map(([y, k]) => ({ s: y, poly: roundPoly(ccw(rounded4(197.6, 45.6, 14.6 * k, 4.6 * k, 1.8 * k))) })) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.noseplateN", F: YF, caps: ["red", "red"], stations: range(13, 22, 1.5).map((y) => { const t = (y - 13) / 9; return { s: r3(y), poly: roundPoly(ccw(rounded4(195 - t, 42.6, 24 - 5 * t, 0.7, 0.33))) }; }) }));
    // The cockpit's raised sides climb to the block behind the head and sink into the engine cover.
    const rim = curve([[-40, 60], [-34, 66], [-27, 71.5], [-16, 73], [-5, 69], [6, 64.5], [18, 61.5], [40, 60.6]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.collarN", F: XF, caps: ["red", "red"], stations: range(-40, 24, 1.5).map((x) => {
      const w = SHAPE.well.w(Math.max(x, -4)) + 0.3, base = SHAPE.tub.zt(x) - 1.4, z = Math.max(rim(x), base + 0.6), h = z - base, out = Math.max(w + 4, 29.6 + 8 * smooth01((20 - x) / 26)), low = Math.min(base, podTop(x, out) - 0.5), sink = 3 * smooth01((-29 - x) / 9);
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w + 0.1, base + 0.7 * h], [w + 1.2, z - 0.05 * h], [w + 3, z], [w + 3 + 0.36 * (out - w - 3), low + 0.72 * (z - low)], [w + 3 + 0.7 * (out - w - 3), low + 0.28 * (z - low)], [out, low]], 6).map(([y, q]) => [y, q - sink]))) };
    }) }));
    // Ahead of the inlet the pod's inner side runs forward and fades into the cockpit's flank.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "sculpt.podrootN", label: "pod", F: XF, caps: ["red", "red"], stations: range(24, 66, 1.5).map((x) => { const t = smooth01((x - 27) / 39), a = SHAPE.tub.a(x); return { s: r3(x), poly: roundPoly(superSection({ a: 7, zb: 12 + 12 * t, zt: 61.4 - 2.4 * t, nTop: 3, nBot: 2.4, N: 40 }).map(([y, z]) => [y + a - 5.2 - 2.6 * t + (31.8 - a - 1.8) * (1 - t) ** 1.5, z])) }; }) }));
    // The fin on the barge board's outer corner.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "white", name: "sculpt.bargefinN", label: "bargeboard", F: XF, caps: ["white", "white"], stations: range(39, 53, 1).map((x) => { const y = SHAPE.boards[0].y(x), t = (53 - x) / 14, z = 24.6 + 3.6 * (1 - t); return { s: r3(x), poly: roundPoly(sheet([0, 0.5, 1].map((u) => [y + u * (0.4 + 4.2 * t), z - 0.6 * u]), 0.6)) }; }) }));
    // The horn: the shoulder's shelf climbs ahead of the rear tyre and ends in a leaning panel; a plate closes its outer
    // side, and a tall fin stands on its inner one.
    const root = podOutline(-121).slice(24, 49).reverse(); // the pod's top where it ends, from the seam to the shoulder's edge
    const horn = range(-134, -121, 1).map((x) => {
      const yo = curve([[-121, 51], [-127, 50], [-134, 48.6]])(x), zo = curve([[-121, 60], [-126, 63.4], [-130, 64.4], [-134, 63.4]])(x), yi = curve([[-121, 17], [-126, 27], [-134, 36]])(x), zi = curve([[-121, 44], [-134, 53]])(x);
      const own = smooth01((-121 - x) / 9);
      return { s: r3(x), poly: roundPoly(sheet(root.map(([ry, rz]) => { const t = (ry - root[0][0]) / (root.at(-1)[0] - root[0][0]); const y = yi + (yo - yi) * t, line = zi + (zo - zi) * (0.55 * t + 0.45 * t ** 2.4), r = rz + (zo - 60) * t ** 2 + (zi - 44) * (1 - t); return [y, r + (line - r) * own - 0.35]; }), 0.7)) };
    });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.horn", label: "flipup", F: XF, caps: ["red", "red"], stations: horn }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.flipup", label: "flipup", F: XF, caps: ["red", "red"], stations: range(-118.4, -95, 1).map((x) => { const t = (-95 - x) / 23.4; return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 1 / 6).map((u) => [49 + 20.6 * u, SHAPE.pod.ze(x) + 0.6 + 2.2 * Math.sin(Math.PI * Math.min(1, 0.2 + t)) + 2.4 * (1 - u) ** 1.6]), 0.8)) }; }) }));
    parts.push(...pair(board("podN", "red", "podN.hornplate", [[-98, 38.4], [-102, 38], [-111, 40], [-118.6, 46], [-118.8, 58.4], [-115.6, 59], [-106, 54.6], [-99, 48.4]], 70, 0.8, { label: "flipup" })));
    const fin = (name, mat, d) => parts.push(...both({ kind: "sweep", piece: "podN", mat, name, label: "flipup", F: XF, caps: [mat, mat], stations: range(-140.6, -98.4, 1).map((x) => { const z0 = curve([[-140.6, 65], [-137, 60], [-128, 54], [-112, 47.6], [-98.4, 45]])(x), z1 = curve([[-140.6, 67], [-137.6, 70.4], [-130, 71], [-121, 67], [-113, 61.8], [-100, 48.8], [-98.4, 46.6]])(x), y = curve([[-140.6, 44.4], [-120, 46.4], [-98.4, 51]])(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.2).map((t) => [y + 2.4 * (1 - t) ** 1.6 + d, z0 + (z1 - z0) * t]), 0.6)) }; }) }));
    fin("podN.fin", "red", 0);
    fin("podN.finin", "carbon2", -0.5);
    // The winglet on the pod's top: an upright plate at its outer end that begins on the shoulder, a slotted deck and a
    // leg under its inner end.
    parts.push(...pair(board("podN", "red", "podN.winglet", [[-6, 54.6], [-14, 50], [-20, 47.6], [-29, 48.6], [-37, 51.4], [-44, 52.6], [-54, 51.6], [-61, 49.6], [-79, 49.6], [-79, 65.6], [-62, 65], [-44, 64.2], [-27, 63.2], [-16, 60.4]], 70, 0.8, { label: "winglet" })));
    for (const [x0, x1] of [[-42, -52.4], [-53.8, -64.4], [-65.8, -78.4]]) parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.winglet", label: "winglet", F: YF, caps: ["red", "red"], stations: range(48.4, 69.8, 1.6).map((y) => { const z = (x) => 63.4 + (-42 - x) * 0.05; return { s: r3(y), poly: roundPoly(ccw([[x0, z(x0)], [(x0 + x1) / 2, z((x0 + x1) / 2) + 0.7], [x1, z(x1) + 0.9], [x1, z(x1) + 0.4], [(x0 + x1) / 2, z((x0 + x1) / 2) - 0.1], [x0, z(x0) - 0.6]])) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.winglet", label: "winglet", F: ZF, caps: ["red", "red"], stations: [[44, -47], [52, -48], [58, -49], [63.6, -51]].map(([z, x], i) => ({ s: z, poly: roundPoly(rounded4(x, 49, 13 + i * 1.6, 0.9, 0.4)) })) }));
    // Behind the shoulder the skin round the exhausts is bare carbon, open at its rear end; the tailpipe lies low in it.
    const patch = (x0, x1, y0, y1, lift) => range(x1, x0, 1.5).map((x) => { const t = (2 * (x - (x0 + x1) / 2)) / (x0 - x1); const w = Math.max(0.01, 1 - Math.abs(t) ** 2.6) ** (1 / 2.6); const c = (y0 + y1) / 2, h = ((y1 - y0) / 2) * w; return { s: r3(x), poly: roundPoly(sheet(range(c - h, c + h, (2 * h) / 10).map((y) => [y, Math.max(...[podTop(x, y), coverTop(x, y)].filter(Number.isFinite)) + lift]), 0.24)) }; });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "sculpt.heatshieldN", F: XF, caps: ["carbon2", "carbon2"], stations: patch(-55, -119, 22, 42, 0.14) }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.exhaustwell", F: XF, caps: ["void", "void"], stations: patch(-95, -118, 23, 37, 0.3) }));
    // The cover's red stops short of its foot there: below a line that climbs to the tail it is bare carbon too.
    const line = curve([[-155, 58.6], [-140, 58.4], [-114, 57.4], [-85, 56.6], [-66, 55.4], [-59, 54], [-56, 53.2]]);
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "carbon2", name: "sculpt.coverfootN", F: XF, caps: ["carbon2", "carbon2"], stations: range(-154.6, -56, 1.5).map((x) => {
      const near = coverOutline(x).outer.filter(([y], i) => i < 40 && y > 0), end = near.findIndex(([, z]) => z > line(x));
      const low = near.slice(0, Math.max(2, end)); if (end > 0) { const [a, b] = [near[end - 1], near[end]]; const t = (line(x) - a[1]) / (b[1] - a[1]); low.push([a[0] + (b[0] - a[0]) * t, line(x)]); }
      const run = low.reduce((l, p, i) => [...l, i ? l[i - 1] + Math.hypot(p[0] - low[i - 1][0], p[1] - low[i - 1][1]) : 0], []);
      const skin = range(0, 1, 0.1).map((t) => { const d = t * run.at(-1); let i = 1; while (i < run.length - 1 && run[i] < d) i++; const u = (d - run[i - 1]) / (run[i] - run[i - 1] || 1); return [low[i - 1][0] + (low[i][0] - low[i - 1][0]) * u + 0.14, low[i - 1][1] + (low[i][1] - low[i - 1][1]) * u + 0.06]; });
      return { s: r3(x), poly: roundPoly(sheet(skin, 0.24)) };
    }) }));
    parts.push(...both({ kind: "tube", piece: "podN", mat: "steel", name: "sculpt.tailpipeN", points: [[-96, 30, 43], [-103, 30, 48.6], [-112, 30, 53]], r: 3.3 }));
    for (const [t, s] of [["N", 1], ["F", -1]]) parts.push({ kind: "lathe", piece: `pod${t}`, mat: "void", name: `sculpt.tailpipe${t}`, F: { o: [-112, s * 30, 53], a: [-0.9, 0, 0.436], u: [0, 1, 0], v: [-0.436, 0, -0.9] }, profile: [[0.05, 0.05], [0.05, 2.9]] });
    // The camera housing's black middle, and small fins either side of the airbox.
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcam", F: YF, caps: ["black", "black"], stations: [-5, 5].map((y) => ({ s: y, poly: roundPoly(ccw(rounded4(-35, 106, 15.4, 3.4, 1.4))) })) });
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "red", name: "sculpt.bladeN", F: YF, caps: ["red", "red"], stations: range(5, 15, 1).map((y) => { const t = (y - 5) / 10; return { s: r3(y), poly: roundPoly(ccw(rounded4(-54 - 4 * t, 96.6, 22 - 9 * t, 0.8, 0.38))) }; }) }));
    // The plenum over the trumpets, slim under the cover, and the pipes from the collectors to the tailpipes (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "ferrari-tipo-056:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-87, -41, 2.6).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-87, 6], [-80, 8], [-58, 11], [-41, 9]])(x), zb: 50, zt: curve([[-87, 51.4], [-75, 54.6], [-58, 60], [-41, 65]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    for (const side of [1, -1]) parts.push({ kind: "lathe", piece: "engine", mat: "chrome", name: "sculpt.collector", label: "ferrari-tipo-056:collector", F: { o: [-94, side * 24.6, 21], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[0, 5], [3, 4.6], [6, 2.6]] });
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.uppipeN", points: [[-100, 21, 22], [-107, 21, 23.6], [-110, 22, 28], [-108, 25, 33], [-101, 28.6, 36], [-95, 30, 39], [-96, 30, 43]], r: 2.5 }));
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
// The mirrors stand on the pods and come off with them.
export const sculpt = (CAR) => body.sculpt(CAR).map((part) => (/^sculpt\.mirror/.test(part.name) ? { ...part, piece: part.name.endsWith("F") ? "podF" : "podN" } : part));
