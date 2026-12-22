// The FW26's sculpted bodywork for the 3D view, as it raced until the summer of 2004: the short "walrus" nose on two tusks.
// Its shape was measured from photographs. The camera of each was solved from the car's wheels and its published sizes;
// the outlines below were read on the car's own planes (Regent Street and Indianapolis 2004, Spa 2004 for the pods and the
// engine cover, the Donington collection's car from close by; the gallery). The builders are shared by the 2004-08 cars
// (scripts/lib/body2004.mjs). Units 10 mm, x forward, y left, z up from the ground; front axle x = 150, rear axle x = -155.
import { XF, YF, blade, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";

const ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

export const SHAPE = {
  tip: 219.6,
  mats: { body: "white", airbox: "white", cover: "navy", mirror: "navy", stay: "navy", pod: "navy", keel: "navy", hoop: "navy", mast: "black", tcamfoot: "orange" },
  // Monocoque and nose: half-width, underside, top. The nose ends short and blunt, wide between its tusks.
  tub: {
    a: curve([[-40, 29.4], [-26, 30.4], [-6, 31], [20, 31], [42, 29.4], [60, 27], [90, 24], [122, 21.6], [150, 20], [180, 19], [195, 18.2], [205, 17], [212, 15.2], [216, 12.8], [218.6, 9], [219.4, 5.6], [219.6, 3]]),
    zb: curve([[-40, 10], [60, 10], [92, 14.6], [120, 23.6], [150, 29.4], [180, 32.6], [205, 35], [214, 36.4], [218, 38], [219.6, 40]]),
    zt: curve([[-40, 55], [-33, 61], [-20, 64.6], [-10, 65.4], [20, 64.6], [40, 65.2], [58, 66], [80, 66.2], [110, 65.8], [140, 64.4], [160, 62.2], [180, 57.8], [195, 52.8], [205, 48.8], [212, 45.8], [216, 44], [218.6, 42.6], [219.6, 41.6]]),
  },
  nTop: curve([[-40, 3], [-26, 4], [-12, 5], [30, 5], [60, 5.4], [150, 5.4], [190, 4.6], [210, 3.6], [219.6, 2.4]]),
  nBot: curve([[-40, 7], [90, 4], [140, 3.4], [200, 3], [219.6, 2.2]]),
  taper: curve([[-40, 0.06], [40, 0.14], [90, 0.28], [150, 0.3], [200, 0.2], [219.6, 0.1]]),
  well: { floor: 36, x0: -11, x1: 63, w: curve([[-11, 17], [0, 21], [20, 21.6], [40, 20], [52, 15.4], [59, 10.4], [63, 5]]) },
  bayLow: 6,
  screen: null,
  pitot: [112, 9],
  aerials: [[96, 5], [84, 6]],
  // The dark-blue disc behind the head, then the neck and the trapezoid mouth.
  hoop: [[-26, 14.6, 58, 79.4, 2.1], [-18, 14.6, 58, 79.4, 2.1], [-14.6, 13.8, 58.6, 78.6, 2.1], [-13, 12.2, 60, 76.8, 2.1]],
  airbox: {
    front: -20.6, rear: -41, split: 77, zc: 91.4, lip: 0.84, n: [2.6, 4], wedge: -0.24,
    a: curve([[-41, 9.4], [-32, 9], [-25, 8.4], [-20.6, 7.8]]),
    zb: curve([[-41, 76], [-32, 80], [-25, 83], [-20.6, 84]]),
    zt: curve([[-41, 99], [-32, 99.6], [-25, 99.4], [-20.6, 98.6]]),
    neck: [[62, -41, -14, 14.4], [70, -41, -17, 12.6], [77, -41, -19, 11], [82, -41, -20.4, 9.6], [86, -41, -23, 8.4]],
  },
  tcam: { x: -30, z: 107, half: 13.6, chord: 8, mat: "orange", foot: 98.6 },
  mirror: { x: 40, y0: 28.4, y1: 43.6, z: 71.4, h: 5.4, d: 8, sweep: 0.14, stay: [[[35, 33.4, 55], [38, 34.4, 70], 4, 1.1]] },
  pod: {
    front: 34, rear: -121, roll: { length: 14, share: 0.42, rise: 0.4 },
    inner: curve([[-121, 7], [-112, 8], [-60, 15], [34, 24]]),
    yf: curve([[34, 65], [20, 65.6], [0, 64.6], [-24, 61], [-45, 54], [-70, 43.6], [-95, 33], [-112, 26.6], [-121, 23]]),
    ym: curve([[34, 67.4], [20, 68], [0, 67.4], [-24, 65], [-45, 58.4], [-70, 47], [-95, 35.4], [-112, 28.4], [-121, 24.4]]),
    yu: curve([[34, 68.2], [16, 68.6], [-8, 68.4], [-24, 66.4], [-45, 61], [-70, 50], [-95, 38], [-112, 30], [-121, 25.6]]),
    yo: curve([[34, 68.4], [16, 68.8], [-8, 68.6], [-24, 68.4], [-45, 68.2], [-66, 67], [-84, 64.4], [-98, 60.6], [-108, 56.6], [-121, 50.6]]),
    zb: curve([[-121, 12], [-60, 10.8], [34, 10.6]]),
    ze: curve([[34, 45], [-8, 44.6], [-24, 43.6], [-45, 41], [-64, 40], [-80, 41.8], [-94, 46], [-104, 50.4], [-112, 54.6], [-121, 60]]),
    my: curve([[34, 0.84], [-10, 0.82], [-40, 0.72], [-70, 0.58], [-112, 0.55]]),
    mz: curve([[34, 0.5], [-20, 0.55], [-70, 0.55], [-112, 0.4]]),
    zm: curve([[34, 53.6], [10, 53.4], [-15, 52], [-40, 48.4], [-62, 44.6], [-80, 43.4], [-95, 45], [-112, 49.4], [-121, 52]]),
    ys: curve([[34, 29], [0, 28.6], [-30, 27], [-60, 25], [-85, 23], [-98, 21.8], [-112, 18], [-121, 16.6]]),
    zs: curve([[34, 57], [0, 58], [-20, 57.6], [-45, 55], [-70, 52], [-85, 50.8], [-98, 49.8], [-108, 47], [-121, 44]]),
  },
  mouth: { y0: 38.4, y1: 63.4, z0: 21, z1: 48.6, n: 7, depth: 2.6 },
  // Upright louvres in the flank behind the white panel, where the pod tucks in.
  gills: [-38, -42, -46, -50, -54].map((x) => ({ x, from: 0.02, to: 0.14, slant: 0, h: 0.5, w: 1.8 })),
  cover: {
    rear: -157, front: -27,
    ys: curve([[-27, 29.6], [-34, 28.4], [-41, 26.4], [-60, 25], [-85, 23], [-98, 21.8], [-112, 18], [-135, 14.6], [-157, 11]]),
    zs: curve([[-27, 57.4], [-34, 56.8], [-41, 55.4], [-52, 54], [-70, 52], [-85, 50.8], [-98, 49.8], [-108, 47], [-121, 44], [-135, 42], [-157, 40]]),
    ysh: curve([[-27, 22], [-41, 21.2], [-55, 19.4], [-75, 18], [-98, 17.6], [-112, 13.4], [-125, 11.4], [-145, 10], [-157, 7.6]]),
    zsh: curve([[-27, 64.9], [-41, 63.4], [-55, 60.6], [-70, 58.4], [-85, 57.8], [-98, 57], [-112, 53], [-125, 51.4], [-145, 49.6], [-157, 46]]),
    yn: curve([[-27, 15], [-41, 11.4], [-60, 8.8], [-85, 5.8], [-119, 3], [-157, 1.4]]),
    zn: curve([[-27, 66.4], [-41, 69], [-60, 67], [-85, 64], [-119, 59], [-140, 54], [-157, 49]]),
    yt: curve([[-27, 13], [-41, 7.4], [-60, 5], [-85, 2.6], [-119, 1.2], [-157, 0.6]]),
    zt: curve([[-27, 67], [-34, 70], [-39.8, 74], [-40.6, 98.4], [-48, 98], [-58, 96], [-68, 93], [-78, 89.4], [-95, 82.6], [-118, 73.6], [-134, 66.6], [-146, 61.4], [-157, 56.4]]),
  },
  // Carbon vanes behind the front wheels and the low foot ahead of the sidepod.
  boards: [
    { mat: "carbon2", x: [74, 116], y: curve([[74, 45.4], [90, 40], [104, 36.6], [116, 35]]), z0: curve([[74, 9.6], [116, 13]]), z1: curve([[74, 15], [82, 22], [92, 27], [106, 29.4], [113, 28.4], [116, 25]]), t: 0.7 },
    { mat: "carbon2", name: "sculpt.bargefootN", x: [36, 66], y: curve([[36, 69], [48, 66.4], [58, 61], [66, 55]]), z0: () => 9.4, z1: curve([[36, 22], [42, 19.6], [54, 13], [66, 10.6]]), t: 0.7 },
  ],
  members: {
    front: [
      ["leg", [152, 57, 45.6], [172, 17.6, 47], 7.4, 1.2, 0], ["leg", [148, 57, 45.4], [112, 21, 45], 4.6, 1.2, 0],
      ["leg", [152, 57.6, 20.6], [166, 12, 16], 5, 1.2, 0], ["leg", [148, 57.6, 20.4], [112, 12, 14.6], 4.6, 1.2, 0],
      ["pushrod", [150, 55, 22.6], [147, 19.4, 57.6], 3.4, 2.2, 0, "carbon"], ["trackrod", [160, 56, 42.4], [166, 17.6, 43], 2.6, 0.9, 0],
    ],
    rear: [
      ["leg", [-152, 51, 46], [-122, 11, 41], 4.6, 1.1, 0], ["leg", [-157, 51, 46], [-178, 9, 41], 4, 1.1, 0],
      ["leg", [-151, 52, 19.6], [-116, 12, 20], 5, 1.2, 0], ["leg", [-158, 52, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-153, 49, 21.6], [-146, 10.4, 44], 2.6, 1.7, 0], ["trackrod", [-165, 51, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 53, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverTop }) {
    const parts = [];
    // The tusks: the nose's flanks run on forwards and curve down to the front wing as two tall plates.
    const yo = curve([[158, 15.6], [170, 17.4], [182, 19], [195, 20.2], [215, 21.6], [228, 22.4], [234, 22.4], [238, 21.8]]), yi = curve([[158, 10], [176, 12.6], [192, 15], [204, 17], [220, 18.4], [229, 19], [234, 19.8], [238, 20.8]]);
    const top = curve([[158, 61.4], [176, 58.2], [188, 54.6], [200, 49.4], [210, 43.8], [220, 36.6], [228, 29.4], [233.6, 23], [236.8, 17.6], [238, 15]]), foot = curve([[158, 55], [170, 50], [181, 43], [190, 37.4], [201, 31.4], [209, 26.4], [215, 20.6], [219, 15.6], [221, 13.2], [238, 13.2]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "white", name: "sculpt.tuskN", F: XF, caps: ["white", "white"], stations: [...range(158, 214, 2), ...range(215, 236, 1), 236.8, 237.4, 238].map((x) => { const [a, b, z0, z1] = [yi(x), yo(x), foot(x), top(x)]; return { s: r3(x), poly: roundPoly(rounded4((a + b) / 2, (z0 + z1) / 2, b - a, Math.max(0.6, z1 - z0), Math.min(1.5, (z1 - z0) / 2.2, (b - a) / 2.2))) }; }) }));
    for (const [t, side] of [["N", 1], ["F", -1]]) parts.push({ kind: "studs", piece: "chassis", mat: "steel", name: `sculpt.tuskbolt${t}`, list: [226, 234].map((x) => [[x, side * (yo(x) + 0.02), 15.4], [0, side, 0]]), r: 0.55, h: 0.12, sides: 12 });
    // Two keels carry the lower front wishbones.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "navy", name: "sculpt.keelN", F: XF, caps: ["navy", "navy"], stations: range(104, 174, 2).map((x) => { const t = (x - 104) / 70, bulge = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.6; const zu = SHAPE.tub.zb(x) + 4; return { s: r3(x), poly: roundPoly(superSection({ a: 0.7 + 1.5 * bulge, zb: zu - 4 - (zu - 17) * bulge, zt: zu, nTop: 6, nBot: 2.6, N: 28 }).map(([y, z]) => [y + 12, z])) }; }) }));
    // The cockpit's raised sides climb to the headrest.
    const rim = curve([[-40, 57], [-34, 62.6], [-27, 67.6], [-19, 70.4], [-10, 71.2], [4, 70.8], [18, 69], [34, 67], [50, 65.6]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "navy", name: "sculpt.collarN", F: XF, caps: ["navy", "navy"], stations: range(-40, 50, 1.5).map((x) => { const w = SHAPE.well.w(Math.max(x, -4)); return { s: r3(x), poly: roundPoly(superSection({ a: 2.9 - 1.3 * smooth01((x - 20) / 30), zb: Math.min(SHAPE.tub.zt(x) - 1.6, rim(x) - 4), zt: rim(x), nTop: 2.4, nBot: 6, N: 32 }).map(([y, z]) => [y + w + 3.4 - 1.2 * smooth01((x - 20) / 30), z])) }; }) }));
    // The horn: the shoulder's shelf climbs on as a curved vane ahead of the rear tyre.
    const root = podOutline(-121).slice(24, 49).reverse();
    const horn = range(-154, -121, 1).map((x) => {
      const y1 = curve([[-121, 50.6], [-128, 50], [-140, 49], [-154, 47.6]])(x), z1 = curve([[-121, 60], [-126, 63.4], [-132, 66], [-140, 67], [-148, 65], [-154, 60.4]])(x), y0 = curve([[-121, 17], [-126, 25], [-133, 31], [-154, 36]])(x), z0 = curve([[-121, 44], [-134, 52], [-154, 53.6]])(x);
      const own = smooth01((-121 - x) / 9);
      return { s: r3(x), poly: roundPoly(sheet(root.map(([ry, rz], i) => { const t = (ry - root[0][0]) / (root.at(-1)[0] - root[0][0]); const y = y0 + (y1 - y0) * t, line = z0 + (z1 - z0) * (0.55 * t + 0.45 * t ** 2.4), r = rz + (z1 - 60) * t ** 2 + (z0 - 44) * (1 - t); return [y, r + (line - r) * own - 0.35]; }), 0.7)) };
    });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "white", name: "podN.flipup", label: "flipup", F: XF, caps: ["white", "white"], stations: horn }));
    // The winglet ahead of it: a plate on a hoop of a leg, with a tall fence at its outer end.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "white", name: "podN.winglet", label: "winglet", F: YF, caps: ["white", "white"], stations: range(38, 64, 1.3).map((y) => { const z = 60 + 4 * smooth01((y - 38) / 18); return { s: r3(y), poly: roundPoly(ccw([[-82, z - 1.4], [-88, z - 0.4], [-95, z + 0.6], [-101, z + 1.6], [-101, z + 1], [-95, z - 0.2], [-88, z - 1.2], [-82.4, z - 2]])) }; }) }));
    parts.push(...both(blade("podN", "white", "podN.winglet", [-90, 39, 46], [-91, 38.4, 60.4], 14, 0.9)).map((p) => ({ ...p, label: "winglet" })));
    parts.push(...pair(board("podN", "white", "podN.winglet", [[-81, 53], [-90, 50.6], [-101.6, 51.6], [-103, 66.6], [-82, 65]], 64.2, 0.8, { label: "winglet" })));
    // The slim chimneys leave the pods' shoulders and lean outwards and back.
    const stack = [[46, -50, 56.4, 7, 3.4], [50, -51, 57, 6.6, 3.2], [55, -52.6, 58.6, 6.2, 3], [60, -55, 60.4, 6, 2.9], [65, -58, 62, 6, 2.8]];
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "navy", name: "sculpt.chimneyN", label: "chimney", F: ZF, caps: ["navy", "void"], stations: stack.map(([z, x, y, a, b]) => ({ s: z, poly: roundPoly(superSection({ a: a / 2 + 0.6, zb: -b / 2, zt: b / 2, nTop: 2.1, nBot: 2.1, N: 28 }).map(([u, v]) => [x + u, y + v])) })) }));
    // The exhausts leave under teardrop cowls on the pods' tops: a dark opening, the tailpipe and the cowl ahead of it.
    const patch = (x0, x1, a, b) => range(x1, x0, 1.5).map((x) => { const t = (2 * (x - (x0 + x1) / 2)) / (x0 - x1); const w = Math.sqrt(Math.max(0.01, 1 - t ** 2)); const c = (a + b) / 2, h = ((b - a) / 2) * w; return { s: r3(x), poly: roundPoly(sheet(range(c - h, c + h, (2 * h) / 8).map((y) => [y, Math.max(...[podTop(x, y), coverTop(x, y)].filter(Number.isFinite)) + 0.12]), 0.24)) }; });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.exhaustwell", F: XF, caps: ["void", "void"], stations: patch(-86, -112, 25, 38) }));
    const cowl = (x, a, zb, zt) => ({ s: x, poly: roundPoly(superSection({ a, zb, zt, nTop: 1.9, nBot: 4, N: 36 }).map(([y, z]) => [y + 31.5, z])) });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "white", name: "sculpt.exhaustN", label: "chimney", F: XF, caps: ["void", "white"], stations: [cowl(-100, 5.4, 45, 60.4), cowl(-94, 6, 45, 59), cowl(-86, 6.2, 44, 55.8), cowl(-78, 5.4, 43, 51.4), cowl(-71, 3.2, 43, 47.6), cowl(-68, 1.4, 43.4, 46)] }));
    parts.push(...both({ kind: "tube", piece: "podN", mat: "steel", name: "sculpt.tailpipeN", points: [[-90, 31.5, 45], [-96, 31.5, 50.4], [-103.4, 31.5, 55]], r: 3.3 }));
    for (const [t, s] of [["N", 1], ["F", -1]]) parts.push({ kind: "lathe", piece: `pod${t}`, mat: "void", name: `sculpt.tailpipe${t}`, F: { o: [-103.4, s * 31.5, 55], a: [-0.85, 0, 0.527], u: [0, 1, 0], v: [-0.527, 0, -0.85] }, profile: [[0.05, 0.05], [0.05, 2.9]] });
    // The plenum over the trumpets and the pipes from the collectors to the tailpipes (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "bmw-p84:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-96, -41, 3).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-96, 6], [-88, 8], [-60, 11], [-41, 9]])(x), zb: 50, zt: curve([[-96, 50.6], [-80, 53.6], [-60, 59.4], [-41, 65]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    for (const side of [1, -1]) parts.push({ kind: "lathe", piece: "engine", mat: "chrome", name: "sculpt.collector", label: "bmw-p84:collector", F: { o: [-102, side * 24.4, 21.4], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[0, 5], [3, 4.6], [6, 2.6]] });
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.uppipeN", points: [[-108, 20.6, 24], [-112, 21, 27], [-112.6, 23, 33], [-108, 27, 38.4], [-100, 31, 39.6], [-93, 31.5, 40.6], [-90, 31.5, 41]], r: 2.5 }));
    return parts;
  },
};

export const { sculpt, podOutline, coverOutline } = body2004(SHAPE);
