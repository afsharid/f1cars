// The F2004's sculpted bodywork for the 3D view: its shape, measured from race photographs. The camera of each photograph
// was solved from the car's wheels and its published sizes; the outlines below were read on the car's own planes (the two
// flanks at Silverstone 2004 and Goodwood 2006, three-quarter views of chassis 242 on display and of a car in motion; the
// gallery). The builders are shared by the 2004-08 cars (scripts/lib/body2004.mjs). Units 10 mm, x forward, y left, z up
// from the ground; front axle x = 150, rear axle x = -155, nose tip x = 245.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";

export const SHAPE = {
  tip: 245,
  mats: { body: "red", airbox: "red", cover: "red", mirror: "red", pod: "red" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 31], [-8, 31], [20, 31], [42, 29.5], [60, 26.5], [90, 23.5], [122, 21], [150, 17.8], [182, 13.6], [205, 12.2], [225, 10.8], [235, 9.3], [240, 7.6], [243, 5.4], [244.4, 3.4], [245, 1.6]]),
    zb: curve([[-40, 10], [60, 10], [92, 14], [120, 23], [150, 27], [180, 28.6], [225, 29], [237, 28.8], [241.6, 29.2], [244, 30.2], [245, 31.2]]),
    zt: curve([[-40, 65], [-12, 65.5], [2, 63.6], [20, 60.6], [40, 59.6], [58, 61.2], [80, 62], [110, 62], [150, 60.2], [170, 58.4], [185, 56], [200, 52.6], [215, 48], [230, 42.4], [237, 38.8], [241, 36.4], [244, 34], [245, 32.6]]),
  },
  nTop: curve([[-40, 5], [30, 4.4], [60, 4], [150, 4], [200, 3.6], [230, 3], [245, 2.1]]),
  nBot: curve([[-40, 7], [90, 5], [140, 5], [205, 4.8], [232, 3.6], [245, 2]]),
  taper: curve([[-40, 0.06], [40, 0.12], [90, 0.2], [150, 0.2], [220, 0.2], [245, 0.12]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 36, x0: -11, x1: 59, w: curve([[-11, 17], [0, 21], [20, 22], [38, 20], [50, 15], [56, 10], [59, 5]]) },
  screen: [58, 78, 2.6],
  keel: { x: [112, 180], a: curve([[112, 3.4], [135, 5], [160, 4.8], [170, 3.8], [180, 2]]), z: curve([[112, 14], [130, 15.5], [152, 17.4], [168, 19.6], [180, 27]]) },
  pitot: [157, 13.6],
  aerials: [[110, 13], [87, 5], [150, 3]],
  // The block behind the head, then the neck and the egg-shaped mouth.
  hoop: [[-26, 15.5, 60, 77.6, 2.4], [-20, 15.2, 60, 77.8, 2.4], [-14.5, 14.2, 60, 77, 2.4], [-12.4, 12.6, 61, 75.4, 2.4], [-11.6, 10, 62, 73, 2.4]],
  airbox: {
    front: -22.6, rear: -41, zc: 90.6, lip: 0.84, n: [2.15, 2.5], wedge: -0.1,
    a: curve([[-41, 9.2], [-32, 9.8], [-25, 9.4], [-22.6, 8.8]]),
    zb: curve([[-41, 76], [-32, 78], [-25, 80.6], [-22.6, 82]]),
    zt: curve([[-41, 99.2], [-32, 99.6], [-25, 99.3], [-22.6, 98.4]]),
    neck: [[62, -41, -13, 15], [70, -41, -19, 12.4], [76, -41, -23, 10], [80, -41, -25.6, 8.8], [83, -41, -31, 7.6]],
  },
  tcam: { x: -31, z: 103.4, half: 11, chord: 9, mat: "red", foot: 98.6 },
  mirror: { x: 41, y0: 37, y1: 54.4, z: 61.2, h: 6, d: 9.4, sweep: 0.22, stay: [[[37, 44, 53.4], [38, 44, 59.6], 6, 1.6]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 27, rear: -121, roll: { length: 20, share: 0.62, rise: 0.45 },
    inner: curve([[-121, 7], [-112, 8], [-60, 15], [27, 24]]),
    yf: curve([[27, 68], [12, 68.4], [-10, 66], [-30, 62], [-55, 52.5], [-80, 41], [-100, 31.5], [-112, 27], [-121, 23]]),
    ym: curve([[27, 65.4], [12, 66], [-10, 66], [-30, 63.4], [-55, 55], [-80, 43.6], [-100, 33.5], [-112, 28.4], [-121, 24]]),
    yu: curve([[27, 67.4], [10, 68.4], [-12, 68], [-28, 65.4], [-45, 60], [-62, 53], [-80, 45], [-100, 35], [-112, 29], [-121, 24.6]]),
    yo: curve([[27, 67.6], [10, 68.6], [-12, 68.4], [-24, 68], [-40, 67.8], [-62, 66], [-80, 63], [-95, 58.6], [-106, 54], [-112, 51], [-121, 48]]),
    zb: () => 10.6,
    ze: curve([[27, 38], [-10, 37], [-24, 36], [-45, 35], [-65, 34.6], [-80, 36.6], [-92, 41], [-102, 46.4], [-112, 52.6], [-121, 59.4]]),
    // Middle of the top: how far out (share) and how high.
    my: curve([[27, 0.8], [-10, 0.78], [-40, 0.68], [-70, 0.56], [-112, 0.55]]),
    mz: curve([[27, 0.62], [-20, 0.62], [-70, 0.55], [-112, 0.4]]),
    zm: curve([[27, 53], [10, 52.4], [-15, 51], [-40, 47.6], [-62, 43], [-80, 40.6], [-95, 42], [-112, 47], [-121, 50]]),
    ys: curve([[27, 29], [0, 28.6], [-30, 27], [-60, 25], [-85, 23], [-98, 21.8], [-112, 18], [-121, 16.6]]),
    zs: curve([[27, 58.4], [0, 58.6], [-20, 58], [-45, 55], [-70, 52], [-85, 50.8], [-98, 49.8], [-108, 47], [-121, 44]]),
  },
  mouth: { y0: 38, y1: 61.4, z0: 31, z1: 52, n: 4.4, slant: 0.2, depth: 3 },
  // Five short gills on the pod's top, just inside the shoulder's edge.
  gills: [[-17, 0.35, 0.53], [-24, 0.36, 0.54], [-31, 0.37, 0.55], [-38, 0.38, 0.56], [-45, 0.39, 0.57]].map(([x, a, b]) => ({ x, from: a, to: b, slant: -12, h: 0.8, w: 2.2 })),
  // The engine cover: shoulders beside the head, a waist, and the tall crest that falls to the rear wing.
  cover: {
    rear: -157, front: -27,
    ys: curve([[-27, 29.6], [-34, 28.4], [-41, 26.4], [-60, 25], [-85, 23], [-98, 21.8], [-112, 18], [-135, 14.6], [-157, 11]]),
    zs: curve([[-27, 58], [-34, 57.2], [-41, 55.6], [-52, 54], [-70, 52], [-85, 50.8], [-98, 49.8], [-108, 47], [-121, 44], [-135, 42], [-157, 40]]),
    ysh: curve([[-27, 21.6], [-41, 21], [-55, 19.4], [-75, 17.6], [-85, 17.6], [-98, 17.2], [-112, 13.4], [-125, 11.4], [-145, 10], [-157, 7.6]]),
    zsh: curve([[-27, 64.9], [-41, 63.6], [-55, 61], [-70, 58], [-85, 56.6], [-98, 56], [-112, 52.4], [-125, 51], [-145, 49.6], [-157, 46]]),
    yn: curve([[-27, 14.6], [-41, 10.4], [-60, 7.6], [-85, 4.8], [-119, 2.4], [-157, 1.3]]),
    zn: curve([[-27, 66], [-41, 68], [-60, 66], [-85, 63.4], [-119, 58.6], [-140, 54], [-157, 49.4]]),
    yt: curve([[-27, 13], [-41, 7.2], [-60, 4.6], [-85, 2.2], [-119, 1], [-157, 0.6]]),
    zt: curve([[-27, 67], [-34, 70], [-39.8, 74], [-40.6, 98.6], [-48, 98.2], [-60, 95.4], [-80, 88.4], [-100, 81.2], [-119, 74.4], [-132, 69.8], [-146, 64.6], [-157, 60.4]]),
  },
  // White barge boards: a tall board curving from inside the front wheel out to the floor's edge, with a red line along
  // its foot, and a low extension ahead of it.
  boards: [
    { mat: "white", x: [37, 111], y: curve([[37, 69], [48, 60], [57, 51.6], [75, 43.4], [90, 38.6], [111, 35.4]]), z0: curve([[37, 8.6], [60, 11.4], [80, 13], [111, 16]]), z1: curve([[37, 15.4], [45, 22.4], [55, 30.6], [62, 36], [70, 40.4], [80, 42.2], [100, 43], [106, 42], [109.4, 38.6], [111, 32]]), t: 0.8 },
    { mat: "white", name: "sculpt.bargefootN", x: [96, 118], y: curve([[96, 40.4], [118, 36.6]]), z0: curve([[96, 12.4], [118, 14]]), z1: curve([[96, 21.6], [118, 23]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [152, 57, 45.6], [171, 11.6, 43], 5.6, 1.1, 0], ["leg", [149, 57, 45.4], [128, 17, 44.4], 4.4, 1.1, 0],
      ["leg", [152, 57.6, 20.6], [166, 3.6, 21.4], 5, 1.1, 0], ["leg", [148, 57.6, 20.4], [122, 4.4, 17.6], 4.4, 1.1, 0],
      ["pushrod", [150, 55, 22.6], [139, 15.4, 57], 2.4, 1.7, 0, "steel"], ["trackrod", [158, 56, 42.4], [163, 12, 40.4], 2.6, 0.9, 0],
    ],
    rear: [
      ["leg", [-152, 51, 46], [-122, 11, 41], 4.6, 1.1, 0], ["leg", [-157, 51, 46], [-178, 9, 41], 4, 1.1, 0],
      ["leg", [-151, 52, 19.6], [-116, 12, 20], 5, 1.2, 0], ["leg", [-158, 52, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-153, 49, 21.6], [-146, 10.4, 44], 2.6, 1.7, 0], ["trackrod", [-165, 51, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 53, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverTop }) {
    const parts = [];
    // The horn: the shoulder's shelf climbs on as a curved vane ahead of the rear tyre.
    const root = podOutline(-121).slice(24, 49).reverse(); // the pod's top where it ends, from the seam to the shoulder's edge
    const horn = range(-146, -121, 1).map((x) => {
      const yo = curve([[-121, 48], [-126, 47.2], [-135, 45.6], [-146, 44]])(x), zo = curve([[-121, 59.4], [-125, 62.4], [-130, 65], [-136, 66], [-142, 64.6], [-146, 61]])(x), yi = curve([[-121, 17], [-126, 26], [-133, 32.6], [-146, 37]])(x), zi = curve([[-121, 44], [-134, 52], [-146, 53]])(x);
      const own = smooth01((-121 - x) / 9); // it takes up the pod's skin and has its own section 90 mm on
      return { s: r3(x), poly: roundPoly(sheet(root.map(([ry, rz], i) => { const t = (ry - root[0][0]) / (root.at(-1)[0] - root[0][0]); const y = yi + (yo - yi) * t, line = zi + (zo - zi) * (0.55 * t + 0.45 * t ** 2.4), r = rz + (zo - 59.4) * t ** 2 + (zi - 44) * (1 - t); return [y, r + (line - r) * own - 0.35]; }), 0.7)) };
    });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.flipup", label: "flipup", F: XF, caps: ["red", "red"], stations: horn }));
    // The winglet on the pod's top: a curved leg, a plate leading out from it and a fence at its end.
    const leg = [[58, 47], [60, 52], [62.6, 57], [65, 60.4], [68, 64], [70, 64]];
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.winglet", label: "winglet", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: ["red", "red"], stations: leg.slice(0, 5).map(([x, z], i) => ({ s: z, poly: roundPoly(rounded4(-x - 3.4, 45 - i * 0.7, 7.4 + i * 0.9, 0.9, 0.4)) })) }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "red", name: "podN.winglet", label: "winglet", F: YF, caps: ["red", "red"], stations: range(41.6, 57, 1.4).map((y) => ({ s: r3(y), poly: roundPoly(ccw([[-64, 61.6], [-68, 62], [-74, 62.5], [-80, 63.2], [-80, 62.6], [-74, 61.8], [-68, 61.2], [-64.4, 60.9]])) })) }));
    parts.push(...pair(board("podN", "red", "podN.winglet", [[-64.4, 53], [-79.6, 53.4], [-80.6, 54.4], [-80.6, 63.8], [-64.4, 62]], 57, 0.8, { label: "winglet" })));
    // The periscope exhausts leave through the pod's top: a dark opening, the tailpipe and the carbon cowl ahead of it.
    const patch = (x0, x1, y0, y1) => range(x1, x0, 1.5).map((x) => { const t = (2 * (x - (x0 + x1) / 2)) / (x0 - x1); const w = Math.sqrt(Math.max(0.01, 1 - t ** 2)); const c = (y0 + y1) / 2, h = ((y1 - y0) / 2) * w; return { s: r3(x), poly: roundPoly(sheet(range(c - h, c + h, (2 * h) / 8).map((y) => [y, Math.max(...[podTop(x, y), coverTop(x, y)].filter(Number.isFinite)) + 0.12]), 0.24)) }; });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.exhaustwell", F: XF, caps: ["void", "void"], stations: patch(-76, -110, 24, 41) }));
    const cowl = (x, a, zb, zt) => ({ s: x, poly: roundPoly(superSection({ a, zb, zt, nTop: 1.8, nBot: 4, N: 36 }).map(([y, z]) => [y + 31.5, z])) });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "sculpt.exhaustN", F: XF, caps: ["void", "carbon2"], stations: [cowl(-95, 5.6, 45, 65.6), cowl(-91, 6, 45, 62.4), cowl(-86, 6, 45.4, 57), cowl(-81, 5, 46, 52.4), cowl(-76.4, 2.4, 47, 48.8)] }));
    parts.push(...both({ kind: "tube", piece: "podN", mat: "steel", name: "sculpt.tailpipeN", points: [[-90, 31.5, 46], [-96, 31.5, 52], [-101.6, 31.5, 60.6]], r: 3.3 }));
    parts.push({ kind: "lathe", piece: "podN", mat: "void", name: "sculpt.tailpipeN", F: { o: [-101.6, 31.5, 60.6], a: [-0.545, 0, 0.838], u: [0, 1, 0], v: [-0.838, 0, -0.545] }, profile: [[0.05, 0.05], [0.05, 2.9]] }, { kind: "lathe", piece: "podF", mat: "void", name: "sculpt.tailpipeF", F: { o: [-101.6, -31.5, 60.6], a: [-0.545, 0, 0.838], u: [0, 1, 0], v: [-0.838, 0, -0.545] }, profile: [[0.05, 0.05], [0.05, 2.9]] });
    // White blades either side of the airbox, small fins on the shoulders.
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "white", name: "sculpt.bladeN", F: YF, caps: ["white", "white"], stations: range(5, 27, 1.1).map((y) => { const t = (y - 5) / 22; return { s: r3(y), poly: roundPoly(ccw(rounded4(-49 - 3 * t, 95.4 - 0.4 * t, 18 - 6.5 * t, 0.9, 0.42))) }; }) }));
    parts.push(...pair(board("cover", "red", "sculpt.shoulderfinN", [[-10, 62], [-27, 62.8], [-27, 67.4], [-20, 66.6]], 22.6, 0.6)));
    // The plenum over the trumpets, slim under the cover, and the pipes from the collectors to the tailpipes (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "ferrari-tipo-053:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-96, -41, 3).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-96, 6], [-88, 8], [-60, 11], [-41, 9]])(x), zb: 50, zt: curve([[-96, 50.6], [-80, 53.6], [-60, 59.4], [-41, 65]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    for (const side of [1, -1]) parts.push({ kind: "lathe", piece: "engine", mat: "chrome", name: "sculpt.collector", label: "ferrari-tipo-053:collector", F: { o: [-102, side * 24.4, 21.4], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[0, 5], [3, 4.6], [6, 2.6]] });
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.uppipeN", points: [[-108, 20.6, 24], [-112, 21, 27], [-112.6, 23, 33], [-108, 27, 38.4], [-100, 31, 39.6], [-93, 31.5, 40.6], [-90, 31.5, 41]], r: 2.5 }));
    return parts;
  },
};

export const { sculpt, podOutline, coverOutline } = body2004(SHAPE);
