// The MCL38's wings and floor: outlines read on the car's own planes and triangulated between photographs (sculpt.mjs says
// how), within the rules of 2024: a front wing of four elements, the upper two ending short of the endplates and reaching
// them through slim curled links; a rear wing whose tips roll down into its endplates, on one pylon whose top reaches over
// the main plane and carries the drag reduction system (DRS), and a beam wing of two elements each side of the tailpipe; a
// floor whose underside is two Venturi tunnels from an inlet behind the front wheels to a diffuser 310 mm high (FIA 2024
// Technical Regulations). The wings' sections, the tunnels' shape, the fences inside them and the DRS actuator's inside
// were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing's edge at x = 338.5, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, range, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, both, ccw, r3, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, podOutline, sculpt } from "./sculpt.mjs";

const CARBON = "carbonblack", ORANGE = "paintorange", BLACK = "black", DARK = "carbon2", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

// ---------- front wing ----------
// Each element's front edge by distance from the centre line, the last row the wing's rear edge: [y, x, z].
const EDGES = [
  [[0, 338.6, 15.5], [8, 338.1, 15.6], [14, 337.8, 16.7], [20, 335.7, 17.6], [26, 332.9, 17.9], [32, 330.1, 17.9], [38, 328.2, 17.9], [44, 326.3, 17.6], [50, 324.1, 17.4], [56, 320.7, 16.8], [62, 318.2, 16.1], [68, 316.0, 15.5], [74, 313.5, 14.7], [80, 310.9, 14.1], [86, 308.3, 13.4], [92, 306.1, 13.3], [95.4, 304.4, 14.0]],
  [[0, 322.0, 20.6], [14, 320.8, 20.1], [20, 317.7, 19.7], [26, 314.4, 19.3], [32, 310.7, 19.0], [38, 307.6, 18.5], [44, 304.5, 17.7], [50, 301.4, 17.0], [56, 297.9, 16.3], [62, 294.1, 15.7], [68, 290.2, 14.9], [74, 286.8, 14.2], [80, 284.4, 13.7], [86, 285.6, 15.1], [92, 291.2, 19.6], [95.4, 295.6, 23.9]],
  [[0, 303.0, 24.4], [14, 302.4, 24.2], [20, 300.6, 23.4], [26, 298.4, 22.6], [32, 295.8, 22.1], [38, 293, 21.9], [44, 290.4, 21.8], [50, 287.6, 21.8], [56, 284.8, 21.8], [62, 282, 21.8], [68, 279.4, 22], [74, 277, 22.4], [80, 275.6, 23], [84.4, 275.4, 23.6], [95.4, 283, 29]],
  [[0, 296, 28.6], [14, 295.4, 28.4], [20, 294.4, 28], [26, 292.8, 27.5], [32, 290.6, 27.1], [38, 288, 26.8], [44, 285.6, 26.6], [50, 283, 26.6], [56, 280.4, 26.6], [62, 277.6, 26.5], [68, 274.6, 26.3], [74, 271.8, 26], [80, 270, 25.7], [84.4, 269.6, 25.6], [95.4, 279, 32]],
  [[0, 291, 31.6], [14, 290.6, 31.9], [20, 290, 32.3], [26, 289, 32.8], [32, 287.4, 33.3], [38, 285.2, 33.7], [44, 282.6, 33.9], [50, 279.6, 34], [56, 276.4, 34.1], [62, 273, 34], [68, 269.6, 33.4], [74, 266.6, 32.2], [80, 265, 30], [84.4, 265, 28.2], [95.4, 273, 35]],
].map((rows) => ({ x: curve(rows.map(([y, x]) => [y, x])), z: curve(rows.map(([y, , z]) => [y, z])) }));
export const edge = (i, y) => [EDGES[i].x(Math.abs(y)), EDGES[i].z(Math.abs(y))];
export function frontWing(CAR, M = model()) {
  const NAMES = ["main", "flap", "flap2", "flap3"], LABELS = ["fwmain", "fwflap", "fwflap2", "fwflap3"], tip = 95.4;
  // The nose stands on the elements; behind the first they begin at its flanks.
  const root = [0, 11.4, 12.2, 12.8], end = [tip, tip, 84.4, 84.4];
  for (const i of [0, 1, 2, 3]) {
    const at = (y) => { const [x0, z0] = edge(i, y), [x1, z1] = edge(i + 1, y); return between([x0 - (i ? 0.6 : 0), z0 + (i ? 0.5 : 0)], [x1 - (i < 3 ? 1.4 : 0), z1 - (i < 3 ? 0.5 : 0)], i ? 0.075 : 0.085, i ? 0.075 : 0.05); };
    for (const [a, b] of i ? [[root[i], end[i]], [-end[i], -root[i]]] : [[-tip, tip]]) wing(M, "frontWing", CARBON, `frontWing.${NAMES[i]}`, a, b, 1.3, at, LABELS[i], "carbon2");
  }
  // Outboard of their ends the upper elements reach the endplates only through slim curled links: the open tips.
  for (const [i, k, name] of [[1, 0.42, "flap"], [2, 0.46, "flap2"], [3, 0.5, "flap3"]]) for (const s of [1, -1]) {
    const at = (y) => { const t = Math.max(0, (Math.abs(y) - 83) / 12.4), [x0, z0] = edge(i, Math.min(84.4, Math.abs(y))), [x1, z1] = edge(i + 1, Math.min(84.4, Math.abs(y))), x = x0 + (x1 - x0) * k + 3 * t, z = z0 + (z1 - z0) * k + 0.6 + 4 * t ** 2.2; return between([x + 1.5, z], [x - 1.7, z + 0.7], 0.16, 0.04); };
    if (i > 1) wing(M, "frontWing", CARBON, `frontWing.${name}`, s > 0 ? 83 : -95.6, s > 0 ? 95.6 : -83, 0.9, at, LABELS[i], "carbon2");
  }
  for (const s of [1, -1]) {
    // Each slot shows as a dark line; the brackets that hold it open are bare metal, and an adjuster turns the last flap.
    for (const i of [1, 2, 3]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "void", name: "frontWing.slot", label: LABELS[i], points: range(root[i] + 0.4, end[i] - 0.4, 1.7).map((y) => { const [x, z] = edge(i, y); return [r3(x - 0.2), r3(s * y), r3(z + 0.05)]; }), r: 0.42 });
    for (const [i, list] of [[1, [23, 54, 88]], [2, [20, 58]], [3, [20, 56]]]) for (const y of list) { const [x, z] = edge(i, y); M.shape("frontWing", "metalclip", YF, ccw([[x + 2.4, z - 0.2], [x + 2.2, z + 0.7], [x - 1.4, z + 2], [x - 3, z + 1.7], [x - 2.6, z + 0.8]]), s * y - 0.25, s * y + 0.25, { bevel: 0.06, name: "frontWing.bracket", label: "adjuster" }); }
    for (const y of [46]) {
      const p = [1, 2, 3, 4].map((i) => edge(i, y));
      M.tube("frontWing", "metalclip", [[p[1][0] + 5, s * (y - 0.8), p[1][1] + 1], [p[1][0] - 1, s * y, p[1][1] + 2.4], [p[2][0] - 1, s * (y + 0.4), p[2][1] + 2], [p[3][0] + 1, s * (y + 0.8), p[3][1] + 1]], 0.2, { name: "frontWing.adjuster", label: "adjuster" });
      for (const [k, i] of [[0, 2], [1, 3]]) { const [x, z] = edge(i, y); M.shape("frontWing", "metalclip", ZF, ccw([[x + 1.8 - k, s * (y - 1.7)], [x + 1.8 - k, s * (y + 1.7)], [x - 2.4, s * (y + 1.5)], [x - 2.4, s * (y - 1.5)]]), z + 1 + 0.3 * k, z + 1.7 + 0.3 * k, { bevel: 0.15, name: "frontWing.adjuster", label: "adjuster" }); }
    }
    M.parts.push({ kind: "tube", piece: "frontWing", mat: DARK, name: "frontWing.gurney", label: "gurney", points: range(root[3] + 1, 83, 2.4).map((y) => { const [x, z] = edge(4, y); return [r3(x), r3(s * y), r3(z + 0.35)]; }), r: 0.24 });
  }
  // Endplate: one plate that the elements run up into, its front edge curved back, its top level.
  const plan = curve([[252, 100.6], [272, 99.4], [290, 97.4], [304, 95.9]]);
  const topZ = curve([[257.4, 46.6], [258.4, 47.8], [272, 47.4], [278.6, 46.6], [284, 43], [290, 37], [296, 29.4], [301, 20.6], [303.6, 14.4], [304.4, 12]]);
  const lowZ = curve([[257, 12.6], [270, 12], [290, 11.2], [304.4, 10.4]]);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: CARBON, name: "frontWing.endplate", label: "endplate", F: XF, caps: [CARBON, CARBON], stations: range(257.4, 304.4, 0.94).map((x) => { const y = plan(x), a = lowZ(x), b = topZ(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.1).map((q) => [y - 0.9 * Math.sin(Math.PI * q), a + (b - a) * q]), 0.8)) }; }) }));
  // Its lower edge is stepped; the plate's foot runs into the main plane's end.
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: CARBON, name: "frontWing.tip", label: "tip", F: XF, caps: [CARBON, CARBON], stations: range(276, 304.4, 1.2).map((x) => { const k = smooth01((x - 270) / 30); return { s: r3(x), poly: roundPoly(sheet([[plan(x) - 0.2, 10.8 + 0.4 * k], [plan(x) - 1.4, 11.4 + 0.6 * k], [plan(x) - 4.4, 12.2 + 0.8 * k], [plan(x) - 9, 12.8 + 1 * k]], 0.7)) }; }) }));
  // The one dive plane the rules allow.
  const dive = [[296, 97.4, 26.6], [288, 99.6, 26.2], [276, 101.4, 28], [266, 102.4, 31.4], [258, 102.6, 33.4]], dy = curve(dive.map(([x, y]) => [x, y])), dz = curve(dive.map(([x, , z]) => [x, z]));
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: CARBON, name: "frontWing.diveplane", label: "diveplane", F: XF, caps: [CARBON, CARBON], stations: range(258, 296, 1.5).map((x) => ({ s: r3(x), poly: roundPoly(sheet([[plan(x) - 0.2, dz(x) - 1.2], [(plan(x) + dy(x)) / 2, dz(x) - 0.5], [dy(x), dz(x)]], 0.5)) })) }));
  for (const [x, z] of [[261, 44], [276, 44], [261, 15], [292, 14]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.2), z], [0, s, 0], 0.32, 0.15);
  return M;
}

// ---------- rear wing ----------
// A spoon: the main plane's front edge dips to the middle and both elements roll down into the endplates at the tips.
const TIP = 59.2, FLAP = 63.2;
const REAR = {
  main: [curve([[0, 75.4], [6, 75.6], [20, 77.8], [34, 81], [46, 83.6], [52, 83.8], [57, 82.8], [60.8, 79.6]]), curve([[0, 82.4], [20, 83], [40, 84.4], [50, 85], [55, 84.8], [58, 84.2], [60.8, 82.4]])],
  flap: [curve([[0, 84.4], [20, 85], [46, 86.6], [63.2, 86.6]]), curve([[0, 96.4], [48.6, 96.4], [50, 95.8], [63.2, 94.4]])],
};
// The endplate, by height: how far out its rear and its front edge stand, and where they are.
const PLATE = {
  y: curve([[36.6, 46.8], [48, 48.4], [56, 50.4], [63, 53], [70, 56.4], [76, 59.4], [81, 61.8], [85.4, 63.4]]),
  yf: curve([[36.6, 46], [44, 45], [52, 44.6], [58, 45.4], [63, 47.6], [68, 51], [73, 55], [78, 59], [82, 61], [85.4, 61.6]]),
  front: curve([[36.6, -190], [42, -189.6], [47, -188.6], [53, -186], [58, -182.4], [63, -178.6], [69, -175], [76, -172], [82, -170.6], [84.4, -171.4], [85.4, -173]]),
  rear: curve([[36.6, -200], [38, -216], [40, -224], [44, -226.4], [55, -226], [70, -224.6], [85.4, -223.4]]),
};
// The pylon's front and rear edge by height.
const PYLON = {
  front: curve([[48, -156], [62, -157], [76, -157.4], [84, -158.4], [89, -160.6], [93, -164], [96, -169], [98.6, -174], [100.4, -179]]),
  rear: curve([[48, -171], [62, -170], [74, -168.4], [79, -168.2], [82, -168.8], [85, -171], [89, -174], [93, -178], [97, -185], [100.4, -186]]),
};
export function rearWing(CAR, M = model()) {
  const v = Math.abs;
  wing(M, "rearWing", CARBON, "rearWing.main", -TIP, TIP, 1.52, (y) => between([-169.8 - 1.4 * smooth01((v(y) - 54) / 7), REAR.main[0](v(y))], [-204.6, REAR.main[1](v(y))], 0.13, 0.1), "rwmain", DARK);
  // The flap runs out square past the endplates' tops: the open tips of these years.
  wing(M, "rearWing", CARBON, "rearWing.flap", -FLAP, FLAP, 1.58, (y) => between([-200.4 + 1.2 * smooth01(v(y) / 40), REAR.flap[0](v(y))], [-214.4 + 2 * smooth01((v(y) - 50) / 12), REAR.flap[1](v(y))], 0.1, 0.11), "rwflap", DARK);
  for (const s of [1, -1]) M.shape("rearWing", CARBON, YF, ccw([[-196, 84.4], [-199, 87], [-204, 88.4], [-206.4, 86.8], [-206, 84.6]]), s * 60.6 - 0.5, s * 60.6 + 0.5, { bevel: 0.15, name: "rearWing.tipbracket", label: "rwendplate" });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slot", label: "rwflap", points: range(-51, 51, 3).map((y) => [r3(-201.2 + 1.2 * smooth01(v(y) / 40)), r3(y), r3(REAR.flap[0](v(y)) - 0.2)]), r: 0.5 });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: DARK, name: "rearWing.gurney", label: "gurney", points: range(-48, 48, 6).map((y) => [-214.7, y, 96.6]), r: 0.24 });
  // Endplates, one surface with the wing's rolled tips.
  const levels = [...range(36.6, 83.4, 1.3), 84.4, 85.4];
  M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat: CARBON, name: "rearWing.endplate", label: "rwendplate", F: ZF, caps: [CARBON, CARBON], stations: levels.map((z) => { const f = PLATE.front(z), r = PLATE.rear(z), a = PLATE.yf(z), b = PLATE.y(z); return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.1).map((q) => [f + (r - f) * q, a + (b - a) * smooth01(q * 1.5)]), 0.9)) }; }) }));
  // White fasteners on the elements and the straps where the flap hangs.
  const top = (rows) => M.parts.push({ kind: "studs", piece: "rearWing", mat: "white", name: "rearWing.fastener", label: "rwflap", list: rows, r: 0.62, h: 0.28, sides: 18 });
  top([46, 5, -5, -46].flatMap((y) => [[[-211.4, y, 93.2], [0.75, 0, 0.66]], [[-203.4, y, v(y) > 9 ? 88.4 : 86.6], [0.42, 0, 0.9]], [[-198.6, y, v(y) > 9 ? 85 : 82.6], [0.12, 0, 0.99]]]));
  top([[-190.4, 54.4, 86.4], [-190.4, -54.4, 86.4], [-190.2, 5, 82], [-190.2, -5, 82]].map((p) => [p, [0.3, 0, 0.95]]));
  for (const s of [1, -1]) M.parts.push({ kind: "tube", piece: "rearWing", mat: DARK, name: "rearWing.strap", label: "rwflap", points: [[-201.4, s * 49.4, 88], [-205.6, s * 49.6, 90.6], [-209.8, s * 49.8, 93.4], [-213.4, s * 50, 96.2]], r: 0.7 });
  // Beam wing: two elements a side between the endplates and the tailpipe, their edges humped beside it.
  const low = curve([[6.6, 43], [12, 46], [20, 47.4], [30, 47], [40, 44.6], [47, 42.6]]), high = curve([[6.6, 48.6], [12, 52.6], [18, 54], [28, 54], [40, 52.6], [47, 51.6]]);
  for (const [a, b] of [[6.6, 46.4], [-46.4, -6.6]]) {
    wing(M, "rearWing", CARBON, "rearWing.beam", a, b, 1.66, (y) => between([-187, 36.4], [-203, low(v(y))], 0.1, 0.1), "beam", DARK);
    wing(M, "rearWing", CARBON, "rearWing.beam2", a, b, 1.66, (y) => between([-199.4, low(v(y)) + 0.8], [-210.4, high(v(y))], 0.1, 0.1), "beam", DARK);
  }
  // One broad pylon up from the gearbox ahead of the main plane; its top reaches back over the wing and holds the DRS
  // actuator in a pointed housing.
  for (const [mat, name, a, b, step] of [[BLACK, "rearWing.pylon", 48, 84, 1.2], [ORANGE, "rearWing.pylontop", 84, 98.4, 1.2]]) M.parts.push({ kind: "sweep", piece: "rearWing", mat, name, label: "rwpylon", F: ZF, caps: [mat, mat], stations: range(a, b, step).map((z) => {
    const f = PYLON.front(z), r = PYLON.rear(z), w = 1.1 + 1.2 * smooth01((z - 86) / 7);
    return { s: r3(z), poly: roundPoly(superSection({ a: (f - r) / 2, zb: -w, zt: w, nTop: 2.4, nBot: 2.4, N: 40 }).map(([u, q]) => [u + (f + r) / 2, q])) };
  }) });
  const pod = [[-199.6, 94.6, 1.7, 1.9], [-198.8, 94.8, 2.2, 2.4], [-191, 96, 2.5, 2.9], [-185, 96.4, 2.6, 3.1], [-178, 95.6, 2.6, 3], [-172, 93.4, 1.8, 2.4]];
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: BLACK, name: "rearWing.drs", label: "drs", F: XF, caps: [BLACK, BLACK], stations: pod.map(([x, z, w, h]) => ({ s: x, poly: roundPoly(superSection({ a: w, zb: z - h, zt: z + h, nTop: 2.6, nBot: 2.6, N: 36 })) })) });
  M.tube("rearWing", "steel", [[-197, 0, 94.4], [-201, 0, 91.6], [-205.2, 0, 89]], 0.45, { name: "rearWing.drsrod", label: "drs" });
  M.shape("rearWing", "alu", YF, ccw([[-201.4, 84.4], [-202.6, 89.6], [-206, 90.4], [-207.4, 89], [-204.2, 84.8]]), -0.7, 0.7, { bevel: 0.2, name: "rearWing.drspivot", label: "drs" });
  return M;
}

// ---------- floor, tunnels and diffuser ----------
// The floor's outer edge in plan; the outer fence's upper edge and where it stands.
const half = curve([[-201, 47.4], [-170, 50.4], [-140, 53.4], [-126, 55.6], [-122.6, 60.6], [-104, 67.6], [-84, 72], [-50, 76], [-20, 78.4], [10, 79.6], [45, 80], [60, 79.4], [84, 75]]);
const wallY = curve([[44, 79.4], [60, 78.4], [74, 76.4], [84, 74], [97, 70.6], [112, 66], [128, 60.4], [144, 53.6], [151, 50]]), wallZ = curve([[44, 9.6], [60, 10.6], [74, 13.4], [84, 17], [97, 21], [110, 24.4], [128, 27.4], [140, 28], [151, 27.4]]), wallFoot = curve([[44, 7], [122, 7], [132, 8], [140, 11.6], [151, 25]]);
export function floorDetails(CAR, M = model()) {
  const XR = CAR.rearAxle, KEEL = 13;
  // One solid along x: underneath two tunnels either side of the keel, their roofs lowest ahead of the rear axle and
  // climbing to the exit; on top a flat deck by the pods that swells over the tunnels beside the gearbox.
  const swell = curve([[-201, 37], [-185, 33], [-155, 26.6], [-130, 20], [-110, 15.4], [-90, 12.4], [-70, 11.2], [45, 11], [90, 12]]);
  const wide = curve([[-201, 45], [-155, 43], [-126, 41], [-100, 46], [-70, 60], [0, 70]]);
  const roof = (x) => (x > -100 ? 9 + 2.4 * smooth01((x - 40) / 40) : swell(x) - 1.5);
  const section = (x) => {
    const h = half(x), w = Math.min(h - 3, wide(x)), z = swell(x), e = x < -124 ? 8.2 + 0.2 * (-124 - x) ** 1 : 8.2, out = [];
    const arch = (y0, y1, low, high) => { for (let i = 0; i <= 12; i++) { const t = i / 12; out.push([y0 + (y1 - y0) * t, low + (high - low) * Math.sin(Math.PI * t) ** 0.5]); } };
    const foot = Math.min(e, z - 3), keel = 4.4 + 10 * smooth01((-140 - x) / 60);
    out.push([h, foot]); arch(h - 2, KEEL + 1.5, foot, Math.max(foot + 0.3, roof(x))); out.push([KEEL, keel], [-KEEL, keel]); arch(-KEEL - 1.5, -h + 2, foot, Math.max(foot + 0.3, roof(x))); out.push([-h, foot]);
    const up = [[h, foot + 1.1], [h - 0.35 * (h - w), foot + 1.3 + 0.24 * (z - foot)], [w + 0.2 * (h - w), foot + 0.68 * (z - foot)], [w - 2, z - 0.4], [0.7 * w, z], [KEEL + 4, z]];
    return [...out, ...up.map(([y, q]) => [-y, q]), ...up.reverse()];
  };
  M.parts.push({ kind: "sweep", piece: "chassis", mat: CARBON, name: "chassis.floor", label: "floor", F: XF, caps: [CARBON, CARBON], stations: [...range(-201, -127, 2.5), -125.6, -124.2, -122.8, ...range(-121, 84, 2.5)].map((x) => ({ s: r3(x), poly: roundPoly(ccw(section(x))) })) });
  // Ahead of the pods the tunnels' roofs rise to the inlets: a broad carbon surface from the pod's foot out and down to the
  // outer fence; its front edge runs from high on the tub back to the fence.
  const foot = (x) => { let u = Math.min(Math.max(x, -132), 87.9); while (u < 87.9 && u + SHAPE.pod.lean(u, ...podOutline(u)[0]) < x) u += 0.25; return podOutline(u)[0]; };
  const strip = (name, mat, x0, x1, step, line, t, label = "fence") => M.parts.push(...both({ kind: "sweep", piece: "chassis", mat, name, label, F: XF, caps: ["open", "open"], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })) }));
  strip("chassis.tunnelroof", CARBON, 46, 126, 1.25, (x) => {
    const [fy, fz] = foot(x), k = smooth01((x - 92) / 14), y0 = fy + (23 - fy) * k - 1.2, z0 = fz + (45.4 - fz) * k + 0.4, y1 = wallY(x) - 0.4, z1 = Math.max(10.4, wallZ(x) - 3.4);
    const cutAt = Math.min(1, Math.max(0.06, (127 - x) / 24)); // the front edge, back from the tub to the fence
    return range(0, 1, 0.1).map((q) => { const t = q * cutAt; return [y0 + (y1 - y0) * t, z1 + (z0 - z1) * (1 - t) ** 1.7]; });
  }, 0.8);
  // The outer fence: one wall on the floor's edge, its front end cut to a point, its top falling away behind.
  strip("chassis.fenceouter", CARBON, 46, 151, 1.4, (x) => { const y = wallY(x), a = wallFoot(x), b = Math.max(a + 1.2, wallZ(x)), out = 1.4 * smooth01((x - 44) / 30); return range(0, 1, 0.1).map((q) => [y + out * (1 - q) ** 2 - 0.5 * q, a + (b - a) * q]); }, 0.7);
  // The fences inside the inlet.
  for (const [i, y] of [26, 36, 46].entries()) strip("chassis.fence", DARK, 96, 138 - 3 * i, 2, (x) => { const zt = 33 - 3 * i - 3 * smooth01((112 - x) / 20), yy = y + (x < 118 ? 3.4 * smooth01((118 - x) / 26) : 0); return range(0, 1, 0.25).map((q) => [yy + 2.4 * (1 - q) ** 2, 6 + (zt - 6) * q]); }, 0.6);
  // Plank under the keel with titanium skid blocks set into it (2022 rules: from 430 mm behind the front axle).
  M.box("chassis", "matteplank", [XR + 5, -13, 3], [CAR.frontAxle - 43, 13, 4.4], { r: 0.6, name: "chassis.plank", label: "plank" });
  M.box("chassis", BLACK, [XR + 4, -14, 4], [CAR.frontAxle - 41, 14, 9], { r: 0.6, name: "chassis.keel", label: "floor" });
  for (const x of [XR + 26, 30, CAR.frontAxle - 55]) for (const y of [-7, 7]) M.box("chassis", "ti", [x - 3, y - 2.4, 2.6], [x + 3, y + 2.4, 3.1], { r: 0.4, name: "chassis.skid", label: "plank" });
  for (const s of [1, -1]) {
    // The edge wing: a strip along the floor's edge, lifted on small posts, and the cut-out with its teeth ahead of the rear wheel.
    M.parts.push({ kind: "sweep", piece: "chassis", mat: CARBON, name: "chassis.edgewing", label: "edgewing", F: XF, caps: [CARBON, CARBON], stations: range(-76, 22, 2.8).map((x) => { const h = half(x), k = Math.min(1, smooth01((x + 78) / 12), smooth01((24 - x) / 16)); return { s: r3(x), poly: roundPoly(sheet([[h - 6.4, 9.4 + 1.6 * k], [h - 3, 10 + 2.4 * k], [h + 0.4, 9.4 + 1.4 * k]].map(([y, z]) => [s * y, z]), 0.55)) }; }) });
    for (const x of [-64, -40, -16, 8]) M.box("chassis", DARK, [x - 1.6, Math.min(s * (half(x) - 3.2), s * (half(x) - 2.8)), 8.6], [x + 1.6, Math.max(s * (half(x) - 3.2), s * (half(x) - 2.8)), 12], { r: 0.1, name: "chassis.edgepost", label: "edgewing" });
    M.shape("chassis", "void", ZF, ccw([[-79, s * 71.4], [-79, s * 66], [-83, s * 63.6], [-88.6, s * 63.8], [-91, s * 66.4], [-90, s * 70]]), 8, 10.7, { bevel: 0.1, name: "chassis.floorslot", label: "edgewing" });
    for (let i = 0; i < 4; i++) M.shape("chassis", "alu", YF, ccw([[-93 - 6 * i, 9.8], [-96.4 - 6 * i, 9.8], [-96.8 - 6 * i, 12], [-94.6 - 6 * i, 12.4]]), s * (half(-94 - 6 * i) - 2) - 0.2, s * (half(-94 - 6 * i) - 2) + 0.2, { bevel: 0.05, name: "chassis.edgetooth", label: "edgewing" });
    // The thin stay from the pod's end to the floor's edge.
    M.tube("chassis", "steel", [[-108.6, s * 33.6, 37], [-101.2, s * 63.7, 9.8]], 0.26, { name: "chassis.floorstay", label: "floor" });
    // Diffuser: its side walls and the strip along its edge.
    M.shape("chassis", CARBON, YF, ccw([[-130, 6], [-130, 17], [-170, 27], [-201, 37.4], [-203, 36], [-203, 8], [-190, 6]]), s * 47 - 0.4, s * 47 + 0.4, { bevel: 0.15, name: "chassis.diffuser", label: "diffuser" });
    M.box("chassis", DARK, [-202, Math.min(s * 7, s * 46.6), 36.4], [-201.2, Math.max(s * 7, s * 46.6), 38.4], { r: 0.1, name: "chassis.gurney", label: "diffuser" });
  }
  return M;
}

// The sidepods' own page: the pods with their radiators, louvres and black feet.
export function sidepodDetails(CAR, M = model()) {
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? "pod" })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
