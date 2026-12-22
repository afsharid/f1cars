// The BGP 001's sculpted bodywork for the 3D view: the broad, low-tipped nose, the deeply undercut sidepods with their
// upright vane, the airbox's tall crest, and the tray and turning vanes under the tub. Its shape was measured from
// photographs: the cameras of seven were solved together from the wheels, the car's published sizes and points seen in
// several of them, and the outlines below were read on the car's own planes or triangulated between views (Jerez, Spa,
// Interlagos, Barcelona and Goodwood; the gallery and sources.md). The builders are the ones the 2004-08 cars use
// (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 163, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

export const SHAPE = {
  tip: 271,
  mats: { body: "paintwhite", airbox: "paintwhite", cover: "paintwhite", mirror: "paintblack", stay: "paintwhite", pod: "paintwhite", duct: "black", mast: "black", hoop: "paintwhite" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 30], [-8, 30], [20, 28.6], [45, 26.6], [62, 25.4], [80, 23.6], [100, 21.4], [130, 18.6], [157, 17.2], [175, 16.6], [195, 16.2], [220, 15.8], [240, 15.2], [252, 14.6], [260, 13], [266, 10.2], [269.4, 6.6], [271, 2.6]]),
    zb: curve([[-40, 10], [44, 10], [56, 17], [70, 23.3], [90, 26.1], [104, 27.7], [123, 29.5], [160, 30.8], [189, 30.2], [203, 28.3], [218, 26.7], [233, 25], [255, 23], [268, 22.4], [271, 23.8]]),
    zt: curve([[-40, 60], [-20, 61.6], [40, 63], [62, 64.6], [75, 65.3], [89, 65.1], [102, 64.6], [116, 64.3], [130, 63.9], [144, 63.4], [159, 62.3], [175, 61.2], [186, 60.4], [200, 58.7], [213, 55.6], [227, 52], [236, 48.8], [242.7, 45.4], [249.5, 41.4], [256, 36.9], [263, 32.4], [268, 28.8], [271, 26]]),
  },
  nTop: curve([[-40, 5], [30, 4.4], [62, 5], [100, 6], [150, 5.4], [205, 3.8], [240, 3], [260, 2.6], [271, 2.4]]),
  nBot: curve([[-40, 7], [90, 5], [140, 4.6], [205, 3.8], [240, 3], [271, 2.4]]),
  taper: curve([[-40, 0.06], [40, 0.08], [94, 0.12], [150, 0.14], [230, 0.16], [271, 0.06]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 36, x0: -10, x1: 64, w: curve([[-10, 16], [0, 19], [20, 20], [38, 18.4], [52, 15], [60, 10.6], [64, 5]]) },
  screen: [63, 80, 1.6],
  pitot: [160, 4],
  aerials: [[172.6, 11.4], [149.4, 14], [98.6, 15]],
  // The upright block behind the head.
  hoop: [[-27, 13, 58, 76.4, 2.6], [-20, 13, 58, 78.4, 2.3], [-9, 12.6, 58, 79, 2.3], [-5, 11.6, 58, 77.6, 2.3], [-3.6, 10, 60, 75, 2.3]],
  airbox: {
    front: -9.4, rear: -33, zc: 90.4, lip: 0.92, n: [2.2, 5], wedge: -0.44, neckN: 3.6,
    a: curve([[-33, 8], [-20, 8], [-9.4, 7.8]]),
    zb: curve([[-33, 78], [-20, 78.6], [-9.4, 79]]),
    zt: curve([[-33, 103], [-20, 102.8], [-12, 102.4], [-9.4, 101.6]]),
    neck: [[58, -32, -9.6, 17.6], [66, -32, -9.8, 15.4], [74, -32, -10.2, 12.6], [80, -32, -10.6, 9.8]],
  },
  tcam: { x: -18, z: 109.8, half: 12.2, chord: 13, mat: "black", foot: 101.6 },
  // Hatched pods on slim stalks that rise from the tub's shoulders.
  mirror: { x: 61, y0: 33.6, y1: 48.4, z: 70, h: 5.6, d: 8.4, sweep: 0.46, stay: [] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 42, rear: -116, roll: { length: 14, share: 0.3, rise: 0.4 },
    lean: (x, y, z) => smooth01((x - 4) / 34) * (7 * smooth01((48 - y) / 20) - 7 * smooth01((50 - z) / 34)),
    inner: curve([[-116, 12], [-100, 14], [-60, 17], [42, 25]]),
    yf: curve([[42, 34], [30, 37], [16, 42], [0, 47.6], [-16, 52.4], [-34, 55], [-52, 54], [-70, 50], [-90, 43], [-108, 36.6], [-116, 33.6]]),
    ym: curve([[42, 40], [30, 45], [16, 52], [0, 59], [-16, 63], [-34, 63], [-52, 60], [-70, 54.4], [-90, 46], [-108, 39], [-116, 36]]),
    yu: curve([[42, 63.4], [32, 67.6], [18, 70.4], [2, 71.6], [-9, 71.6], [-28, 69.4], [-48, 64], [-68, 56.6], [-90, 47], [-108, 39.6], [-116, 36.6]]),
    yo: curve([[42, 63.6], [32, 67.8], [18, 70.6], [2, 71.8], [-9, 71.8], [-28, 69.6], [-48, 64.2], [-68, 56.8], [-90, 47.2], [-108, 39.8], [-116, 36.8]]),
    zb: curve([[42, 27], [26, 23.6], [14, 21.4], [-5, 19.4], [-33, 18.4], [-71, 18.6], [-116, 18.6]]),
    ze: curve([[42, 51], [18, 50], [-9, 47.6], [-28, 44.4], [-48, 39.6], [-68, 35.4], [-85, 32], [-108, 29.6], [-116, 29.4]]),
    // Middle of the top: how far out (share) and how high.
    my: curve([[42, 0.7], [0, 0.66], [-30, 0.64], [-60, 0.62], [-90, 0.58], [-116, 0.52]]),
    mz: curve([[42, 0.62], [-20, 0.56], [-70, 0.5], [-116, 0.42]]),
    zm: curve([[42, 63], [30, 64], [17, 63.4], [0, 61.4], [-20, 57.4], [-40, 52.4], [-60, 48], [-80, 45], [-100, 43], [-116, 42]]),
    ys: curve([[42, 30], [0, 30.6], [-30, 30.4], [-60, 30], [-85, 28.6], [-100, 26.8], [-116, 24]]),
    zs: curve([[42, 65], [0, 65.4], [-20, 64], [-45, 60.6], [-70, 57.4], [-85, 56.4], [-100, 55.8], [-116, 55]]),
  },
  mouth: { y0: 30.6, y1: 63.6, z0: 41.6, z1: 55.6, n: 3.6, slant: 0, depth: 3, duct: [[-34, 0.5], [-22, 0.6], [-10, 0.74], [-3, 0.9], [0, 1]] },
  floorstay: 37,
  radiator: { at: [-34, 13.5], y: [34, 54] },
  // The engine cover: a shelf beside the pods' tops, a waist, and a crest as tall as the airbox that sweeps down behind.
  cover: {
    rear: -152, front: -27,
    ys: curve([[-27, 30.4], [-60, 30], [-85, 28.6], [-100, 26.8], [-116, 22.6], [-135, 15.4], [-152, 9.4]]),
    zs: curve([[-27, 63.4], [-45, 60.6], [-70, 57.4], [-85, 56.4], [-100, 55.8], [-116, 54.6], [-135, 52], [-152, 49]]),
    ysh: curve([[-27, 22.4], [-41, 21.6], [-60, 20.6], [-80, 19], [-98, 16.6], [-116, 13], [-135, 8.6], [-152, 5.4]]),
    zsh: curve([[-27, 69.6], [-41, 67.6], [-55, 65.8], [-75, 63], [-90, 61.4], [-105, 60], [-119, 58], [-135, 55.6], [-152, 52.4]]),
    yn: curve([[-27, 13.6], [-41, 11.6], [-60, 9.6], [-85, 7], [-112, 4], [-135, 2.4], [-152, 1.6]]),
    zn: curve([[-27, 72], [-41, 75], [-60, 76], [-85, 73.6], [-112, 67], [-135, 60], [-152, 54.6]]),
    yt: curve([[-27, 12.6], [-33, 5], [-60, 3.6], [-85, 2.2], [-112, 1.2], [-152, 0.8]]),
    zt: curve([[-27, 73], [-30.6, 76], [-31.4, 102.9], [-40, 103.2], [-48, 103.2], [-58, 102.4], [-67, 100.8], [-74, 98.4], [-82, 95], [-95, 89.4], [-110, 81.7], [-124, 73.8], [-139, 66.2], [-152, 58.6]]),
  },
  boards: [
    // The upright vane at the pod's front corner, bowed at its top and foot.
    { mat: "paintwhite", name: "podN.vane", x: [34, 52], y: (x, t) => curve([[34, 70.4], [43, 69.6], [52, 67]])(x) - 3 * Math.max(0, t - 0.86) * 7 * 0.4, z0: curve([[34, 15], [38, 11.6], [46, 11], [52, 12.4]]), z1: curve([[34, 63], [40, 65], [47, 64.6], [52, 61]]), t: 0.8, label: "winglet" },
    // The turning vane under the tub, from its flank out to the floor's corner.
    { mat: "paintwhite", name: "sculpt.bargeboardN", x: [45.8, 75], y: curve([[45.8, 53], [50, 49], [56, 41], [64, 32], [71, 26.4], [75, 25]]), z0: curve([[45.8, 9.8], [75, 11.4]]), z1: curve([[45.8, 13], [48, 21], [51, 27], [57, 31], [67, 32], [75, 31.4]]), t: 0.8 },
    // The black keel plates that carry the tray's front under the tub.
    { mat: "carbon2", name: "sculpt.keelN", x: [66, 97], y: curve([[66, 15], [97, 13]]), z0: curve([[66, 10], [86, 10], [96, 25], [97, 26.6]]), z1: curve([[66, 25], [84, 27], [97, 28.6]]), t: 0.8 },
    { mat: "carbon2", name: "sculpt.keelN", x: [106, 118], y: curve([[106, 9], [118, 8]]), z0: curve([[106, 9.6], [118, 10]]), z1: curve([[106, 29], [118, 30]]), t: 0.9 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [166, 58, 45.6], [172, 15.6, 52], 5.4, 1.3, 0], ["leg", [160, 58, 45.2], [131, 17.4, 53], 4.4, 1.1, 0],
      ["leg", [166, 58.6, 22.6], [180, 14.6, 34.6], 6.4, 1.3, 0], ["leg", [160, 58.6, 22.4], [131, 16, 31.6], 4.6, 1.1, 0],
      ["pushrod", [163, 56, 25], [156.6, 17, 58.6], 3, 1.8, 0], ["trackrod", [172, 58, 27.6], [184, 14.4, 38], 2.6, 0.9, 0],
    ],
    rear: [
      ["leg", [-152, 53, 46], [-122, 11, 41], 4.6, 1.1, 0], ["leg", [-157, 53, 46], [-178, 9, 41], 4, 1.1, 0],
      ["leg", [-151, 54, 19.6], [-116, 12, 20], 5, 1.2, 0], ["leg", [-158, 54, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-153, 51, 21.6], [-146, 10.4, 44], 2.6, 1.7, 0], ["trackrod", [-165, 53, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 55, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverTop }) {
    const parts = [];
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    // The small oval inlet in the nose's tip.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.noseinlet", F: XF, caps: ["void", "void"], stations: [[266, 1], [270.8, 0.92], [271.2, 0.8]].map(([x, k]) => ({ s: x, poly: roundPoly(ccw(rounded4(0, 24.9, 5 * k, 1.7 * k, 0.8 * k))) })) });
    // The cockpit's raised sides: padded humps beside the driver that sink into the engine cover behind the head.
    const rim = curve([[-40, 63], [-30, 69], [-18, 72], [-5, 73.5], [12, 73.9], [19, 73], [24, 69.4], [30, 65.4], [38, 63.4], [52, 62.6]]);
    const tubTop = (x, y) => { const { a, zb, zt } = SHAPE.tub, n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "paintwhite", name: "sculpt.collarN", F: XF, caps: ["paintwhite", "paintwhite"], stations: range(-40, 50, 1.5).map((x) => {
      const w = SHAPE.well.w(Math.max(x, -4)) + 0.3, ahead = smooth01((x - 20) / 24), base = SHAPE.tub.zt(x) - 1.6;
      const out = (30 + 6 * smooth01((34 - x) / 30)) * (1 - ahead) + (SHAPE.tub.a(x) - 1.4) * ahead, low = Math.min(base, podTop(Math.min(x, 40), Math.max(out, 33)) - 0.5) * (1 - ahead) + (tubTop(x, Math.min(out, SHAPE.tub.a(x) - 1.4)) - 0.5) * ahead;
      const z = Math.max(rim(x), base + 0.6), h = z - base, sink = 3 * smooth01((-29 - x) / 9), g = Math.min(3, (out - w) * 0.4);
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w + 0.1, base + 0.7 * h], [w + 0.4 * g, z - 0.05 * h], [w + g, z], [w + g + 0.36 * (out - w - g), low + 0.74 * (z - low)], [w + g + 0.7 * (out - w - g), low + 0.3 * (z - low)], [out, low]], 6).map(([y, q]) => [y, q - sink]))) };
    }) }));
    // The camera pod's fluorescent ends.
    for (const y of [-9.4, 9.4]) parts.push({ kind: "sweep", piece: "chassis", mat: "paintfluo", name: "sculpt.tcam", F: YF, caps: ["paintfluo", "paintfluo"], stations: [-3.1, 3.1].map((d) => ({ s: r3(y + d), poly: roundPoly(ccw(rounded4(-18, 109.8, 13.3, 3.3, 1.45))) })) });
    // The mirrors' stalks: a flat blade from the tub's shoulder that curls up to the pod.
    const stalk = { z: curve([[21, 59.4], [27, 60.4], [32, 61.8], [36, 64.4], [39, 68]]), x: curve([[21, 71], [30, 67], [39, 60.4]]), c: curve([[21, 13], [28, 9], [34, 5.4], [39, 4]]) };
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "paintwhite", name: "sculpt.mirrorstayN", F: YF, caps: ["paintwhite", "paintwhite"], stations: range(21, 39, 1).map((y) => ({ s: y, poly: roundPoly(ccw(rounded4(stalk.x(y), stalk.z(y), stalk.c(y), 1.5 + 0.9 * smooth01((y - 31) / 8), 0.7))) })) }));
    // The cooling duct on the crest's left side: a dark lens-shaped hood with an open mouth on a white neck.
    const lens = (x) => { const t = Math.min(1, Math.max(0.02, (x + 52) / 20)), k = Math.sin((Math.PI / 2) * t ** 0.7); return [2.7 * k, 2.6 * k, 7.4 + 4.2 * t, 90.2 + 1.2 * t]; };
    const hood = (x, k = 1) => { const [w, h, y, z] = lens(x); return roundPoly(ccw(rounded4(y, z, 2 * w * k, 2 * h * k, 0.95 * Math.min(w, h) * k))); };
    parts.push({ kind: "sweep", piece: "cover", mat: "black", name: "sculpt.sidehood", F: XF, caps: ["black", "open"], stations: [...range(-52, -32, 1).map((x) => ({ s: x, poly: hood(x) })), { s: -31.6, poly: hood(-32, 0.9) }] });
    parts.push({ kind: "sweep", piece: "cover", mat: "void", name: "sculpt.sidehood", F: XF, caps: ["void", "open"], stations: [{ s: -40, poly: hood(-32, 0.6) }, { s: -31.6, poly: hood(-32, 0.9) }] });
    parts.push({ kind: "sweep", piece: "cover", mat: "paintwhite", name: "sculpt.sideduct", F: XF, caps: ["paintwhite", "paintwhite"], stations: range(-51, -34, 1).map((x) => { const [w, h, y, z] = lens(x), t = (x + 51) / 17, foot = 86.6 - 7.6 * t ** 0.8; return { s: x, poly: roundPoly(ccw(spline([[3, z - 0.7 * h], [y + 0.7 * w, z - 0.7 * h], [y + 0.5 * w, z - h - 0.3 * (z - h - foot)], [y - 0.4 * w, foot + 0.3 * (z - h - foot)], [y - 1.4 * w - 0.6, foot], [3, foot]], 4))) }; }) });
    // The pod's black foot: from the floor's edge up to the white flank, flared forward of the inlet.
    strip("chassis", "carbon2", "sculpt.podfootN", -117, 50, 1.5, (x) => {
      const p = podOutline(Math.min(Math.max(x, -116), 42)), out = curve([[-117, 40], [-100, 46], [-80, 54], [-50, 60], [-10, 64.6], [20, 66], [40, 66], [50, 64]])(x);
      const inn = p[0][0] - 0.6, top = p[0][1] + 1 - 9 * smooth01((x - 42) / 8);
      return range(0, 1, 0.125).map((t) => [out + (inn - out) * t ** 0.8, 10.4 + (top - 10.4) * t ** 2.4]);
    }, 0.7);
    // The wing-shaped fin on the tub's flank, over the turning vane.
    strip("chassis", "paintwhite", "sculpt.tubfinN", 54, 77, 1, (x) => { const t = (77 - x) / 23; return range(0, 1, 0.2).map((u) => [SHAPE.tub.a(x) - 2 + (2.4 + 15 * t ** 0.7) * u, 41 - 7 * t + 2.2 * u * u * t]); }, 1.5, { label: "bargeboard" });
    // Behind the painted bodywork the car is bare black: a shell that bulges over the exhaust, the pipe's end in its top,
    // and a bright heat shield that slopes away behind it to the gearbox's flank.
    const hump = (x) => 5 * Math.sin(Math.PI * smooth01((-100 - x) / 34)) ** 0.8;
    strip("podN", "black", "podN.shell", -138, -100, 1, (x) => {
      const t = (-100 - x) / 38, ys = SHAPE.cover.ys(x) - 3, zs = SHAPE.cover.zs(x) - 0.4, y1 = 35.4 - 9 * t, h = hump(x);
      return spline([[ys, zs], [(ys + y1) / 2, zs + 0.4 * h - 0.6], [y1 - 1.6, 55.4 + 0.2 * h - 5 * t], [y1 + 1.6, 50 - 4 * t], [y1 + 1.8, 42], [y1 - 0.4, 34], [y1 - 5, 30]], 5);
    }, 0.7, { label: "pod" });
    strip("podN", "alu", "podN.heatshield", -146, -121, 1, (x) => { const t = (-121 - x) / 25; return range(0, 1, 0.25).map((u) => [30 - 13 * t - 9 * u, 57.4 - 8 * t + 2 * u - 1.6 * u * u]); }, 0.5, { label: "pod" });
    for (const [t, s] of [["N", 1], ["F", -1]]) { const F = { o: [-114, s * 27.4, 56.2], a: [-0.94, 0, 0.342], u: [0, 1, 0], v: [0.342, 0, 0.94] }; parts.push({ kind: "lathe", piece: `pod${t}`, mat: "void", name: `sculpt.tailpipe${t}`, F, profile: [[0.05, 0.05], [0.05, 3.7]] }, { kind: "lathe", piece: `pod${t}`, mat: "gear", name: `sculpt.tailpipe${t}`, F, profile: [[-10, 3.7], [1.4, 3.7], [1.4, 4.2], [-10, 4.2]] }); }
    // The plenum over the trumpets, slim under the cover, and the pipes from the collectors to the tailpipes (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "mercedes-fo108w:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-87, -41, 2.6).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-87, 6], [-80, 8], [-58, 11], [-41, 9]])(x), zb: 50, zt: curve([[-87, 55], [-75, 59], [-58, 63], [-41, 67]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    for (const side of [1, -1]) parts.push({ kind: "lathe", piece: "engine", mat: "chrome", name: "sculpt.collector", label: "mercedes-fo108w:collector", F: { o: [-94, side * 24.6, 21], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[0, 5], [3, 4.6], [6, 2.6]] });
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.uppipeN", points: [[-98, 20, 22], [-104, 18, 23.6], [-107, 17, 28], [-104, 19, 34], [-97, 22, 41], [-98, 25.4, 48], [-106, 27.4, 53.2]], r: 2.6 }));
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
export const sculpt = (CAR) => body.sculpt(CAR);
