// The 2004-08 cars' wings and floor in detail, for each car's 3D view and its parts' own pages. The rules' figures and
// the builders are shared; every outline that sets one car apart comes from its own aero3d.mjs.
// The rules' planes: the reference plane (the plank's top) stands 45 mm over the ground here, the step plane, the
// sidepods' floor, 50 mm above it; the plank is 300 mm wide and begins 330 mm behind the front axle.
import { X, Y, Z, frame, model, rounded } from "./model3d.mjs";
import { XF, YF, aerofoil, both, ccw, curve, pair, r3, range, roundPoly, sheet } from "./body2004.mjs";

export { curve, range };
export const REF = 4.5;
export const STEP = 9.5;

// A spanwise sweep of aerofoil sections; `at(y)` gives each its parameters, `under` the colour of its lower skin.
export function wing(M, piece, mat, name, y0, y1, step, at, label, under) {
  const ys = range(y0, y1, step);
  M.parts.push({ kind: "sweep", piece, mat, name, F: YF, caps: [mat, mat], ...(under ? { paint: under } : {}), stations: ys.map((y) => { const poly = roundPoly(aerofoil(at(y))); return { s: r3(y), poly, ...(under ? { paint: poly.map((_, i) => (i > 0 && i < poly.length / 2 ? 1 : 0)) } : {}) }; }), ...(label ? { label } : {}) });
}
// An aerofoil set by its leading and trailing edge points in the (x, z) plane.
export const between = ([x0, z0], [x1, z1], thickness, camber) => ({ le: x0, chord: Math.hypot(x0 - x1, z1 - z0), z: z0, incidence: (Math.atan2(z1 - z0, x0 - x1) * 180) / Math.PI, thickness, camber });

// ---------- front wing ----------
// S: span (the wing's tip, inside the endplate), plate y, lead/le etc. as functions of |y|, colours.
export function frontWing2004(CAR, S, M = model()) {
  const v = Math.abs;
  const { mats, span } = S;
  wing(M, "frontWing", mats.main, "frontWing.main", -span, span, 1.6, (y) => between([S.lead(v(y)), S.zl(v(y))], [S.cut1(v(y)), S.z1(v(y))], 0.1, 0.05), "fwmain", mats.under);
  if (mats.lip) M.parts.push({ kind: "tube", piece: "frontWing", mat: mats.lip, name: "frontWing.lip", points: range(-span, span, 2.4).map((y) => [r3(S.lead(v(y)) - 0.3), r3(y), r3(S.zl(v(y)) + 0.1)]), r: 0.75, label: "fwmain" });
  for (const side of [1, -1]) {
    const i = side * (S.inner ?? 0);
    const o = side * span;
    // Two flaps parted at cut2, or one that runs to the trailing edge.
    const flaps = S.cut2 ? [["frontWing.flap", "fwflap", S.cut1, S.z1, S.cut2, S.z2, mats.flap], ["frontWing.flap2", "fwflap2", S.cut2, S.z2, S.trail, S.zt, mats.flap2 ?? mats.flap]] : [["frontWing.flap", "fwflap", S.cut1, S.z1, S.trail, S.zt, mats.flap]];
    for (const [name, label, x0, z0, x1, z1, mat] of flaps) wing(M, "frontWing", mat, name, i, o, 1.6, (y) => between([x0(v(y)) - 1.1, z0(v(y)) + 1.1], [x1(v(y)), z1(v(y))], 0.08, 0.06), label, mats.under);
    // An element of its own above them, from the nose's flank to the endplate, and the bare metal along the leading edges.
    if (S.upper) wing(M, "frontWing", mats.flap, "frontWing.upper", side * S.upper.inner, o, 1.6, (y) => between([S.upper.lead(v(y)), S.upper.zl(v(y))], [S.upper.trail(v(y)), S.upper.zt(v(y))], 0.06, 0.04), "fwflap2", mats.under);
    if (mats.edge) for (const [from, x, z] of [[S.inner ?? 0, (y) => S.cut1(y) - 1.1, (y) => S.z1(y) + 1.1], ...(S.upper ? [[S.upper.inner, S.upper.lead, S.upper.zl]] : [])]) M.parts.push({ kind: "tube", piece: "frontWing", mat: mats.edge, name: "frontWing.edge", points: range(from, span, 2.4).map((y) => [r3(x(y) - 0.2), r3(side * y), r3(z(y) + 0.1)]), r: 0.5, label: "fwflap" });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", points: range((S.inner ?? 0) + 0.4, span - 0.6, 3).map((y) => [r3(S.trail(y)), r3(side * y), r3(S.zt(y) + 0.45)]), r: 0.2, label: "gurney" });
    // Slot-gap separators and the flap's adjuster.
    for (const y of S.brackets) for (const [x, z] of [[S.cut1(y), S.z1(y)], ...(S.cut2 ? [[S.cut2(y), S.z2(y)]] : [])]) M.shape("frontWing", "alu", YF, ccw([[x + 1.6, z - 0.2], [x - 2, z + 0.8], [x - 2.2, z + 1.7], [x + 1.4, z + 0.6]]), side * y - 0.14, side * y + 0.14, { name: "frontWing.bracket", label: "adjuster" });
    M.lathe("frontWing", "alu", frame([S.adjuster[0], side * S.adjuster[1], S.adjuster[2]], [0.55, 0, 0.835], Y, [-0.835, 0, 0.55]), [[-1.6, 0.42], [0.6, 0.42], [0.7, 0.7], [1.6, 0.7], [1.7, 0.1]], { name: "frontWing.adjuster", label: "adjuster" });
    // The nose's pylons.
    if (S.pylon) M.parts.push({ kind: "shape", piece: "frontWing", mat: mats.pylon, name: "frontWing.pylon", F: YF, outline: ccw(S.pylon.outline).map((p) => p.map(r3)), s0: r3(side * S.pylon.y - 0.55), s1: r3(side * S.pylon.y + 0.55), bevel: 0.25, label: "pylon" });
  }
  // Endplate: the upright plate, its foot, and the skins folded over its top (each a list of [x, line of [y, z]]).
  M.parts.push(...pair({ kind: "shape", piece: "frontWing", mat: mats.plate, name: "frontWing.endplate", F: YF, outline: ccw(S.plate.outline).map((p) => p.map(r3)), s0: S.plate.y - 0.45, s1: S.plate.y + 0.45, bevel: 0.2, label: "endplate" }));
  for (const fold of S.folds) M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: fold.mat ?? mats.plate, name: fold.name ?? "frontWing.fold", F: XF, caps: [fold.mat ?? mats.plate, fold.mat ?? mats.plate], label: fold.label ?? "endplate", stations: range(fold.x[0], fold.x[1], 1).map((x) => ({ s: r3(x), poly: roundPoly(sheet(fold.line(x), fold.t ?? 0.7)) })) }));
  for (const [x, z] of S.bolts ?? []) for (const side of [1, -1]) M.bolt("frontWing", [x, side * (S.plate.y + 0.45), z], [0, side, 0], 0.6, 0.25);
  return M;
}

// ---------- rear wing ----------
export function rearWing2004(CAR, S, M = model()) {
  const { mats, y: Y0 } = S;
  const el = (name, p, q, mat, label, camber = 0.08, thickness = 0.09) => wing(M, "rearWing", mat, name, -Y0, Y0, 2.5, (y) => between(p(Math.abs(y)), q(Math.abs(y)), thickness, camber), label, mats.under);
  S.elements.forEach(([p, q, camber], i) => el(i === S.elements.length - 1 ? "rearWing.flap" : i ? `rearWing.main${i + 1}` : "rearWing.main", p, q, mats.wing, i === S.elements.length - 1 ? "rwflap" : "rwmain", camber));
  const [p0] = S.elements[0];
  if (mats.lip) M.parts.push({ kind: "tube", piece: "rearWing", mat: mats.lip, name: "rearWing.lip", points: range(-Y0, Y0, 5).map((y) => { const [x, z] = p0(Math.abs(y)); return [r3(x - 0.25), r3(y), r3(z)]; }), r: 0.8, label: "rwmain" });
  const [, qt] = S.elements[S.elements.length - 1];
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "carbon2", name: "rearWing.gurney", points: range(-Y0 + 0.5, Y0 - 0.5, 5).map((y) => { const [x, z] = qt(Math.abs(y)); return [r3(x), r3(y), r3(z + 0.4)]; }), r: 0.25, label: "gurney" });
  // Slot-gap separators on the span.
  for (const y of S.separators) M.shape("rearWing", mats.wing, YF, ccw(S.separator).map((p) => p.map(r3)), y - 0.2, y + 0.2, { bevel: 0.06, name: "rearWing.separator", label: "rwflap" });
  // The lower wing across the gearbox (banned from 2014).
  if (S.beam) for (const [a, b] of [[-Y0, -1.2], [1.2, Y0]]) wing(M, "rearWing", mats.beam ?? "carbon2", "rearWing.beam", a, b, 2.5, (y) => between(S.beam[0](Math.abs(y)), S.beam[1](Math.abs(y)), 0.12, 0.08), "beam");
  // Endplates: painted outside, bare carbon inside, louvred if the car's were.
  const holes = (S.louvres ?? []).map(([x0, x1, z, h]) => rounded([[x0, z], [x1, z], [x1, z + h], [x0, z + h]], h * 0.45, 3).reverse());
  M.parts.push(...pair({ kind: "shape", piece: "rearWing", mat: mats.plate, name: "rearWing.endplate", F: YF, outline: ccw(S.plate).map((p) => p.map(r3)), s0: Y0 + 0.5, s1: Y0 + 1.1, bevel: 0.2, label: "rwendplate", ...(holes.length ? { holes } : {}) }));
  M.parts.push(...pair({ kind: "shape", piece: "rearWing", mat: mats.inner ?? "carbon2", name: "rearWing.endplatein", F: YF, outline: ccw(S.plate).map((p) => p.map(r3)), s0: Y0 - 0.1, s1: Y0 + 0.5, bevel: 0.1, label: "rwendplate", ...(holes.length ? { holes } : {}) }));
  for (const [x, z] of S.bolts) for (const side of [1, -1]) M.bolt("rearWing", [x, side * (Y0 + 1.1), z], [0, side, 0], 0.7, 0.3);
  if (S.pylon) M.shape("rearWing", "carbon", YF, ccw(S.pylon), -0.8, 0.8, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
  return M;
}

// ---------- floor and diffuser ----------
export function floor2004(CAR, S, M = model()) {
  const F = frame([0, 0, 0], Z, X, Y);
  const mirror = (half) => ccw([...half, ...[...half].reverse().map(([x, y]) => [x, -y])]);
  // The step plane under the sidepods, a narrow pale edge strip along it, then the reference plane and its side walls.
  M.shape("chassis", "carbon2", F, mirror(S.step), STEP, STEP + 0.9, { bevel: 0.25, name: "chassis.floor", label: "floor" });
  M.shape("chassis", "carbon", F, mirror(S.ref), REF, REF + 0.9, { bevel: 0.25, name: "chassis.refplane", label: "floor" });
  for (const side of [1, -1]) M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "chassis.stepwall", F: XF, caps: ["carbon2", "carbon2"], label: "floor", stations: range(-152, S.ref[0][0] - 6, 6).map((x) => { const y = S.refY(x); const poly = [[y - 0.8, REF + 0.4], [y, REF + 0.4], [y, STEP + 0.5], [y - 0.8, STEP + 0.5]]; return { s: r3(x), poly: roundPoly(side > 0 ? poly : poly.map(([a, b]) => [-a, b]).reverse()) }; }) });
  // The plank, 300 mm wide and 10 mm thick, with titanium skids round its holes.
  const front = S.plank ?? 117;
  M.shape("chassis", "gold", F, mirror([[front, 0], [front, 11], [front - 4, 15], [-155, 15], [-155, 0]]), REF - 1, REF, { bevel: 0.15, name: "chassis.plank", label: "plank" });
  for (const x of [96, 40, -20, -90, -140]) for (const y of [-7, 7]) M.lathe("chassis", "ti", frame([x, y, REF - 1.12], Z, X, Y), [[0, 0.1], [0, 2.4], [0.5, 2.4]], { name: "chassis.skid", label: "plank" });
  // Diffuser: a central channel and two outer ones, their roofs climbing from the rear axle, parted by fences.
  // The central roof starts right on the reference plane, so that nothing shows between them from behind.
  for (const [y0, y1, x0, x1, z1] of S.channels) {
    const z0 = y0 < 0 ? REF + 0.9 : STEP * 0.75;
    const roof = range(x0, x1, 4).map((x) => { const t = (x0 - x) / (x0 - x1); return [x, z0 + (z1 - z0) * t ** 1.35]; });
    const skin = [...roof, ...[...roof].reverse().map(([x, z]) => [x, z + 0.7])];
    for (const side of y0 < 0 ? [1] : [1, -1]) M.shape("chassis", "carbon", YF, ccw(skin).map((p) => p.map(r3)), side > 0 ? y0 : -y1, side > 0 ? y1 : -y0, { bevel: 0.1, name: "chassis.diffuser", label: "diffuser" });
  }
  for (const [y, x0, x1, z0, z1] of S.fences) for (const side of [1, -1]) M.shape("chassis", "carbon2", YF, ccw([[x0, REF + 0.6], [x1, z0], [x1 - 0.6, z1], [x1 + 8, z1 + 0.4], [x0, STEP + 1]]), side * y - 0.3, side * y + 0.3, { bevel: 0.1, name: "chassis.fence", label: "diffuser" });
  return M;
}
