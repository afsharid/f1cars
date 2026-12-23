// The F1-75's sculpted bodywork for the 3D view: a long slim nose that comes down onto the front wing, the halo, wide
// sidepods with a flat oval inlet, a rounded outer shoulder and a top scooped out like a bathtub between shoulder and
// engine cover, ten louvres a side down into that scoop, a wedge-shaped airbox between two upright plates, and a cover
// whose crest falls in one straight line to a step over the exhaust. Its shape was measured from photographs: the cameras
// of fourteen were solved together from the wheels, the rules' widths and points seen in several of them; then edges,
// marks and fasteners were triangulated between views, and the rest read on the car's own planes (races of 2022 and one
// show car; the gallery and sources.md). The builders are the ones the 2004-21 cars use (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 205, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const RED = "paintred", DARK = "carbon2", BLACK = "black", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
const pt = (list) => { const y = curve(list.map(([x, a]) => [x, a])), z = curve(list.map(([x, , b]) => [x, b])); return (x) => [y(x), z(x)]; };
// The seam where the scooped top meets the engine cover: the louvres' upper ends.
const seam = pt([[-110, 15, 53.4], [-100, 13.8, 56], [-88, 13, 58.6], [-76, 13.4, 60.9], [-61, 14.6, 63.2], [-51.5, 17.4, 64.7], [-42, 20.9, 65.9], [-32, 23.9, 66.9], [-23, 27.1, 67.5], [-13, 30.3, 67.3], [-3.6, 33.4, 66.6], [6, 35.4, 66], [15.7, 36, 65.6], [30, 34, 65.8], [60, 31, 66], [90, 28, 65.4], [113, 25.5, 64]]);
export const SHAPE = {
  tip: 335.4,
  cockpit: 46,
  // The 2022 rules' larger front discs, 325-330 mm, 275-280 mm at the rear, at most 32 mm thick (11.3); three tethers a wheel (14.4.1).
  corners: { front: { R: 16.4 }, rear: { R: 13.9 }, thick: 3.2 },
  tethers: [0, 1, 2],
  mats: { body: RED, airbox: RED, cover: RED, mirror: RED, stay: RED, pod: RED, duct: "black", mast: DARK, hoop: RED, belt: "suede", pad: "black" },
  // Monocoque and nose: half-width, underside (the paint's lower edge; the black keel hangs below it), top.
  tub: {
    a: curve([[-40, 28], [0, 30], [30, 31], [60, 31], [90, 29], [110, 25.6], [126, 23.2], [140, 20.8], [155, 19], [170, 18.4], [185, 18], [200, 17.7], [221, 17], [240, 15.4], [260, 13.8], [280, 12.6], [300, 11.5], [312, 10.7], [320, 9.9], [326, 8.6], [331, 6.6], [334, 4.2], [335.4, 2]]),
    zb: curve([[-40, 22], [40, 30], [80, 34], [110, 37.2], [130, 39], [150, 40.4], [175, 41], [200, 40.4], [220, 39.4], [240, 38], [255, 35.6], [268, 31.6], [280, 27.2], [292, 22.8], [304, 19.4], [316, 17], [328, 16], [335.4, 16.2]]),
    zt: curve([[-40, 62], [0, 64], [40, 66], [80, 69], [104, 70.4], [120, 70.4], [140, 69.7], [160, 68], [180, 65.6], [190, 64], [206, 60.8], [220, 57.8], [233, 54.9], [251, 50.3], [264, 46.4], [283, 40.1], [298, 35.4], [308, 31.2], [319, 25.4], [326, 21.8], [331, 19.4], [334, 18], [335.4, 17.4]]),
  },
  nTop: curve([[-40, 5], [110, 4.4], [140, 5], [180, 7], [240, 7.4], [290, 6], [320, 4.6], [335.4, 3]]),
  nBot: curve([[-40, 6], [100, 6], [150, 6], [220, 6], [280, 5], [335.4, 3]]),
  taper: curve([[-40, 0.02], [110, 0.1], [150, 0.09], [200, 0.05], [260, 0.05], [335.4, 0.02]]),
  well: { floor: 34, x0: 36, x1: 113, w: curve([[36, 14.6], [48, 16], [66, 17.4], [88, 17.6], [98, 16.6], [105, 14], [110, 10], [113, 6.4]]) },
  pitot: [214, 1],
  aerials: [[163, 14], [137, 4]],
  hoop: [[-4, 14, 58, 77, 2.6], [10, 14.4, 58, 77.6, 2.6], [22, 14.8, 56, 78, 2.6], [32, 14.2, 56, 78, 2.6], [40, 13.2, 57, 77, 2.6], [44, 11.4, 58, 75, 2.6]],
  // The box: a tall wedge, narrow at the top and wide at its foot, upright at the front.
  airbox: {
    front: 22.4, rear: 2.4, zc: 92, lip: 0.86, n: [2.8, 4], wedge: -0.44, neckN: 3,
    a: curve([[2.4, 5.6], [12, 6], [22.4, 5.6]]),
    zb: curve([[2.4, 80], [22.4, 81.6]]),
    zt: curve([[2.4, 102.4], [8, 103.4], [22.4, 103.6]]),
    neck: [[72, -8, 7.8, 13], [76, -7, 7.8, 10.6], [80, -6, 7.6, 9], [84, -5, 7.4, 8]],
  },
  tcam: { x: 12.4, z: 113, half: 12, chord: 19, mat: "black", foot: 103.6 },
  mirror: { x: 100, y0: 52, y1: 67.4, z: 74, h: 6.6, d: 9, sweep: 0.36, stay: [[[90, 45, 64], [97, 53.6, 71.4], 6.4, 1.1]] },
  // The sidepod: foot, flank's middle, the shoulder's outer edge, its crest, the scoop behind it, the seam.
  pod: {
    front: 113, rear: -110, roll: { length: 20, share: 0.5, rise: 0.5 },
    // The inlet's face runs back from the tub to its outer end.
    lean: (x, y) => -23.5 * smooth01((y - 21) / 46) * smooth01((x - 46) / 62),
    inner: curve([[-110, 5], [-90, 8], [-60, 9], [-20, 20], [20, 26], [80, 24], [113, 21]]),
    yf: curve([[113, 27], [104, 34], [98, 41.6], [90, 50], [80, 60], [70, 68.4], [55, 74.6], [35, 75.4], [15, 73], [0, 69.8], [-20, 65.4], [-40, 62], [-60, 55.4], [-80, 48], [-100, 38], [-110, 32.6]]),
    ym: curve([[113, 42], [104, 50], [98, 57], [90, 64.4], [80, 71], [70, 75], [55, 77.4], [35, 78], [15, 77.8], [0, 76.6], [-20, 73.4], [-40, 68], [-60, 60.6], [-80, 51.6], [-100, 39.6], [-110, 33.4]]),
    yu: curve([[113, 66.5], [100, 71.6], [89, 74.4], [72, 77], [50, 78.6], [25, 79], [0, 79], [-24, 76.4], [-47, 70.4], [-70, 60.6], [-90, 47.4], [-104, 37], [-110, 33]]),
    yo: curve([[113, 66.5], [100, 71.6], [89, 74.4], [72, 77], [50, 78.6], [25, 79], [0, 79], [-24, 76.4], [-47, 70.4], [-70, 60.6], [-90, 47.4], [-104, 37], [-110, 33]]),
    zb: curve([[113, 37], [104, 34.6], [98, 31], [90, 27.2], [80, 23.2], [70, 21], [55, 20.4], [35, 19.8], [15, 18.6], [0, 17.8], [-20, 18.6], [-40, 21.5], [-60, 26.3], [-80, 31.8], [-100, 35.6], [-110, 36.6]]),
    ze: curve([[113, 55], [89, 55.8], [50, 56.6], [25, 56.2], [0, 53.4], [-24, 49.2], [-47, 45], [-70, 41.4], [-90, 39.6], [-110, 39]]),
    my: (x) => { const [ys] = seam(x); return (SHAPE.podCrest(x) - ys) / (SHAPE.pod.yo(x) - ys); },
    mz: () => 0.5,
    dip: pt([[-110, 21, 48.6], [-100, 22, 49.4], [-80, 27, 48.8], [-61, 33, 48.9], [-41, 39, 50], [-22, 43, 53], [-3, 45, 56.8], [15, 46.6, 60.4], [35, 48, 63.8], [60, 49, 65.4], [113, 42, 64.6]]),
    zm: curve([[113, 64], [89, 65], [60, 65], [40, 64.7], [20, 63.5], [0, 61], [-20, 58], [-40, 54.3], [-60, 51], [-80, 47.8], [-100, 45.4], [-110, 44.2]]),
    ys: (x) => seam(x)[0],
    zs: (x) => seam(x)[1],
  },
  podCrest: curve([[113, 57], [89, 63], [60, 64], [40, 66], [20, 68], [0, 67], [-20, 65.5], [-40, 62], [-60, 55], [-80, 45], [-100, 32.6], [-110, 27.4]]),
  mouth: { y0: 24.4, y1: 65.4, z0: 46.4, z1: 62.6, n: 3, slant: 0, wedge: 0, depth: 1.8, duct: [[-52, 0.42], [-36, 0.56], [-18, 0.68], [-7, 0.76], [-3, 0.84], [-1, 0.93], [0, 0.98]] },
  header: [-8, 41, 28],
  floorstay: 38,
  bayLow: 7,
  radiator: { at: [20, 14], y: [35, 60] },
  // The engine cover: seams, shoulders, the foot of its thin crest, and the crest's one straight fall to the step.
  cover: {
    rear: -149.6, front: 24,
    ys: (x) => (x > -110 ? seam(x)[0] : curve([[-149.6, 11.4], [-140, 12.6], [-125, 14.2], [-110, 15]])(x)),
    zs: (x) => (x > -110 ? seam(x)[1] : curve([[-149.6, 58], [-130, 55.4], [-110, 53.4]])(x)),
    ysh: curve([[24, 32], [14, 31], [6, 28.6], [-10, 22], [-23, 18.4], [-42, 14.6], [-61, 12.4], [-76, 12.2], [-100, 12], [-125, 11.6], [-140, 10.6], [-149.6, 9.6]]),
    zsh: curve([[24, 75], [6, 73], [-10, 73], [-23, 72.4], [-42, 70.8], [-61, 68], [-76, 65.6], [-100, 62.6], [-125, 61.4], [-149.6, 62]]),
    yn: curve([[24, 11.4], [6, 10.6], [-10, 8.4], [-25, 6.4], [-42, 4.8], [-61, 3.6], [-80, 2.9], [-100, 2.7], [-120, 3], [-133, 4], [-141, 6], [-149.6, 6.6]]),
    zn: curve([[24, 76.4], [16, 78.6], [6, 80], [-10, 82.6], [-25, 84], [-42, 82.4], [-61, 78], [-80, 73.4], [-100, 69], [-120, 66.4], [-133, 65.4], [-141, 64.8], [-149.6, 64.6]]),
    yt: curve([[24, 3.4], [6, 3.4], [-8, 3.2], [-25, 2.8], [-40, 2.2], [-60, 1.7], [-100, 1.5], [-134, 1.5], [-141, 1.9], [-145, 3], [-149.6, 4]]),
    zt: curve([[24, 77.6], [16, 86], [5, 101], [2, 101.4], [-1.5, 101.6], [-3, 103.8], [-10, 104], [-38, 104], [-46, 102.6], [-60, 99.5], [-80, 95.5], [-100, 91.4], [-118, 86.7], [-130, 83.5], [-135.6, 81.6], [-138, 78.6], [-141, 73], [-145, 67.5], [-149.6, 66]]),
  },
  boards: [],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [214, 60, 54.6], [222, 15.4, 52.6], 7.4, 1.6, 0], ["leg", [206, 60, 54.4], [184, 17.6, 55.4], 7, 1.6, 0],
      ["leg", [212, 60, 26], [217, 14.6, 41], 6, 1.6, 0], ["leg", [203, 60, 25.6], [178, 18, 42.4], 5, 1.4, 0],
      ["pushrod", [206, 58, 30], [198, 17.8, 57.6], 4, 2, 0], ["trackrod", [221, 59, 47.6], [228, 14, 45.2], 6.4, 1.6, 0],
    ],
    rear: [
      ["leg", [-140, 58, 55.6], [-151.6, 10.6, 51.4], 4, 1.6, 0], ["leg", [-133, 58, 54.4], [-117.6, 17.6, 46], 4.6, 1.4, 0],
      ["leg", [-150, 59, 19.8], [-112, 13, 23], 5, 1.3, 0], ["leg", [-160, 59, 19.8], [-184, 9, 24], 4.6, 1.2, 0],
      ["pullrod", [-146, 57, 52], [-126, 12, 24], 2.6, 1.4, 0], ["trackrod", [-164, 58, 40], [-180, 10, 40], 4, 1.1, 0], ["shaft", [-155, 60, 36], [-155, 10, 33], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverTop }) {
    const parts = [];
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    const upright = (piece, mat, name, z0, z1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: ZF, caps: [mat, mat], stations: range(z0, z1, step).map((z) => ({ s: r3(z), poly: roundPoly(sheet(line(z), t)) })), ...extra }));
    const { a, zb, zt } = SHAPE.tub;
    const tubTop = (x, y) => { const n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };

    // ---- nose ----
    // The camera pods: flat housings on short brackets.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.nosecamN", F: YF, caps: [BLACK, BLACK], stations: range(17.6, 24.4, 0.68).map((y) => { const e = Math.min(1, 0.8 + (24.4 - y) * 0.4); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 9.4 * e, zb: 45.4 - 2 * e, zt: 45.4 + 2 * e, nTop: 2.6, nBot: 2.8, N: 32 }).map(([u, z]) => [u + 241.6, z - 0.03 * u]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.nosecamfootN", F: YF, caps: [DARK, DARK], stations: range(13, 18, 1).map((y) => ({ s: r3(y), poly: roundPoly(ccw(superSection({ a: 4, zb: 44.6, zt: 46.2, nTop: 3, nBot: 2.6, N: 28 }).map(([u, z]) => [u + 241, z]))) })) }));
    // The small three-cornered opening at the tip that cools the nose, and the joint where the crash box is bolted on.
    parts.push({ kind: "shape", piece: "chassis", mat: "void", name: "sculpt.nosevent", F: ZF, outline: ccw([[320.6, -1.6], [320.6, 1.6], [323.4, 0]]), s0: 22, s1: zt(321) + 0.12, bevel: 0.02 });
    for (const y0 of [0]) parts.push(...both({ kind: "tube", piece: "chassis", mat: DARK, name: "sculpt.nosejoint", points: range(y0, a(212) - 1.6, 1.4).map((y) => [212, r3(y), r3(tubTop(212, y) + 0.02)]), r: 0.09 }));
    // The pitot tubes on their mast with two legs.
    for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat: DARK, name: "sculpt.nosemast", points: [[211, s * 2.8, zt(211) - 0.4], [212, s * 2.4, 66], [213, s * 0.6, 71], [214, 0, 74]], r: 0.28 });
    parts.push({ kind: "tube", piece: "chassis", mat: DARK, name: "sculpt.nosemast", points: [[214, 0, 73.6], [215.4, 0, 86]], r: 0.36 });
    for (const [z, x1] of [[86, 226], [79.6, 225]]) parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.nosepitot", points: [[215, 0, z], [x1, 0, z - 0.4]], r: 0.24 });
    // The vent on the scuttle.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.scuttlevent", F: XF, caps: ["void", "void"], stations: range(142.6, 148.6, 0.75).map((x) => { const k = Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, (x - 142.4) / 6.4))) ** 0.5; return { s: r3(x), poly: roundPoly(superSection({ a: 2.4 * k, zb: zt(x) - 0.6, zt: zt(x) + 0.1, nTop: 6, nBot: 6, N: 24 })) }; }) });

    // ---- the black keel under the paint ----
    // The tub's lower half, bare carbon, narrows into the floor's front edge.
    parts.push({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.keelbox", F: XF, caps: [DARK, DARK], stations: range(-40, 214, 3).map((x) => { const f = smooth01((x - 130) / 84); return { s: r3(x), poly: roundPoly(superSection({ a: a(x) - 0.5 - 3 * f, zb: 6 + 24 * f ** 1.4, zt: zb(x) + 3, nTop: 9, nBot: 5 - 2 * f, taper: 0, N: 44 })) }; }) });

    // The tub's side inside the inlet is black.
    strip("chassis", BLACK, "sculpt.ductsideN", 78, 111, 1.5, (x) => [[a(x) + 0.35, 45.6], [a(x) + 0.35, 54], [a(x) + 0.2, 62.6]], 0.3);

    // ---- cockpit ----
    // The raised sides: red outside, black inside; behind the helmet they swell into the halo's feet.
    // Behind the helmet they run out flush into the engine cover.
    const skin = (x, y) => { const e = SHAPE.pod.ys(x); return y > e ? podTop(x, Math.max(y, e + 0.12)) : coverTop(x, Math.min(y, e - 0.12)); };
    const settle = (x, [y, z]) => { if (x > 20) return [y, z]; const c = skin(x, Math.max(y, 6)) - 0.5, k = smooth01((x + 21) / 40); return [y, z > c ? c + (z - c) * k : z]; };
    const rim = curve([[2, 77.4], [16, 79], [30, 80.4], [44, 80.4], [52, 79.8], [60, 78.6], [66, 76.4], [71, 73], [76, 71.4], [90, 70.8], [104, 70.8], [116, 70.6]]);
    const low = curve([[-22, 66.6], [4, 65.4], [20, 64.8], [40, 65], [58, 65.2], [73, 65], [90, 64.6], [116, 64.6]]);
    const outer = curve([[-22, 27], [-13, 29.8], [-3.6, 33], [6, 35.1], [15.7, 35.9], [30, 35.4], [40, 35], [56, 33.8], [76, 31.4], [92, 28.8], [108, 25.6], [116, 24.2]]);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.collarN", F: XF, caps: [RED, RED], stations: [...range(-22, 5, 1.5), ...range(6, 50, 1.75), ...range(51, 80, 0.75), ...range(81.5, 111.5, 2)].map((x) => {
      const w = SHAPE.well.w(Math.max(38, x)) + 0.2, base = zt(x) - 3, out = outer(x), z = Math.max(rim(x), tubTop(x, Math.min(w, a(x) - 1)) + 0.4), l = Math.min(low(x), z - 0.4), h = z - base, k = smooth01((z - l) / 6), g = w + 2.4 + 7 * k;
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w, base + 0.7 * h], [w + 0.5, z - 0.5], [w + 1.8, z], [g + 0.2 * (out - g), z - 0.2 - 0.6 * k], [g + 0.68 * (out - g), l + 0.74 * (z - l)], [g + 0.92 * (out - g), l + 0.34 * (z - l)], [out, l]], 5)).map((p) => settle(x, p))) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.rimpadN", F: XF, caps: [BLACK, BLACK], stations: range(38, 103, 1.5).map((x) => { const w = SHAPE.well.w(x) + 0.1, z = rim(x) - 0.9; return { s: r3(x), poly: roundPoly(ccw(rounded4(w, (z + 56) / 2, 1.4, z - 56, 0.6))) }; }) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.humppad", F: XF, caps: ["pad", "pad"], stations: [[42, 1], [46, 1], [46.8, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 9.6 * k, zb: 58, zt: 56 + 17 * k, nTop: 2.6, nBot: 5, N: 36 })) })) });
    // The mirrors: the arm to the cockpit's side with its small block, and the two vanes under the housing.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.mirrorarmN", F: YF, caps: [RED, RED], stations: range(28, 53, 2.5).map((y) => { const t = (y - 28) / 25; return { s: r3(y), poly: roundPoly(ccw(rounded4(111 - 10 * t, 70.4 + 2.2 * t, 2.6, 0.8, 0.35))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.mirrorarmN", F: XF, caps: [RED, RED], stations: [[106.6, 0.8], [107.6, 1], [113, 1], [114, 0.8]].map(([x, k]) => ({ s: x, poly: roundPoly(rounded4(27.6, 68.4, 2.2 * k, 5.4 * k, 0.8 * k)) })) }));
    for (const y of [57.6, 63.4]) parts.push(...pair(board("chassis", RED, "sculpt.mirrorvaneN", [[101.6 - 0.36 * (y - 52), 71.6], [94.6 - 0.36 * (y - 52), 71.6], [95 - 0.36 * (y - 52), 68.4], [99.4 - 0.36 * (y - 52), 67.8]], y, 0.7)));

    // ---- halo ----
    const HALO = "carbonblack";
    const ring = [[12, 31, 74.6], [26, 31.2, 77.6], [40, 30.8, 80], [52, 30.2, 81.8], [62, 29, 83.4], [72, 26.8, 85], [82, 22.6, 86.8], [90, 16.6, 88.2], [96.6, 8.8, 89], [98.8, 0, 89]];
    const zOf = curve(ring.map(([x, , z]) => [x, z]));
    const line = (from) => spline(ring.slice(from).map(([x, y]) => [x, y]), 4);
    for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat: HALO, name: "sculpt.halo", points: line(0).filter(([x]) => x > 33).map(([x, y]) => [r3(x), r3(s * y), r3(zOf(x))]), r: 2.7 });
    for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat: HALO, name: "sculpt.halofairing", points: line(1).filter(([x]) => x > 33).map(([x, y]) => [r3(x + 0.9 * smooth01((x - 70) / 20)), r3(s * (y + 0.7 * smooth01(y / 14))), r3(zOf(x) + 1.5)]), r: 2 });
    // The red shrouds where the ring runs into the cockpit's sides.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.haloshroudN", F: XF, caps: [RED, RED], stations: range(-21, 40, 1.6).map((x) => { const k = 1 - smooth01((x - 26) / 16) * 0.3, back = smooth01((14 - x) / 34); return { s: r3(x), poly: roundPoly(superSection({ a: 5.4 * k, zb: 62, zt: zOf(Math.max(12, x)) + 4.6 * k, nTop: 2.4, nBot: 6, N: 32 }).map(([y, z]) => settle(x, [y + 30.6 - 5 * back, z]))) }; }) }));
    // Two small fins a side on top of the ring.
    for (const [x, y, z] of [[84, 23.2, 89.6], [60, 30, 86.4]]) parts.push(...both({ kind: "sweep", piece: "chassis", mat: HALO, name: "sculpt.halofinN", F: XF, caps: [HALO, HALO], stations: range(x - 6, x + 6, 1.5).map((q) => ({ s: r3(q), poly: roundPoly(rounded4(y - (q - x) * (x > 70 ? 0.55 : 0.1), z + (q - x) * 0.12, 3.6, 0.7, 0.3)) })) }));
    // The centre strut: black over red, the paint's edge where the photographs show it.
    const x1 = curve([[66, 133], [70, 129], [75, 123.7], [80, 116.8], [85, 109.4], [90, 100.6]]), x0 = curve([[66, 110], [70, 110.6], [75, 112.4], [77.2, 112], [80, 106.6], [84, 100], [90, 94]]);
    const strut = (mat, name, from, to) => parts.push({ kind: "sweep", piece: "chassis", mat, name, F: ZF, caps: [mat, mat], stations: range(from, to, 0.8).map((z) => { const w = 1.3 + 6.4 * smooth01((z - 79) / 9) ** 2 + 1.2 * smooth01((74 - z) / 6); return { s: r3(z), poly: roundPoly(superSection({ a: (x1(z) - x0(z)) / 2, zb: -w, zt: w, nTop: 2.3, nBot: 2.3, N: 36 }).map(([u, v]) => [u + (x0(z) + x1(z)) / 2, v])) }; }) });
    strut(RED, "sculpt.halostrutfoot", 67, 75.8);
    strut(HALO, "sculpt.halostrut", 75.8, 90.4);

    // ---- airbox ----
    // The mouth's two legs down to the cover, black at the front, and the window behind them.
    for (const [mat, d0, d1] of [[BLACK, 20.6, 22.9], [RED, 16.6, 20.8]]) upright("chassis", mat, "sculpt.airboxlegN", 74, 84.4, 1.04, (z) => { const y = 7.6 - 0.16 * (z - 78); return [[d0, y], [(d0 + d1) / 2, y + 0.1], [d1, y - 0.2]]; }, 1.5);
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.neckwindowN", F: XF, caps: ["void", "void"], stations: range(7.7, 9, 0.65).map((x) => ({ s: r3(x), poly: roundPoly(rounded4(4.4, 80.4, 6.6, 6, 1.6)) })) }));
    // The upright plates either side, standing off the box on a lip at their foot.
    parts.push(...pair(board("chassis", RED, "sculpt.airboxplateN", [[20.4, 87.6], [22.2, 103], [6, 102.6], [6.2, 88.4], [8, 85], [18.6, 84.6]], 12.2, 0.8)));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: RED, name: "sculpt.airboxlipN", F: YF, caps: [RED, RED], stations: range(6.6, 12.4, 0.97).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(13.2, 85 - 0.5 * smooth01((10 - y) / 4), 11.4, 1, 0.45))) })) }));
    // The camera housings that stick out behind them, each a small wing.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.sidecamN", F: YF, caps: [BLACK, BLACK], stations: range(5.6, 22.4, 1.2).map((y) => { const e = 1 - 0.14 * smooth01((y - 20.6) / 1.8); return { s: r3(y), poly: roundPoly(ccw(spline([[11.8, 93.4], [9.4, 95.2 * 1], [4, 95.6], [-5.4 * e, 92.9], [3, 90.8], [9.4, 91.4], [11.8, 93.4]], 5).slice(0, -1))) }; }) }));
    // The camera on top: its foot, the wing's pointed tail and the two small fins.
    parts.push({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.tcambase", F: ZF, caps: [BLACK, BLACK], stations: [[103, 4.6, 22.6, 3.4], [104.4, 5, 22, 3], [108, 5.4, 20.4, 2.6], [112, 5, 20, 2.4]].map(([z, x0, x1, v]) => ({ s: z, poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -v, zt: v, nTop: 2.6, nBot: 2.6, N: 32 }).map(([q, w]) => [q + (x0 + x1) / 2, w])) })) });
    for (const [x, y] of [[15, 4.4], [15, -4.4]]) parts.push({ kind: "shape", piece: "chassis", mat: BLACK, name: "sculpt.tcamfin", F: YF, outline: ccw([[x + 1.4, 114], [x + 0.6, 117.4], [x - 0.6, 117.4], [x - 1.4, 114]]), s0: y - 0.4, s1: y + 0.4, bevel: 0.1 });

    // ---- tail ----
    // The cover's end: a red collar round the tailpipe, open at the back.
    parts.push({ kind: "sweep", piece: "cover", mat: RED, name: "cover.tailshell", F: XF, caps: [RED, "void"], stations: range(-149.8, -106, 1.6).map((x) => { const t = (x + 149.8) / 43.8, w = SHAPE.cover.ys(x) - 0.2; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: 51 - 8 * t, zt: SHAPE.cover.zs(x) + 3.4, nTop: 3.4, nBot: 2.6, N: 44 })) }; }) });
    // The pods' ends: dark mouths that let the coolers' air out, between a thin outer skin and the gearbox.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.tailmouth", F: XF, caps: ["void", "void"], stations: [-110.3, -109.9].map((x) => { const o = podOutline(-110), c = o.reduce(([p, q], [y, z]) => [p + y / o.length, q + z / o.length], [0, 0]); return { s: x, poly: roundPoly(o.map(([y, z]) => [c[0] + (y - c[0]) * 0.9, c[1] + (z - c[1]) * 0.88])) }; }) }));

    // ---- louvres ----
    // Ten a side, down the cover's flank into the scoop: each a scale raised at its rear edge over a dark slit.
    const slits = [[24.6, 39.6, 41.4], [15.7, 38.5, 40.5], [6, 36.6, 41.4], [-3.6, 33.4, 42.6], [-13.2, 30.3, 42], [-22.9, 27.1, 41.2], [-32.4, 23.9, 39.6], [-41.8, 20.9, 37.8], [-51.5, 17.4, 35], [-61, 14.6, 31.6]];
    slits.forEach(([x, y0, y1], i) => {
      const w = Math.min(8.2, 3 + 1.6 * i), up = 0.4 + 0.08 * Math.min(6, i), ys = range(y0 + 0.5, y1, (y1 - y0 - 0.5) / 14);
      const bend = (y) => x + 1.4 * smooth01((y - y0) / (y1 - y0)), k = (y) => Math.sin(Math.PI * Math.min(0.94, Math.max(0.06, (y - y0) / (y1 - y0)))) ** 0.4;
      parts.push(...both({ kind: "sweep", piece: i > 7 ? "cover" : "podN", mat: RED, name: "podN.louvre", label: "pod", F: YF, caps: [RED, RED], stations: ys.map((y) => { const q = bend(y), h = up * k(y); return { s: r3(y), poly: roundPoly(ccw([[q + w, skin(q + w, y) - 0.4], [q + w, skin(q + w, y) + 0.1], [q + w * 0.5, skin(q + w * 0.5, y) + h * 0.5], [q, skin(q, y) + h], [q, skin(q, y) - 0.4]])) }; }) }));
      parts.push(...both({ kind: "sweep", piece: i > 7 ? "cover" : "podN", mat: "void", name: "podN.slit", label: "pod", F: YF, caps: ["void", "void"], stations: ys.map((y) => { const q = bend(y), h = up * k(y); return { s: r3(y), poly: roundPoly(ccw([[q + 0.05, skin(q, y) + h * 0.86], [q - 0.04, skin(q, y) + h * 0.86], [q - 0.5, skin(q - 0.5, y) + 0.05], [q - 0.5, skin(q - 0.5, y) - 0.3], [q + 0.05, skin(q, y) - 0.3]])) }; }) }));
    });
    // The seams of the pod's removable skin, and the fasteners below the shoulder.
    parts.push(...both({ kind: "tube", piece: "podN", mat: DARK, name: "podN.seam", label: "pod", points: podOutline(91).slice(4, 44).map(([y, z]) => [r3(91 + SHAPE.pod.lean(91, y)), r3(y + 0.02), r3(z + 0.02)]), r: 0.09 }));
    const flankY = (x, z) => { const o = podOutline(x); for (let i = 0; i < 30; i++) if (o[i][1] <= z && o[i + 1][1] >= z) return o[i][0] + ((o[i + 1][0] - o[i][0]) * (z - o[i][1])) / (o[i + 1][1] - o[i][1] || 1); return o[23][0]; };
    for (const s of [1, -1]) parts.push({ kind: "studs", piece: s > 0 ? "podN" : "podF", mat: BLACK, name: s > 0 ? "podN.fastener" : "podF.fastener", list: [[55, 57.4], [25, 57.1], [0.7, 54.5], [-23.6, 50.2], [-47.4, 45.8], [-69.7, 42]].map(([x, z]) => [[r3(x), r3(s * flankY(x, z)), z], [0, s * 0.98, 0.2]]), r: 0.34, h: 0.12, sides: 12, label: "pod" });

    // ---- under the pods ----
    // The black flank below the paint, with the partners' names, runs down to the floor and wraps round under the inlet.
    const foot = (x) => { let u = Math.min(Math.max(x, -109.8), 112.9); const at = (q) => podOutline(q)[0]; while (u < 112.9 && u + SHAPE.pod.lean(u, at(u)[0]) < x) u += 0.25; return at(u); };
    strip("chassis", "carbonblack", "sculpt.podfootN", -108, 108, 1.2, (x) => { const [y, z] = foot(x), top2 = z + 0.8, out = y - 0.4, low2 = out - 1.6 - 5 * smooth01((-30 - x) / 50) + 1.4 * smooth01((x - 76) / 20); return range(0, 1, 0.125).map((t) => [low2 + (out - low2) * t ** 0.7 + 2.4 * (1 - t) ** 4, 10.4 + (top2 - 10.4) * t]); }, 0.8);
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
// The library's small pitot blade goes: on this car the tubes sit on their own mast.
export const sculpt = (CAR) => body.sculpt(CAR).filter((p) => p.name !== "sculpt.pitot");
