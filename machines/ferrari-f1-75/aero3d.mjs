// The F1-75's wings and floor: outlines read on the car's own planes and triangulated between photographs (sculpt.mjs says
// how), within the rules of 2022: a front wing of four elements that roll up into its endplates, the nose standing on
// them; a rear wing whose tips roll down into its endplates, on two pylons, with the drag reduction system (DRS) worked
// from a pod on a mast of its own, and a beam wing of two elements below; a floor whose underside is two Venturi tunnels
// from an inlet behind the front wheels to a diffuser 310 mm high (FIA 2022 Technical Regulations). The wings' sections,
// the tunnels' shape, the fences inside them and the DRS actuator's inside were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing's edge at x = 335.6, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, range, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, both, ccw, r3, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, podOutline, sculpt } from "./sculpt.mjs";

const CARBON = "carbonblack", BLACK = "black", DARK = "carbon2", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

// ---------- front wing ----------
// Each element's front edge by distance from the centre line, the last row the wing's rear edge: [y, x, z].
const EDGES = [
  [[0, 335.6, 14], [8, 335.5, 14.4], [14, 334.2, 15.8], [20, 331.6, 17], [26, 328.9, 17.5], [32, 326.6, 17.8], [38, 325.4, 18], [44, 324.1, 18], [50, 322.6, 18], [56, 320.3, 17.7], [62, 318.1, 17.3], [68, 316.1, 16.9], [74, 313.9, 16.4], [80, 311.6, 16], [86, 309.3, 15.6], [92, 307.3, 15.8], [95.4, 305.8, 16.6]],
  [[0, 319, 19.6], [14, 318.4, 19.5], [20, 315.6, 19.2], [26, 312.6, 19], [32, 309.2, 18.8], [38, 306.4, 18.5], [44, 303.5, 17.9], [50, 300.7, 17.3], [56, 297.5, 16.8], [62, 294, 16.3], [68, 290.3, 15.7], [74, 287.2, 15.1], [80, 285.1, 14.8], [86, 286.6, 16.4], [92, 292.4, 21], [95.4, 297, 25.4]],
  [[0, 302, 24], [14, 302, 23.7], [20, 300.9, 22.6], [26, 299.1, 21.4], [32, 296.4, 20.3], [38, 293.2, 19.4], [44, 290.4, 18.7], [50, 287.3, 18.2], [56, 284.1, 17.7], [62, 281.2, 17.4], [68, 278.7, 17.2], [74, 276.3, 17], [80, 276, 17.2], [86, 281.4, 20], [92, 287.6, 25], [95.4, 291, 29.4]],
  [[0, 293, 28], [14, 292.8, 27.7], [20, 292.2, 27.2], [26, 290.6, 26.7], [32, 288.7, 26.2], [38, 286.3, 25.6], [44, 284, 24.9], [50, 281.6, 24.2], [56, 278.9, 23.5], [62, 275.7, 22.9], [68, 271.9, 22.2], [74, 268.8, 21.5], [80, 269.4, 21.3], [86, 277.4, 24], [92, 283, 28.6], [95.4, 286, 32.6]],
  [[0, 288.4, 31.2], [14, 288.2, 31.2], [20, 288.5, 31.2], [26, 288.4, 31.1], [32, 287.2, 31], [38, 284.8, 31], [44, 282, 30.9], [50, 278.6, 30.6], [56, 275, 30.2], [62, 271.2, 29.7], [68, 266.6, 29], [74, 263, 28.4], [80, 262.4, 28], [86, 266.6, 28.8], [92, 272.4, 31.6], [95.4, 275.6, 35]],
].map((rows) => ({ x: curve(rows.map(([y, x]) => [y, x])), z: curve(rows.map(([y, , z]) => [y, z])) }));
export const edge = (i, y) => [EDGES[i].x(Math.abs(y)), EDGES[i].z(Math.abs(y))];
export function frontWing(CAR, M = model()) {
  const NAMES = ["main", "flap", "flap2", "flap3"], LABELS = ["fwmain", "fwflap", "fwflap2", "fwflap3"], tip = 95.4;
  // The nose stands on the elements; behind the first they begin at its flanks.
  const root = [0, 9.4, 10.6, 11.2];
  for (const i of [0, 1, 2, 3]) {
    const at = (y) => { const [x0, z0] = edge(i, y), [x1, z1] = edge(i + 1, y); return between([x0 - (i ? 0.6 : 0), z0 + (i ? 0.5 : 0)], [x1 - (i < 3 ? 1.4 : 0), z1 - (i < 3 ? 0.5 : 0)], i ? 0.075 : 0.085, i ? 0.075 : 0.05); };
    for (const [a, b] of i ? [[root[i], tip], [-tip, -root[i]]] : [[-tip, tip]]) wing(M, "frontWing", CARBON, `frontWing.${NAMES[i]}`, a, b, 1.3, at, LABELS[i], "carbon2");
  }
  for (const s of [1, -1]) {
    // Each slot shows as a dark line; the brackets that hold it open are bare metal, in four rows, and two adjusters turn the last flap.
    for (const i of [1, 2, 3]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "void", name: "frontWing.slot", label: LABELS[i], points: range(root[i] + 0.4, tip - 0.4, 1.7).map((y) => { const [x, z] = edge(i, y); return [r3(x - 0.2), r3(s * y), r3(z + 0.05)]; }), r: 0.42 });
    for (const [i, list] of [[1, [36.7, 51, 65, 80.7]], [2, [46, 70]], [3, [63]]]) for (const y of list) { const [x, z] = edge(i, y); M.shape("frontWing", "metalclip", YF, ccw([[x + 2.4, z - 0.2], [x + 2.2, z + 0.7], [x - 1.4, z + 2], [x - 3, z + 1.7], [x - 2.6, z + 0.8]]), s * y - 0.25, s * y + 0.25, { bevel: 0.06, name: "frontWing.bracket", label: "adjuster" }); }
    for (const y of [38.4, 80.6]) {
      const p = [1, 2, 3, 4].map((i) => edge(i, y));
      M.tube("frontWing", "metalclip", [[p[1][0] + 5, s * (y - 0.8), p[1][1] + 1], [p[1][0] - 1, s * y, p[1][1] + 2.4], [p[2][0] - 1, s * (y + 0.4), p[2][1] + 2], [p[3][0] + 1, s * (y + 0.8), p[3][1] + 1]], 0.2, { name: "frontWing.adjuster", label: "adjuster" });
      for (const [k, i] of [[0, 2], [1, 3]]) { const [x, z] = edge(i, y); M.shape("frontWing", "metalclip", ZF, ccw([[x + 1.8 - k, s * (y - 1.7)], [x + 1.8 - k, s * (y + 1.7)], [x - 2.4, s * (y + 1.5)], [x - 2.4, s * (y - 1.5)]]), z + 1 + 0.3 * k, z + 1.7 + 0.3 * k, { bevel: 0.15, name: "frontWing.adjuster", label: "adjuster" }); }
    }
    M.parts.push({ kind: "tube", piece: "frontWing", mat: DARK, name: "frontWing.gurney", label: "gurney", points: range(root[3] + 1, 88, 2.4).map((y) => { const [x, z] = edge(4, y); return [r3(x), r3(s * y), r3(z + 0.35)]; }), r: 0.24 });
  }
  // Endplate: one plate that the elements run up into, its front edge leaning back, its top level behind the wheel's line.
  const plan = curve([[252, 98], [270, 97.2], [284, 96], [304, 95.8]]);
  const topZ = curve([[252.6, 48.8], [254, 49.7], [284, 49.2], [286.4, 47.6], [291, 38.8], [297, 27], [302.8, 16.6], [304.4, 13]]);
  const lowZ = curve([[252, 7], [262, 6.4], [300, 6.4], [304.4, 9]]);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: CARBON, name: "frontWing.endplate", label: "endplate", F: XF, caps: [CARBON, CARBON], stations: range(252.6, 304.4, 1.036).map((x) => { const y = plan(x), a = lowZ(x), b = topZ(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.1).map((q) => [y - 0.9 * Math.sin(Math.PI * q), a + (b - a) * q]), 0.8)) }; }) }));
  // Its lower edge is stepped; the plate's foot runs into the main plane's end.
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: CARBON, name: "frontWing.tip", label: "tip", F: XF, caps: [CARBON, CARBON], stations: range(272, 305.6, 1.2).map((x) => { const k = smooth01((x - 270) / 30); return { s: r3(x), poly: roundPoly(sheet([[plan(x) - 0.2, 7.4 + 3 * k], [plan(x) - 1.4, 8.6 + 3.4 * k], [plan(x) - 4.4, 10 + 4.6 * k], [plan(x) - 9, 11 + 4.4 * k]], 0.7)) }; }) }));
  // The one dive plane the rules allow, its edge red.
  const dive = [[299, 97.4, 22.6], [290, 99, 24.4], [276, 100.4, 27.2], [262, 100.9, 29.6], [254, 100.9, 30.6]], dy = curve(dive.map(([x, y]) => [x, y])), dz = curve(dive.map(([x, , z]) => [x, z]));
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: CARBON, name: "frontWing.diveplane", label: "diveplane", F: XF, caps: [CARBON, CARBON], stations: range(254, 299, 1.5).map((x) => ({ s: r3(x), poly: roundPoly(sheet([[plan(x) - 0.2, dz(x) - 1.2], [(plan(x) + dy(x)) / 2, dz(x) - 0.5], [dy(x), dz(x)]], 0.5)) })) }));
  M.parts.push(...both({ kind: "tube", piece: "frontWing", mat: "paintred", name: "frontWing.diveedgeN", label: "diveplane", points: dive.map(([x, y, z]) => [x, y + 0.2, z + 0.1]), r: 0.42 }));
  for (const [x, z] of [[258, 44], [280, 44], [258, 12], [292, 12]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.2), z], [0, s, 0], 0.32, 0.15);
  return M;
}

// ---------- rear wing ----------
// A spoon: the main plane's front edge dips to the middle and both elements roll down into the endplates at the tips.
const TIP = 60.6;
const REAR = {
  main: [curve([[0, 79.6], [6, 79.8], [20, 82], [34, 85.2], [46, 87], [52, 86.8], [57, 85], [60.6, 81.4]]), curve([[0, 85.2], [20, 85.8], [40, 87.4], [50, 88], [55, 87.2], [58, 85.4], [60.6, 82.4]])],
  flap: [curve([[0, 86.8], [20, 87.6], [46, 89.8], [52, 89.8], [57, 88], [60.6, 85.6]]), curve([[0, 98.8], [48, 98.8], [53, 98], [57, 96.4], [59.4, 94.4], [60.6, 92.4]])],
};
// The endplate, by height: how far out it stands, its front and its rear edge.
const PLATE = {
  y: curve([[37, 46.6], [48, 48], [56, 50], [63, 52.4], [70, 55.4], [76, 58.4], [81, 60.8], [84.2, 62.2], [88, 62.6], [92, 61.4], [94.4, 60]]),
  front: curve([[37, -193], [41, -189], [47, -184.4], [55, -178.8], [63, -174.8], [70, -172.6], [78, -171], [84.4, -170.8], [85.6, -176], [87.6, -186], [90, -196], [92.4, -203], [94.4, -208]]),
  rear: curve([[37, -200], [40, -211], [43.4, -218.4], [52, -216], [60, -216.8], [70, -219.4], [80, -222.4], [84.2, -223.6]]),
  upper: curve([[84.4, -213.4], [86, -210.6], [88.4, -210], [92, -211.2], [94.4, -212.4]]),
};
export function rearWing(CAR, M = model()) {
  const v = Math.abs;
  wing(M, "rearWing", CARBON, "rearWing.main", -TIP, TIP, 1.5, (y) => between([-169.6 - 0.8 * smooth01((v(y) - 54) / 6), REAR.main[0](v(y))], [-205.6, REAR.main[1](v(y))], 0.1, 0.1), "rwmain", DARK);
  wing(M, "rearWing", CARBON, "rearWing.flap", -TIP, TIP, 1.5, (y) => between([-200.6 + 1.2 * smooth01(v(y) / 40), REAR.flap[0](v(y))], [-214.8 + 1.8 * smooth01((v(y) - 50) / 10), REAR.flap[1](v(y))], 0.1, 0.11), "rwflap", DARK);
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slot", label: "rwflap", points: range(-51, 51, 3).map((y) => [r3(-201.2 + 1.2 * smooth01(v(y) / 40)), r3(y), r3(REAR.flap[0](v(y)) - 0.2)]), r: 0.5 });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: DARK, name: "rearWing.gurney", label: "gurney", points: range(-48, 48, 6).map((y) => [-215, y, 99]), r: 0.24 });
  // Endplates, one surface with the wing's rolled tips.
  const levels = [...range(37, 84.2, 1.35), 84.5, ...range(85.4, 94.4, 1)];
  M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat: CARBON, name: "rearWing.endplate", label: "rwendplate", F: ZF, caps: [CARBON, CARBON], stations: levels.map((z) => { const f = PLATE.front(z), r = z > 84.3 ? PLATE.upper(z) : PLATE.rear(z), y = PLATE.y(z); return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.1).map((q) => [f + (r - f) * q, y + 0.5 * Math.sin(Math.PI * q)]), 0.9)) }; }) }));
  // The red line along its foot.
  M.parts.push(...both({ kind: "tube", piece: "rearWing", mat: "paintred", name: "rearWing.platelineN", label: "rwendplate", points: [[-196, 47.7, 38.2], [-204, 47.9, 39.6], [-212, 48.2, 41.6], [-217.6, 48.4, 43.6]], r: 0.34 }));
  // White fasteners on the elements and the straps where the flap hangs.
  const top = (rows) => M.parts.push({ kind: "studs", piece: "rearWing", mat: "white", name: "rearWing.fastener", label: "rwflap", list: rows, r: 0.62, h: 0.28, sides: 18 });
  top([46, 5, -5, -46].flatMap((y) => [[[-211.6, y, 95.6], [0.75, 0, 0.66]], [[-203.4, y, v(y) > 9 ? 91 : 88.5], [0.42, 0, 0.9]], [[-201.4, y, v(y) > 9 ? 87.9 : 84.9], [0.12, 0, 0.99]]]));
  top([[-171.4, 46.4, 88.6], [-171.4, -46.4, 88.6], [-171.2, 5, 81.5], [-171.2, -5, 81.5]].map((p) => [p, [0.3, 0, 0.95]]));
  for (const s of [1, -1]) M.parts.push({ kind: "tube", piece: "rearWing", mat: DARK, name: "rearWing.strap", label: "rwflap", points: [[-202.6, s * 49.4, 91.2], [-206.6, s * 49.8, 93.6], [-210.4, s * 50, 96], [-213.4, s * 50, 98.6]], r: 0.7 });
  // Beam wing: two elements between the endplates under the main plane.
  const drop = (y) => 4.4 * (v(y) / 46) ** 2;
  wing(M, "rearWing", CARBON, "rearWing.beam", -46.4, 46.4, 2, (y) => between([-184, 40 - drop(y)], [-197, 44.6 - drop(y)], 0.11, 0.08), "beam", DARK);
  wing(M, "rearWing", CARBON, "rearWing.beam2", -46.6, 46.6, 2, (y) => between([-196, 45.2 - drop(y)], [-206.4, 50.4 - drop(y)], 0.1, 0.1), "beam", DARK);
  // Two swan-neck pylons: up ahead of the main plane, over its front edge and down onto its top.
  const px = curve([[50, -157.4], [60, -158.6], [70, -160.8], [77, -163.6], [81, -166.4]]), pc = curve([[50, 11], [60, 9.4], [70, 8], [81, 7]]);
  for (const s of [1, -1]) {
    const py = (z) => s * (7.8 - 1.4 * smooth01((z - 54) / 26));
    M.parts.push({ kind: "sweep", piece: "rearWing", mat: BLACK, name: "rearWing.pylon", label: "rwpylon", F: ZF, caps: [BLACK, BLACK], stations: range(50, 81, 1.25).map((z) => ({ s: r3(z), poly: roundPoly(superSection({ a: pc(z) / 2, zb: -0.85, zt: 0.85, nTop: 2.4, nBot: 2.4, N: 32 }).map(([u, q]) => [u + px(z), q + py(z)])) })) });
    M.parts.push({ kind: "shape", piece: "rearWing", mat: BLACK, name: "rearWing.pylonhook", label: "rwpylon", F: YF, outline: ccw([[-162.8, 80], [-163.6, 82.4], [-165.6, 84.2], [-168.6, 84.8], [-172, 84.2], [-175.4, 82.6], [-175, 81.2], [-170.6, 81], [-169.4, 80]]), s0: s * 6.4 - 0.85, s1: s * 6.4 + 0.85, bevel: 0.35 });
  }
  // DRS: the actuator's pod on its mast over the main plane, and the rod back to the flap.
  const pod = [[-196, 95.6, 1.2, 1.4], [-195, 95.2, 2.5, 2.9], [-190, 95.6, 2.8, 3.6], [-183, 96.4, 2.8, 3.5], [-177, 97, 2.7, 3], [-174.6, 97.4, 2.1, 2.2], [-173.8, 97.5, 1.2, 1.2]];
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: BLACK, name: "rearWing.drs", label: "drs", F: XF, caps: [BLACK, BLACK], stations: pod.map(([x, z, w, h]) => ({ s: x, poly: roundPoly(superSection({ a: w, zb: z - h, zt: z + h, nTop: 2.6, nBot: 2.6, N: 36 })) })) });
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: BLACK, name: "rearWing.drsmast", label: "drs", F: ZF, caps: [BLACK, BLACK], stations: range(80, 95, 1.25).map((z) => { const c = 7.6 - 1.4 * smooth01((z - 80) / 6) + 1.6 * smooth01((z - 89) / 5); return { s: r3(z), poly: roundPoly(superSection({ a: c / 2, zb: -1.15, zt: 1.15, nTop: 2.4, nBot: 2.4, N: 32 }).map(([u, q]) => [u - 179.6, q])) }; }) });
  M.tube("rearWing", "steel", [[-195.6, 0, 96.2], [-200, 0, 93.8], [-204.6, 0, 91.4]], 0.45, { name: "rearWing.drsrod", label: "drs" });
  M.shape("rearWing", "alu", YF, ccw([[-201.6, 86.2], [-203, 92.4], [-206.4, 93.2], [-208, 91.6], [-204.6, 86.8]]), -0.7, 0.7, { bevel: 0.2, name: "rearWing.drspivot", label: "drs" });
  return M;
}

// ---------- floor, tunnels and diffuser ----------
// The floor's outer edge in plan; the outer fence's upper edge and where it stands 130 mm up.
const half = curve([[-201, 47.4], [-170, 50.4], [-140, 53.4], [-126, 55.6], [-122.6, 60.6], [-104, 66.6], [-84, 70.4], [-50, 74.4], [-20, 77.4], [10, 79.2], [45, 80], [95, 80], [106, 77.6], [117, 73], [128, 66.4], [134, 61]]);
const lipY = curve([[45, 79], [60, 78.4], [70, 77], [80, 74.4], [90, 70.2], [100, 65], [108.4, 60]]), lipZ = curve([[45, 10.6], [60, 12.2], [70, 14.2], [80, 17.4], [90, 20.2], [100, 21.8], [108.4, 22.4]]);
const midY = curve([[45, 78.6], [70, 75.4], [88, 69.8], [100, 65.4], [110, 61.4], [121, 57], [134, 51.6]]);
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
  // Ahead of the pods the tunnels' roofs rise to the inlets: a rounded surface from the pod's foot out to a lip that sweeps down
  // into the floor's edge, and in front of it the tall outer fence with its foot flared outwards.
  const foot = (x) => { let u = Math.min(Math.max(x, -109), 112.9); while (u < 112.9 && u + SHAPE.pod.lean(u, podOutline(u)[0][0]) < x) u += 0.25; return podOutline(u)[0]; };
  const strip = (name, mat, x0, x1, step, line, t, label = "fence") => M.parts.push(...both({ kind: "sweep", piece: "chassis", mat, name, label, F: XF, caps: ["open", "open"], stations: range(x0, x1, step).map((x) => ({ s: r3(x), poly: roundPoly(sheet(line(x), t)) })) }));
  strip("chassis.tunnelroof", CARBON, 46, 108.6, 1.25, (x) => { const [y0, z0] = foot(x), y1 = lipY(x) - 0.6, z1 = lipZ(x) + 0.2, a = y0 - 1.4, b = Math.max(z1 + 0.4, z0 - 1.6 - 3 * smooth01((60 - x) / 20)); return range(0, 1, 0.1).map((q) => [a + (y1 - a) * q, z1 + (b - z1) * Math.cos((Math.PI / 2) * q ** 1.25)]); }, 0.8);
  const wallLine = (x, top) => { const yb = half(x), ym = Math.min(midY(x), yb - 1), [yt, zt] = top; return [[yb, 6.8], [ym + 0.55 * (yb - ym), 7.6], [ym + 0.14 * (yb - ym), 9.6], [ym, 13], [(ym + yt) / 2 - 0.2, 13 + 0.5 * (zt - 13)], [yt, zt]].filter(([, z], i) => i < 4 || z > 13.2); };
  // One wall from the floor's edge to the inlet; its upper edge steps up where the lip begins.
  M.parts.push(...both({ kind: "sweep", piece: "chassis", mat: CARBON, name: "chassis.fenceouter", label: "fence", F: XF, caps: ["open", "open"], stations: [...range(74, 108, 1.25), 108.3, 108.4, 108.5, ...range(109.4, 134, 1.2)].map((x) => {
    const on = smooth01((x - 108.4) / 13), ahead = x > 108.35, yb = half(x), ym = ahead ? midY(x) - 1.6 * (1 - on) : Math.min(midY(x), lipY(x) + 0.4);
    const zt = ahead ? 31 + 1.4 * smooth01((x - 108) / 20) : lipZ(x), yt = ahead ? ym - 0.6 - 1.8 * on : lipY(x);
    return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.1).map((q) => { const z = 7 + (zt - 7) * q, k = Math.max(0, 1 - (z - 7) / 6.4); return [ym + (yt - ym) * q + (yb - ym) * k * k, z]; }), 0.7)) };
  }) }));
  // A slim blade above the lip, and the fences inside the inlet.
  strip("chassis.fenceblade", CARBON, 84, 108, 1.2, (x) => { const t = (x - 84) / 24; return [[lipY(x) + 0.6, lipZ(x) + 3.6 + 1.6 * t], [lipY(x) - 1, lipZ(x) + 4.4 + 1.6 * t], [lipY(x) - 3.4, lipZ(x) + 4.6 + 1.6 * t]]; }, 0.5);
  for (const [i, y] of [24, 33, 42].entries()) strip("chassis.fence", DARK, 92, 136 - 2 * i, 2, (x) => { const zt = 31.6 - 2.4 * smooth01((108 - x) / 20), yy = y + (x < 118 ? 3.4 * smooth01((118 - x) / 26) : 0); return range(0, 1, 0.25).map((q) => [yy + 2.4 * (1 - q) ** 2, 6 + (zt - 6) * q]); }, 0.6);
  // The roof over them, from the tub's keel out to the front fence.
  strip("chassis.inletroof", CARBON, 104, 134, 1.5, (x) => { const y1 = midY(x) - 2.2, z1 = 31.2 + 1.4 * smooth01((x - 108) / 20); return range(0, 1, 0.2).map((q) => [16 + (y1 - 16) * q, z1 + 2.2 * (1 - q) ** 1.5]); }, 0.8, "floor");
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
    // Diffuser: the fences on the exit and the strip along its edge.
    for (const y of [15, 30]) M.shape("chassis", DARK, YF, ccw([[-160, 8], [-160, 22], [-201, 36], [-201.6, 13], [-185, 9]]), s * y - 0.3, s * y + 0.3, { bevel: 0.1, name: "chassis.strake", label: "diffuser" });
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
