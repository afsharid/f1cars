// The RB7's sculpted bodywork for the 3D view: the high nose with a ridge along each side, the oval airbox on two slim
// posts, the low pods with their tall upright vanes, and a tail that closes in on the gearbox. Its shape was measured from
// photographs: the cameras of eight were solved together from the wheels, the rules' sizes and points seen in several of
// them, and the outlines below were read on the car's own planes or triangulated between views (Malaysia, Spa, Monaco,
// Barcelona, Jerez, Goodwood and a museum; the gallery and sources.md). The builders are the ones the 2004-09 cars use
// (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 183, rear axle x = -155.
import { XF, YF, body2004, both, ccw, curve, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const NAVY = "paintnavy", YELLOW = "paintyellow";
// The tub's top without its ridges, and the V nose: a ridge along each edge of the top, tallest over the front wheels.
const tubTop = (x, y) => { const { a, zb, zt } = SHAPE.tub, n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };
const RIDGE = { z: curve([[58, 64], [66, 66], [80, 67.4], [120, 67.6], [152, 67.9], [172, 67.3], [186, 66.8], [201, 65.6], [214, 64.3], [227, 62.6], [238, 60.6], [248, 58.2], [258, 55.4]]), y: curve([[58, 22], [95, 21], [150, 18.6], [195, 16.4], [230, 13], [258, 10]]) };
export const SHAPE = {
  tip: 294,
  crest(x, y) {
    if (x <= 58 || x >= 258) return 0;
    const at = RIDGE.y(x), k = smooth01((258 - x) / 40), rise = Math.max(0, RIDGE.z(x) - tubTop(x, at)) * smooth01((x - 58) / 10) * smooth01((258 - x) / 8);
    return rise * (1 - smooth01(y < at ? (at - y) / (5 + 7 * k) : (y - at) / (SHAPE.tub.a(x) - at))) ** 1.25;
  },
  cockpit: 29,
  mats: { body: NAVY, airbox: YELLOW, cover: NAVY, mirror: NAVY, stay: NAVY, pod: NAVY, duct: "black", mast: NAVY, hoop: YELLOW },
  // Monocoque and nose: half-width, underside, top (the nose is dished between its ridges, extra()).
  tub: {
    a: curve([[-40, 28], [0, 28], [30, 27], [60, 25.6], [80, 25], [98, 24.4], [120, 23], [150, 21.6], [180, 20], [198, 19], [227, 18], [245, 17.8], [259, 17.6], [271, 17], [280, 15.6], [287, 12.6], [292, 7.6], [294, 2.6]]),
    zb: curve([[-40, 9], [105, 9], [114, 11], [118, 16], [124, 26], [130, 28.6], [143, 30.6], [160, 34], [200, 38], [228, 40], [248, 40], [258, 37.5], [262, 34.5], [268, 33.2], [280, 34], [290, 38], [294, 41]]),
    zt: curve([[-40, 60], [0, 62], [40, 62.6], [62, 63.6], [80, 64.4], [100, 64.4], [136, 64.2], [160, 64], [182, 63.6], [201, 62.6], [215, 61], [228, 59.4], [238, 58], [248, 56.6], [256, 55.6], [263, 54], [272, 51.6], [277.5, 49.6], [282, 47.8], [288, 45], [291, 43.6], [294, 42]]),
  },
  tubPaint: { mat: YELLOW, fine: [262.4, 263.6], at: (x) => x > 263 },
  nTop: curve([[-40, 5], [60, 5], [100, 6], [200, 6], [245, 5], [262, 3.6], [280, 2.8], [294, 2.4]]),
  nBot: curve([[-40, 7], [90, 5], [140, 4.6], [205, 4.4], [250, 3.6], [280, 2.6], [294, 2.4]]),
  taper: curve([[-40, 0.06], [70, 0.08], [120, 0.12], [180, 0.14], [260, 0.1], [294, 0.04]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 36, x0: 18, x1: 96, w: curve([[18, 16], [28, 19], [48, 20], [66, 18.4], [82, 15], [91, 10.6], [96, 5]]) },
  screen: [95, 106, 1.4],
  pitot: [201.8, 15],
  aerials: [[136.3, 14], [118, 14]],
  // The yellow headrest end, a broad arch that the driver's head leans on.
  hoop: [[-8, 16, 56, 75, 2.2], [0, 15.4, 56, 77.6, 2.2], [12, 13.4, 56, 79, 2.2], [22, 11.4, 56, 79, 2.4], [26, 10.4, 57, 78.4, 2.5], [27.6, 9, 59, 77, 2.5]],
  airbox: {
    front: 19.5, rear: -6, zc: 93, lip: 0.8, lipW: 0.76, n: [2.2, 2.4], neckN: 3.2,
    a: curve([[-6, 9], [6, 9.2], [14, 9.1], [19.5, 8.8]]),
    zb: curve([[-6, 80], [2, 82], [10, 83.4], [19.5, 83.7]]),
    zt: curve([[-6, 101.7], [6, 102.2], [14, 102.3], [19.5, 101.8]]),
    neck: [[72, -8, 6, 14], [77, -8, 5.4, 9.4], [81, -8, 5, 8], [85, -8, 7, 8]],
  },
  tcam: { x: 8, z: 110, half: 12.2, chord: 18, mat: "black", foot: 101.4 },
  mirror: { x: 90.5, y0: 28.6, y1: 41.4, z: 73.2, h: 5, d: 9, sweep: 0.5, stay: [[[84.5, 27, 60], [86, 30.4, 71.6], 6.4, 1.1]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 60, rear: -130, roll: { length: 16, share: 0.3, rise: 0.4 },
    lean: (x, y) => smooth01((x - 30) / 30) * 5 * smooth01((44 - y) / 20),
    inner: curve([[-130, 6], [-95, 10], [-60, 17], [20, 24], [60, 23]]),
    yf: curve([[60, 40], [50, 42], [35, 47], [10, 53], [-15, 57], [-34, 56.5], [-50, 50], [-65, 39.6], [-80, 27], [-95, 18.4], [-110, 14.6], [-130, 11.6]]),
    ym: curve([[60, 50], [50, 50], [35, 56], [10, 60], [-15, 61], [-34, 59], [-50, 51], [-65, 40], [-80, 27.4], [-95, 18.6], [-110, 14.8], [-130, 11.8]]),
    yu: curve([[60, 65.4], [50, 66.2], [35, 66.2], [10, 65.4], [-15, 63.4], [-34, 60.3], [-50, 51.8], [-65, 40.8], [-80, 27.8], [-95, 18.8], [-110, 14.9], [-130, 11.9]]),
    yo: curve([[60, 65.6], [50, 66.4], [35, 66.4], [10, 65.6], [-15, 63.6], [-34, 60.5], [-50, 52], [-65, 41], [-80, 28], [-95, 19], [-110, 15], [-130, 12]]),
    zb: curve([[60, 23.4], [50, 21.6], [24, 18], [-6, 15.2], [-26, 14], [-42, 14.6], [-70, 15], [-130, 16]]),
    ze: curve([[60, 51], [50, 50], [20, 48], [-10, 46], [-34, 43], [-55, 38], [-80, 33], [-130, 30]]),
    my: curve([[60, 0.7], [0, 0.66], [-30, 0.62], [-60, 0.6], [-130, 0.56]]),
    mz: curve([[60, 0.6], [-20, 0.5], [-70, 0.44], [-130, 0.42]]),
    zm: curve([[60, 61.6], [50, 62.4], [41, 62], [18, 59.4], [-7, 55], [-28, 51.6], [-50, 47.6], [-70, 44], [-95, 42], [-130, 40]]),
    ys: curve([[60, 26], [40, 28], [4, 30], [-27, 30], [-50, 27], [-67, 23], [-85, 17.4], [-95, 13.6], [-104, 11.4], [-130, 8.4]]),
    zs: curve([[60, 63.6], [40, 64.4], [4, 62.4], [-27, 57], [-50, 54], [-67, 52], [-85, 48], [-104, 46], [-130, 45]]),
  },
  mouth: { y0: 25.5, y1: 55, z0: 33, z1: 57, n: 4.5, slant: -0.45, depth: 3, duct: [[-34, 0.5], [-22, 0.62], [-10, 0.76], [-3, 0.92], [0, 1]] },
  floorstay: 40,
  bayLow: 7,
  radiator: { at: [-26, 13.5], y: [33, 53] },
  // The engine cover: seams on the pods' tops, a waist, and a crest as tall as the airbox that sweeps down to the gearbox.
  cover: {
    rear: -146, front: 4,
    ys: curve([[4, 30], [-27, 30], [-50, 27], [-67, 23], [-85, 17.8], [-104, 12], [-125, 9], [-146, 6]]),
    zs: curve([[4, 60.8], [-27, 57], [-50, 54], [-67, 52], [-85, 48], [-104, 46], [-146, 45]]),
    ysh: curve([[4, 22.5], [-21, 21.7], [-45, 19], [-67, 15.5], [-85, 12.6], [-104, 9.6], [-125, 6.6], [-146, 3.6]]),
    zsh: curve([[4, 65.6], [-8, 65.6], [-21, 64.6], [-45, 61.6], [-67, 60], [-85, 57], [-104, 54.6], [-125, 51.6], [-146, 47]]),
    yn: curve([[4, 10], [-20, 9], [-50, 8], [-80, 6], [-110, 3.6], [-146, 1.6]]),
    zn: curve([[4, 74], [-6, 80], [-20, 84], [-50, 84], [-80, 78], [-110, 70], [-146, 56]]),
    yt: curve([[4, 9], [0, 8.4], [-6, 8.2], [-20, 7.6], [-50, 5.6], [-80, 3.6], [-110, 2], [-146, 1]]),
    zt: curve([[4, 75], [2.4, 80], [1.6, 101.4], [-11, 101.8], [-23, 102], [-36, 102.2], [-45, 101.8], [-51, 100.8], [-56, 99.2], [-66, 95.8], [-78, 91.4], [-96, 84.4], [-114, 78.2], [-131, 71.2], [-139.5, 66.4], [-146, 60]]),
  },
  boards: [
    // The upright vane off the pod's front corner, its race number on it.
    { mat: NAVY, name: "podN.vane", x: [64, 75.5], y: (x, t) => 67.6 - 0.24 * (x - 64) - 3 * Math.max(0, t - 0.8) * 5 * 0.5, z0: curve([[64, 8], [75.5, 7]]), z1: curve([[64, 61.4], [70, 62], [75.5, 61]]), t: 0.8, label: "winglet" },
    // The barge board that carries the drinks maker's oval, from the vane's foot in to the tub's flank.
    { mat: NAVY, name: "sculpt.bargeboardN", x: [66, 101], y: curve([[66, 53], [76, 49], [88, 43.4], [101, 36]]), z0: curve([[66, 10.4], [101, 12]]), z1: curve([[66, 38], [101, 36]]), t: 0.8 },
    // The turning vanes under the raised nose.
    { mat: "carbon2", name: "sculpt.turningvaneN", x: [207, 229], y: curve([[207, 15], [229, 13]]), z0: curve([[207, 18.4], [212, 17.4], [222, 18.6], [227, 24], [229, 32]]), z1: curve([[207, 38], [229, 40]]), t: 0.7 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [186, 58, 45.6], [198.3, 17.6, 56.8], 5.4, 1.3, 0], ["leg", [180, 58, 45.2], [151, 19.6, 55], 5.4, 1.2, 0],
      ["leg", [186, 58.6, 22.6], [202, 14, 40.4], 5.4, 1.2, 0], ["leg", [180, 58.6, 22.4], [152, 17, 36], 4.6, 1.1, 0],
      ["pushrod", [183, 56, 25], [178.8, 18.6, 60.7], 3, 1.8, 0], ["trackrod", [193, 58, 40], [206, 17, 50.6], 3, 1, 0],
    ],
    // The pull rod runs from the upper wishbone's outer end down to a rocker low on the gearbox.
    rear: [
      ["leg", [-152, 53, 46], [-122, 10, 42], 4.6, 1.1, 0], ["leg", [-157, 53, 46], [-178, 9, 41], 4, 1.1, 0],
      ["leg", [-151, 54, 19.6], [-116, 13, 21], 5, 1.2, 0], ["leg", [-158, 54, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-152, 51, 44], [-138, 11.6, 19], 2.4, 1.5, 0], ["trackrod", [-165, 53, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 55, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop }) {
    const parts = [];
    const tail = curve([[-52, 49], [-65, 41.4], [-80, 33.4], [-95, 27.6], [-110, 23.6], [-122, 21]]);
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    const { a, zb, zt } = SHAPE.tub;
    // The small oval inlet in the nose's tip.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.noseinlet", F: XF, caps: ["void", "void"], stations: [[288, 1], [292.2, 0.92], [292.8, 0.8]].map(([x, k]) => ({ s: x, poly: roundPoly(ccw(rounded4(0, 42.6, 5 * k, 1.8 * k, 0.8 * k))) })) });
    // The cockpit's raised sides, which run back into the engine cover beside the headrest.
    const rim = curve([[-20, 60], [-8, 66], [2, 69], [12, 71], [22, 71.8], [36, 71.8], [44, 70.8], [52, 68], [60, 66], [70, 65.2], [86, 65]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: NAVY, name: "sculpt.collarN", F: XF, caps: [NAVY, NAVY], stations: range(-18, 84, 1.5).map((x) => {
      const w = SHAPE.well.w(Math.max(x, 26)) + 0.3, ahead = smooth01((x - 50) / 22), base = zt(x) - 1.6;
      const out = 30.6 * (1 - ahead) + (a(x) - 1) * ahead, low = Math.min(base, podTop(Math.min(x, 58), Math.max(out, 31)) - 0.5) * (1 - ahead) + (tubTop(x, Math.min(out, a(x) - 1)) - 0.5) * ahead;
      const z = Math.max(rim(x), base + 0.6), h = z - base, sink = 7 * smooth01((0 - x) / 18), g = Math.min(3, (out - w) * 0.4);
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w + 0.1, base + 0.7 * h], [w + 0.4 * g, z - 0.05 * h], [w + g, z], [w + g + 0.36 * (out - w - g), low + 0.74 * (z - low)], [w + g + 0.7 * (out - w - g), low + 0.36 * (z - low)], [out, low]], 6).map(([y, q]) => [y, q - sink]))) };
    }) }));
    // The dark plaque in the headrest's end, and the airbox's two slim front posts.
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.plaque", F: XF, caps: ["black", "black"], stations: [[27, 1], [28, 0.96]].map(([x, k]) => ({ s: x, poly: roundPoly(ccw(rounded4(0, 70.8, 9.4 * k, 9.6 * k, 3.8 * k))) })) });
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: YELLOW, name: "sculpt.postN", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: [YELLOW, YELLOW], stations: [[74, 12.4, 7.2, 1], [79, 13.4, 6.6, 0.9], [84.4, 14.8, 5.6, 1], [87, 15.4, 5.2, 1.3]].map(([z, x, y, k]) => ({ s: z, poly: roundPoly(rounded4(x, y, 4.6 * k, 1.7 * k, 0.8 * k)) })) }));
    // The camera pod's fluorescent ends.
    for (const y of [-8.4, 8.4]) parts.push({ kind: "sweep", piece: "chassis", mat: "tcam", name: "sculpt.tcam", F: YF, caps: ["tcam", "tcam"], stations: [-3.4, 3.4].map((d) => ({ s: r3(y + d), poly: roundPoly(ccw(rounded4(8, 110, 18.3, 3.3, 1.45))) })) });
    // The camera housings the rules place on the nose's flanks: broad, blunt-ended carbon wings.
    const pod = { le: curve([[8, 291], [17, 287], [27, 281.4]]), te: curve([[8, 264], [17, 265], [27, 267]]) };
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.cameraN", F: YF, caps: ["carbon", "black"], stations: [...range(8, 26, 1.5), 26.6, 27].map((y) => { const x0 = pod.te(y), x1 = pod.le(y), h = y > 26.8 ? 1.9 : 2.2; return { s: y, poly: roundPoly(ccw(superSection({ a: (x1 - x0) / 2, zb: 40.6 - h, zt: 40.6 + h, nTop: 3.4, nBot: 3.4, N: 32 }).map(([u, z]) => [u + (x0 + x1) / 2, z + 0.02 * u]))) }; }) }));
    // The vane's strut from the pod's shoulder, and the board's stay from the tub.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: NAVY, name: "podN.vanestay", label: "winglet", F: YF, caps: [NAVY, NAVY], stations: range(58, 67.4, 1).map((y) => { const t = (y - 58) / 9.4; return { s: r3(y), poly: roundPoly(ccw(rounded4(62.6 + 6 * t, 54 - 1.6 * t, 10 - 2 * t, 0.9, 0.4))) }; }) }));
    parts.push(...both({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.boardstayN", points: [[98.4, 24, 31.7], [98.4, 38, 31.2]], r: 0.4 }));
    // The pod's black foot: from the floor's edge up to the blue flank, flared forward of the inlet.
    const shroud = (x) => smooth01((-40 - x) / 40);
    strip("chassis", "carbon2", "sculpt.podfootN", -118, 66, 1.5, (x) => {
      const p = podOutline(Math.min(Math.max(x, -128), 60)), out = curve([[-118, 30], [-100, 36], [-80, 44], [-60, 56], [-30, 63], [10, 65.6], [50, 66], [66, 65]])(x);
      const inn = p[0][0] - 0.6, top = p[0][1] + 1 + 3 * shroud(x) - 10 * smooth01((x - 58) / 8);
      return range(0, 1, 0.125).map((t) => [out + (inn - out) * t ** 0.8, 10.4 + (top - 10.4) * t ** 2.4]);
    }, 0.7);
    // The exhaust runs low along the floor in a carbon shroud and leaves level with the rear tyre's front.
    strip("podN", "carbon2", "podN.exhaustshroud", -121, -62, 1.5, (x) => {
      const t = (-62 - x) / 59, y = 35.4 - 3 * t, w = 6.4 * Math.sin((Math.PI / 2) * Math.min(1, t * 2.4)) + 0.4, h = 9 * Math.sin((Math.PI / 2) * Math.min(1, t * 2)) + 0.6;
      return range(0, 1, 0.1).map((u) => [y + w * Math.cos(Math.PI * u), 10 + h * Math.sin(Math.PI * u) ** 0.7]);
    }, 0.6, { label: "chimney" });
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.tailpipeN", label: "chimney", points: [[-104, 31, 15], [-112, 32, 14.8], [-123, 32.4, 14.4]], r: 3.2 }), ...both({ kind: "tube", piece: "podN", mat: "void", name: "sculpt.tailpipeN", points: [[-118, 32.2, 14.6], [-123.2, 32.4, 14.4]], r: 2.8 }));
    // Behind the blue flank the tail is bare black: a shell round the engine's heads that closes on the gearbox.
    strip("podN", "black", "podN.shell", -122, -52, 1.4, (x) => {
      const y = tail(x), zs = curve([[-52, 40], [-62, 43], [-75, 46], [-95, 46.6], [-122, 45]])(x), ys = Math.min(y - 2.4, SHAPE.pod.ys(x) + 1.4), lo = 12 + 2 * smooth01((-70 - x) / 30);
      return spline([[ys - 1.5, zs + 1.4], [(ys + y) / 2, zs + 0.2], [y - 0.5, zs - 4], [y, zs - 11], [y - 0.4, (zs + lo) / 2 - 3], [y + 0.8, lo + 2], [y + 3.4, lo - 1.4]], 5);
    }, 0.6, { label: "pod" });
    // The recess the upper wishbone's front leg runs into.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.recess", F: XF, caps: ["void", "void"], stations: range(-117, -97, 1).map((x) => { const t = (x + 117) / 20, s = Math.sin(Math.PI * t) ** 0.6; return { s: x, poly: roundPoly(ccw(rounded4(tail(x) - 0.7, 38.6 - 1.6 * t, 3.2, 0.5 + 4 * s, 0.24 + 1.2 * s))) }; }) }));
    // The plenum over the trumpets, slim under the cover, and the pipes on from the collectors (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "renault-rs27:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-91, -41, 2.5).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-91, 6], [-80, 8], [-58, 11], [-41, 9]])(x), zb: 50, zt: curve([[-91, 55], [-75, 59], [-58, 62], [-41, 64]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
export const sculpt = (CAR) => body.sculpt(CAR);
