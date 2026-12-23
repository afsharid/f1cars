// The RB19's sculpted bodywork for the 3D view: a broad flat nose that comes down onto the front wing's first element, the
// halo, sidepods with a wide flat inlet, deeply undercut below it and with a top that ramps down behind to the floor
// (the "downwash"), a round airbox and an engine cover whose high shoulders run back over the tail's two dark outlets,
// under a crest that falls in one straight line to a small swallow-tailed fin. Its shape was measured from photographs:
// the cameras of ten were solved together from the wheels, the rules' widths and points seen in several of them; then
// edges and marks were triangulated between views, and the rest read on the car's own planes (the 2023 Austrian Grand
// Prix and a museum's show car; the gallery and sources.md). The builders are the ones the 2004-22 cars use
// (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 205, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const BLUE = "paintblue", YELLOW = "paintyellow", DARK = "carbon2", BLACK = "black", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
const pt = (list) => { const y = curve(list.map(([x, a]) => [x, a])), z = curve(list.map(([x, , b]) => [x, b])); return (x) => [y(x), z(x)]; };
// The seam where the pod's ramp meets the engine cover's high shoulder: the red line and the names above it.
const seam = pt([[-136, 26.6, 50.8], [-118, 30, 51.6], [-100, 33, 52], [-75, 36, 52.8], [-50, 38.5, 54.6], [-25, 39.6, 58], [0, 39.2, 61.4], [20, 38, 63.4], [40, 36, 65], [70, 32, 65.6], [90, 28, 65.4], [113, 25, 64]]);
export const SHAPE = {
  tip: 335.2,
  cockpit: 46,
  // The 2022 rules' larger front discs, 325-330 mm, 275-280 mm at the rear, at most 32 mm thick (11.3); three tethers a wheel (14.4.1).
  corners: { front: { R: 16.4 }, rear: { R: 13.9 }, thick: 3.2 },
  tethers: [0, 1, 2],
  mats: { body: BLUE, airbox: YELLOW, cover: BLUE, mirror: BLUE, stay: BLUE, pod: BLUE, duct: "black", mast: DARK, hoop: YELLOW, belt: "suede", pad: "black" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 28], [0, 30], [30, 31], [60, 31], [90, 29], [110, 25.4], [126, 22.8], [140, 20.8], [155, 19.4], [170, 18.6], [185, 18], [200, 17.6], [221, 17], [240, 16.4], [260, 15.5], [280, 14.4], [300, 13.2], [312, 12.4], [320, 11.6], [326, 10.4], [331, 8.4], [334, 5.4], [335.2, 2.6]]),
    zb: curve([[-40, 22], [40, 29], [80, 32], [110, 33], [150, 33.2], [200, 33], [222, 32.4], [240, 31.4], [265, 29.4], [280, 27], [292, 24], [304, 20.6], [316, 18], [328, 16.4], [335.2, 16.4]]),
    zt: curve([[-40, 60], [0, 63], [40, 65], [80, 68.4], [104, 69.8], [120, 69.4], [134, 68], [148, 65.9], [165, 63.6], [189.6, 59.8], [200, 57.6], [215, 54], [224.6, 51.4], [240, 48], [252.5, 45.3], [265, 42.6], [280, 39.2], [295, 35.2], [307, 31.2], [314.5, 28], [320, 25.2], [326, 22], [331, 19.4], [334, 18], [335.2, 17.4]]),
  },
  nTop: curve([[-40, 5], [110, 4.4], [140, 5], [180, 6.6], [240, 7], [290, 6], [320, 5], [335.2, 3]]),
  nBot: curve([[-40, 6], [100, 6], [150, 6], [220, 6], [280, 5], [335.2, 3]]),
  taper: curve([[-40, 0.02], [110, 0.12], [150, 0.14], [200, 0.1], [260, 0.05], [335.2, 0.02]]),
  well: { floor: 34, x0: 36, x1: 104, w: curve([[36, 14.6], [48, 16], [66, 17.4], [82, 17.4], [90, 16.4], [96, 14], [101, 10], [104, 6.4]]) },
  pitot: [177, 1],
  aerials: [[125, 22], [128, 6]],
  hoop: [[-6, 14, 58, 77, 2.6], [8, 14.4, 58, 78, 2.6], [22, 14.8, 56, 79, 2.6], [32, 14.2, 56, 79, 2.6], [40, 13.2, 57, 78, 2.6], [44, 11.4, 58, 76, 2.6]],
  // The box: a rounded tube, as wide as it is tall under its flat roof.
  airbox: {
    front: 15, rear: -7, zc: 93, lip: 0.84, n: [2.7, 2.3], wedge: 0, neckN: 6,
    a: curve([[-7, 9.8], [6, 10.4], [15, 10.2]]),
    zb: curve([[-7, 80], [15, 83.4]]),
    zt: curve([[-7, 102.6], [6, 102.7], [15, 102]]),
    neck: [[70, 6, 14.6, 16.4], [75, 6, 14.4, 13.6], [79, 6, 14, 12], [84, 6, 13.8, 10.2]],
  },
  tcam: { x: 2, z: 110.6, half: 12, chord: 18, mat: "black", foot: 102.4 },
  mirror: { x: 97, y0: 50, y1: 65.6, z: 74, h: 6.4, d: 9, sweep: 0.36, stay: [[[88, 46, 65], [94, 53, 71.4], 6, 1]] },
  // The sidepod: foot, flank's middle, its widest edge, the ramp's crest, the seam.
  pod: {
    front: 106, rear: -112, roll: { length: 18, share: 0.5, rise: 0.5 },
    // The inlet's face runs back from the tub to its outer end; its lower lip stands ahead of the upper one.
    lean: (x, y, z) => (-22 * smooth01((y - 22) / 42) + 5 * smooth01((56 - z) / 10) * smooth01((y - 22) / 14)) * smooth01((x - 40) / 62),
    inner: curve([[-118, 24], [-100, 24], [-60, 22], [-20, 24], [20, 26], [80, 24], [106, 21]]),
    yf: curve([[106, 30], [98, 38], [90, 46], [75, 54], [50, 62], [20, 67.6], [0, 70], [-30, 71.6], [-60, 70.4], [-90, 66], [-118, 58]]),
    ym: curve([[106, 46], [98, 52], [90, 57], [75, 62.6], [50, 69], [20, 73], [0, 74.6], [-30, 74.6], [-60, 71.8], [-90, 66.6], [-118, 58.4]]),
    yu: curve([[106, 61], [95, 65], [80, 68.6], [65, 71], [40, 74], [20, 75.6], [0, 76.2], [-20, 75.8], [-35, 74.8], [-50, 73.2], [-65, 71], [-80, 68.6], [-100, 64], [-118, 58.8]]),
    yo: curve([[106, 61], [95, 65], [80, 68.6], [65, 71], [40, 74], [20, 75.6], [0, 76.2], [-20, 75.8], [-35, 74.8], [-50, 73.2], [-65, 71], [-80, 68.6], [-100, 64], [-118, 58.8]]),
    zb: curve([[106, 45], [98, 41.6], [90, 38], [75, 32], [50, 24], [20, 18.2], [0, 15.8], [-30, 14], [-60, 15.6], [-90, 19.4], [-118, 24]]),
    ze: curve([[106, 55], [80, 54], [65, 53], [40, 51.6], [20, 50], [0, 47.8], [-20, 45.4], [-34, 42.8], [-50, 38], [-65, 33], [-80, 30], [-100, 27.4], [-118, 26.4]]),
    my: () => 0.5,
    mz: () => 0.5,
    zm: curve([[106, 64], [80, 63.4], [65, 62.8], [40, 61.6], [20, 60], [0, 58], [-20, 55], [-34, 51.6], [-50, 47], [-65, 42.6], [-80, 38.4], [-100, 34.2], [-118, 31]]),
    ys: (x) => seam(x)[0],
    zs: (x) => seam(x)[1],
  },
  mouth: { y0: 25.4, y1: 59, z0: 50.4, z1: 62.6, n: 3.4, slant: 0, wedge: 0, depth: 1.8, duct: [[-52, 0.42], [-36, 0.56], [-18, 0.68], [-7, 0.76], [-3, 0.84], [-1, 0.93], [0, 0.98]] },
  header: [-8, 41, 28],
  floorstay: 38,
  bayLow: 7,
  radiator: { at: [14, 14], y: [36, 60] },
  // The engine cover: seams, high shoulders, the foot of its crest, and the crest's one straight fall.
  cover: {
    rear: -135, front: 11,
    ys: (x) => seam(x)[0],
    zs: (x) => seam(x)[1],
    ysh: curve([[13, 31], [0, 30], [-25, 28.4], [-50, 27.4], [-75, 26], [-100, 24.6], [-118, 23.6], [-135, 21.4]]),
    zsh: curve([[13, 71], [0, 70.4], [-25, 68.8], [-50, 67], [-75, 65.4], [-100, 64], [-118, 63], [-135, 61.4]]),
    yn: curve([[13, 12], [0, 11.6], [-25, 9.4], [-50, 6.8], [-75, 4.8], [-100, 3.8], [-118, 4], [-134, 5.4], [-150, 6]]),
    zn: curve([[13, 76.4], [0, 76], [-25, 74.4], [-50, 72.6], [-75, 71], [-100, 69.8], [-118, 68.6], [-134, 65.4], [-150, 62]]),
    yt: curve([[13, 8], [0, 8.6], [-10, 8], [-25, 6.2], [-45, 3.8], [-60, 2.5], [-80, 1.7], [-116, 1.3], [-121, 1.4], [-128, 2], [-134, 2.8], [-150, 3.6]]),
    // Inside the airbox the cover stays below its mouth.
    zt: curve([[13, 80.6], [0, 81], [-3, 82], [-5.4, 102.8], [-20, 102.8], [-34, 102.3], [-44, 101.4], [-60, 97.8], [-80, 92.6], [-106, 85.8], [-116, 83.2], [-118.6, 79], [-121, 74.4], [-134, 69.4], [-150, 63.6]]),
  },
  boards: [],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [211, 60, 56], [192, 17.4, 57.4], 7.6, 1.8, 0], ["leg", [203, 60, 55.4], [158, 19, 50], 7, 1.6, 0],
      ["leg", [214, 60, 24.6], [222, 15, 33], 6.4, 1.6, 0], ["leg", [204, 60, 24.6], [172, 17, 32], 6, 1.5, 0],
      ["pullrod", [205, 58, 51], [198, 17, 33.6], 3.4, 1.8, 0], ["trackrod", [220, 59, 29], [229, 14, 34.4], 5.4, 1.5, 0],
    ],
    rear: [
      ["leg", [-140, 58, 55.6], [-152, 11, 52], 4.4, 1.6, 0], ["leg", [-133, 58, 54.4], [-116, 24, 42], 4.8, 1.4, 0],
      ["leg", [-150, 59, 19.8], [-112, 13, 23], 5, 1.3, 0], ["leg", [-160, 59, 19.8], [-184, 9, 24], 4.6, 1.2, 0],
      ["pushrod", [-148, 57, 23], [-132, 13, 38], 2.6, 1.5, 0], ["trackrod", [-164, 58, 40], [-180, 10, 38], 4, 1.1, 0], ["shaft", [-155, 60, 36], [-155, 10, 33], 3, 3, 0, "steel"],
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
    // The square opening in the black tip that cools the nose, and the joint where the crash box is bolted on.
    parts.push({ kind: "shape", piece: "chassis", mat: "void", name: "sculpt.nosevent", F: ZF, outline: ccw(rounded4(328, 0, 4, 5, 0.8)), s0: 14, s1: 21.6, bevel: 0.02 });
    for (const y0 of [0]) parts.push(...both({ kind: "tube", piece: "chassis", mat: DARK, name: "sculpt.nosejoint", points: range(y0, a(204) - 1.6, 1.4).map((y) => [204, r3(y), r3(tubTop(204, y) + 0.02)]), r: 0.09 }));
    // The two pitot tubes on their thin legs, on a small plate.
    parts.push({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.pitotplate", F: XF, caps: [DARK, DARK], stations: range(170, 184, 2).map((x) => ({ s: x, poly: roundPoly(superSection({ a: 4.6, zb: zt(x) - 1.2, zt: zt(x) + 0.12, nTop: 7, nBot: 6, N: 24 })) })) });
    for (const s of [1, -1]) {
      parts.push({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.nosemast", F: ZF, caps: [DARK, DARK], stations: range(60, 77.4, 1.6).map((z) => ({ s: r3(z), poly: roundPoly(superSection({ a: 1.5 - 0.6 * smooth01((z - 60) / 14), zb: -0.3, zt: 0.3, nTop: 2.4, nBot: 2.4, N: 20 }).map(([u, v]) => [u + 176 + s * 1.6 + 0.12 * (z - 60) * s, v + s * 2.4])) })) });
      parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.nosepitot", points: [[173, s * 2.4, 77.6], [186, s * 2.4, 77.2]], r: 0.3 });
    }
    // The vent on the scuttle.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.scuttlevent", F: XF, caps: ["void", "void"], stations: range(127.6, 133.6, 0.75).map((x) => { const k = Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, (x - 127.4) / 6.4))) ** 0.5; return { s: r3(x), poly: roundPoly(superSection({ a: 2.4 * k, zb: zt(x) - 0.6, zt: zt(x) + 0.1, nTop: 6, nBot: 6, N: 24 })) }; }) });

    // ---- the black keel under the paint ----
    // The tub's lower half, bare carbon, narrows into the floor's front edge.
    parts.push({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.keelbox", F: XF, caps: [DARK, DARK], stations: range(-40, 214, 3).map((x) => { const f = smooth01((x - 130) / 84); return { s: r3(x), poly: roundPoly(superSection({ a: a(x) - 0.5 - 3 * f, zb: 6 + 24 * f ** 1.4, zt: zb(x) + 3, nTop: 9, nBot: 5 - 2 * f, taper: 0, N: 44 })) }; }) });

    // The tub's side inside the inlet is black.
    strip("chassis", BLACK, "sculpt.ductsideN", 78, 105, 1.5, (x) => [[a(x) + 0.35, 50.4], [a(x) + 0.35, 56], [a(x) + 0.2, 62.4]], 0.3);

    // ---- cockpit ----
    // The raised sides: blue outside, black inside; behind the helmet they swell into the halo's feet.
    // Behind the helmet they run out flush into the engine cover.
    const skin = (x, y) => { const e = SHAPE.pod.ys(x); return y > e ? podTop(x, Math.max(y, e + 0.12)) : coverTop(x, Math.min(y, e - 0.12)); };
    const settle = (x, [y, z]) => { if (x > 34) return [y, z]; const c = skin(x, Math.max(y, 6)) - 0.5, k = smooth01((x + 30) / 62); return [y, z > c ? c + (z - c) * k : z]; };
    const rim = curve([[2, 77.4], [16, 79], [30, 80.4], [44, 80.4], [52, 79.8], [60, 78.6], [66, 76.4], [71, 73], [76, 71.4], [90, 70.8], [104, 70.8], [116, 70.6]]);
    const low = (x) => seam(x)[1] - 0.1;
    const outer = (x) => seam(x)[0] - 0.1;
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLUE, name: "sculpt.collarN", F: XF, caps: [BLUE, BLUE], stations: [...range(-36, 5, 1.5), ...range(6, 50, 1.75), ...range(51, 80, 0.75), ...range(81.5, 103.5, 2)].map((x) => {
      const w = SHAPE.well.w(Math.max(38, x)) + 0.2, base = zt(x) - 3, out = outer(x), z = Math.max(rim(x), tubTop(x, Math.min(w, a(x) - 1)) + 0.4), l = Math.min(low(x), z - 0.4), h = z - base, k = smooth01((z - l) / 6), g = w + 2.4 + 7 * k;
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w, base + 0.7 * h], [w + 0.5, z - 0.5], [w + 1.8, z], [g + 0.2 * (out - g), z - 0.2 - 0.6 * k], [g + 0.68 * (out - g), l + 0.74 * (z - l)], [g + 0.92 * (out - g), l + 0.34 * (z - l)], [out, l]], 5)).map((p) => settle(x, p))) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.rimpadN", F: XF, caps: [BLACK, BLACK], stations: range(38, 97, 1.5).map((x) => { const w = SHAPE.well.w(x) + 0.1, z = rim(x) - 0.9; return { s: r3(x), poly: roundPoly(ccw(rounded4(w, (z + 56) / 2, 1.4, z - 56, 0.6))) }; }) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.humppad", F: XF, caps: ["pad", "pad"], stations: [[42, 1], [46, 1], [46.8, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 9.6 * k, zb: 58, zt: 56 + 17 * k, nTop: 2.6, nBot: 5, N: 36 })) })) });
    // The mirrors: the arm to the cockpit's side with its small block.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLUE, name: "sculpt.mirrorarmN", F: YF, caps: [BLUE, BLUE], stations: range(28, 53, 2.5).map((y) => { const t = (y - 28) / 25; return { s: r3(y), poly: roundPoly(ccw(rounded4(104 - 8 * t, 70.4 + 2.2 * t, 3, 0.8, 0.35))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLUE, name: "sculpt.mirrorarmN", F: XF, caps: [BLUE, BLUE], stations: [[99.6, 0.8], [100.6, 1], [106, 1], [107, 0.8]].map(([x, k]) => ({ s: x, poly: roundPoly(rounded4(27.6, 68.4, 2.2 * k, 5.4 * k, 0.8 * k)) })) }));

    // ---- halo ----
    const HALO = "matteblue";
    const ring = [[12, 31, 74.6], [26, 31.2, 77.6], [40, 30.8, 80], [52, 30.2, 81.8], [62, 29, 83.4], [72, 26.8, 85], [82, 22.6, 86.8], [90, 16.6, 88.2], [95.4, 8.8, 89], [97.2, 0, 89]];
    const zOf = curve(ring.map(([x, , z]) => [x, z]));
    const line = (from) => spline(ring.slice(from).map(([x, y]) => [x, y]), 4);
    for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat: HALO, name: "sculpt.halo", points: line(0).filter(([x]) => x > 33).map(([x, y]) => [r3(x), r3(s * y), r3(zOf(x))]), r: 2.7 });
    for (const s of [1, -1]) parts.push({ kind: "tube", piece: "chassis", mat: HALO, name: "sculpt.halofairing", points: line(1).filter(([x]) => x > 33).map(([x, y]) => [r3(x + 0.9 * smooth01((x - 70) / 20)), r3(s * (y + 0.7 * smooth01(y / 14))), r3(zOf(x) + 1.5)]), r: 2 });
    // The shrouds where the ring runs into the cockpit's sides.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLUE, name: "sculpt.haloshroudN", F: XF, caps: [BLUE, BLUE], stations: range(-35, 46, 1.6).map((x) => { const f = smooth01((x - 18) / 28), back = smooth01((14 - x) / 50), h = zOf(Math.max(12, x)); return { s: r3(x), poly: roundPoly(superSection({ a: 4.6 - 1.7 * f, zb: 62 + (h - 65) * f, zt: h + 3, nTop: 2.4, nBot: 6 - 3.4 * f, N: 32 }).map(([y, z]) => settle(x, [y + 30.8 - 5 * back, z]))) }; }) }));
    // Two small fins a side on top of the ring.
    for (const [x, y, z] of [[84, 23.2, 89.6], [60, 30, 86.4]]) parts.push(...both({ kind: "sweep", piece: "chassis", mat: HALO, name: "sculpt.halofinN", F: XF, caps: [HALO, HALO], stations: range(x - 6, x + 6, 1.5).map((q) => ({ s: r3(q), poly: roundPoly(rounded4(y - (q - x) * (x > 70 ? 0.55 : 0.1), z + (q - x) * 0.12, 3.6, 0.7, 0.3)) })) }));
    // The centre strut.
    const x1 = curve([[66, 123], [70, 119.4], [75, 114.6], [80, 109.4], [85, 103.6], [90, 97.6]]), x0 = curve([[66, 104], [70, 103], [75, 101.6], [80, 98], [85, 93], [90, 89]]);
    const strut = (mat, name, from, to) => parts.push({ kind: "sweep", piece: "chassis", mat, name, F: ZF, caps: [mat, mat], stations: range(from, to, 0.8).map((z) => { const w = 1.3 + 6.4 * smooth01((z - 79) / 9) ** 2 + 1.2 * smooth01((74 - z) / 6); return { s: r3(z), poly: roundPoly(superSection({ a: (x1(z) - x0(z)) / 2, zb: -w, zt: w, nTop: 2.3, nBot: 2.3, N: 36 }).map(([u, v]) => [u + (x0(z) + x1(z)) / 2, v])) }; }) });
    strut(BLUE, "sculpt.halostrutfoot", 67, 75.8);
    strut(HALO, "sculpt.halostrut", 75.8, 90.4);

    // ---- airbox ----
    // The camera housings that stick out behind them, each a small wing.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.sidecamN", F: YF, caps: [BLACK, BLACK], stations: range(8, 21.4, 1.2).map((y) => { const e = 1 - 0.14 * smooth01((y - 19.6) / 1.8); return { s: r3(y), poly: roundPoly(ccw(spline([[6.4, 92.4], [4.4, 94], [-1, 94.4], [-10 * e, 92], [-2, 90], [4.4, 90.6], [6.4, 92.4]], 5).slice(0, -1))) }; }) }));
    // The camera on top: its foot, the wing's pointed tail and the two small fins.
    parts.push({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.tcambase", F: ZF, caps: [BLACK, BLACK], stations: [[101.6, -7.6, 11, 3.2], [103, -7.4, 10.4, 2.9], [106, -7, 9.8, 2.5], [110, -7, 9.6, 2.3]].map(([z, x0, x1, v]) => ({ s: z, poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -v, zt: v, nTop: 2.6, nBot: 2.6, N: 32 }).map(([q, w]) => [q + (x0 + x1) / 2, w])) })) });
    for (const [x, y] of [[4, 4.4], [4, -4.4]]) parts.push({ kind: "shape", piece: "chassis", mat: BLACK, name: "sculpt.tcamfin", F: YF, outline: ccw([[x + 1.4, 111.6], [x + 0.6, 115], [x - 0.6, 115], [x - 1.4, 111.6]]), s0: y - 0.4, s1: y + 0.4, bevel: 0.1 });

    // ---- tail ----
    // The fin's end, cut back in a swallow's tail.
    parts.push({ kind: "shape", piece: "cover", mat: BLUE, name: "cover.fin", F: YF, outline: ccw([[-108, 84.6], [-126.4, 81.4], [-119, 75.2], [-108, 74]]), s0: -0.9, s1: 0.9, bevel: 0.3 });
    // The outlets: under the high shoulders the cover ends in two wide dark mouths either side of the tailpipe.
    parts.push({ kind: "sweep", piece: "cover", mat: "void", name: "cover.tailmouth", F: XF, caps: ["void", "void"], stations: [-135.3, -134.8].map((x) => { const o = coverOutline(-134).outer; return { s: x, poly: roundPoly(ccw(o.map(([y, z]) => [y * 0.95, 51 + (z - 51) * 0.94]))) }; }) });
    // The spine over the tailpipe runs on a little behind them.
    parts.push({ kind: "sweep", piece: "cover", mat: BLUE, name: "cover.spine", F: XF, caps: [BLUE, BLUE], stations: range(-153, -130, 1.6).map((x) => { const t = (x + 153) / 23; return { s: r3(x), poly: roundPoly(superSection({ a: 3.6 + 4.4 * t, zb: 59.4 - 1.4 * t, zt: 62.6 + 7.6 * t, nTop: 2.2, nBot: 5, N: 36 })) }; }) });
    // The pods' ends: dark openings between the ramp and the gearbox.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "void", name: "podN.tailmouth", F: XF, caps: ["void", "void"], stations: [-112.3, -111.9].map((x) => { const o = podOutline(-112), c = o.reduce(([p, q], [y, z]) => [p + y / o.length, q + z / o.length], [0, 0]); return { s: x, poly: roundPoly(o.map(([y, z]) => [c[0] + (y - c[0]) * 0.9, c[1] + (z - c[1]) * 0.88])) }; }) }));
    // Two short slots a side in the shoulder under the bull.
    for (const x of [-57, -61.4]) parts.push(...both({ kind: "tube", piece: "cover", mat: "void", name: "cover.slot", points: range(20, 29, 1.5).map((y) => [x, r3(y), r3(coverTop(x, y) + 0.02)]), r: 0.6 }));
    // The seam of the pod's removable skin.
    parts.push(...both({ kind: "tube", piece: "podN", mat: DARK, name: "podN.seam", label: "pod", points: podOutline(76).slice(2, 46).map(([y, z]) => [r3(76 + SHAPE.pod.lean(76, y, z)), r3(y + 0.02), r3(z + 0.02)]), r: 0.09 }));

    // ---- under the pods ----
    // Below the paint the bare carbon goes on down: hollow under the inlet, then flaring out onto the floor.
    const foot = (x) => { let u = Math.min(Math.max(x, -111.8), 105.9); const at = (q) => podOutline(q)[0]; while (u < 105.9 && u + SHAPE.pod.lean(u, ...at(u)) < x) u += 0.25; return at(u); };
    strip("chassis", "carbonblack", "sculpt.podfootN", -117, 100, 1.2, (x) => { const [y, z] = foot(x), top = z + 0.8, out = y - 0.4, flare = 7 * smooth01((60 - x) / 60) * smooth01((x + 118) / 40), dip = 2 + 5 * smooth01((x - 10) / 70); return range(0, 1, 0.1).map((t) => [out - dip * Math.sin(Math.PI * t ** 0.8) + flare * t ** 3, top + (10 - top) * t]); }, 0.8);
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
// The library's small pitot blade goes: on this car the tubes sit on their own mast.
export const sculpt = (CAR) => body.sculpt(CAR).filter((p) => p.name !== "sculpt.pitot");
