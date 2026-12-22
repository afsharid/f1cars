// The BGP 001's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within the
// 2009 rules: a front wing 1,800 mm wide between 75 and 275 mm over the reference plane, its middle 500 mm neutral; a
// rear wing 750 mm wide and 950 mm high; a diffuser from the rear axle back, at most 175 mm high. The wings' sections, the
// floor's underside and the double diffuser's inner channels were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; nose tip at x = 271, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, both, board, ccw, pair, r3, roundPoly, rounded4, sheet, smooth01 } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

// ---------- front wing ----------
// Main plane, then two flaps from the fence outwards, the rear one (the driver's flap) stepped at y = 54.5.
const FRONT = {
  span: 84,
  lead: curve([[0, 269], [25, 268.4], [50, 265.6], [84, 260.6]]), zl: curve([[0, 12.2], [30, 12.4], [60, 11.9], [84, 11.2]]),
  cut1: curve([[0, 246], [25, 246], [30, 243], [84, 239]]), z1: curve([[0, 12.8], [25, 12.8], [32, 14], [84, 13.6]]),
  cut2: curve([[27, 229], [84, 227.6]]), z2: curve([[27, 21], [84, 21.4]]),
};
export function frontWing(CAR, M = model()) {
  const v = Math.abs, W = "paintwhite", { span, lead, zl, cut1, z1, cut2, z2 } = FRONT;
  wing(M, "frontWing", W, "frontWing.main", -span, span, 2, (y) => between([lead(v(y)), zl(v(y))], [cut1(v(y)), z1(v(y))], 0.09, 0.03), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.lip", label: "fwmain", points: range(-span, span, 4).map((y) => [r3(lead(v(y)) - 0.1), r3(y), r3(zl(v(y)) - 0.5)]), r: 0.62 });
  for (const s of [1, -1]) {
    const flap = (name, label, y0, y1, p, q, under = "carbon") => wing(M, "frontWing", W, name, s * y0, s * y1, 1.5, (y) => between(p(v(y)), q(v(y)), 0.07, 0.06), label, under);
    flap("frontWing.flap", "fwflap", 42.8, 82, (y) => [cut1(y) - 1.2, z1(y) + 1.3], (y) => [cut2(y), z2(y)]);
    flap("frontWing.flap2", "fwflap2", 42.8, 54.5, (y) => [cut2(y) - 1.2, z2(y) + 1.2], () => [221.4, 28]);
    flap("frontWing.flap2", "fwflap2", 54.5, 80, (y) => [cut2(y) - 1.2, z2(y) + 1.2], () => [217, 30.2]);
    // The black slots between the elements.
    for (const [x, z] of [[(y) => cut1(y) + 0.3, (y) => z1(y) + 0.5], [(y) => cut2(y) + 0.3, (y) => z2(y) + 0.4]]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.slot", label: "fwflap", points: range(43, 80, 4).map((y) => [r3(x(y)), r3(s * y), r3(z(y))]), r: 0.6 });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", label: "gurney", points: range(55, 80, 5).map((y) => [217, r3(s * y), 30.7]), r: 0.2 });
    for (const y of [62, 74]) for (const [x, z] of [[cut1(y), z1(y)], [cut2(y), z2(y)]]) M.shape("frontWing", "alu", YF, ccw([[x + 1.6, z + 0.2], [x - 2, z + 1.4], [x - 2.2, z + 2.4], [x + 1.4, z + 1.2]]), s * y - 0.14, s * y + 0.14, { name: "frontWing.bracket", label: "adjuster" });
    // The flap's adjuster, on the fence.
    M.lathe("frontWing", "alu", { o: [225, s * 43.4, 23.6], a: [0, s, 0], u: [1, 0, 0], v: [0, 0, 1] }, [[0, 0.1], [0, 1.1], [1.1, 1.1], [1.3, 0.7], [1.3, 0.1]], { name: "frontWing.adjuster", label: "adjuster" });
    // The sloping panel between the fence and the neutral middle, bolted to the main plane's trailing edge.
    M.parts.push({ kind: "sweep", piece: "frontWing", mat: W, name: "frontWing.panel", label: "vane", F: YF, caps: [W, W], stations: range(26.4, 42.4, 1).map((y) => { const t = (y - 26.4) / 16; return { s: r3(s * y), poly: roundPoly(ccw(sheet([[250, 13.2], [246 - 0.6 * t, 13.4 + 0.4 * t], [244 - 12 * t, 13.8 + 6.6 * t], [243 - 31 * t, 13.9 + 16 * t]], 0.7))) }; }).sort((a, b) => a.s - b.s) });
    for (let i = 0; i < 4; i++) M.bolt("frontWing", [247.4, s * (29 + i * 3.6), 13.9], [0, 0, 1], 0.5, 0.2);
    // The nose's pylons.
    M.parts.push({ ...board("frontWing", W, "frontWing.pylon", [[260.6, 12.4], [246, 12.8], [243, 28], [252, 28], [258, 23.6]], s * 13, 1.1), label: "pylon" });
    for (const [x, y] of [[264, 28], [252, 28], [264, 41], [252, 41]]) M.bolt("frontWing", [x, s * y, zl(y) + 1.4], [0, 0, 1], 0.4, 0.15);
  }
  // The triangular fence, its foot along the main plane, its apex over the flap.
  M.parts.push(...pair({ ...board("frontWing", W, "frontWing.fence", [[259, 12.4], [240, 13], [226, 20.6], [212, 27.4], [211.4, 30.8], [213, 30.8], [231, 23.6], [240, 21.6], [254, 15.6]], 42.6, 0.7), label: "vane" }));
  // Endplate: an upright plate that draws in along the flaps and flares out again to the wing's full width at its rear
  // edge, on a foot rolled out to the same line.
  const top = curve([[208, 31], [222, 31.3], [250, 31.8], [264, 32.6], [265.4, 31]]), plan = curve([[208, 89.6], [211, 86.8], [215, 83.6], [221, 81.4], [232, 82.4], [246, 84.6], [265.4, 85.4]]);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: W, name: "frontWing.endplate", label: "endplate", F: XF, caps: [W, W], stations: range(208, 265.4, 1.025).map((x) => { const z1 = top(x), y = plan(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((t) => [y, 10.6 + (z1 - 10.6) * t]), x < 214 ? 1 : 0.8)) }; }) }));
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: W, name: "frontWing.footplate", label: "footplate", F: XF, caps: [W, W], stations: range(208, 264, 1.4).map((x) => { const y = plan(x) - 0.2, o = curve([[208, 89.9], [250, 89.8], [260, 88.6], [264, 86.4]])(x); return { s: r3(x), poly: roundPoly(sheet([[y, 11], [y + (o - y) * 0.35, 11.8], [y + (o - y) * 0.7, 11.6], [o, 10]], 0.6)) }; }) }));
  // The stacked winglet: two curved elements between a small inner plate and a tall curved outer one in yellow.
  const casc = (name, x0, z0, x1, z1) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: W, name, label: "vane", F: YF, caps: [W, W], stations: range(57, 76.4, 1.386).map((y) => { const t = (y - 57) / 19.4; const drop = 2.4 * t * t; return { s: r3(y), poly: roundPoly(ccw(sheet([[x0, z0 - drop], [(x0 + x1) / 2 + 1, z0 - drop + 0.3 * (z1 - z0)], [x1 + 1.6, z0 - drop * 0.6 + 0.72 * (z1 - z0)], [x1, z1]], 0.8))) }; }) }));
  casc("frontWing.cascade", 265, 19.6, 254, 23.6);
  casc("frontWing.cascade", 256, 24.4, 243, 29.8);
  M.parts.push(...pair({ ...board("frontWing", W, "frontWing.cascadein", [[266, 18.6], [262, 18.4], [243, 26], [242.4, 30.2], [262, 30.2], [265.6, 27.6]], 57, 0.7), label: "vane" }));
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "paintfluo", name: "frontWing.cascadeout", label: "vane", F: XF, caps: ["paintfluo", "paintfluo"], stations: range(242, 268, 1).map((x) => { const zt = curve([[242, 30], [250, 30.4], [258, 29], [264, 25], [268, 17]])(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.2).map((t) => [76.4 + 1.4 * smooth01((x - 256) / 12) * (1 - t), 11.6 + (zt - 11.6) * t]), 0.8)) }; }) }));
  for (const [x, z] of [[216, 12.3], [230, 12.3], [246, 12.3], [259, 12.3]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.4), z], [0, s, 0], 0.5, 0.2);
  return M;
}

// ---------- rear wing ----------
const REAR = {
  y: 36.6,
  mats: { wing: "paintwhite", plate: "paintwhite", inner: "carbon2", under: "carbon", beam: "carbon" },
  elements: [
    [(y) => [-151.4, 86 + 0.8 * (y / 36.6) ** 3], () => [-176, 90.6], 0.13],
    [() => [-173.6, 92.4], () => [-190.4, 101.6], 0.1],
  ],
  separators: [], separator: [[-168, 90], [-174.6, 92.6], [-178, 95.6], [-177, 96.4], [-170, 93.4]],
  beam: [[-172, 41.4], [-194, 47]].map((p) => () => p),
  plate: [[-149.6, 73.4], [-149.6, 102.4], [-150.6, 103.4], [-190, 103.4], [-192, 97.5], [-197, 94.7], [-206, 93.2], [-215, 93], [-215, 36.4], [-191, 36.4], [-184, 41], [-172, 52], [-160, 60.4], [-153.7, 63.8], [-150.4, 68]],
  bolts: [[-153, 87], [-157, 88], [-170, 90], [-180, 97], [-196, 42], [-180, 46]],
};
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  const Y0 = REAR.y;
  // The yellow line along the slot and five curved gills in each endplate.
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "paintfluo", name: "rearWing.lip", label: "rwflap", points: range(-Y0, Y0, 6.1).map((y) => [-173.4, r3(y), 92.8]), r: 0.7 });
  for (const s of [1, -1]) for (const [mat, out] of [["void", 1.16], ["void", -0.16]]) {
    for (let i = 0; i < 5; i++) M.parts.push({ kind: "tube", piece: "rearWing", mat, name: "rearWing.gill", label: "rwendplate", points: range(0, 1, 0.125).map((t) => { const x = -153.6 - 3.2 * i - (19 - 2.2 * i) * t, z = 101.2 - 1.1 * i - (9.4 - 1.7 * i) * Math.sin((t * Math.PI) / 2) ** 0.9 + 0; return [r3(x), r3(s * (Y0 + out)), r3(z)]; }), r: 0.3 });
  }
  return M;
}

// ---------- floor and double diffuser ----------
const FLOOR = {
  plank: 130,
  step: [[50, 0], [50, 58], [44, 66], [20, 68.6], [-112, 68.6], [-120, 60], [-122, 50], [-155, 50], [-155, 0]],
  ref: [[130, 0], [130, 9], [118, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[130, 9], [118, 15.4], [60, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top].
  channels: [[-16, 16, -140, -190, 22], [16.4, 50, -155, -190, 22]],
  fences: [[16.4, -140, -190, 9, 22], [28, -156, -190, 9, 22], [39, -156, -190, 9.4, 22], [49.6, -155, -190, 9.6, 22.4]],
};
export function floorDetails(CAR, M = model()) {
  floor2004(CAR, FLOOR, M);
  // The second deck: a shorter roof over the first, fed through openings the rules' wording left between the floor's
  // two planes, and open at the back round the crash structure.
  const roof = (y0, y1, z1) => { const line = range(-150, -186, -4).map((x) => { const t = (-150 - x) / 36; return [x, 22.4 + (z1 - 22.4) * t ** 1.2]; }); return ccw([...line, ...[...line].reverse().map(([x, z]) => [x, z + 0.7])]).map((p) => p.map(r3)); };
  M.shape("chassis", "carbon", YF, roof(-30, 30, 31.4), -30, 30, { bevel: 0.1, name: "chassis.deck", label: "deck" });
  for (const y of [-30, -12, 12, 30]) M.shape("chassis", "carbon2", YF, ccw([[-152, 21], [-186, 22.6], [-188, 31.8], [-152, 24]]), y - 0.35, y + 0.35, { bevel: 0.1, name: "chassis.deckfence", label: "deck" });
  // The Gurney along the main exit.
  for (const s of [1, -1]) M.box("chassis", "carbon2", [-190.6, Math.min(s * 30.6, s * 50), 22], [-190.1, Math.max(s * 30.6, s * 50), 23.4], { r: 0.05, name: "chassis.gurney", label: "diffuser" });
  return M;
}

// The sidepods' own page: the pods with their radiators, vanes and black shells, and the turning vanes under the tub.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge|keel|tubfin/.test(name) ? "bargeboard" : /shell|tailpipe/.test(name) ? "chimney" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|keel|tubfin|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
