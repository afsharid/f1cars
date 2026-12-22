// The MP4-23's sculpted bodywork for the 3D view: the long nose with its bridge wing, the tall blades along the pods, the
// red flanks under them, the winglets and shells round the exhausts, and the open airbox on its struts. Its shape was
// measured from photographs: the cameras of seven were solved together from the wheels, the car's published sizes and
// points seen in several of them, and the outlines below were read on the car's own planes or triangulated between
// views (Silverstone, Montreal and Goodwood, and the champion's car on show; the gallery and sources.md). The builders
// are shared by the 2004-08 cars (scripts/lib/body2004.mjs).
// Units 10 mm, x forward, y left, z up from the ground; front axle x = 155, rear axle x = -155.
import { XF, YF, board, body2004, both, ccw, curve, pair, r3, range, roundPoly, rounded4, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";

// The blade along the pod's outer edge: where it stands in plan, its top and its foot. Ahead of the pod it is a tall
// upright panel; along the pod it is the top's outer edge; behind the shoulder it stands free above the slope.
const BLADE = {
  y: curve([[-72, 60.6], [-50, 61.6], [-34, 63.4], [-14, 65.6], [10, 66.8], [28, 68.4], [42, 71], [59.6, 72.4]]),
  z1: curve([[-72, 63.4], [-66, 64.4], [-46, 64.6], [0, 64.3], [30, 63.8], [50, 62.8], [55, 61.6], [58, 59.4], [59.6, 55]]),
  z0: curve([[30, 52], [33, 44.6], [36, 42.6], [44, 40.6], [53, 40], [57, 41], [59, 44], [59.6, 47]]),
};

export const SHAPE = {
  tip: 250.6,
  mats: { body: "silver", airbox: "silver", cover: "silver", mirror: "silver", pod: "silver", duct: "black", mast: "silver", hoop: "silver" },
  // Monocoque and nose: half-width, underside, top.
  tub: {
    a: curve([[-40, 30], [-8, 30], [20, 28.6], [45, 26], [62, 23.6], [90, 20.4], [130, 18.4], [158, 17], [175, 14.4], [190, 12], [212, 9.6], [228, 8.6], [240, 8], [246, 7.2], [249, 5.4], [250.2, 3.4], [250.6, 1.6]]),
    zb: curve([[-40, 10], [62, 10], [92, 16], [124, 27.4], [156, 33], [186, 34], [208, 32], [226, 27.6], [240, 23.4], [246, 22.2], [249, 23], [250.6, 25]]),
    zt: curve([[-40, 60], [-20, 61.6], [40, 62.6], [62, 64.4], [75, 65.6], [89, 66], [114, 65], [140, 64], [155, 62.8], [165, 61.4], [178, 58.5], [190, 55.1], [203, 50.8], [215, 46.4], [228, 40.6], [238, 35.8], [245, 31.8], [249, 28.8], [250.6, 26.8]]),
  },
  nTop: curve([[-40, 5], [30, 4.4], [62, 5], [100, 7.4], [150, 8.6], [205, 7], [235, 4.6], [250.6, 2.4]]),
  nBot: curve([[-40, 7], [90, 5], [140, 4.4], [205, 3.8], [240, 3], [250.6, 2.2]]),
  taper: curve([[-40, 0.06], [40, 0.12], [94, 0.18], [150, 0.12], [230, 0.1], [250.6, 0.06]]),
  // The opening: its floor, its ends and its half-width, rounded at the front.
  well: { floor: 36, x0: -10, x1: 70, w: curve([[-10, 16], [0, 19], [20, 20], [40, 18.4], [56, 15], [65, 10.6], [70, 5]]) },
  screen: [69, 88, 2.4],
  pitot: [161.6, 9.4],
  aerials: [[122, 9], [98, 5]],
  // The upright block behind the head.
  hoop: [[-27, 13, 58, 76.4, 2.6], [-20, 13, 58, 78.6, 2.3], [-8, 13, 58, 79, 2.3], [-4.4, 12, 58, 78, 2.3], [-3, 10, 60, 75.6, 2.3]],
  airbox: {
    front: -15.4, rear: -41, zc: 92.6, lip: 0.88, n: [2.7, 3.4], wedge: -0.36, neckN: 3.4,
    a: curve([[-41, 7.9], [-30, 7.6], [-20, 7.2], [-15.4, 6.8]]),
    zb: curve([[-41, 82], [-30, 83], [-20, 84], [-15.4, 85]]),
    zt: curve([[-41, 100.8], [-34, 101.4], [-22, 101.6], [-15.4, 101]]),
    neck: [[58, -42, -24, 17], [66, -42, -24.6, 14.6], [73, -42, -26, 11.8], [79, -42, -26.4, 9.4], [86, -42, -25.4, 7.8]],
  },
  tcam: { x: -26, z: 108.2, half: 12.8, chord: 13, mat: "black", foot: 100.8 },
  // On slim stalks from the cockpit's sides.
  mirror: { x: 56, y0: 36.4, y1: 50.4, z: 71, h: 6, d: 10.6, sweep: 0.14, stay: [[[61, 25, 63.4], [58, 37.6, 69.6], 3, 0.9]] },
  // The sidepod: foot, flank's middle, flank under the shoulder's edge, the edge itself, the crease of the top, the seam.
  pod: {
    front: 33, rear: -119, roll: { length: 16, share: 0.36, rise: 0.4 },
    lean: (x, y, z) => smooth01((x + 4) / 34) * (3 * smooth01((48 - y) / 16) - 5 * smooth01((50 - z) / 30)),
    inner: curve([[-119, 7], [-112, 8], [-60, 15], [33, 24]]),
    yf: curve([[33, 45], [22, 53], [10, 57], [-4, 58], [-26, 57], [-44, 52], [-60, 44], [-76, 37.4], [-92, 31], [-108, 24], [-119, 20.4]]),
    ym: curve([[33, 57], [20, 62], [6, 64.4], [-8, 64.4], [-26, 62], [-44, 56], [-60, 47], [-76, 38], [-92, 32], [-108, 25], [-119, 21.4]]),
    yu: curve([[33, 64.6], [16, 66.6], [0, 67.4], [-14, 66.4], [-28, 63.4], [-44, 58], [-60, 49.6], [-76, 40.4], [-92, 31.6], [-108, 25.4], [-119, 22]]),
    yo: curve([[33, 65], [16, 67], [0, 68], [-14, 69], [-28, 70], [-60, 70.6], [-98, 70.6], [-119, 70]]),
    zb: () => 10.6,
    ze: curve([[33, 53.6], [18, 54.6], [6, 53], [-6, 48.6], [-20, 43], [-37, 39.2], [-54, 38], [-66, 38.8], [-78, 41.7], [-90, 45.8], [-98, 49], [-108, 53.6], [-119, 58.8]]),
    // Middle of the top: how far out (share) and how high.
    my: curve([[33, 0.86], [0, 0.88], [-16, 0.86], [-34, 0.74], [-55, 0.64], [-80, 0.6], [-119, 0.6]]),
    mz: curve([[33, 0.62], [-20, 0.56], [-70, 0.5], [-119, 0.3]]),
    zm: curve([[33, 62.4], [10, 62.8], [-6, 62], [-20, 58.6], [-34, 54], [-52, 49.6], [-70, 48], [-88, 50], [-104, 53.6], [-119, 57.4]]),
    ys: curve([[33, 30], [0, 30.6], [-30, 30], [-60, 27.6], [-85, 24], [-98, 21.6], [-112, 17.6], [-119, 16]]),
    zs: curve([[33, 65], [0, 65.4], [-20, 64], [-45, 60], [-70, 56], [-85, 53.6], [-98, 51], [-108, 48], [-119, 45]]),
  },
  mouth: { y0: 30, y1: 62.6, z0: 36.6, z1: 60.4, n: 4.6, slant: 0.2, depth: 3 },
  floorstay: 52,
  radiator: { at: [-34, 12.5], y: [34, 54] },
  // The engine cover: broad shoulders, a waist, and a crest that stays level to the engine and then sweeps down.
  cover: {
    rear: -150, front: -27,
    ys: curve([[-27, 30.2], [-45, 29], [-60, 27.6], [-85, 24], [-98, 21.6], [-112, 17.6], [-135, 13.6], [-150, 10.6]]),
    zs: curve([[-27, 63.2], [-45, 60], [-70, 56], [-85, 53.6], [-98, 51], [-108, 48], [-119, 45], [-135, 42], [-150, 40]]),
    ysh: curve([[-27, 22], [-41, 21.6], [-60, 20.4], [-80, 18.4], [-98, 15.6], [-112, 12.6], [-125, 10.4], [-140, 8.6], [-150, 7.2]]),
    zsh: curve([[-27, 68.6], [-41, 66.6], [-55, 65], [-75, 62.4], [-90, 60], [-105, 57], [-119, 54.4], [-135, 51.6], [-150, 48.4]]),
    yn: curve([[-27, 13.6], [-41, 10.6], [-60, 8.8], [-85, 6], [-112, 3.4], [-135, 1.8], [-150, 1.3]]),
    zn: curve([[-27, 72], [-41, 73], [-60, 72], [-85, 69], [-112, 64], [-130, 59.6], [-150, 53]]),
    yt: curve([[-27, 12.6], [-41, 7.2], [-60, 5.4], [-85, 2.8], [-112, 1.3], [-150, 0.7]]),
    zt: curve([[-27, 73], [-34, 75], [-39.8, 77.4], [-40.6, 100.6], [-50, 101.2], [-62, 101], [-72, 99.8], [-84, 97], [-92, 94], [-104, 87.6], [-117, 79.8], [-128, 73.4], [-138, 68.4], [-150, 61.8]]),
  },
  // Barge boards: one long flat-topped board from the wheel to the pod, its top falling to the floor's corner.
  boards: [
    { mat: "silver", x: [32, 116], y: curve([[32, 66], [42, 60], [54, 52.6], [71, 44], [92, 35], [116, 29.4]]), z0: curve([[32, 10], [60, 10], [96, 11], [116, 12.4]]), z1: curve([[32, 18.6], [38, 19.8], [48, 24.8], [60, 31], [68, 37], [71, 38.4], [84, 38.8], [116, 39.4]]), t: 0.8 },
    { mat: "silver", name: "sculpt.bargefootN", x: [26, 44], y: curve([[26, 71], [36, 69], [44, 64]]), z0: curve([[26, 10], [44, 10]]), z1: curve([[26, 13.4], [31, 19.4], [38, 20.4], [44, 17]]), t: 0.8 },
  ],
  // Outer end, inner end, chord, thickness, tilt.
  members: {
    front: [
      ["leg", [158, 57, 45], [166, 15.4, 54], 13, 2, 0], ["leg", [153, 57, 44.6], [128, 17, 53], 4.4, 1.1, 0],
      ["leg", [158, 57.6, 22.6], [168, 13, 34], 4.6, 1.1, 0], ["leg", [152, 57.6, 22.4], [124, 14.6, 29.6], 4.4, 1.1, 0],
      ["pushrod", [155, 55, 25], [147.5, 16.6, 61], 3, 1.8, 0], ["trackrod", [148, 57, 43], [134, 16.6, 51.4], 2.6, 0.9, 0],
    ],
    rear: [
      ["leg", [-152, 51, 46], [-122, 11, 41], 4.6, 1.1, 0], ["leg", [-157, 51, 46], [-178, 9, 41], 4, 1.1, 0],
      ["leg", [-151, 52, 19.6], [-116, 12, 20], 5, 1.2, 0], ["leg", [-158, 52, 19.6], [-181, 9, 23], 4.2, 1.1, 0],
      ["pushrod", [-153, 49, 21.6], [-146, 10.4, 44], 2.6, 1.7, 0], ["trackrod", [-165, 51, 24], [-170, 10, 26.6], 2.4, 0.9, 0], ["shaft", [-155, 53, 33], [-155, 10, 27], 3, 3, 0, "steel"],
    ],
  },
  extra({ podOutline, podTop, coverTop }) {
    const parts = [];
    const skinTop = (x, y) => { const v = Math.min(y, SHAPE.pod.yo(x) - 2.4); return Math.max(...[podTop(x, v), coverTop(x, v)].filter(Number.isFinite)); };
    const strip = (piece, mat, name, x0, x1, step, line, t, extra = {}) => parts.push(...both({ kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })), ...extra }));
    const upright = (y, z0, z1, n = 5, lean = 0) => range(0, 1, 1 / n).map((t) => [y + lean * (1 - t), z0 + (z1 - z0) * t]);
    // The low inlet in the nose's tip.
    parts.push({ kind: "sweep", piece: "chassis", mat: "void", name: "sculpt.noseinlet", F: XF, caps: ["void", "void"], stations: [[246, 1], [250.2, 0.92], [250.7, 0.8]].map(([x, k]) => ({ s: x, poly: roundPoly(ccw(rounded4(0, 25, 7.4 * k, 1.8 * k, 0.8 * k))) })) });
    // The cockpit's raised sides: padded humps beside the driver's chest that sink into the engine cover behind the head.
    const rim = curve([[-40, 61], [-30, 66], [-18, 69], [-8, 71.6], [2, 74.6], [10, 75.8], [17, 75], [26, 72.4], [35, 69], [44, 66], [54, 63]]);
    // Its outer foot lies on the pod's top and, ahead of the pod, on the tub's own shoulder.
    const tubTop = (x, y) => { const { a, zb, zt } = SHAPE.tub, n = SHAPE.nTop(x), m = (zb(x) + zt(x)) / 2; return m + (zt(x) - m) * Math.max(0, 1 - (y / a(x)) ** n) ** (1 / n); };
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "silver", name: "sculpt.collarN", F: XF, caps: ["silver", "silver"], stations: range(-40, 52, 1.5).map((x) => {
      const w = SHAPE.well.w(Math.max(x, -4)) + 0.3, ahead = smooth01((x - 14) / 26), base = SHAPE.tub.zt(x) - 1.6;
      const out = (30 + 9 * smooth01((34 - x) / 30)) * (1 - ahead) + (SHAPE.tub.a(x) - 1.4) * ahead, low = Math.min(base, podTop(Math.min(x, 32), Math.max(out, 33)) - 0.5) * (1 - ahead) + (tubTop(x, Math.min(out, SHAPE.tub.a(x) - 1.4)) - 0.5) * ahead;
      const z = Math.max(rim(x), base + 0.6), h = z - base, sink = 3 * smooth01((-29 - x) / 9), g = Math.min(3, (out - w) * 0.4);
      return { s: r3(x), poly: roundPoly(ccw(spline([[w, base], [w + 0.1, base + 0.7 * h], [w + 0.4 * g, z - 0.05 * h], [w + g, z], [w + g + 0.36 * (out - w - g), low + 0.74 * (z - low)], [w + g + 0.7 * (out - w - g), low + 0.3 * (z - low)], [out, low]], 6).map(([y, q]) => [y, q - sink]))) };
    }) }));
    // The struts under the airbox's mouth, and the small winglets on its flanks.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "silver", name: "sculpt.strutN", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: ["silver", "silver"], stations: [[76, -16.4, 5.4], [81, -17.4, 5], [85.4, -18.2, 4.6]].map(([z, x, y]) => ({ s: z, poly: roundPoly(rounded4(x, y, 3.6, 1.5, 0.7)) })) }));
    parts.push(...both({ kind: "sweep", piece: "cover", mat: "black", name: "sculpt.bladeN", F: YF, caps: ["black", "black"], stations: range(6, 15, 1).map((y) => { const k = y > 14.5 ? 0.82 : 1, t = (y - 6) / 9; return { s: r3(y), poly: roundPoly(ccw(rounded4(-45 - t, 87.4, (11 - 2 * t) * k, (3.4 - 0.6 * t) * k, 1.3 * k))) }; }) }));
    // The tall blade: an upright panel ahead of the pod, the top's outer edge along it, a free fence behind.
    strip("podN", "silver", "podN.vane", 30, 59.4, 1, (x) => upright(BLADE.y(x), BLADE.z0(x), BLADE.z1(x), 6), 0.9, { label: "winglet" });
    strip("podN", "silver", "podN.blade", -72, 30, 1.5, (x) => { const y = BLADE.y(x), foot = Math.min(skinTop(x, y - 1.4), BLADE.z1(x)) - 1.2; return [[y - 1.8, foot], [y - 0.9, foot + 0.4 * (BLADE.z1(x) - foot)], [y - 0.2, foot + 0.75 * (BLADE.z1(x) - foot)], [y, BLADE.z1(x)]]; }, 0.9, { label: "winglet" });
    // Two feet join the panel to the pod.
    strip("podN", "silver", "podN.vanefoot", 29, 40, 1, (x) => { const k = smooth01((40 - x) / 8); return [[62 + 2 * (1 - k), 50 - 4 * (1 - k)], [66 + 1 * (1 - k), 47], [BLADE.y(x) - 1.6, 45], [BLADE.y(x), 45.6]]; }, 0.9, { label: "winglet" });
    // The winglet box on the shoulder: an outer plate, its front rolled up from the shoulder, a roof that falls forward
    // and a second plane within, on an inner wall.
    parts.push(...pair(board("podN", "silver", "podN.winglet", [[-58.4, 50.2], [-78, 50.2], [-78, 67.4], [-63.6, 66.6], [-58.4, 64.4]], 70, 0.8, { label: "winglet" })));
    const roof = curve([[-78, 68.6], [-70, 67], [-62, 65.6], [-56, 63.4], [-50.6, 58], [-48.4, 51], [-46, 45.4]]);
    strip("podN", "silver", "podN.winglet", -78, -46, 1, (x) => { const inn = 50.6 + 8.6 * smooth01((x + 62) / 14); return range(0, 1, 0.125).map((t) => { const y = inn + (70 - inn) * t; return [y, Math.max(roof(x) - 0.8 * (1 - t) ** 2, skinTop(x, Math.min(y, 68)) - 0.4)]; }); }, 0.8, { label: "winglet" });
    strip("podN", "silver", "podN.winglet", -78, -60, 1, (x) => range(0, 1, 0.25).map((t) => [51 + 19 * t, 58.6 - 0.12 * (x + 60)]), 0.6, { label: "winglet" });
    strip("podN", "silver", "podN.winglet", -78, -60, 1, (x) => upright(51, skinTop(x, 51) - 0.8, roof(x) - 0.4), 0.8, { label: "winglet" });
    // The upright plate at the shoulder's rear corner, ahead of the rear tyre.
    parts.push(...pair(board("podN", "silver", "podN.hornplate", [[-98.5, 40], [-101.4, 37.6], [-109.6, 39.6], [-114.4, 47], [-119, 56.6], [-108.4, 56.6], [-103.4, 50]], 70.4, 0.9, { label: "flipup" })));
    // The shells over the driveshafts: tall curled fins, each tied to the engine cover's tail by a thin wing.
    strip("podN", "silver", "podN.shell", -141, -101, 1, (x) => {
      const z1 = curve([[-141, 66.6], [-136, 69.6], [-129, 72.6], [-119, 73], [-110, 70.8], [-104, 66.6], [-101, 61]])(x), z0 = curve([[-141, 63.6], [-134, 62], [-122, 58.6], [-112, 55], [-101, 52]])(x), y = curve([[-147, 44], [-125, 46.4], [-101, 48]])(x);
      return range(0, 1, 0.125).map((t) => [y - 7 * (1 - t) ** 2.2 - 2.6 * t ** 4, z0 + (z1 - z0) * t]);
    }, 0.8, { label: "flipup" });
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "silver", name: "podN.shellwing", label: "flipup", F: YF, caps: ["silver", "silver"], stations: range(1.6, 44.4, 2.14).map((y) => { const t = (y - 1.6) / 42.8; return { s: r3(y), poly: roundPoly(ccw(rounded4(-134 + 6 * t, 68.6 + 3.4 * Math.sin(Math.PI * t * 0.5), 9, 0.7, 0.33))) }; }) }));
    // The exhaust's bulge: ribbed bare carbon over the collector, then a silver cowl whose rear end the tailpipe fills.
    const dome = (name, mat, x0, x1, top, wide, y0) => strip("podN", mat, name, x0, x1, 1, (x) => { const h = top(x), w = wide(x); return range(-1, 1, 0.125).map((t) => { const y = y0 + w * t, base = skinTop(x, y) - 0.6; return [y, base + (Math.max(h, base + 0.2) - base) * Math.sqrt(Math.max(0, 1 - t * t))]; }); }, 0.6, { label: "pod" });
    dome("sculpt.heatshieldN", "carbon2", -74, -43, curve([[-74, 62.4], [-62, 64.4], [-52, 63], [-46, 59.4], [-43, 57]]), curve([[-74, 9], [-58, 9.6], [-48, 7.4], [-43, 3]]), 40);
    dome("podN.cowl", "silver", -103, -73, curve([[-103, 65], [-92, 65.6], [-80, 64], [-73, 62.8]]), curve([[-103, 6.6], [-90, 7.6], [-73, 9.4]]), 38);
    for (const [t, s] of [["N", 1], ["F", -1]]) parts.push({ kind: "lathe", piece: `pod${t}`, mat: "void", name: `sculpt.tailpipe${t}`, F: { o: [-103.2, s * 38, 59], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[0.05, 0.05], [0.05, 4.6]] }, { kind: "lathe", piece: `pod${t}`, mat: "steel", name: `sculpt.tailpipe${t}`, F: { o: [-103, s * 38, 59], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[-1, 4.4], [2.6, 4.4], [2.6, 5], [-1, 5]] });
    // The dark slot under the free part of the blade.
    strip("podN", "void", "podN.slit", -44, -8, 1.5, (x) => { const w = 3.4 * Math.sin((Math.PI * (x + 45.6)) / 39.2) ** 0.7 + 0.2, y = BLADE.y(x) - 1.6; return range(0, 1, 0.2).map((t) => [y - w * t, Math.max(skinTop(x, y - w * t), 0) + 0.12]); }, 0.24, { label: "pod" });
    // Behind the red flank the pod's foot is bare carbon.
    const bare = curve([[-119, 56], [-104, 50], [-94, 42], [-85, 36], [-70, 27.4], [-52, 19.6], [-44, 15.4]]);
    strip("podN", "carbon2", "sculpt.flankN", -119.2, -44, 1.5, (x) => { const o = podOutline(Math.max(x, -119)).slice(0, 10), top = Math.min(bare(x), o.at(-1)[1]); let i = o.findIndex(([, z]) => z >= top); i = Math.max(1, i < 0 ? 9 : i); const t = (top - o[i - 1][1]) / (o[i][1] - o[i - 1][1] || 1), end = [o[i - 1][0] + (o[i][0] - o[i - 1][0]) * t, top], line = [...o.slice(0, i), end]; return range(0, 1, 0.1).map((u) => { const z = line[0][1] + (top - line[0][1]) * u; const j = Math.max(1, line.findIndex(([, q]) => q >= z - 1e-6)); const v = (z - line[j - 1][1]) / (line[j][1] - line[j - 1][1] || 1); return [line[j - 1][0] + (line[j][0] - line[j - 1][0]) * v + 0.25, z]; }); }, 0.3);
    // The camera housing's middle.
    parts.push({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.tcam", F: YF, caps: ["black", "black"], stations: [-5, 5].map((y) => ({ s: y, poly: roundPoly(ccw(rounded4(-26, 108.2, 13.4, 3.2, 1.4))) })) });
    // The plenum over the trumpets, slim under the cover, and the pipes from the collectors to the tailpipes (representative).
    parts.push({ kind: "sweep", piece: "engine", mat: "carbon", name: "sculpt.plenum", label: "mercedes-fo108v:airbox", F: XF, caps: ["carbon", "carbon"], stations: range(-87, -41, 2.6).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: curve([[-87, 6], [-80, 8], [-58, 11], [-41, 9]])(x), zb: 50, zt: curve([[-87, 55], [-75, 59], [-58, 63], [-41, 67]])(x), nTop: 2.8, nBot: 6, N: 40 })) })) });
    for (const side of [1, -1]) parts.push({ kind: "lathe", piece: "engine", mat: "chrome", name: "sculpt.collector", label: "mercedes-fo108v:collector", F: { o: [-94, side * 24.6, 21], a: [-1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, profile: [[0, 5], [3, 4.6], [6, 2.6]] });
    parts.push(...both({ kind: "tube", piece: "podN", mat: "chrome", name: "sculpt.uppipeN", points: [[-98, 20, 22], [-104, 17.4, 23.6], [-106, 16, 28], [-103, 18, 33], [-97, 23, 38], [-84, 33, 45], [-78, 37.6, 52], [-86, 38, 57.6], [-102, 38, 59]], r: 2.6 }));
    return parts;
  },
};

const body = body2004(SHAPE);
export const { podOutline, coverOutline } = body;
export const sculpt = (CAR) => body.sculpt(CAR);
