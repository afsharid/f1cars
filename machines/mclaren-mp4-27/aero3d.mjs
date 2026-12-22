// The MP4-27's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within the
// rules: the 2009 front wing, 1,800 mm wide, its middle 500 mm neutral; a rear wing 750 mm wide and 950 mm high whose flap
// the driver may open (the drag reduction system); a diffuser from the rear axle back, cut to 125 mm in 2011,
// with no second deck. The wings' sections, the floor's underside, the diffuser's inner channels and the inside of the DRS
// actuator were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; nose tip at x = 292, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, board, both, ccw, pair, r3, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

const SILVER = "silver", RED = "paintred";

// ---------- front wing ----------
// A dark main plane, then two red flaps from the nose's pylons outwards whose inner ends curl down to the neutral middle.
const FRONT = {
  span: 85.6,
  lead: curve([[0, 279.6], [40, 279.6], [86, 278.6]]), zl: curve([[0, 11.2], [26, 11], [50, 9.8], [86, 9.4]]),
  cut1: curve([[0, 261], [25, 261.4], [34, 264], [86, 264]]), z1: curve([[0, 12.4], [25, 12.4], [40, 12.4], [86, 12.2]]),
  cut2: curve([[25, 258], [31, 253], [42, 249], [86, 248]]), z2: curve([[25, 14], [31, 17.2], [42, 19.6], [86, 20]]),
  trail: curve([[25, 254.6], [29, 245], [35, 239], [50, 238.6], [62, 237.6], [77, 233.4], [86, 232]]), zt: curve([[25, 15.4], [29, 21.6], [35, 25.6], [50, 26.4], [86, 26.8]]),
};
export function frontWing(CAR, M = model()) {
  const v = Math.abs, { span, lead, zl, cut1, z1, cut2, z2, trail, zt } = FRONT;
  wing(M, "frontWing", "carbon", "frontWing.main", -span, span, 1.6, (y) => between([lead(v(y)), zl(v(y))], [cut1(v(y)), z1(v(y))], 0.12, 0.03), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.lip", label: "fwmain", points: range(-span, span, 4).map((y) => [r3(lead(v(y)) - 0.1), r3(y), r3(zl(v(y)) - 0.4)]), r: 0.5 });
  for (const s of [1, -1]) {
    const flap = (name, label, y0, p, q) => wing(M, "frontWing", RED, name, s * y0, s * span, 1.4, (y) => between(p(v(y)), q(v(y)), 0.07, 0.07), label, "carbon");
    flap("frontWing.flap", "fwflap", 26, (y) => [cut1(y) - 1.2, z1(y) + 1.3], (y) => [cut2(y), z2(y)]);
    flap("frontWing.flap2", "fwflap2", 26.6, (y) => [cut2(y) - 1.2, z2(y) + 1.2], (y) => [trail(y), zt(y)]);
    for (const [x, z] of [[(y) => cut1(y) + 0.3, (y) => z1(y) + 0.5], [(y) => cut2(y) + 0.3, (y) => z2(y) + 0.4]]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.slot", label: "fwflap", points: range(28, 84, 4).map((y) => [r3(x(y)), r3(s * y), r3(z(y))]), r: 0.5 });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", label: "gurney", points: range(36, 84, 4).map((y) => [r3(trail(y)), r3(s * y), r3(zt(y) + 0.4)]), r: 0.26 });
    for (const y of [36, 60, 72]) for (const [x, z] of [[cut1(y), z1(y)], [cut2(y), z2(y)]]) M.shape("frontWing", "alu", YF, ccw([[x + 1.6, z + 0.2], [x - 2, z + 1.4], [x - 2.2, z + 2.4], [x + 1.4, z + 1.2]]), s * y - 0.14, s * y + 0.14, { name: "frontWing.bracket", label: "adjuster" });
    // The flap's adjuster: a dark, leaf-shaped shroud over the slot with its screw.
    M.parts.push(...[1].map(() => ({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.adjuster", label: "adjuster", F: XF, caps: ["carbon2", "carbon2"], stations: range(238, 256, 1).map((x) => { const t = (x - 238) / 18, k = Math.sin(Math.PI * Math.min(0.97, Math.max(0.06, t))) ** 0.6, z = 27.4 - 9.6 * t; return { s: r3(x), poly: roundPoly(superSection({ a: 1.3 * k, zb: z - 1, zt: z + 2.6 * k, nTop: 2, nBot: 3, N: 24 }).map(([y, q]) => [y + s * 46, q])) }; }) })));
    M.lathe("frontWing", "alu", { o: [243, s * 46, 26.4], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, [[0, 0.1], [0, 0.8], [1.2, 0.8], [1.4, 0.5], [1.4, 0.1]], { name: "frontWing.adjuster", label: "adjuster" });
    // The nose's long pylons: dark blades with bright leading edges that lean back and widen into the nose.
    const py = (z) => s * curve([[11, 16.6], [26, 16], [37, 15], [44, 13.6]])(z), x0 = curve([[11, 256], [23, 254.6], [33, 250.6], [40, 247], [44, 245]]), x1 = curve([[11, 277], [23, 275], [33, 272], [40, 270], [44, 270]]);
    // Bright outside, bare carbon inside and at the foot.
    for (const [name, mat, off, from, to] of [["pylon", SILVER, 0.4, 19, 41.6], ["pylonin", "carbon2", -0.4, 10.6, 41.6], ["pylonfoot", "carbon2", 0.4, 10.6, 19]]) M.parts.push({ kind: "sweep", piece: "frontWing", mat, name: `frontWing.${name}`, label: "pylon", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: [mat, mat], stations: range(from, to, 1.4).map((z) => ({ s: r3(z), poly: roundPoly(superSection({ a: (x1(z) - x0(z)) / 2, zb: -0.45, zt: 0.45, nTop: 3, nBot: 3, N: 24 }).map(([u, w]) => [u + (x0(z) + x1(z)) / 2, py(z) + s * off + w])) })) });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: SILVER, name: "frontWing.pylonedge", label: "pylon", points: range(12, 40, 2).map((z) => [r3(x1(z) - 0.5), r3(py(z)), r3(z)]), r: 0.78 });
    for (const [x, y] of [[270, 30], [270, 44], [270, 58], [270, 74]]) M.bolt("frontWing", [x, s * y, zl(y) + 1.7], [0, 0, 1], 0.4, 0.15);
  }
  // Endplate: a bright front plate with three upright slits, a bare carbon rear part, and a rolled carbon footplate.
  const top = curve([[227, 24], [231, 28.4], [246, 29.4], [262, 30.4], [272, 30], [279, 27], [283.5, 20]]), plan = curve([[227, 89], [236, 87.6], [250, 86.4], [283.5, 85.6]]);
  const plate = (mat, name, from, to, out, z0 = 9) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label: "endplate", F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const y = plan(x) + out, h = top(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((t) => [y, z0 + (h - z0) * t]), 0.8)) }; }) }));
  plate("carbon", "frontWing.endplaterear", 227, 244.4, 0);
  plate(SILVER, "frontWing.endplate", 243.4, 283.5, 0.3);
  // The slits: each a dark opening behind a bright, outward-turned lip.
  for (const [x, h] of [[274.4, 21.6], [265.4, 23], [256.4, 23.4]]) {
    const y = plan(x) + 0.74;
    M.parts.push(...pair({ kind: "shape", piece: "frontWing", mat: "void", name: "frontWing.slit", label: "endplate", F: YF, outline: ccw([[x - 1.1, 11.4], [x + 1.1, 11.4], [x + 0.6, h], [x - 1.1, h + 0.5]]), s0: y - 0.1, s1: y + 0.1, bevel: 0.05 }));
    M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: SILVER, name: "frontWing.slitlip", label: "endplate", F: XF, caps: [SILVER, SILVER], stations: range(x - 6.6, x - 0.9, 0.95).map((q) => { const t = (q - x + 6.6) / 5.7; return { s: r3(q), poly: roundPoly(sheet([[y + 1.5 * t * t, 11.4], [y + 1.7 * t * t, (11.4 + h) / 2], [y + 1.3 * t * t, h]], 0.35)) }; }) }));
  }
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon", name: "frontWing.footplate", label: "footplate", F: XF, caps: ["carbon", "carbon"], stations: range(227, 283, 1.4).map((x) => { const y = plan(x) - 0.4, o = 90; return { s: r3(x), poly: roundPoly(sheet([[y, 10.6], [y + (o - y) * 0.4, 11], [y + (o - y) * 0.8, 10.2], [o, 8.2], [o - 0.2, 7.2]], 0.6)) }; }) }));
  M.parts.push(...pair({ kind: "shape", piece: "frontWing", mat: "carbon", name: "frontWing.skid", label: "footplate", F: XF, outline: ccw([[84.6, 7.4], [89.8, 7.4], [89.8, 8.1], [84.6, 8.1]]), s0: 230, s1: 282, bevel: 0.1 }).slice(0, 1).flatMap((p) => [p, { ...p, outline: ccw(p.outline.map(([y, z]) => [-y, z])) }]));
  for (const [x, z] of [[230, 13], [238, 13], [250, 27], [278, 13]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + (x > 246 ? 0.7 : 0.4)), z], [0, s, 0], 0.5, 0.2);
  // The stacked winglets over the main plane: a bright outer stack against the endplate, and an arched inner one.
  const casc = (y0, y1, x0, z0, x1, z1, droop = 0, out = 0) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: SILVER, name: "frontWing.cascade", label: "vane", F: YF, caps: [SILVER, SILVER], stations: range(y0, y1, (y1 - y0) / 14).map((y) => { const t = (y - y0) / (y1 - y0), d = droop * (1 - t) ** 2, e = out * (1 - t); return { s: r3(y), poly: roundPoly(ccw(sheet([[x0 - e, z0 - d], [(x0 + x1) / 2 + 1 - e, z0 - d + 0.3 * (z1 - z0)], [x1 + 1.6 - e, z0 - d + 0.76 * (z1 - z0)], [x1 - e, z1 - d]], 0.7))) }; }) }));
  casc(61, 85.6, 277, 21, 265, 25);
  casc(61, 85.6, 266.4, 25.4, 252, 30.4);
  casc(67, 85.6, 279, 16, 270, 18.6);
  casc(35, 60, 273, 21.6, 256, 28, 4.4, 3);
  M.parts.push(...pair({ ...board("frontWing", "carbon2", "frontWing.fence", [[278, 10.6], [262, 11.6], [250, 26], [250, 31], [262, 29.4], [272, 25.6], [278, 21]], 60.6, 0.6), label: "vane" }));
  M.parts.push(...both({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.archedge", label: "vane", points: range(35, 60, 2.5).map((y) => { const t = (y - 35) / 25; return [r3(273.4 - 3 * (1 - t)), y, r3(21.5 - 4.4 * (1 - t) ** 2)]; }), r: 0.55 }));
  M.parts.push(...both({ kind: "tube", piece: "frontWing", mat: "steel", name: "frontWing.archstay", label: "vane", points: [[268, 37, 10.6], [268, 37, 19.6]], r: 0.35 }));
  M.parts.push(...pair({ ...board("frontWing", "carbon2", "frontWing.archtip", [[270, 16], [262, 18], [250, 23], [247, 27.6], [256, 26.6], [266, 21.6]], 35, 0.5), label: "vane" }));
  return M;
}

// ---------- rear wing ----------
const REAR = {
  y: 36.6,
  mats: { wing: RED, plate: SILVER, inner: "carbon", under: "carbon", beam: "carbon" },
  elements: [
    [(y) => [-153, 85.6 + 1.2 * (y / 36.6) ** 4], () => [-178.4, 92.2], 0.13],
    [() => [-176.2, 94], () => [-191, 104], 0.1],
  ],
  separators: [], separator: [[-168, 90], [-174.6, 92.6], [-178, 95.6], [-177, 96.4], [-170, 93.4]],
  beam: [[-176, 42.6], [-196, 47.6]].map((p) => () => p),
  plate: [[-152, 79.8], [-152, 102.6], [-152.8, 103.4], [-189.7, 103.4], [-190.6, 102.4], [-189, 98], [-187.4, 94.4], [-188, 92.4], [-190.6, 91.6], [-200, 95], [-215.4, 100.3], [-216.2, 99.6], [-216.2, 15.6], [-203.6, 15.6], [-202, 27], [-196.4, 40], [-187, 52], [-179, 59], [-172, 62.6], [-167, 66], [-160.4, 70.6], [-155, 75.4]],
  bolts: [[-157, 84], [-160, 84.6], [-166, 86], [-181, 98], [-200, 42], [-186, 56], [-208, 20], [-208, 28]],
};
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  const Y0 = REAR.y;
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "black", name: "rearWing.slot", label: "rwflap", points: range(-Y0, Y0, 6.1).map((y) => [-176.6, r3(y), 93]), r: 0.6 });
  // Five long gills, open from each endplate's front edge back: the red wing shows through them.
  for (const s of [1, -1]) for (const out of [1.12, -0.16]) for (let i = 0; i < 5; i++) {
    const points = range(0, 1, 0.125).map((t) => [r3(-152.2 - (32 - 2.4 * i) * t), r3(s * (Y0 + out)), r3(101.6 - 2.5 * i - 1.6 * t * t)]);
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points, r: 0.5 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: RED, name: "rearWing.gill", label: "rwendplate", points: points.map(([x, y, z]) => [x, r3(y + Math.sign(out) * s * 0.18), r3(z - 0.2)]), r: 0.42 });
  }
  // DRS: the actuator stands on the main plane in a slim dark fairing and turns the flap about its rear edge.
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon2", name: "rearWing.drs", label: "drs", F: XF, caps: ["carbon2", "carbon2"], stations: range(-189, -160, 1.45).map((x) => { const t = (x + 189) / 29, w = 1.7 * Math.sin(Math.PI * Math.min(1, Math.max(0.03, 1.02 - t))) ** 0.5 + 0.3, base = x < -177 ? 94.4 + (-177 - x) * 0.66 : 86.2 + (-153 - x) * 0.24, h = 4.4 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.05, 1 - t * 0.94))) ** 0.6; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: base - 0.6, zt: base + h, nTop: 2.4, nBot: 5, N: 28 })) }; }) });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "steel", name: "rearWing.drsrod", label: "drs", points: [[-172, 0, 94.6], [-182, 0, 101.6]], r: 0.5 });
  for (const s of [1, -1]) M.cyl("rearWing", "alu", { o: [-188.4, s * (Y0 - 0.2), 102.8], a: [0, -s, 0], u: [1, 0, 0], v: [0, 0, 1] }, 0, 1.2, 0.9, { name: "rearWing.drspivot", label: "drs" });
  // The small winglet over the crash structure, between two upright plates that stand on the beam wing.
  M.parts.push(...pair({ ...board("rearWing", "carbon2", "rearWing.monkeyplate", [[-184, 45], [-191, 46.6], [-200, 49.6], [-208, 57], [-209, 69], [-197, 68], [-191, 58]], 9, 0.6), label: "beam" }));
  wing(M, "rearWing", "carbon2", "rearWing.monkeyseat", -9, 9, 1.5, () => between([-195, 62], [-208, 67.4], 0.1, 0.1), "beam", "carbon2");
  return M;
}

// ---------- floor and diffuser ----------
const FLOOR = {
  plank: 150,
  step: [[77, 0], [77, 60], [73, 67], [58, 69], [-112, 69], [-120, 60], [-122, 50], [-155, 50], [-155, 0]],
  ref: [[151, 0], [150, 11.2], [138, 15.6], [80, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[151, 10], [138, 15.6], [80, 22], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top].
  channels: [[-16, 16, -150, -190, 16.4], [16.4, 50, -155, -190, 16.4]],
  fences: [[16.4, -150, -190, 8, 16.8], [28, -156, -190, 8, 16.8], [39, -156, -190, 8.4, 16.8], [49.6, -155, -190, 8.4, 17.6]],
};
export function floorDetails(CAR, M = model()) {
  floor2004(CAR, FLOOR, M);
  // The Gurney along the exit, and the strip that turns the floor's edge up ahead of each rear tyre.
  for (const s of [1, -1]) {
    M.box("chassis", "carbon2", [-190.6, Math.min(s * 17, s * 50), 16.6], [-190.1, Math.max(s * 17, s * 50), 18], { r: 0.05, name: "chassis.gurney", label: "diffuser" });
    M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon", name: "chassis.edgestrip", label: "floor", F: XF, caps: ["carbon", "carbon"], stations: range(-114, -84, 1.5).map((x) => { const h = 3 * Math.sin((Math.PI * (x + 114.6)) / 31.2) ** 0.6; return { s: r3(x), poly: roundPoly(ccw(sheet([[58, 10.6], [59, 10.8 + 0.5 * h], [59.4, 11 + h]], 0.5).map(([y, z]) => [s * y, z]))) }; }) });
  }
  return M;
}

// The sidepods' own page: the pods with their radiators, vanes and exhaust shrouds, and the boards under the tub.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge|turningvane|boardstay/.test(name) ? "bargeboard" : /exhaust|tailpipe/.test(name) ? "chimney" : /vane/.test(name) ? "winglet" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|turningvane|boardstay|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
