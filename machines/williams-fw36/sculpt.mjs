// The FW36's sculpted bodywork for the 3D view: a nose that ends in a low, rounded thumb ahead of the front wing and stands
// on two broad legs, an airbox on slim posts with an opening behind them, sidepods undercut to the floor that close round
// the tailpipe in a wide arch, and a cover whose fin carries the Martini stripes. Its shape was measured from photographs:
// the cameras of ten were solved together from the wheels, the rules' sizes and points seen in several of them, and the
// outlines below were read on the car's own planes or triangulated between views (the British, Italian, Chinese and
// Singapore Grands Prix of 2014 and show cars; the gallery and sources.md). The builders are the ones the 2004-13 cars use
// (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 188, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const WHITE = "paintwhite", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
export const SHAPE = {
  tip: 307.8,
  cockpit: 29,
  mats: { body: WHITE, airbox: WHITE, cover: WHITE, mirror: WHITE, stay: WHITE, pod: WHITE, duct: "black", mast: WHITE, hoop: WHITE, belt: "beltblue" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 28], [40, 28.6], [80, 28.4], [94, 27.5], [113, 23.8], [132, 21], [150, 18.4], [170, 16.6], [190, 15.6], [221, 15.4], [240, 15.6], [255, 15.6], [265, 14.8], [275, 12.4], [283, 9.8], [291, 8], [299, 6.7], [303, 5.8], [306, 4.2], [307.4, 2.6], [307.8, 1.6]]),
    zb: curve([[-40, 25], [60, 26.4], [78, 28], [97, 31.1], [115, 33.7], [132, 36], [156, 39], [185, 43], [205, 45.6], [220, 46.2], [230, 44.6], [240, 40], [250, 36.6], [262, 32.8], [270, 28.6], [277, 25], [283, 22.3], [289, 19.4], [293, 18], [299, 16.8], [303, 16.9], [306, 18.8], [307.4, 21], [307.8, 22.4]]),
    zt: curve([[-40, 62], [0, 64], [40, 65], [70, 65.4], [90, 66], [100, 67.2], [110, 68.8], [128, 69.7], [150, 69.5], [167, 69.1], [177, 68.6], [186, 67.7], [196, 66.6], [206, 64.7], [216, 62.4], [225, 59.8], [235, 56.8], [245, 53.9], [254, 51.1], [264, 48], [274, 44.8], [283, 41.2], [293, 37.2], [299, 34.2], [303, 31.6], [306, 28.8], [307.4, 26.2], [307.8, 24.8]]),
  },
  nTop: curve([[-40, 5], [60, 5], [120, 6], [210, 7], [245, 6], [262, 4], [278, 3], [292, 2.4], [308, 2]]),
  nBot: curve([[-40, 7], [90, 7], [140, 7], [205, 7], [235, 8], [256, 7], [266, 4], [274, 2.8], [285, 2.3], [308, 2]]),
  taper: curve([[-40, 0.03], [70, 0.04], [120, 0.06], [180, 0.06], [240, 0.02], [308, 0]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 34, x0: 20, x1: 105, w: curve([[20, 15], [30, 16.4], [50, 17], [80, 17.4], [93, 17.2], [99, 15.4], [103, 11.4], [105, 7]]) },
  screen: [106, 125, 1.4],
  pitot: [140, 0.2],
  aerials: [[131, 13], [160, 13]],
  // The white hump behind the helmet, from the headrest up to the posts.
  hoop: [[-12, 11.6, 56, 82, 2.6], [0, 11, 56, 81.6, 2.6], [12, 10.4, 56, 80.4, 2.5], [22, 10, 56, 79, 2.4], [30, 9.4, 56, 77.4, 2.4], [33, 8.4, 57, 75.8, 2.4]],
  // The box: a rounded mouth on slim posts, with daylight behind them.
  airbox: {
    front: 21, rear: -8, zc: 95, lip: 0.82, n: [2.3, 2.6], neckN: 3, wedge: 0,
    a: curve([[-8, 9], [6, 8.6], [21, 8.2]]),
    zb: curve([[-8, 82], [0, 86], [6, 87.2], [21, 86.6]]),
    zt: curve([[-8, 102.3], [4, 102.6], [21, 102.8]]),
    neck: [[78, -14, 2, 8], [84, -13, 1, 7.4], [90, -12, 3, 7.4]],
  },
  tcam: { x: 9, z: 111.4, half: 12.6, chord: 20, mat: "black", foot: 102.6 },
  mirror: { x: 83.6, y0: 37, y1: 52.8, z: 72, h: 8, d: 9, sweep: 0.1, stay: [[[80, 39.6, 64.4], [81.4, 40, 70], 5.4, 1], [[80, 48.6, 64.8], [81.4, 48.6, 70], 5.4, 1]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 63, rear: -115.5, roll: { length: 12, share: 0.3, rise: 0.4 },
    lean: (x, y) => smooth01((x - 30) / 33) * 5 * smooth01((58 - y) / 26),
    inner: curve([[-116, 1.6], [-104, 6], [-95, 12], [-60, 18], [20, 23], [63, 24]]),
    yf: curve([[63, 47], [54, 52], [43, 55], [33, 58], [13, 61], [-8, 62], [-21, 61.4], [-34, 59], [-48, 55], [-63, 49.4], [-76, 43.4], [-93, 36], [-105, 31.6], [-115.5, 30]]),
    ym: curve([[63, 55], [54, 59.4], [43, 63.4], [33, 65.4], [13, 67.6], [-8, 67.8], [-21, 66.4], [-34, 63.6], [-48, 59.8], [-63, 54.2], [-76, 48.6], [-93, 41], [-105, 37], [-115.5, 35.6]]),
    yu: curve([[63, 65], [54, 68.6], [43, 70.6], [30, 71.4], [12, 71.2], [-4, 70.4], [-18, 68.8], [-29, 66.8], [-43, 62.8], [-60, 57.2], [-76, 51], [-87, 46.4], [-100, 41.8], [-115.5, 38.4]]),
    yo: curve([[63, 65.2], [54, 68.8], [43, 70.8], [30, 71.6], [12, 71.4], [-4, 70.6], [-18, 69], [-29, 67], [-43, 63], [-60, 57.4], [-76, 51.2], [-87, 46.6], [-100, 42], [-115.5, 38.6]]),
    zb: curve([[63, 28.6], [48, 28.6], [31, 27.3], [15, 25.6], [-2, 24.4], [-19, 24], [-35, 24.4], [-52, 25.6], [-69, 27], [-86, 29], [-103, 32.3], [-115.5, 34.4]]),
    ze: curve([[63, 57], [54, 59], [36, 57.4], [12, 54], [-4, 50.6], [-18, 47], [-29, 43.6], [-43, 38.6], [-60, 35.4], [-80, 34.6], [-100, 35.6], [-115.5, 37]]),
    my: curve([[63, 0.76], [54, 0.74], [36, 0.7], [0, 0.68], [-40, 0.66], [-80, 0.62], [-115.5, 0.6]]),
    mz: curve([[63, 0.6], [30, 0.5], [-20, 0.42], [-43, 0.36], [-70, 0.46], [-87, 0.6], [-115.5, 0.76]]),
    zm: curve([[63, 69], [54, 71], [36, 70.6], [12, 69], [-4, 65.6], [-18, 61.6], [-29, 56.4], [-43, 48], [-60, 44], [-76, 42], [-87, 41.4], [-100, 43], [-115.5, 46]]),
    ys: curve([[63, 27.6], [53, 25.6], [30, 26], [18, 28], [7, 29.8], [-18, 29.7], [-31, 29.2], [-45, 28.4], [-59, 26.5], [-73, 24], [-87, 20.6], [-95, 17], [-101, 12.4], [-107, 7], [-111, 4.4], [-115.5, 3]]),
    zs: curve([[63, 71.4], [53, 72.4], [30, 73], [7, 72.2], [-4, 71.2], [-18, 69], [-31, 67], [-45, 65.6], [-59, 64], [-73, 62.8], [-95, 61.8], [-104, 60.6], [-111, 58.6], [-115.5, 57.2]]),
  },
  mouth: { y0: 32.4, y1: 63, z0: 39, z1: 61.4, n: 3.6, slant: 0, wedge: 0.62, depth: 3.4, duct: [[-34, 0.5], [-22, 0.62], [-10, 0.76], [-3, 0.92], [0, 1]] },
  floorstay: 40,
  bayLow: 7,
  radiator: { at: [-26, 13.5], y: [33, 53] },
  // The engine cover: seams along the stripes' lower edge, shoulders, a tall ridge, and the fin that runs on to the tail.
  cover: {
    rear: -149, front: 6,
    ys: curve([[6, 29.8], [-18, 29.7], [-31, 29.2], [-45, 28.4], [-59, 26.5], [-73, 24], [-87, 20.6], [-95, 16.6], [-101, 11.4], [-107, 5.6], [-112, 3], [-120, 2], [-149, 1.1]]),
    zs: curve([[6, 71.3], [-4, 70.8], [-18, 68.8], [-31, 66.8], [-45, 65.4], [-59, 63.8], [-73, 62.6], [-95, 61.8], [-101, 62.4], [-107, 64.6], [-112, 66.2], [-149, 67]]),
    ysh: curve([[6, 18.4], [-20, 17], [-50, 15.6], [-80, 13], [-95, 9.6], [-104, 6], [-112, 2.4], [-120, 1.7], [-149, 1]]),
    zsh: curve([[6, 76.1], [-6, 76], [-20, 75.3], [-50, 72], [-80, 68.6], [-100, 66.8], [-112, 67.2], [-149, 67.2]]),
    yn: curve([[6, 9.6], [-10, 9.4], [-20, 8.8], [-40, 7.4], [-58, 6], [-80, 4.4], [-100, 3], [-112, 2], [-149, 0.9]]),
    zn: curve([[6, 80], [-4, 86], [-14, 90], [-40, 88], [-58, 84.6], [-80, 78], [-100, 71.4], [-114, 68.4], [-130, 67.9], [-149, 67.4]]),
    yt: curve([[6, 9], [-4, 8.6], [-20, 6.6], [-40, 4.2], [-58, 2.9], [-80, 2], [-112, 1.3], [-149, 0.7]]),
    zt: curve([[6, 80.6], [2, 82.6], [-6, 101.4], [-22, 101.3], [-38, 101.7], [-54, 102.5], [-59, 101.8], [-72, 96.9], [-84.5, 91.8], [-97, 86.7], [-114, 80.2], [-131, 73.9], [-149, 67.9]]),
  },
  boards: [
    // The boards under the tub, and the turning vane under the nose.
    { mat: "carbon2", name: "sculpt.bargeboardN", x: [70, 98], y: curve([[70, 40], [84, 33], [98, 28]]), z0: curve([[70, 10.6], [98, 10.6]]), z1: curve([[70, 20], [84, 26.6], [98, 28]]), t: 0.8 },
    { mat: "carbon2", name: "sculpt.bargewingN", x: [76, 92], y: curve([[76, 46], [92, 38]]), z0: curve([[76, 10.6], [92, 10.6]]), z1: curve([[76, 17], [84, 19.6], [92, 18]]), t: 0.7 },
    { mat: "carbon2", name: "sculpt.turningvaneN", x: [146, 174], y: curve([[146, 14], [174, 11]]), z0: curve([[146, 15], [174, 18]]), z1: curve([[146, 38], [174, 41]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [189, 57, 45.6], [192.6, 14.8, 55], 8, 1.5, 0], ["leg", [183, 57, 45.6], [177, 16, 56.4], 6, 1.6, 0],
      ["leg", [189, 58.6, 21.6], [198, 9, 41], 9, 1.4, 0], ["leg", [183, 58.6, 21.4], [155.6, 17.4, 48.4], 8, 2, 0],
      ["pushrod", [186, 56, 25], [172, 16, 57.6], 3.4, 2, 0], ["trackrod", [195, 58, 36], [197, 14, 47], 3.4, 1.2, 0],
    ],
    // The pull rod runs from the upper wishbone's outer end down to a rocker low on the gearbox.
    rear: [
      ["leg", [-152, 53, 48], [-108, 17, 47.6], 4.6, 1.1, 0], ["leg", [-157, 53, 48], [-180, 9, 44], 4, 1.1, 0],
      ["leg", [-151, 54, 19.6], [-116, 13, 21], 5, 1.2, 0], ["leg", [-158, 54, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-152, 51, 45], [-138, 11.6, 19], 2.4, 1.5, 0], ["trackrod", [-148, 53, 32], [-112, 11, 34], 2.4, 0.9, 0], ["shaft", [-155, 55, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverOutline }) {
    const parts = [];
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    const upright = (piece, mat, name, z0, z1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: ZF, caps: [mat, mat], stations: range(z0, z1, step).map((z) => ({ s: r3(z), poly: roundPoly(sheet(line(z), t)) })), ...extra }));
    const { a, zb, zt } = SHAPE.tub;
    const tubTop = (x, y) => { const n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };
    // The nose's two legs: its flanks carry on down to the front wing, a hollow between them.
    const legF = curve([[13, 274.2], [20, 272.6], [26, 270.2], [31.8, 268], [36.6, 264.4], [41, 258], [46, 250]]), legR = curve([[13, 248.6], [18, 251.6], [24.5, 252.6], [31.7, 247], [35, 242], [39.4, 236], [46, 230]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: WHITE, name: "sculpt.noselegN", F: ZF, caps: [WHITE, WHITE], stations: range(13, 46, 0.9).map((z) => {
      const x1 = legF(z), x0 = legR(z), w = 0.7 + 2.6 * smooth01((z - 26) / 14), k = smooth01((z - 15) / 17);
      // Its outer face is the nose's own flank carried down, a little closer in at the foot, toed out to the rear.
      return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 3, nBot: 3, N: 40 }).map(([u, v]) => { const x = u + (x0 + x1) / 2, out = (13.9 - 0.12 * u) * (1 - k) + (a(Math.min(x, 262)) + 0.08) * k; return [x, out + v - w]; })) };
    }) }));
    // The camera pods under the nose's flanks.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.nosecamN", F: YF, caps: ["carbon2", "carbon2"], stations: range(12.6, 25.6, 0.8).map((y) => { const e = Math.min(1, 0.72 + (25.6 - y) * 0.4); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 8.6 * e, zb: 44 + (1 - e) * 1.2, zt: 48 - (1 - e) * 1.2, nTop: 3.2, nBot: 3.2, N: 32 }).map(([u, z]) => [u + 214, z]))) }; }) }));
    // The small upright on the scuttle, and the bent pitot tube ahead of it.
    parts.push({ kind: "shape", piece: "chassis", mat: WHITE, name: "sculpt.scuttlepost", F: YF, outline: ccw([[152, 69], [151.6, 75], [147.8, 75.2], [147.4, 69]]), s0: -2.2, s1: 2.2, bevel: 0.4 });
    parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.nosepitot", points: [[188, 0, 66.6], [188, 0, 75.6], [188.6, 0, 76.4], [199, 0, 76.6]], r: 0.24 });
    // The cockpit's raised sides: the white collar that carries the stripes, its inner face grey, running back into the cover.
    const rim = curve([[-20, 74.6], [-8, 76], [8, 76.6], [28, 76.4], [42, 75.6], [56, 74.4], [66, 73.3], [72, 71.6], [76, 68.6], [82, 66.8], [90, 66.2]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: WHITE, name: "sculpt.collarN", F: XF, caps: [WHITE, WHITE], stations: range(3, 84, 1.5).map((x) => {
      const ahead = smooth01((x - 56) / 22), w = 15.6 + 2 * smooth01((x - 20) / 40), base = zt(x) - 3, out = 30.4 * (1 - ahead) + (a(x) - 0.6) * ahead;
      const low = Math.min(base + 1, podTop(Math.min(x, 62), Math.max(out, 30)) - 0.6) * (1 - ahead) + (tubTop(x, Math.min(out, a(x) - 1)) - 0.6) * ahead;
      const z = Math.max(rim(x), base + 0.6), h = z - base, sink = 2.4 * smooth01((8 - x) / 3) + 3 * smooth01((x - 74) / 10), g = 2;
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w + 0.1, base + 0.7 * h], [w + 0.4 * g, z - 0.05 * h], [w + g, z - 0.2], [w + g + 0.45 * (out - w - g), z - 0.16 * (z - low)], [w + g + 0.8 * (out - w - g), low + 0.42 * (z - low)], [out, low]], 6).map(([y, q]) => [y, q - sink]))) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.rimpadN", F: XF, caps: ["black", "black"], stations: range(20, 80, 1.5).map((x) => { const w = 15.6 + 2 * smooth01((x - 20) / 40), z = rim(x) - 0.8; return { s: r3(x), poly: roundPoly(ccw(rounded4(w, (z + 56) / 2, 1.6, z - 56, 0.6))) }; }) }));
    // The pad on the hump's face, and the camera's broad foot on the airbox.
    parts.push({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.humppad", F: XF, caps: ["pad", "pad"], stations: [[32, 1], [34, 1], [34.8, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 7.4 * k, zb: 58, zt: 56 + 18.4 * k, nTop: 2.6, nBot: 5, N: 36 })) })) });
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcambase", F: ZF, caps: ["black", "black"], stations: [[101.8, 10.6, 2.6], [104, 9.4, 2], [110, 8, 1.5]].map(([z, u, v]) => ({ s: z, poly: roundPoly(superSection({ a: u, zb: -v, zt: v, nTop: 3, nBot: 3, N: 32 }).map(([q, w]) => [q + 9, w])) })) });
    // The airbox's two front posts.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: WHITE, name: "sculpt.postN", F: ZF, caps: [WHITE, WHITE], stations: [[77, 13.4, 4.6, 1.3], [81, 14, 4.8, 1], [86, 14.4, 5, 1], [89, 14.6, 5, 1.3]].map(([z, x, y, k]) => ({ s: z, poly: roundPoly(rounded4(x, y, 3.8 * k, 1.3 * k, 0.6 * k)) })) }));
    // Five small gills a side behind the hump.
    const flank = (x, z) => { const o = coverOutline(x).outer; for (let i = 1; i < o.length; i++) if (o[i - 1][1] <= z && o[i][1] >= z) return o[i - 1][0] + ((o[i][0] - o[i - 1][0]) * (z - o[i - 1][1])) / (o[i][1] - o[i - 1][1] || 1); return 10; };
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const x = -7 - 4.6 * i, line = (dx, off) => range(0, 1, 0.2).map((t) => { const z = 78.6 + 4.6 * t; return [r3(x + dx + 1.6 * t), r3(s * (flank(x + dx, z) + off)), r3(z)]; }); parts.push({ kind: "tube", piece: "cover", mat: WHITE, name: "cover.gill", points: line(0, 0), r: 0.8 }, { kind: "tube", piece: "cover", mat: "void", name: "cover.gillslit", points: line(-0.95, 0), r: 0.3 }); }
    // Five more on each pod's shoulder, outboard of the rim.
    const shoulder = (x, y) => { const o = podOutline(x); let z = 0; for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; if ((a[0] - y) * (b[0] - y) <= 0 && a[0] !== b[0]) z = Math.max(z, a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0])); } return z; };
    for (let i = 0; i < 5; i++) { const x = 50 - 4.8 * i, line = (dx, off) => range(0, 1, 0.2).map((t) => { const y = 43 + 4.4 * t; return [r3(x + dx - 1.2 * t), r3(y), r3(shoulder(x + dx, y) + off)]; }); parts.push(...both({ kind: "tube", piece: "podN", mat: WHITE, name: "podN.gill", points: line(0, -0.1), r: 0.8 }), ...both({ kind: "tube", piece: "podN", mat: "void", name: "podN.gillslit", points: line(-0.95, 0), r: 0.3 })); }
    // The white tail behind the fin's foot, and the dark opening of the pods' arch round the tailpipe.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.tailopen", F: XF, caps: ["void", "void"], stations: [-115.9, -115.2].map((x) => { const p = podOutline(-115.5), cy = 17, cz = 42; return { s: x, poly: roundPoly(p.map(([y, z]) => [Math.max(0.2, y - 1.1 * Math.sign(y - cy) * Math.min(1, Math.abs(y - cy) / 6)), z - 1.1 * Math.min(1, Math.max(-1, (z - cz) / 5))])) }; }) }));
    // The tall white board ahead of the pod, stepped in its rear edge, slotted at its foot, on a carbon shoe.
    const front = curve([[9.6, 80.4], [16.3, 77.6], [22, 77.4], [30, 79.6], [40, 80.2], [64.6, 80.2]]), rear = curve([[9.6, 61], [16.3, 63.2], [45, 63.3], [47.4, 64.4], [52.4, 69.4], [53.6, 69.9], [54.4, 64], [64.6, 64]]);
    const at = (x, z) => { const u = (80 - x) / 17, k = smooth01((z - 14) / 40); return (59 + 7.3 * u) * (1 - k) + (70 + u) * k; };
    const vane = (z) => range(0, 1, 0.1).map((q) => { const x = rear(z) + (front(z) - rear(z)) * q; return [x, at(x, z)]; });
    upright("chassis", WHITE, "podN.vane", 16.4, 64.8, 0.8, vane, 0.8, { label: "winglet" });
    upright("chassis", "carbon2", "podN.vanefoot", 9.6, 16.4, 0.85, vane, 0.9, { label: "winglet" });
    upright("chassis", "black", "podN.vaneedge", 24, 64.6, 1, (z) => { const x = front(z); return [[x - 0.5, at(x, z)], [x + 0.5, at(x, z)]]; }, 1, { label: "winglet" });
    upright("chassis", "void", "podN.vaneslot", 16.4, 25, 1, (z) => { const x = 70.2 + (z - 16.4) * 0.16; return [[x - 0.7, at(x, z)], [x + 0.7, at(x, z)]]; }, 1.1, { label: "winglet" });
    // The board's top turns in to the pod; the mirror stands on a blade that runs from the tub to it.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: WHITE, name: "podN.vanestay", label: "winglet", F: YF, caps: [WHITE, WHITE], stations: range(60, 71, 1).map((y) => { const t = (y - 60) / 11; return { s: r3(y), poly: roundPoly(ccw(rounded4(70 + 1.6 * t, 64.8 - 0.2 * t, 14 + 2 * t, 0.9, 0.4))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: WHITE, name: "sculpt.sidebladeN", F: YF, caps: [WHITE, WHITE], stations: range(24, 52, 1.4).map((y) => { const t = (y - 24) / 28; return { s: r3(y), poly: roundPoly(ccw(rounded4(82 - 5 * t, 63.6 + 1.2 * t, 17 - 5 * t, 1, 0.45))) }; }) }));
    // The pod's black foot under a dark blue edge, from the floor up to the flank.
    const foot = (x) => { const p = podOutline(Math.min(Math.max(x, -112), 62)); return p[0]; };
    const outer = curve([[-114, 27], [-90, 38], [-70, 48], [-40, 58.6], [-10, 63], [20, 62], [50, 58], [68, 53]]);
    strip("chassis", "carbon2", "sculpt.podfootN", -112, 66, 1.5, (x) => { const [y, z] = foot(x), top = z + 0.6; return range(0, 1, 0.125).map((t) => [outer(x) + (y - 0.6 - outer(x)) * t ** 0.8, 10.4 + (top - 10.4) * t ** 1.7]); }, 0.7);
    strip("podN", "paintnavy", "podN.hem", -112, 46, 1.5, (x) => { const [y, z] = foot(x), k = smooth01((46 - x) / 40) * 3; return range(0, 1, 0.25).map((t) => [y + 0.15 - 0.9 * t * k * 0.33, z + 0.25 - t * k]); }, 0.6);
    // The tub's underside: bare carbon down to the splitter.
    parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bib", F: XF, caps: ["carbon2", "carbon2"], stations: range(-40, 140, 4).map((x) => { const f = smooth01((x - 84) / 56), w = 23 - 10 * f, zl = 5.4 + 13 * f; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: zl, zt: zb(x) + 1.6, nTop: 7, nBot: 7, N: 32 })) }; }) });
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
export const sculpt = (CAR) => body.sculpt(CAR);
