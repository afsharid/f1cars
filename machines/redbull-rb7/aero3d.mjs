// The RB7's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within the
// rules: the 2009 front wing, 1,800 mm wide, its middle 500 mm neutral; a rear wing 750 mm wide and 950 mm high whose flap
// the driver may open (the drag reduction system, new in 2011); a diffuser from the rear axle back, cut to 125 mm in 2011,
// with no second deck. The wings' sections, the floor's underside, the diffuser's inner channels and the inside of the DRS
// actuator were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; nose tip at x = 294, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, board, both, ccw, pair, r3, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

const NAVY = "paintnavy";

// ---------- front wing ----------
// Main plane, then two flaps from the nose's pylons outwards whose inner ends curl down to the neutral middle.
const FRONT = {
  span: 85.6,
  lead: curve([[0, 281], [40, 281], [86, 279.6]]), zl: curve([[0, 11.4], [26, 11.2], [50, 9.8], [86, 9.4]]),
  cut1: curve([[0, 262], [25, 262.4], [34, 266], [86, 266]]), z1: curve([[0, 12.4], [25, 12.4], [40, 12.2], [86, 11.8]]),
  cut2: curve([[25, 258], [31, 252], [42, 246], [86, 245]]), z2: curve([[25, 13.8], [31, 16.4], [42, 19], [86, 19.4]]),
  trail: curve([[25, 254.6], [30, 243], [38, 233], [50, 227], [66, 224], [86, 225]]), zt: curve([[25, 15], [30, 19.6], [38, 24], [50, 26.2], [86, 27]]),
};
export function frontWing(CAR, M = model()) {
  const v = Math.abs, { span, lead, zl, cut1, z1, cut2, z2, trail, zt } = FRONT;
  wing(M, "frontWing", NAVY, "frontWing.main", -span, span, 1.6, (y) => between([lead(v(y)), zl(v(y))], [cut1(v(y)), z1(v(y))], 0.12, 0.03), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.lip", label: "fwmain", points: range(-span, span, 4).map((y) => [r3(lead(v(y)) - 0.1), r3(y), r3(zl(v(y)) - 0.4)]), r: 0.5 });
  for (const s of [1, -1]) {
    const flap = (name, label, y0, p, q) => wing(M, "frontWing", NAVY, name, s * y0, s * span, 1.4, (y) => between(p(v(y)), q(v(y)), 0.07, 0.07), label, "carbon");
    flap("frontWing.flap", "fwflap", 26, (y) => [cut1(y) - 1.2, z1(y) + 1.3], (y) => [cut2(y), z2(y)]);
    flap("frontWing.flap2", "fwflap2", 26.6, (y) => [cut2(y) - 1.2, z2(y) + 1.2], (y) => [trail(y), zt(y)]);
    for (const [x, z] of [[(y) => cut1(y) + 0.3, (y) => z1(y) + 0.5], [(y) => cut2(y) + 0.3, (y) => z2(y) + 0.4]]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.slot", label: "fwflap", points: range(28, 84, 4).map((y) => [r3(x(y)), r3(s * y), r3(z(y))]), r: 0.5 });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", label: "gurney", points: range(36, 84, 4).map((y) => [r3(trail(y)), r3(s * y), r3(zt(y) + 0.4)]), r: 0.26 });
    for (const y of [36, 52, 70]) for (const [x, z] of [[cut1(y), z1(y)], [cut2(y), z2(y)]]) M.shape("frontWing", "alu", YF, ccw([[x + 1.6, z + 0.2], [x - 2, z + 1.4], [x - 2.2, z + 2.4], [x + 1.4, z + 1.2]]), s * y - 0.14, s * y + 0.14, { name: "frontWing.bracket", label: "adjuster" });
    // The flap's adjuster: a curved arm over the slot with its screw.
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.adjuster", label: "adjuster", points: [[230, 46, 26.4], [238, 47, 25.8], [246, 48.4, 22.6], [251, 49, 18.8]].map(([x, y, z]) => [x, s * y, z]), r: 0.7 });
    M.lathe("frontWing", "alu", { o: [230, s * 46, 25.8], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, [[0, 0.1], [0, 1], [1.6, 1], [1.8, 0.6], [1.8, 0.1]], { name: "frontWing.adjuster", label: "adjuster" });
    // The nose's long pylons: thin blades that lean back and widen into the nose.
    M.parts.push({ kind: "sweep", piece: "frontWing", mat: NAVY, name: "frontWing.pylon", label: "pylon", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: [NAVY, NAVY], stations: range(11, 40, 1.45).map((z) => { const t = (z - 11) / 29, x0 = curve([[11, 254], [18, 253], [28, 250.6], [36, 247], [40, 244]])(z), x1 = curve([[11, 271], [18, 269], [28, 266], [34, 268], [40, 270]])(z); return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -0.55, zt: 0.55, nTop: 2.4, nBot: 2.4, N: 24 }).map(([u, w]) => [u + (x0 + x1) / 2, s * (12.4 + 1.4 * t) + w])) }; }) });
    for (const [x, y] of [[272, 30], [272, 44], [272, 58], [272, 74]]) M.bolt("frontWing", [x, s * y, zl(y) + 1.7], [0, 0, 1], 0.4, 0.15);
  }
  // Endplate: an upright plate, a little wider at the rear, on a rolled carbon footplate.
  const top = curve([[227, 28], [236, 29.4], [250, 30.6], [270, 30.4], [280, 29], [283.4, 27]]), plan = curve([[227, 88.6], [236, 87], [250, 86], [283.4, 85.8]]);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: NAVY, name: "frontWing.endplate", label: "endplate", F: XF, caps: [NAVY, NAVY], stations: range(227, 283.4, 1.2).map((x) => { const y = plan(x), h = top(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((t) => [y, 9 + (h - 9) * t]), 0.8)) }; }) }));
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon", name: "frontWing.footplate", label: "footplate", F: XF, caps: ["carbon", "carbon"], stations: range(227, 283, 1.4).map((x) => { const y = plan(x) - 0.4, o = 90; return { s: r3(x), poly: roundPoly(sheet([[y, 10.6], [y + (o - y) * 0.4, 11], [y + (o - y) * 0.8, 10.2], [o, 8.2], [o - 0.2, 7.2]], 0.6)) }; }) }));
  M.parts.push(...pair({ kind: "shape", piece: "frontWing", mat: "carbon", name: "frontWing.skid", label: "footplate", F: XF, outline: ccw([[84.6, 7.4], [89.8, 7.4], [89.8, 8.1], [84.6, 8.1]]), s0: 230, s1: 282, bevel: 0.1 }).slice(0, 1).flatMap((p) => [p, { ...p, outline: ccw(p.outline.map(([y, z]) => [-y, z])) }]));
  for (const [x, z] of [[232, 14], [246, 14], [262, 14], [276, 14]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.4), z], [0, s, 0], 0.5, 0.2);
  // The stacked winglets over the main plane: a tall outer pair between two box plates, and a lower one further in.
  const casc = (y0, y1, x0, z0, x1, z1, droop = 0) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: NAVY, name: "frontWing.cascade", label: "vane", F: YF, caps: [NAVY, NAVY], stations: range(y0, y1, (y1 - y0) / 14).map((y) => { const t = (y - y0) / (y1 - y0), d = droop * (1 - t) ** 2; return { s: r3(y), poly: roundPoly(ccw(sheet([[x0, z0 - d], [(x0 + x1) / 2 + 1, z0 - d + 0.3 * (z1 - z0)], [x1 + 1.6, z0 - d + 0.76 * (z1 - z0)], [x1, z1 - d]], 0.7))) }; }) }));
  casc(58, 78, 276, 17.6, 264, 21.4);
  casc(58, 78, 265.4, 22.4, 253, 28.4);
  casc(65, 78, 280.6, 15.6, 273, 17.2);
  casc(41, 57, 274, 16.4, 262, 20.6, 1.4);
  const boxed = (y, o) => M.parts.push(...pair({ ...board("frontWing", NAVY, "frontWing.fence", o, y, 0.6), label: "vane" }));
  boxed(58, [[279, 15], [276, 14.4], [262, 18], [251, 24.4], [251, 29], [262, 28.4], [272, 24], [279, 18.4]]);
  boxed(78, [[279, 15], [276, 14.4], [262, 18], [251, 24.4], [251, 29], [262, 28.4], [272, 24], [279, 18.4]]);
  boxed(41, [[276, 10.6], [262, 11.6], [260, 21], [264, 21.4], [272, 18.4], [276, 15.4]]);
  boxed(68, [[272, 10.6], [264, 11.6], [264, 19.6], [272, 17.6]]);
  return M;
}

// ---------- rear wing ----------
const REAR = {
  y: 36.6,
  mats: { wing: NAVY, plate: NAVY, inner: NAVY, under: "carbon", beam: "carbon" },
  elements: [
    [(y) => [-151.4, 86.6 + 1.4 * (y / 36.6) ** 4], () => [-177.6, 92.6], 0.13],
    [() => [-175.4, 94.4], () => [-191.6, 104], 0.1],
  ],
  separators: [], separator: [[-168, 90], [-174.6, 92.6], [-178, 95.6], [-177, 96.4], [-170, 93.4]],
  beam: [[-176, 42.6], [-196, 47.6]].map((p) => () => p),
  plate: [[-148.4, 70], [-148.4, 103.6], [-149.4, 104.6], [-186, 104.6], [-189, 101.6], [-196, 100], [-213.4, 99.7], [-214, 15.8], [-203.6, 15.8], [-202, 26], [-196, 38], [-186, 48], [-172, 55.6], [-158, 60], [-151, 64]],
  bolts: [[-153, 88], [-157, 89], [-171, 92], [-181, 98], [-200, 42], [-184, 52], [-208, 20], [-208, 28]],
};
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  const Y0 = REAR.y;
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "black", name: "rearWing.slot", label: "rwflap", points: range(-Y0, Y0, 6.1).map((y) => [-175.8, r3(y), 93.4]), r: 0.6 });
  // Five straight gills near each endplate's top front corner.
  for (const s of [1, -1]) for (const out of [1.16, -0.16]) for (let i = 0; i < 5; i++) M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: range(0, 1, 0.25).map((t) => [r3(-151 - 0.8 * i - (9.4 - 0.8 * i) * t), r3(s * (Y0 + out)), r3(102.6 - 1.7 * i - 1.2 * t * t)]), r: 0.32 });
  // DRS (new in 2011): the actuator stands on the main plane in a slim fairing and turns the flap about its rear edge.
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: NAVY, name: "rearWing.drs", label: "drs", F: XF, caps: [NAVY, NAVY], stations: range(-186, -156, 1.5).map((x) => { const t = (x + 186) / 30, w = 1.9 * Math.sin(Math.PI * Math.min(1, Math.max(0.03, 1.02 - t))) ** 0.5 + 0.3, base = x < -176 ? 94.6 + (-176 - x) * 0.55 : 86.4 + (-151 - x) * 0.22, h = 4.6 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.05, 1 - t * 0.94))) ** 0.6; return { s: r3(x), poly: roundPoly(superSection({ a: w, zb: base - 0.6, zt: base + h, nTop: 2.2, nBot: 5, N: 28 })) }; }) });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "steel", name: "rearWing.drsrod", label: "drs", points: [[-172, 0, 94.6], [-182, 0, 101.6]], r: 0.5 });
  for (const s of [1, -1]) M.cyl("rearWing", "alu", { o: [-189, s * (Y0 - 0.2), 103], a: [0, -s, 0], u: [1, 0, 0], v: [0, 0, 1] }, 0, 1.2, 0.9, { name: "rearWing.drspivot", label: "drs" });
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
  const label = (name) => (/barge|turningvane|boardstay/.test(name) ? "bargeboard" : /exhaust|tailpipe/.test(name) ? "chimney" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|turningvane|boardstay|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
