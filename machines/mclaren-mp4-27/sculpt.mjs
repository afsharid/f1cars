// The MP4-27's sculpted bodywork for the 3D view: the low chassis whose nose falls to its tip in one smooth line, the
// triangular airbox on open posts, sidepods whose tops dip into a trough beside the engine cover and run out in the
// exhausts' bulges, and a cover that stays broad to the tail. Its shape was measured from photographs: the cameras of
// eight were solved together from the wheels, the rules' sizes and points seen in several of them, and the outlines
// below were read on the car's own planes or triangulated between views (Malaysia, Montreal, Monza and Suzuka in 2012;
// the gallery and sources.md). The builders are the ones the 2004-11 cars use (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 181, rear axle x = -155.
import { XF, YF, body2004, both, ccw, curve, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const SILVER = "silver";
export const SHAPE = {
  tip: 289.4,
  cockpit: 29,
  mats: { body: SILVER, airbox: SILVER, cover: SILVER, mirror: SILVER, stay: SILVER, pod: SILVER, duct: "black", mast: SILVER, hoop: SILVER },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 28], [0, 28], [30, 28], [60, 26.6], [80, 25], [95, 23.4], [120, 20.4], [147, 17], [174, 15], [200, 14.4], [226, 14.6], [251, 15.2], [266, 15.2], [275, 14.4], [282, 12], [286, 8.8], [288.4, 5], [289.4, 2.4]]),
    zb: curve([[-40, 26], [40, 27.4], [84, 29], [117, 32], [142, 33.4], [175, 35.4], [210, 37.4], [231, 38.6], [246, 39.2], [262, 39.4], [276, 39], [284, 39], [288, 39.8], [289.4, 40.6]]),
    zt: curve([[-40, 61], [0, 63], [40, 64.6], [62, 65.6], [80, 66.4], [100, 67], [125, 67.2], [151, 67], [173, 65.6], [190, 63.9], [206, 61.6], [223, 58.6], [238, 55.4], [255, 51.4], [269, 48], [279, 45.6], [285, 44], [288, 42.8], [289.4, 41.8]]),
  },
  nTop: curve([[-40, 5], [60, 5], [120, 5.4], [220, 5], [262, 4.4], [280, 3.2], [289.4, 2.4]]),
  nBot: curve([[-40, 7], [90, 5], [140, 4.6], [205, 4.4], [262, 4], [280, 3], [289.4, 2.4]]),
  taper: curve([[-40, 0.06], [70, 0.08], [120, 0.1], [180, 0.08], [260, 0.05], [289.4, 0.02]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 36, x0: 18, x1: 97, w: curve([[18, 16], [28, 19], [48, 20], [66, 18.8], [82, 16.4], [91, 13], [97, 6]]) },
  screen: [97, 104, 0.5],
  pitot: [195, 11.4],
  aerials: [[171, 14]],
  // The headrest's fairing, a low arch behind the helmet.
  hoop: [[-8, 17, 56, 77, 2.4], [0, 16.6, 56, 79.4, 2.4], [12, 15, 56, 81, 2.4], [22, 13.2, 56, 81.8, 2.4], [27, 12, 57, 81.6, 2.4], [28.8, 10.6, 59, 80.4, 2.4]],
  // The box: a triangle with round corners, on two front posts and a rear one.
  airbox: {
    front: 13.6, rear: -8, zc: 92.6, lip: 0.84, n: [2.3, 3.4], neckN: 3.2, wedge: -0.3,
    a: curve([[-8, 9], [0, 8.8], [8, 8.3], [13.6, 7.8]]),
    zb: curve([[-8, 84.6], [2, 85.2], [13.6, 85.7]]),
    zt: curve([[-8, 102], [2, 101.9], [9, 101.6], [13.6, 100.8]]),
    neck: [[74, -9, 2, 13], [78, -9, 0, 9.4], [82, -9, -2, 8], [86.6, -9, -0.6, 8]],
  },
  tcam: { x: 1.4, z: 109.6, half: 13, chord: 18, mat: "black", foot: 101 },
  mirror: { x: 84, y0: 29.4, y1: 43, z: 75.6, h: 5, d: 9, sweep: 0.7, stay: [[[83.4, 23.6, 64], [84, 32, 73.8], 4, 0.9]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 57, rear: -128, roll: { length: 14, share: 0.3, rise: 0.4 },
    lean: (x, y) => smooth01((x - 28) / 29) * 4 * smooth01((44 - y) / 20),
    inner: curve([[-128, 6], [-95, 10], [-60, 15], [20, 24], [57, 23]]),
    yf: curve([[57, 48], [40, 54], [10, 61], [-15, 62], [-35, 58.6], [-55, 51.4], [-75, 42.6], [-88, 35], [-98, 27], [-128, 14]]),
    ym: curve([[57, 60], [40, 66], [20, 69.6], [10, 70], [-15, 67.6], [-35, 62.4], [-55, 55.6], [-75, 47.4], [-88, 40], [-98, 30], [-112, 23], [-128, 16]]),
    yu: curve([[57, 63], [40, 68.4], [20, 70.4], [0, 69.2], [-20, 66], [-40, 61], [-60, 55], [-75, 49.4], [-88, 43], [-94, 37.4], [-100, 31], [-114, 24], [-128, 17]]),
    yo: curve([[57, 63.2], [40, 68.6], [20, 70.6], [0, 69.4], [-20, 66.2], [-40, 61.2], [-60, 55.2], [-75, 49.6], [-88, 43.2], [-94, 37.6], [-100, 31.2], [-114, 24.2], [-128, 17.2]]),
    zb: curve([[57, 21], [40, 18.6], [10, 16.4], [-26, 17], [-58, 19], [-80, 22], [-95, 25], [-108, 31], [-120, 36], [-128, 40]]),
    ze: curve([[57, 52], [40, 53], [10, 51], [-20, 46.4], [-45, 41], [-73, 35.4], [-90, 33], [-100, 35], [-128, 43]]),
    my: curve([[57, 0.6], [0, 0.66], [-30, 0.7], [-60, 0.72], [-90, 0.66], [-128, 0.5]]),
    mz: curve([[57, 0.6], [-10, 0.4], [-40, 0.06], [-75, -0.02], [-95, 0.24], [-128, 0.4]]),
    zm: curve([[57, 62.4], [41, 63], [18, 61.8], [-7, 58.8], [-28, 54.2], [-50, 48.6], [-73, 43], [-88, 39.6], [-100, 39.6], [-128, 44.5]]),
    ys: curve([[57, 25], [40, 28], [4, 31], [-27, 30], [-50, 28.4], [-67, 27], [-85, 25.4], [-94, 24], [-104, 20.4], [-128, 15]]),
    zs: curve([[57, 65], [40, 65], [4, 63], [-27, 58], [-50, 54], [-67, 51.4], [-85, 49.4], [-94, 48.4], [-104, 47.2], [-128, 45.4]]),
  },
  mouth: { y0: 27.5, y1: 57.5, z0: 40, z1: 59.6, n: 4.6, slant: -0.2, depth: 3, duct: [[-34, 0.5], [-22, 0.62], [-10, 0.76], [-3, 0.92], [0, 1]] },
  floorstay: 40,
  bayLow: 7,
  radiator: { at: [-26, 13.5], y: [33, 53] },
  // The engine cover: seams on the pods' tops, broad shoulders, a waist, and a crest that sweeps down to the tail's outlet.
  cover: {
    rear: -150, front: 4,
    ys: curve([[4, 31], [-27, 30], [-50, 28.4], [-67, 27], [-85, 25.4], [-94, 24], [-104, 20.4], [-128, 15.6], [-150, 13.6]]),
    zs: curve([[4, 62.4], [-27, 57.6], [-50, 53.6], [-67, 51], [-85, 49], [-94, 48], [-104, 46.8], [-128, 45], [-150, 44.6]]),
    ysh: curve([[4, 22.6], [-20, 21.6], [-50, 19.8], [-80, 18], [-104, 16.4], [-125, 14.6], [-150, 12.8]]),
    zsh: curve([[4, 72.6], [-19, 71], [-48, 66.4], [-77, 62], [-104, 56], [-125, 51.6], [-150, 48]]),
    yn: curve([[4, 11], [-20, 10.6], [-50, 10], [-80, 9], [-110, 8.6], [-150, 8]]),
    zn: curve([[4, 78], [-6, 81], [-20, 82], [-50, 80], [-80, 73], [-110, 64], [-150, 54]]),
    yt: curve([[4, 9], [-6, 8.8], [-20, 8], [-50, 6.4], [-80, 5], [-110, 4.2], [-150, 4]]),
    zt: curve([[4, 79], [-3, 82], [-7.4, 101.4], [-10, 102], [-25, 101.9], [-40, 101.6], [-57, 100.2], [-73, 95.8], [-90, 89.1], [-106, 82], [-122, 74.8], [-138.5, 68.4], [-150, 63.7]]),
  },
  boards: [
    // The upright vane off the pod's front corner.
    { mat: SILVER, name: "podN.vane", x: [54, 72], y: (x, t) => 66 + 5 * t - 0.1 * (x - 54), z0: curve([[54, 14], [62, 14.6], [68, 20], [72, 36]]), z1: curve([[54, 65], [72, 64.4]]), t: 0.8, label: "winglet" },
    // The small square board beside the tub, and the low plate that joins it to the vane's foot.
    { mat: SILVER, name: "sculpt.bargeboardN", x: [77.6, 90.4], y: curve([[77.6, 36.4], [90.4, 28.6]]), z0: curve([[77.6, 20], [90.4, 20.4]]), z1: curve([[77.6, 35], [90.4, 35]]), t: 0.8 },
    { mat: SILVER, name: "sculpt.bargewingN", x: [56, 78], y: curve([[56, 62], [66, 47], [78, 36.4]]), z0: curve([[56, 14], [66, 17], [78, 20]]), z1: curve([[56, 18.6], [66, 23], [78, 28.6]]), t: 0.8 },
    // The turning vanes under the raised nose.
    { mat: "carbon2", name: "sculpt.turningvaneN", x: [190, 224], y: curve([[190, 12.6], [224, 11]]), z0: curve([[190, 24.4], [224, 24.4]]), z1: curve([[190, 38], [224, 41]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [184, 58, 45.6], [193, 11.6, 50.4], 5.4, 1.3, 0], ["leg", [178, 58, 45.2], [153, 14, 48.6], 5.4, 1.2, 0],
      ["leg", [184, 58.6, 22.6], [200, 9, 39.8], 5.4, 1.2, 0], ["leg", [178, 58.6, 22.4], [150, 11, 36], 4.6, 1.1, 0],
      ["pushrod", [181, 56, 25], [172.8, 12, 59.5], 3, 1.8, 0], ["trackrod", [191, 58, 40], [202, 11.4, 46.4], 3, 1, 0],
    ],
    // The pull rod runs from the upper wishbone's outer end down to a rocker low on the gearbox.
    rear: [
      ["leg", [-152, 53, 46], [-103, 29, 43.6], 4.6, 1.1, 0], ["leg", [-157, 53, 46], [-180, 9, 42], 4, 1.1, 0],
      ["leg", [-151, 54, 19.6], [-116, 13, 21], 5, 1.2, 0], ["leg", [-158, 54, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-152, 51, 44], [-138, 11.6, 19], 2.4, 1.5, 0], ["trackrod", [-165, 53, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 55, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverTop }) {
    const parts = [];
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    const { a, zb, zt } = SHAPE.tub;
    const tubTop = (x, y) => { const n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };
    // The small oval inlet in the nose's tip.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.noseinlet", F: XF, caps: ["void", "void"], stations: [[284, 1], [289.4, 0.95], [290, 0.8]].map(([x, k]) => ({ s: x, poly: roundPoly(ccw(rounded4(0, 41.3, 5 * k, 1.9 * k, 0.9 * k))) })) });
    // The cockpit's raised sides, which run back into the engine cover beside the headrest.
    const rim = curve([[-20, 68], [-8, 71.6], [2, 72.8], [22, 73.6], [36, 73], [44, 71.4], [52, 69], [60, 67.4], [70, 66.6], [86, 66.4]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.collarN", F: XF, caps: [SILVER, SILVER], stations: range(-18, 75, 1.5).map((x) => {
      const w = SHAPE.well.w(Math.max(x, 26)) + 0.3, ahead = smooth01((x - 45) / 14), base = zt(x) - 1.6;
      const out = 30.6 * (1 - ahead) + (a(x) - 1) * ahead, low = Math.min(base, podTop(Math.min(x, 58), Math.max(out, 31)) - 0.5) * (1 - ahead) + (tubTop(x, Math.min(out, a(x) - 1)) - 0.5) * ahead;
      const z = Math.max(rim(x), base + 0.6), h = z - base, sink = 7 * smooth01((0 - x) / 18) + 3.4 * smooth01((x - 54) / 16), g = Math.min(3, (out - w) * 0.4);
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w + 0.1, base + 0.7 * h], [w + 0.4 * g, z - 0.05 * h], [w + g, z], [w + g + 0.36 * (out - w - g), low + 0.74 * (z - low)], [w + g + 0.7 * (out - w - g), low + 0.36 * (z - low)], [out, low]], 6).map(([y, q]) => [y, q - sink]))) };
    }) }));
    // The airbox's front posts, the pods' louvres beside the cockpit, and the small dark intakes on the cover's flanks.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: SILVER, name: "sculpt.postN", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: [SILVER, SILVER], stations: [[78, 9.6, 8.6, 1.2], [81, 10, 7.6, 1], [84.4, 10.4, 6.6, 1], [87, 10.4, 6.2, 1.2]].map(([z, x, y, k]) => ({ s: z, poly: roundPoly(rounded4(x, y, 4.4 * k, 1.5 * k, 0.7 * k)) })) }));
    for (let i = 0; i < 3; i++) {
      const x0 = 26 - 9 * i;
      parts.push(...both({ kind: "sweep", piece: "podN", mat: SILVER, name: "podN.louvre", label: "pod", F: XF, caps: ["void", SILVER], stations: range(0, 1, 0.1).map((t) => { const x = x0 - 6.6 + 6.6 * t, h = 2.4 * Math.cos((t * Math.PI) / 2) ** 0.8 + 0.12, y = 36.6; return { s: r3(x), poly: roundPoly(superSection({ a: 2.9, zb: podTop(x, y) - 0.8, zt: podTop(x, y) + h, nTop: 2.2, nBot: 4, N: 24 }).map(([u, z]) => [u + y, z])) }; }) }));
    }
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "carbon2", name: "cover.intakeN", F: XF, caps: ["carbon2", "void"], stations: [[-37, 0.1, 9.6], [-32, 0.42, 10.6], [-26, 0.76, 11.8], [-20, 0.95, 12.6], [-14, 1, 13]].map(([x, k, y]) => ({ s: x, poly: roundPoly(ccw(rounded4(y, 84.6, 8.4 * k, 5.6 * k, 2.4 * k))) })) }));
    // The camera pod's fluorescent ends.
    for (const y of [-9, 9]) parts.push({ kind: "sweep", piece: "chassis", mat: "tcam", name: "sculpt.tcam", F: YF, caps: ["tcam", "tcam"], stations: [-3.4, 3.4].map((d) => ({ s: r3(y + d), poly: roundPoly(ccw(rounded4(1.4, 109.6, 18.3, 3.3, 1.45))) })) });
    // The vane's strut from the pod's shoulder, and the board's stay from the tub.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: SILVER, name: "podN.vanestay", label: "winglet", F: YF, caps: [SILVER, SILVER], stations: range(56, 69.4, 1).map((y) => { const t = (y - 56) / 13.4; return { s: r3(y), poly: roundPoly(ccw(rounded4(56 + 4 * t, 62.4, 9 - 2 * t, 0.9, 0.4))) }; }) }));
    parts.push(...both({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.boardstayN", points: [[86, 23, 31.7], [86, 31.4, 31.2]], r: 0.4 }));
    // The pod's black foot: from the floor's edge up to the flank.
    strip("chassis", "carbon2", "sculpt.podfootN", -112, 66, 1.5, (x) => {
      const p = podOutline(Math.min(Math.max(x, -126), 57)), out = curve([[-112, 41], [-100, 45], [-80, 49], [-60, 57], [-30, 65], [10, 68], [50, 66], [66, 62]])(x);
      const inn = p[0][0] - 0.6, top = p[0][1] + 1 - 9 * smooth01((x - 56) / 9);
      return range(0, 1, 0.125).map((t) => [out + (inn - out) * t ** 0.8, 10.4 + (top - 10.4) * t ** 2.4]);
    }, 0.7);
    // The exhaust leaves high: a torpedo-shaped bulge on the pod's shoulder ends in a wide, dark opening round the pipe.
    const BULGE = curve([[-38, 2.4], [-46, 4.2], [-56, 5.4], [-68, 6.1], [-80, 6.4], [-87, 6.3]]), by = curve([[-38, 52], [-50, 50], [-65, 47.6], [-80, 44.8], [-87, 43.4]]), bz = curve([[-38, 45.6], [-50, 43.8], [-65, 41.6], [-80, 39.8], [-87, 39.4]]);
    const ring = (x, k) => superSection({ a: BULGE(x) * k, zb: bz(x) - BULGE(x) * k, zt: bz(x) + BULGE(x) * k, nTop: 2.2, nBot: 2.2, N: 40 }).map(([y, z]) => [y + by(x), z]);
    parts.push(...both({ kind: "sweep", piece: "podN", mat: SILVER, name: "podN.exhaustbulge", label: "chimney", F: XF, caps: [SILVER, SILVER], stations: range(-86.6, -38, 1.6).map((x) => ({ s: r3(x), poly: roundPoly(ring(x, 1)) })) }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.exhaustcollar", label: "chimney", F: XF, caps: ["void", "void"], stations: [-86.9, -84].map((x) => ({ s: x, poly: roundPoly(ring(x, 0.86)) })) }));
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.tailpipeN", label: "chimney", points: [[-70, 46.6, 40.8], [-80, 44.8, 39.9], [-88.4, 43.1, 39.6]], r: 4 }), ...both({ kind: "tube", piece: "podN", mat: "void", name: "sculpt.tailpipeN", points: [[-82, 44.4, 39.8], [-88.6, 43.05, 39.6]], r: 3.4 }));
    // The dark slot along the bulge's inner top.
    parts.push(...both({ kind: "tube", piece: "podN", mat: "void", name: "podN.exhaustslot", points: range(-78, -50, 4).map((x) => [x, r3(by(x) - BULGE(x) * 0.62), r3(bz(x) + BULGE(x) * 0.8)]), r: 0.45 }));
    // The hot air's outlet, dark, at the cover's tail.
    parts.push({ kind: "sweep", piece: "cover", mat: "void", name: "cover.outlet", F: XF, caps: ["void", "void"], stations: [-150.8, -148].map((x) => ({ s: x, poly: roundPoly(ccw([[-11.6, 45.4], [-11.4, 48.4], [-7, 54], [-3.4, 61], [3.4, 61], [7, 54], [11.4, 48.4], [11.6, 45.4]])) })) });
    // Under the bright tub the bib is bare carbon, down to the splitter.
    parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "sculpt.bib", F: XF, caps: ["carbon2", "carbon2"], stations: range(-40, 126, 4).map((x) => { const f = smooth01((x - 84) / 42), w = 23 - 9 * f, zl = 5.4 + 16 * f; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: zl, zt: zb(x) + 1.6, nTop: 7, nBot: 7, N: 32 })) }; }) });
    // The plenum over the trumpets, slim under the cover, and the pipes on from the collectors (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "mercedes-fo108z:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-91, -41, 2.5).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-91, 6], [-80, 8], [-58, 11], [-41, 9]])(x), zb: 50, zt: curve([[-91, 55], [-75, 59], [-58, 62], [-41, 64]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
export const sculpt = (CAR) => body.sculpt(CAR);
