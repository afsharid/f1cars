// The R25's sculpted bodywork for the 3D view: the tall sail of an engine cover, the pods with their deep shoulders,
// winglets and rows of louvres. Its shape was measured from photographs: the cameras of seven were solved together from
// the wheels, the car's published sizes and points seen in several of them, and the outlines below were read on the car's
// own planes (the Museo Fernando Alonso's car, one on show in Essen, one at Silverstone and the car at Frankfurt in 2005;
// the gallery). The builders are shared by the 2004-08 cars (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 155, rear axle x = -155.
import { XF, YF, blade, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";

export const SHAPE = {
  tip: 248.4,
  mats: { body: "yellow", airbox: "blue", cover: "blue", mirror: "navy", stay: "yellow", pod: "blue", keel: "navy", hoop: "blue", mast: "blue" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 29.4], [-26, 30.4], [20, 31.4], [50, 31.6], [75, 29.6], [100, 27.4], [125, 24.8], [155, 21.4], [178, 18.6], [200, 15.2], [220, 12.2], [233, 10.2], [241, 9], [245.4, 7.8], [247.4, 5.8], [248.4, 3]]),
    zb: curve([[-40, 10], [56, 10], [80, 14.6], [106, 22], [140, 27], [165, 29.4], [192, 30], [215, 27.4], [232, 24.4], [241, 23.6], [245.4, 23.6], [247.4, 24.2], [248.4, 25.4]]),
    zt: curve([[-40, 55], [-33, 61], [-20, 64.6], [-10, 65.4], [20, 66.4], [50, 68.2], [75, 69.4], [100, 69.4], [120, 68.6], [140, 66.4], [160, 62.6], [178, 57.8], [195, 53], [209, 48], [221, 42.6], [233, 36], [241, 32], [245.4, 30.6], [247.4, 29.6], [248.4, 28.4]]),
  },
  nTop: curve([[-40, 3], [-26, 4], [-12, 5], [30, 5.6], [60, 6], [170, 6], [215, 5], [235, 3.4], [248.4, 2.2]]),
  nBot: curve([[-40, 7], [90, 5], [140, 5], [215, 4.6], [235, 3.4], [248.4, 2]]),
  taper: curve([[-40, 0.06], [40, 0.12], [90, 0.2], [150, 0.2], [220, 0.16], [248.4, 0.1]]),
  well: { floor: 36, x0: -11, x1: 63, w: curve([[-11, 17], [0, 21], [20, 21.6], [40, 20], [52, 15.4], [59, 10.4], [63, 5]]) },
  bayLow: 6,
  pitot: [161, 12],
  aerials: [[91, 9], [101, 3]],
  // The rounded block behind the head, then the neck and the arched mouth with its flat sill.
  hoop: [[-27, 17, 58, 80, 2.3], [-20, 16.6, 58, 79.4, 2.3], [-15, 15.6, 58.6, 78, 2.3], [-12.6, 13.6, 60, 75.4, 2.3], [-11.6, 11, 61, 73, 2.3]],
  airbox: {
    front: -21.4, rear: -41, zc: 92, lip: 0.74, n: [2.3, 5], wedge: -0.12,
    a: curve([[-41, 9], [-32, 9.2], [-25, 9], [-21.4, 8.4]]),
    zb: curve([[-41, 76], [-32, 80], [-25, 83.6], [-21.4, 84.6]]),
    zt: curve([[-41, 102.8], [-32, 103], [-25, 102.6], [-21.4, 101.6]]),
    neck: [[62, -41, -14, 14.6], [70, -41, -17, 11.6], [77, -41, -20, 9.2], [82, -41, -23, 8.2], [86, -41, -25, 7.6]],
  },
  tcam: { x: -27, z: 110, half: 13, chord: 10, mat: "black", foot: 102.4 },
  mirror: { x: 42, y0: 26.6, y1: 40, z: 69.4, h: 5.2, d: 8, sweep: 0.1, stay: [[[36, 33, 60], [39, 35, 67.6], 5, 1.2]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 44, rear: -121, roll: { length: 20, share: 0.6, rise: 0.5 },
    inner: curve([[-121, 7], [-112, 8], [-60, 15], [44, 24]]),
    yf: curve([[44, 59], [30, 62], [10, 65], [-15, 65.4], [-40, 62], [-62, 53], [-82, 41.6], [-100, 31.5], [-112, 26.6], [-121, 23]]),
    ym: curve([[44, 66], [30, 68.6], [10, 70], [-15, 70], [-40, 66], [-62, 56.6], [-82, 44.4], [-100, 33.5], [-112, 28.4], [-121, 24.4]]),
    yu: curve([[44, 68.6], [30, 70.6], [10, 71.6], [-15, 71.4], [-32, 69.4], [-48, 64], [-64, 57], [-82, 46], [-100, 35.4], [-112, 30], [-121, 25.6]]),
    yo: curve([[44, 68.8], [30, 70.8], [10, 71.8], [-15, 71.8], [-32, 71.6], [-55, 71], [-75, 69.4], [-92, 66.6], [-106, 63], [-121, 59]]),
    zb: () => 10.6,
    ze: curve([[44, 45], [30, 43.6], [10, 39.6], [-10, 34.4], [-28, 30.6], [-46, 29], [-62, 29.4], [-76, 32.6], [-88, 38], [-98, 44.4], [-108, 52], [-121, 61.4]]),
    my: curve([[44, 0.76], [10, 0.72], [-20, 0.66], [-50, 0.58], [-80, 0.55], [-112, 0.55]]),
    mz: curve([[44, 0.6], [0, 0.6], [-30, 0.5], [-70, 0.45], [-112, 0.4]]),
    zm: curve([[44, 57.2], [30, 57.6], [10, 56], [-8, 52.4], [-25, 46], [-42, 40.4], [-60, 37], [-78, 37.4], [-92, 40.4], [-106, 45], [-121, 50]]),
    ys: curve([[44, 29.6], [0, 29], [-30, 27], [-60, 25], [-85, 23], [-98, 21.8], [-112, 18], [-121, 16.6]]),
    zs: curve([[44, 60], [10, 60], [-20, 58], [-45, 54.4], [-70, 51], [-85, 49.4], [-98, 48.4], [-108, 46.6], [-121, 44]]),
  },
  mouth: { y0: 42.6, y1: 63.6, z0: 28, z1: 52.8, n: 3.3, slant: 0.24, depth: 3 },
  // Two rows of louvres in the pod's top: five long ones behind, three shorter ones ahead.
  gills: [[-70, 0.34, 0.66], [-63, 0.2, 0.65], [-56, 0.16, 0.64], [-49, 0.16, 0.63], [-42, 0.17, 0.62], [-27, 0.24, 0.5], [-20, 0.25, 0.49], [-13, 0.26, 0.48]].map(([x, a, b]) => ({ x, from: a, to: b, slant: -18, h: 0.8, w: 3 })),
  // The engine cover: the yellow shoulders, a thin sail that falls in a straight line to the rear wing.
  cover: {
    rear: -163, front: -27,
    ys: curve([[-27, 29.8], [-41, 27.6], [-60, 25.4], [-85, 23.2], [-98, 22], [-112, 18.6], [-135, 15.4], [-163, 11.4]]),
    zs: curve([[-27, 57], [-41, 54.8], [-52, 53.2], [-70, 51], [-85, 49.4], [-98, 48.4], [-108, 46.6], [-121, 44], [-135, 42.4], [-163, 40.6]]),
    ysh: curve([[-27, 22.6], [-41, 21.8], [-60, 20], [-85, 18.6], [-98, 18.2], [-112, 15.6], [-135, 12.8], [-163, 9.6]]),
    zsh: curve([[-27, 65], [-41, 63.8], [-60, 61.4], [-85, 59.6], [-98, 58.8], [-112, 57.4], [-135, 55.4], [-163, 52]]),
    yn: curve([[-27, 15.4], [-41, 10.8], [-60, 8.2], [-85, 5.6], [-119, 3.4], [-163, 2]]),
    zn: curve([[-27, 67.4], [-41, 70], [-60, 68.4], [-85, 66.4], [-119, 63], [-140, 60], [-163, 56]]),
    yt: curve([[-27, 13], [-41, 8.2], [-60, 5.8], [-85, 3.2], [-119, 1.4], [-163, 0.7]]),
    zt: curve([[-27, 68], [-34, 71], [-39.8, 76], [-40.6, 102.8], [-57, 101.6], [-70, 99], [-80, 96.6], [-90, 93.8], [-106, 87.2], [-121, 80.2], [-135, 74], [-156, 65.4], [-163, 62]]),
  },
  // Dark-blue boards behind the front wheels, low at the front and rising towards the pods.
  boards: [
    { mat: "navy", x: [54, 112], y: curve([[54, 57], [64, 50], [76, 44.4], [92, 40], [112, 36.6]]), z0: curve([[54, 10], [80, 12], [112, 16]]), z1: curve([[54, 14.6], [59, 22], [66, 29], [76, 33.6], [88, 35.4], [102, 35], [109, 32], [112, 27]]), t: 0.8 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [157, 57, 45.4], [183, 17.4, 46], 7.6, 1.2, 0], ["leg", [153, 57, 45.2], [126, 23.6, 45], 4.4, 1.1, 0],
      ["leg", [157, 57.6, 20.6], [170, 8, 20], 5, 1.1, 0], ["leg", [153, 57.6, 20.4], [124, 9, 16.4], 4.4, 1.1, 0],
      ["pushrod", [155, 55, 22.6], [151.6, 19.4, 55], 3, 2, 0, "steel"], ["trackrod", [165, 56, 42.4], [170, 17.4, 42.6], 2.6, 0.9, 0],
    ],
    rear: [
      ["leg", [-152, 51, 46], [-122, 11, 41], 4.6, 1.1, 0], ["leg", [-157, 51, 46], [-178, 9, 41], 4, 1.1, 0],
      ["leg", [-151, 52, 19.6], [-116, 12, 20], 5, 1.2, 0], ["leg", [-158, 52, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-153, 49, 21.6], [-146, 10.4, 44], 2.6, 1.7, 0], ["trackrod", [-165, 51, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 53, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverTop }) {
    const parts = [];
    // Two thin plates, close together, carry the lower front wishbones (the "V-keel").
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "navy", name: "sculpt.keelN", F: XF, caps: ["navy", "navy"], stations: range(112, 178, 2).map((x) => { const t = (x - 112) / 66, bulge = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.6; const zu = SHAPE.tub.zb(x) + 3; const zl = zu - 3 - (zu - 19) * bulge; return { s: r3(x), poly: roundPoly(superSection({ a: 0.6 + 0.9 * bulge, zb: zl, zt: zu, nTop: 6, nBot: 2.6, N: 28 }).map(([y, z]) => [y + 6.4 + 4.6 * ((z - zl) / (zu - zl)), z])) }; }) }));
    // The cockpit's raised sides climb to the block behind the head and sink into the engine cover.
    const rim = curve([[-40, 57], [-34, 62.6], [-27, 69], [-19, 72.4], [-10, 73.2], [4, 72.6], [18, 70.8], [34, 69], [50, 67.8]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "blue", name: "sculpt.collarN", F: XF, caps: ["blue", "blue"], stations: range(-40, 50, 1.5).map((x) => { const w = SHAPE.well.w(Math.max(x, -4)); return { s: r3(x), poly: roundPoly(superSection({ a: 2.9 - 1.3 * smooth01((x - 20) / 30), zb: Math.min(SHAPE.tub.zt(x) - 1.6, rim(x) - 4), zt: rim(x), nTop: 2.4, nBot: 6, N: 32 }).map(([y, z]) => [y + w + 3.4 - 1.2 * smooth01((x - 20) / 30), z])) }; }) }));
    // The horn: the shoulder's shelf climbs in an arch over the front of the rear tyre and ends in a small plate.
    const root = podOutline(-121).slice(24, 49).reverse();
    const horn = range(-150, -121, 1).map((x) => {
      const y1 = curve([[-121, 59], [-128, 57.6], [-140, 55.6], [-150, 54.6]])(x), z1 = curve([[-121, 61.4], [-126, 65.4], [-132, 68.4], [-139, 69.8], [-145, 69.4], [-150, 67.4]])(x), y0 = curve([[-121, 17], [-126, 26], [-133, 33], [-150, 38]])(x), z0 = curve([[-121, 44], [-134, 53], [-150, 56]])(x);
      const own = smooth01((-121 - x) / 9);
      return { s: r3(x), poly: roundPoly(sheet(root.map(([ry, rz], i) => { const t = (ry - root[0][0]) / (root.at(-1)[0] - root[0][0]); const y = y0 + (y1 - y0) * t, line = z0 + (z1 - z0) * (0.55 * t + 0.45 * t ** 2.4), r = rz + (z1 - 61.4) * t ** 2 + (z0 - 44) * (1 - t); return [y, r + (line - r) * own - 0.35]; }), 0.7)) };
    });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "blue", name: "podN.flipup", label: "flipup", F: XF, caps: ["blue", "blue"], stations: horn }));
    parts.push(...pair(board("podN", "navy", "podN.flipup", [[-131, 59], [-150, 57], [-151, 67], [-143, 70.4], [-132, 69]], 58.6, 0.7, { label: "flipup" })));
    // A flat dark-blue wing stands out from the floor's edge ahead of the pod.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "navy", name: "sculpt.bargeboardN", label: "bargeboard", F: XF, caps: ["navy", "navy"], stations: range(40, 82, 1.5).map((x) => { const y1 = curve([[40, 72.4], [52, 72], [64, 67], [74, 58.6], [82, 49]])(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((t) => [38 + (y1 - 38) * t, 11.4 + 0.9 * t ** 3]), 0.7)) }; }) }));
    // The winglet on the pod's shoulder: a curved vane leans out from the pod's top, a deck runs back from it over a thin
    // leg, and a rounded plate closes the outer end.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "blue", name: "podN.winglet", label: "winglet", F: XF, caps: ["blue", "blue"], stations: range(-36, 10, 1).map((x) => { const t = (10 - x) / 46; const z1 = curve([[-36, 65], [-20, 64], [0, 61.6], [7, 59], [10, 55]])(x), zs = podTop(x, 50) - 1.4; return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 1 / 8).map((u) => [49 + (7 + 6 * t) * u ** 1.4 + 2 * t, zs + (Math.max(z1, zs + 1) - zs) * u]), 0.8)) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "blue", name: "podN.winglet", label: "winglet", F: YF, caps: ["blue", "blue"], stations: range(40, 63, 1.2).map((y) => { const z = 63 + 1.6 * smooth01((y - 40) / 14); return { s: r3(y), poly: roundPoly(ccw([[-33, z - 0.6], [-40, z + 0.5], [-52, z + 1.2], [-66, z + 2.6], [-80, z + 6], [-80, z + 5.4], [-66, z + 1.8], [-52, z + 0.4], [-40, z - 0.3], [-33.4, z - 1.2]])) }; }) }));
    parts.push(...pair(board("podN", "blue", "podN.winglet", [[-58, 46], [-46, 45.4], [-39, 48], [-34.6, 54], [-33.6, 60], [-35, 64.6], [-58, 66.4]], 63, 0.8, { label: "winglet" })));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "blue", name: "podN.winglet", label: "winglet", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: ["blue", "blue"], stations: [[31, -58], [40, -58.6], [52, -60.4], [65.4, -62.6]].map(([z, x]) => ({ s: z, poly: roundPoly(rounded4(x, 58, 9, 0.9, 0.4)) })) }));
    // The exhausts leave through the pods' tops under dark carbon cowls.
    const patch = (x0, x1, y0, y1) => range(x1, x0, 1.5).map((x) => { const t = (2 * (x - (x0 + x1) / 2)) / (x0 - x1); const w = Math.sqrt(Math.max(0.01, 1 - t ** 2)); const c = (y0 + y1) / 2, h = ((y1 - y0) / 2) * w; return { s: r3(x), poly: roundPoly(sheet(range(c - h, c + h, (2 * h) / 8).map((y) => [y, Math.max(...[podTop(x, y), coverTop(x, y)].filter(Number.isFinite)) + 0.12]), 0.24)) }; });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.exhaustwell", F: XF, caps: ["void", "void"], stations: patch(-80, -112, 25, 40) }));
    const cowl = (x, a, zb, zt) => ({ s: x, poly: roundPoly(superSection({ a, zb, zt, nTop: 1.9, nBot: 4, N: 36 }).map(([y, z]) => [y + 31.5, z])) });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "sculpt.exhaustN", F: XF, caps: ["void", "carbon2"], stations: [cowl(-103, 5.6, 42, 60.4), cowl(-98, 6.2, 42, 60), cowl(-91, 6.4, 41, 57.6), cowl(-84, 5.8, 41, 53.4), cowl(-77, 3.8, 42, 47.8), cowl(-73, 1.6, 42, 44.6)] }));
    parts.push(...both({ kind: "tube", piece: "podN", mat: "steel", name: "sculpt.tailpipeN", points: [[-90, 31.5, 44], [-97, 31.5, 50.4], [-106, 31.5, 55]], r: 3.3 }));
    for (const [t, s] of [["N", 1], ["F", -1]]) parts.push({ kind: "lathe", piece: `pod${t}`, mat: "void", name: `sculpt.tailpipe${t}`, F: { o: [-106, s * 31.5, 55], a: [-0.89, 0, 0.456], u: [0, 1, 0], v: [-0.456, 0, -0.89] }, profile: [[0.05, 0.05], [0.05, 2.9]] });
    // Blades either side of the airbox.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "blue", name: "sculpt.bladeN", F: YF, caps: ["blue", "blue"], stations: range(6, 18.6, 1.05).map((y) => { const t = (y - 6) / 12.6; return { s: r3(y), poly: roundPoly(ccw(rounded4(-30 + 3 * t, 97.6 + 0.3 * t, 14 - 6 * t, 0.8, 0.38))) }; }) }));
    // The plenum over the trumpets, slim under the cover, and the pipes from the collectors to the tailpipes (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "renault-rs25:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-96, -41, 3).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-96, 6], [-88, 8], [-60, 11], [-41, 9]])(x), zb: 50, zt: curve([[-96, 50.6], [-80, 53.6], [-60, 59.4], [-41, 65]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    for (const side of [1, -1]) parts.push({ kind: "lathe", piece: "engine", mat: "chrome", name: "sculpt.collector", label: "renault-rs25:collector", F: { o: [-102, side * 24.4, 21.4], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[0, 5], [3, 4.6], [6, 2.6]] });
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.uppipeN", points: [[-108, 20.6, 24], [-112, 21, 27], [-112.6, 23, 33], [-108, 27, 38.4], [-100, 31, 39.6], [-93, 31.5, 40.6], [-90, 31.5, 41]], r: 2.5 }));
    return parts;
  },
};

export const { sculpt, podOutline, coverOutline } = body2004(SHAPE);
