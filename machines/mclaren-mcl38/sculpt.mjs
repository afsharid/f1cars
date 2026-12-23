// The MCL38's sculpted bodywork for the 3D view: a slim, low nose standing on the front wing's elements, the halo, broad
// sidepods whose upper lip reaches ahead of the inlet as a flat shelf and which ramp down to the floor behind (the
// "downwash"), an upright oval airbox with two struts in its mouth, an engine cover with seven louvres a side and a crest
// that falls to a small orange fin, and a tail that ends in one mouth round the tailpipe. Its shape was measured from
// photographs of the 2024 Dutch Grand Prix: the cameras of nine were solved together from the wheels, the rules' widths
// and points seen in several of them; then edges and marks were triangulated between views, and the rest read on the
// car's own planes (sources.md). The builders are the ones the 2004-22 cars use (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 205, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

const BODY = "paintblack", PAPAYA = "paintorange", DARK = "carbon2", BLACK = "black", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
const pt = (list) => { const y = curve(list.map(([x, a]) => [x, a])), z = curve(list.map(([x, , b]) => [x, b])); return (x) => [y(x), z(x)]; };
// The seam where the pod's ramp meets the engine cover's high shoulder: the red line and the names above it.
const seam = pt([[-148, 18, 46], [-135, 25.4, 41.6], [-122, 30.5, 35.6], [-110, 33, 34], [-100, 35, 34.4], [-90, 37, 36.4], [-70, 40, 43], [-50, 42, 47.6], [-25, 43, 53], [0, 42, 57], [20, 40, 59.6], [40, 37.6, 61.6], [70, 33.4, 63.4], [90, 29.6, 64], [113, 26, 63.8]]);
// The shelf over the inlet: its front edge runs from far ahead beside the tub back to the pod's outer corner.
const shelfX = curve([[24, 117], [30, 113.6], [38, 107.4], [46, 100.4], [54, 92.6], [61, 85], [66, 77.6], [69, 70], [70.4, 60]]);
export const SHAPE = {
  tip: 335.2,
  cockpit: 46,
  // The 2022 rules' larger front discs, 325-330 mm, 275-280 mm at the rear, at most 32 mm thick (11.3); three tethers a wheel (14.4.1).
  corners: { front: { R: 16.4 }, rear: { R: 13.9 }, thick: 3.2 },
  tethers: [0, 1, 2],
  mats: { body: BODY, airbox: BODY, cover: BODY, mirror: BODY, stay: BODY, pod: BODY, duct: "black", mast: DARK, hoop: BODY, belt: "suede", pad: "black" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 28], [0, 30], [30, 31], [60, 31], [90, 28.4], [110, 25.4], [126, 23], [140, 21.2], [155, 19.6], [170, 18.2], [185, 17.2], [200, 16.6], [217, 16.1], [230, 15.6], [263, 14.6], [290, 13], [300, 12.4], [312, 11.6], [320, 11], [326, 10], [331, 8.2], [334, 5.4], [335.2, 2.6]]),
    zb: curve([[-40, 22], [40, 29], [80, 32], [110, 33], [150, 33.2], [200, 33], [222, 32.4], [240, 31.4], [265, 29.4], [280, 27], [292, 24], [304, 20.6], [316, 18], [328, 16.4], [335.2, 16.4]]),
    zt: curve([[-40, 60], [0, 63], [40, 65], [80, 67.4], [104, 68.6], [115, 68.2], [134, 67], [148, 66], [160, 65.1], [180, 62.4], [197.5, 59.6], [217.5, 55.5], [229.8, 52.6], [246, 48.9], [263, 44.8], [277, 41.4], [290, 37.9], [300, 35.2], [310, 32.2], [316, 29.6], [320, 27], [326, 23], [331, 19.8], [334, 18], [335.2, 17.4]]),
  },
  nTop: curve([[-40, 5], [90, 6], [112, 8], [140, 10], [180, 11], [260, 10], [300, 10], [324, 8], [333, 5], [335.2, 4]]),
  nBot: curve([[-40, 6], [100, 6], [150, 6], [220, 6], [280, 5], [335.2, 3]]),
  taper: curve([[-40, 0.02], [90, 0.12], [112, 0.2], [130, 0.18], [150, 0.13], [200, 0.08], [260, 0.05], [335.2, 0.02]]),
  well: { floor: 34, x0: 36, x1: 104, w: curve([[36, 14.6], [48, 16], [66, 17.4], [82, 17.4], [90, 16.4], [96, 14], [101, 10], [104, 6.4]]) },
  pitot: [177, 1],
  aerials: [[151, 14], [131, 5]],
  hoop: [[-6, 14, 58, 77, 2.6], [8, 14.4, 58, 78, 2.6], [22, 14.8, 56, 79, 2.6], [32, 14.2, 56, 79, 2.6], [40, 13.2, 57, 78, 2.6], [44, 11.4, 58, 76, 2.6]],
  // The box: a rounded tube, as wide as it is tall under its flat roof.
  airbox: {
    front: 12.6, rear: -5.2, zc: 95, lip: 0.92, n: [3, 2.8], wedge: 0.06, neckN: 5,
    a: curve([[-7, 8.4], [-5.2, 8.8], [0, 10], [6, 10.6], [13.4, 10.4]]),
    zb: curve([[-7, 83], [6, 84.6], [13.4, 86]]),
    zt: curve([[-7, 103], [6, 103.2], [13.4, 102.6]]),
    neck: [[70, -6, 9, 12], [76, -6, 9, 10], [82, -6, 9, 8.4], [89, -6, 9, 7.4]],
  },
  tcam: { x: 1.4, z: 111.6, half: 12, chord: 18, mat: "tcamlime", foot: 102.6 },
  mirror: { x: 87, y0: 48.2, y1: 68.8, z: 74.2, h: 6, d: 9, sweep: 0.2, stay: [[[86, 57, 63], [87, 57.6, 72], 1.4, 0.4]] },
  // The sidepod: foot, flank's middle, its widest edge, the ramp's crest, the seam.
  pod: {
    front: 88, rear: -133, roll: { length: 7, share: 0.35, rise: 0.4 },
    // The inlet's face runs back from the tub to its outer end.
    lean: (x, y) => (3 - 11 * smooth01((y - 26) / 40)) * smooth01((x - 40) / 46),
    inner: curve([[-134, 22], [-100, 24], [-60, 22], [-20, 24], [20, 26], [80, 24], [88, 23.4]]),
    yf: curve([[88, 45], [75, 53], [50, 61], [20, 67], [0, 69.6], [-30, 71], [-60, 70], [-90, 66], [-118, 56], [-134, 47]]),
    ym: curve([[88, 57], [75, 62.6], [50, 68.6], [20, 73], [0, 74.4], [-30, 74], [-60, 71.2], [-90, 66.4], [-118, 56.6], [-134, 47.4]]),
    yu: curve([[88, 65], [80, 67.4], [65, 70], [40, 73.6], [20, 75.6], [0, 76], [-20, 75.2], [-35, 74], [-50, 72.2], [-65, 70.2], [-80, 68], [-100, 63], [-118, 57], [-134, 48]]),
    yo: curve([[88, 65], [80, 67.4], [65, 70], [40, 73.6], [20, 75.6], [0, 76], [-20, 75.2], [-35, 74], [-50, 72.2], [-65, 70.2], [-80, 68], [-100, 63], [-118, 57], [-134, 48]]),
    zb: curve([[88, 42.6], [75, 39.6], [50, 32], [20, 25], [0, 21.4], [-30, 17.6], [-60, 16], [-90, 15], [-118, 12.4], [-134, 11]]),
    ze: curve([[88, 55], [80, 56], [65, 56], [40, 55], [20, 53], [0, 51], [-20, 48], [-34, 45.2], [-50, 41.6], [-65, 37.4], [-80, 32.6], [-100, 26.6], [-118, 20], [-134, 14.4]]),
    my: () => 0.5,
    mz: () => 0.5,
    zm: curve([[88, 63], [80, 63], [65, 62], [40, 60.2], [20, 58.4], [0, 56], [-20, 53], [-34, 50], [-50, 46.4], [-65, 42.4], [-80, 38], [-90, 35], [-105, 31.2], [-122, 25], [-134, 19]]),
    ys: (x) => seam(x)[0],
    zs: (x) => (x > -100 ? seam(x)[1] : 34.4 - 14.4 * ((-100 - x) / 34)),
  },
  mouth: { y0: 24.8, y1: 58, z0: 46, z1: 61.6, n: 5, slant: 0, wedge: 0.16, depth: 1.6, duct: [[-52, 0.42], [-36, 0.56], [-18, 0.7], [-7, 0.8], [-3, 0.88], [-1, 0.95], [0, 0.985]] },
  header: [-8, 41, 28],
  floorstay: 38,
  bayLow: 7,
  radiator: { at: [14, 14], y: [36, 60] },
  // The engine cover: seams, high shoulders, the foot of its crest, and the crest's one straight fall.
  cover: {
    rear: -147, front: 11,
    ys: (x) => seam(x)[0],
    zs: (x) => seam(x)[1],
    ysh: curve([[13, 34], [0, 34], [-25, 33], [-50, 31.6], [-75, 29.6], [-100, 27], [-118, 25], [-135, 21], [-147, 14.6]]),
    zsh: curve([[13, 71.4], [0, 71.4], [-25, 70.6], [-50, 69.6], [-75, 67.4], [-100, 64.4], [-118, 61.6], [-135, 57.8], [-147, 54.6]]),
    yn: curve([[13, 12], [0, 12.2], [-25, 12], [-50, 11.4], [-75, 9], [-100, 5.6], [-118, 4.6], [-134, 5.4], [-150, 6]]),
    zn: curve([[13, 75], [0, 75], [-25, 74.2], [-50, 73.4], [-75, 71.6], [-100, 69], [-118, 66], [-134, 61.6], [-150, 57]]),
    yt: curve([[13, 8], [0, 8.6], [-10, 8.2], [-25, 7.2], [-45, 5.6], [-60, 4.2], [-80, 2.6], [-100, 1.7], [-116, 1.4], [-121, 1.6], [-128, 2.2], [-134, 2.8], [-150, 3.6]]),
    // Inside the airbox the cover stays below its mouth.
    zt: curve([[13, 84.6], [0, 85], [-1.6, 86], [-4, 102.8], [-20, 103.2], [-35, 102.5], [-50, 100], [-65, 95.6], [-80, 90.6], [-100, 84], [-112, 80], [-116, 77.4], [-121, 72], [-134, 66.8], [-150, 61.4]]),
  },
  boards: [],
  // Outer end, inner end, chord, thickness, tilt (radians).
  members: {
    front: [
      ["leg", [211, 60, 55.4], [195, 16.6, 57], 8.6, 3, -0.05, "carbonblack"], ["leg", [203, 60, 55], [158, 19, 51], 7, 2.2, -0.03, "carbonblack"],
      ["leg", [214, 60, 28], [224, 15, 36], 7.4, 2.8, -0.05, "carbonblack"], ["leg", [204, 60, 27], [172, 17, 34], 6, 2, -0.03, "carbonblack"],
      ["pullrod", [205, 58, 51], [198, 17, 33.6], 3.4, 1.8, 0], ["trackrod", [221, 59, 33], [231, 14, 39], 5.4, 1.5, -0.03, "carbonblack"],
    ],
    rear: [
      ["leg", [-140, 58, 53.6], [-156, 9, 53], 7.6, 1.5, 0.05, "carbonblack"], ["leg", [-133, 58, 54.4], [-116, 24, 42], 4.8, 1.4, 0],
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
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.nosecamN", F: YF, caps: [BLACK, BLACK], stations: range(17.6, 24.4, 0.68).map((y) => { const e = Math.min(1, 0.8 + (24.4 - y) * 0.4); return { s: r3(y), poly: roundPoly(ccw(superSection({ a: 9.4 * e, zb: 42.4 - 2 * e, zt: 42.4 + 2 * e, nTop: 2.6, nBot: 2.8, N: 32 }).map(([u, z]) => [u + 244, z - 0.03 * u]))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.nosecamfootN", F: YF, caps: [DARK, DARK], stations: range(13, 18, 1).map((y) => ({ s: r3(y), poly: roundPoly(ccw(superSection({ a: 4, zb: 41.6, zt: 43.2, nTop: 3, nBot: 2.6, N: 28 }).map(([u, z]) => [u + 243.4, z]))) })) }));
    // The square opening in the black tip that cools the nose, and the joint where the crash box is bolted on.
    parts.push({ kind: "shape", piece: "chassis", mat: "void", name: "sculpt.nosevent", F: ZF, outline: ccw(rounded4(328, 0, 4, 5, 0.8)), s0: 14, s1: 21.6, bevel: 0.02 });
    for (const y0 of [0]) parts.push(...both({ kind: "tube", piece: "chassis", mat: DARK, name: "sculpt.nosejoint", points: range(y0, a(204) - 1.6, 1.4).map((y) => [204, r3(y), r3(tubTop(204, y) + 0.02)]), r: 0.09 }));
    // The pitot tube on its one mast.
    parts.push({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.nosemast", F: ZF, caps: [DARK, DARK], stations: range(56, 71.6, 1.3).map((z) => ({ s: r3(z), poly: roundPoly(superSection({ a: 1.1 - 0.4 * smooth01((z - 56) / 12), zb: -0.3, zt: 0.3, nTop: 2.4, nBot: 2.4, N: 20 }).map(([u, v]) => [u + 207, v])) })) });
    parts.push({ kind: "tube", piece: "chassis", mat: DARK, name: "sculpt.nosepitot", points: [[204.6, 0, 71.6], [210.4, 0, 71.4]], r: 0.42 });
    // The vent on the scuttle.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.scuttlevent", F: XF, caps: ["void", "void"], stations: range(127.6, 133.6, 0.75).map((x) => { const k = Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, (x - 127.4) / 6.4))) ** 0.5; return { s: r3(x), poly: roundPoly(superSection({ a: 2.4 * k, zb: zt(x) - 0.6, zt: zt(x) + 0.1, nTop: 6, nBot: 6, N: 24 })) }; }) });

    // ---- the black keel under the paint ----
    // The tub's lower half, bare carbon, narrows into the floor's front edge.
    parts.push({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.keelbox", F: XF, caps: [DARK, DARK], stations: range(-40, 214, 3).map((x) => { const f = smooth01((x - 130) / 84); return { s: r3(x), poly: roundPoly(superSection({ a: a(x) - 0.5 - 3 * f, zb: 6 + 24 * f ** 1.4, zt: zb(x) + 3, nTop: 9, nBot: 5 - 2 * f, taper: 0, N: 44 })) }; }) });

    // ---- cockpit ----
    // The raised sides: blue outside, black inside; behind the helmet they swell into the halo's feet.
    // Behind the helmet they run out flush into the engine cover.
    const skin = (x, y) => { const e = SHAPE.pod.ys(x); return y > e ? podTop(x, Math.max(y, e + 0.12)) : coverTop(x, Math.min(y, e - 0.12)); };
    const settle = (x, [y, z]) => { if (x > 34) return [y, z]; const c = skin(x, Math.max(y, 6)) - 0.5, k = smooth01((x + 30) / 62); return [y, z > c ? c + (z - c) * k : z]; };
    const rim = curve([[2, 77.4], [16, 79], [30, 80.4], [44, 80.4], [52, 79.8], [60, 78.6], [66, 76.4], [71, 73], [76, 71.4], [90, 70.8], [104, 70.8], [116, 70.6]]);
    const low = (x) => seam(x)[1] - 0.1;
    const outer = (x) => seam(x)[0] - 0.1;
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BODY, name: "sculpt.collarN", F: XF, caps: [BODY, BODY], stations: [...range(-36, 5, 1.5), ...range(6, 50, 1.75), ...range(51, 80, 0.75), ...range(81.5, 103.5, 2)].map((x) => {
      const w = SHAPE.well.w(Math.max(38, x)) + 0.2, base = zt(x) - 3, out = outer(x), z = Math.max(rim(x), tubTop(x, Math.min(w, a(x) - 1)) + 0.4), l = Math.min(low(x), z - 0.4), h = z - base, k = smooth01((z - l) / 6), g = w + 2.4 + 7 * k;
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w, base + 0.7 * h], [w + 0.5, z - 0.5], [w + 1.8, z], [g + 0.2 * (out - g), z - 0.2 - 0.6 * k], [g + 0.68 * (out - g), l + 0.74 * (z - l)], [g + 0.92 * (out - g), l + 0.34 * (z - l)], [out, l]], 5)).map((p) => settle(x, p))) };
    }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.rimpadN", F: XF, caps: [BLACK, BLACK], stations: range(38, 97, 1.5).map((x) => { const w = SHAPE.well.w(x) + 0.1, z = rim(x) - 0.9; return { s: r3(x), poly: roundPoly(ccw(rounded4(w, (z + 56) / 2, 1.4, z - 56, 0.6))) }; }) }));
    parts.push({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.humppad", F: XF, caps: ["pad", "pad"], stations: [[42, 1], [46, 1], [46.8, 0.9]].map(([x, k]) => ({ s: x, poly: roundPoly(superSection({ a: 9.6 * k, zb: 58, zt: 56 + 17 * k, nTop: 2.6, nBot: 5, N: 36 })) })) });
    // The mirrors: the arm to the cockpit's side with its small block.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BODY, name: "sculpt.mirrorarmN", F: YF, caps: [BODY, BODY], stations: range(28, 53, 2.5).map((y) => { const t = (y - 28) / 25; return { s: r3(y), poly: roundPoly(ccw(rounded4(104 - 8 * t, 70.4 + 2.2 * t, 3, 0.8, 0.35))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BODY, name: "sculpt.mirrorarmN", F: XF, caps: [BODY, BODY], stations: [[99.6, 0.8], [100.6, 1], [106, 1], [107, 0.8]].map(([x, k]) => ({ s: x, poly: roundPoly(rounded4(27.6, 68.4, 2.2 * k, 5.4 * k, 0.8 * k)) })) }));

    // ---- halo ----
    const HALO = BODY, FRONT = PAPAYA;
    const ring = [[12, 31, 74.6], [26, 31.2, 77.6], [40, 30.8, 80], [52, 30.2, 81.8], [62, 29, 83.4], [72, 26.8, 85], [82, 22.6, 86.8], [90, 16.6, 88.2], [95.4, 8.8, 89], [97.2, 0, 89]];
    const zOf = curve(ring.map(([x, , z]) => [x, z]));
    const line = (from) => spline(ring.slice(from).map(([x, y]) => [x, y]), 4);
    const whole = (from, dx, dy, dz) => { const half = line(from).filter(([x]) => x > 33).map(([x, y]) => [r3(x + dx * smooth01((x - 70) / 20)), r3(y + dy * smooth01(y / 14)), r3(zOf(x) + dz)]); return [...half, ...half.slice(0, -1).reverse().map(([x, y, z]) => [x, -y, z])]; };
    parts.push({ kind: "tube", piece: "chassis", mat: HALO, name: "sculpt.halo", points: whole(0, 0, 0, 0), r: 2.7 });
    const top = whole(1, 0.9, 0.7, 1.1), a0 = top.findIndex(([x]) => x > 82), a1 = top.length - 1 - a0;
    for (const [mat, list] of [[HALO, top.slice(0, a0 + 1)], [FRONT, top.slice(a0, a1 + 1)], [HALO, top.slice(a1)]]) parts.push({ kind: "tube", piece: "chassis", mat, name: "sculpt.halofairing", points: list, r: 2.75 });
    // The shrouds where the ring runs into the cockpit's sides.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BODY, name: "sculpt.haloshroudN", F: XF, caps: [BODY, BODY], stations: range(-35, 46, 1.6).map((x) => { const f = smooth01((x - 18) / 28), back = smooth01((14 - x) / 50), h = zOf(Math.max(12, x)); return { s: r3(x), poly: roundPoly(superSection({ a: 4.6 - 1.7 * f, zb: 62 + (h - 65) * f, zt: h + 3, nTop: 2.4, nBot: 6 - 3.4 * f, N: 32 }).map(([y, z]) => settle(x, [y + 30.8 - 5 * back, z]))) }; }) }));
    // A small blade a side on top of the ring, and a winglet out at its side.
    for (const [x, y, z] of [[56, 30, 87.4]]) parts.push(...both({ kind: "sweep", piece: "chassis", mat: HALO, name: "sculpt.halofinN", F: XF, caps: [HALO, HALO], stations: range(x - 6, x + 6, 1.5).map((q) => ({ s: r3(q), poly: roundPoly(rounded4(y - (q - x) * (x > 70 ? 0.55 : 0.1), z + (q - x) * 0.12, 3.6, 0.7, 0.3)) })) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: HALO, name: "sculpt.halowingN", F: YF, caps: [HALO, HALO], stations: range(30, 38.4, 1.2).map((y) => { const c = 2.6 + 0.12 * (y - 30); return { s: r3(y), poly: roundPoly(ccw(rounded4(44, 80.6, c, 0.7, 0.3))) }; }) }));
    // The centre strut.
    const x1 = curve([[66, 123], [70, 119.4], [75, 114.6], [80, 109.4], [85, 103.6], [90, 97.6]]), x0 = curve([[66, 104], [70, 103], [75, 101.6], [80, 98], [85, 93], [90, 89]]);
    const strut = (mat, name, from, to) => parts.push({ kind: "sweep", piece: "chassis", mat, name, F: ZF, caps: [mat, mat], stations: range(from, to, 0.8).map((z) => { const w = 1.3 + 9.6 * smooth01((z - 79) / 10) ** 2 + 1.2 * smooth01((74 - z) / 6); return { s: r3(z), poly: roundPoly(superSection({ a: (x1(z) - x0(z)) / 2, zb: -w, zt: w, nTop: 2.3, nBot: 2.3, N: 36 }).map(([u, v]) => [u + (x0(z) + x1(z)) / 2, v])) }; }) });
    strut(BODY, "sculpt.halostrutfoot", 67, 75.8);
    strut(FRONT, "sculpt.halostrut", 75.8, 90.4);

    // ---- airbox ----
    // Two thin struts stand in the mouth, close together at the top.
    for (const q of [1, -1]) parts.push({ kind: "sweep", piece: "chassis", mat: DARK, name: "sculpt.airboxstrut", F: ZF, caps: [DARK, DARK], stations: range(86.8, 101.6, 1.85).map((z) => { const t = (z - 86.8) / 14.8; return { s: r3(z), poly: roundPoly(superSection({ a: 3.4, zb: -0.42, zt: 0.42, nTop: 2.4, nBot: 2.4, N: 24 }).map(([u, v]) => [u + 6.4, v + q * (4.8 - 3.6 * t)])) }; }) });
    // The roll hoop camera's black ends.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.tcamend", F: YF, caps: [BLACK, BLACK], stations: [[8.6, 1.02], [11.2, 1.02], [12.3, 0.9]].map(([y, k]) => ({ s: y, poly: roundPoly(ccw(rounded4(1.4, 111.6, 18.1 * k, 3.1 * k, 1.35 * k))) })) }));
    // The camera housing on the left only.
    parts.push({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.sidecam", F: YF, caps: [BLACK, BLACK], stations: range(8, 23.6, 1.2).map((y) => { const e = 1 - 0.14 * smooth01((y - 21.8) / 1.8); return { s: r3(y), poly: roundPoly(ccw(spline([[4, 90.2], [2.4, 92.6], [-3, 93.2], [-12.6 * e, 91.4], [-4, 88.6], [2.4, 88.6], [4, 90.2]], 5).slice(0, -1))) }; }) });
    // The camera on top: its foot, the wing's pointed tail and the two small fins.
    parts.push({ kind: "sweep", piece: "chassis", mat: BLACK, name: "sculpt.tcambase", F: ZF, caps: [BLACK, BLACK], stations: [[100.8, -7.6, 9.6, 3.2], [102.4, -7.4, 9.4, 2.9], [106, -7, 9.8, 2.5], [110, -7, 9.6, 2.3]].map(([z, x0, x1, v]) => ({ s: z, poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -v, zt: v, nTop: 2.6, nBot: 2.6, N: 32 }).map(([q, w]) => [q + (x0 + x1) / 2, w])) })) });
    for (const [x, y] of [[4, 4.4], [4, -4.4]]) parts.push({ kind: "shape", piece: "chassis", mat: BLACK, name: "sculpt.tcamfin", F: YF, outline: ccw([[x + 1.4, 111.6], [x + 0.6, 115], [x - 0.6, 115], [x - 1.4, 111.6]]), s0: y - 0.4, s1: y + 0.4, bevel: 0.1 });

    // ---- tail ----
    // The small fin on the end of the crest, for the number.
    parts.push({ kind: "shape", piece: "cover", mat: PAPAYA, name: "cover.fin", F: YF, outline: ccw([[-106, 82], [-132.6, 78.8], [-145.4, 64.6], [-139, 58], [-106, 72]]), s0: -0.55, s1: 0.55, bevel: 0.2 });
    // The outlets: under the high shoulders the cover ends in two wide dark mouths either side of the tailpipe.
    parts.push({ kind: "sweep", piece: "cover", mat: "void", name: "cover.tailmouth", F: XF, caps: ["void", "void"], stations: [-147.4, -146.9].map((x) => { const o = coverOutline(-146.4).outer; return { s: x, poly: roundPoly(ccw(o.map(([y, z]) => [y * 0.88, 48 + (z - 48) * 0.72]))) }; }) });
    // Seven cooling slits a side across the shoulder, each under a raised lip.
    for (let i = 0; i < 7; i++) {
      const at = (t, d, h) => { const x = -31 - 4.8 * i - 7 * t + d, y = 13.6 + 10.4 * t; return [r3(x), r3(y), r3(coverTop(x, y) + h)]; };
      parts.push(...both({ kind: "tube", piece: "cover", mat: "void", name: "cover.louvregap", points: range(0, 1, 0.1).map((t) => at(t, 0, 0.02)), r: 0.8 }), ...both({ kind: "tube", piece: "cover", mat: BODY, name: "cover.louvre", points: range(0, 1, 0.1).map((t) => at(t, 1.5, 0.4)), r: 0.7 }));
    }

    // The shelf over the inlet: a thin plate from the tub to the pod's outer corner, flush with its top.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: BODY, name: "podN.shelf", label: "pod", F: YF, caps: [BODY, BODY], stations: [...range(24, 69, 1.5), 70.2].map((y) => { const x = shelfX(y), z = 63.3 + 0.5 * smooth01((40 - y) / 14) - 1.6 * smooth01((y - 58) / 13); return { s: r3(y), poly: roundPoly(ccw([[x, z - 0.25], [x - 0.6, z + 0.15], [x - 6, z + 0.3], [44, podTop(44, Math.max(y, seam(44)[0] + 0.3)) + 0.1], [44, podTop(44, Math.max(y, seam(44)[0] + 0.3)) - 1], [x - 6, z - 1.6], [x - 0.8, z - 0.8]])) }; }) }));

    // ---- under the pods ----
    // Below the paint the bare carbon goes on down: hollow under the inlet, then flaring out onto the floor.
    const foot = (x) => { let u = Math.min(Math.max(x, -132.8), 87.9); const at = (q) => podOutline(q)[0]; while (u < 87.9 && u + SHAPE.pod.lean(u, ...at(u)) < x) u += 0.25; return at(u); };
    strip("chassis", "carbonblack", "sculpt.podfootN", -132, 86, 1.2, (x) => { const [y, z] = foot(x), top = z + 0.8, out = y - 0.4, flare = 7 * smooth01((60 - x) / 60) * smooth01((x + 118) / 40), dip = 2 + 5 * smooth01((x - 10) / 70); return range(0, 1, 0.1).map((t) => [out - dip * Math.sin(Math.PI * t ** 0.8) + flare * t ** 3, top + (10 - top) * t]); }, 0.8);
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
// The library's small pitot blade goes: on this car the tubes sit on their own mast.
export const sculpt = (CAR) => body.sculpt(CAR).filter((p) => p.name !== "sculpt.pitot");
