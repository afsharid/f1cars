// The RB16B's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow
// photographs of the car; exact profiles and settings were never published. The 2017 rules, kept to 2021, set their size: a front
// wing 1,800 mm wide, its tips swept back; a rear wing 950 mm wide with its top 800 mm above the reference plane,
// lower and wider than before, with no beam wing below it (banned since 2014) and the drag reduction system (DRS)
// opening its flap; a diffuser 175 mm high that starts 175 mm ahead of the rear axle; a floor up to 1,600 mm wide.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; nose tip and front wing leading edge at
// x = 332, rear axle at x = -155.
import { X, Y, Z, frame, frameAlong, model, rounded } from "../../scripts/lib/model3d.mjs";
import { aerofoil, curve, plate, range } from "./sculpt.mjs";

const XF = frame([0, 0, 0], X, Y, Z);
const YF = frame([0, 0, 0], Y, X, Z);
const r3 = (v) => Math.round(v * 1000) / 1000;
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const roundPoly = (poly) => poly.map(([u, v]) => [r3(u), r3(v)]);

// A spanwise sweep of aerofoil sections, y from y0 to y1, `at(y)` giving each section's parameters.
function wing(M, piece, mat, name, y0, y1, step, at, label) {
  const ys = range(y0, y1, step);
  M.parts.push({ kind: "sweep", piece, mat, name, F: YF, caps: [mat, mat], stations: ys.map((y) => ({ s: r3(y), poly: roundPoly(aerofoil(at(y))) })), ...(label ? { label } : {}) });
}
// A Gurney strip: a thin plate standing on a trailing edge along the span.
function gurney(M, piece, name, y0, y1, x, z, h = 0.9, label = "gurney") {
  M.box(piece, "carbon2", [x - 0.18, Math.min(y0, y1), z], [x + 0.18, Math.max(y0, y1), z + h], { r: 0.05, name, label });
}

// ---------- front wing ----------
export function frontWing(CAR, M = model()) {
  // 1,800 mm wide, its endplates in front of the front tyres; the outer part of every element swept back.
  const span = CAR.frontSpan;
  const T0 = CAR.noseTip;
  const sweep = (y) => CAR.frontSweep * smooth((Math.abs(y) - 30) / (span - 30));
  const UP = -0.6;
  const spoon = (y, lift) => {
    const t = Math.min(1, Math.max(0, (Math.abs(y) - 12) / (span - 12)));
    return lift * (t * t * (3 - 2 * t));
  };
  // Five elements, the most the 2019 rules allowed (a main plane and four flaps), simpler than the 2017-18 wings:
  // the flaps run almost the full width, stepping up toward the endplate, the last ending in a Gurney strip
  // (after photographs of the car). The main plane: the rules' neutral section across the middle 500 mm, then
  // sweeping down into a low spoon outboard.
  const els = [
    { name: "frontWing.main", mat: "carbon", label: "fwmain", y0: 0, le: 1, chord: 26, z: 11.6, sz: 3.2, inc: 4, si: 5, t: 0.085 },
    { name: "frontWing.flap", mat: "matteblue", label: "fwflap", y0: 22, le: 21, chord: 12, z: 12.6, sz: 2.2, inc: 12, si: 8 },
    { name: "frontWing.flap2", mat: "mattered", label: "fwflap2", y0: 24, le: 30, chord: 10, z: 15.4, sz: 1.6, inc: 22, si: 8 },
    { name: "frontWing.flap3", mat: "matteblue", label: "fwflap2", y0: 26, le: 37.5, chord: 9, z: 18.4, sz: 1.0, inc: 32, si: 8 },
    { name: "frontWing.flap4", mat: "mattered", label: "fwflap2", y0: 28, le: 44.5, chord: 8, z: 21.6, sz: 0.6, inc: 42, si: 8 },
  ];
  const section = (e, y) => ({ le: T0 - sweep(y) - e.le, chord: e.chord, z: e.z + UP - spoon(y, e.sz), thickness: e.t ?? 0.07, incidence: e.inc + spoon(y, e.si) });
  for (const e of els) {
    if (!e.y0) wing(M, "frontWing", e.mat, e.name, -span, span, 2, (y) => section(e, y), e.label);
    else for (const side of [1, -1]) wing(M, "frontWing", e.mat, e.name, side * e.y0, side * span, 2, (y) => section(e, y), e.label);
  }
  // The Gurney strip follows the last flap's trailing edge as it sweeps back, in short straight lengths.
  const last = els[els.length - 1];
  for (const side of [1, -1])
    for (const y of range(last.y0, span - 1, 4).slice(0, -1)) {
      const q = section(last, y + 2);
      const inc = (q.incidence * Math.PI) / 180;
      const x = q.le - q.chord * Math.cos(inc);
      const z = q.z + q.chord * Math.sin(inc);
      gurney(M, "frontWing", "frontWing.gurney", side * y, side * Math.min(y + 4, span - 1), x, z - 0.2, 1.1);
    }
  // The endplates and their fittings stand at the swept tips.
  const T = T0 - CAR.frontSweep;
  // Endplates: thin, tall at the back, a curved top falling to the nose; a footplate turned out at the foot,
  // a strake under the wing inside, and the flap adjuster brackets with their bolts.
  const top = curve([[T - 51, 26], [T - 40, 28], [T - 24, 26], [T - 10, 20], [T - 1, 14]]);
  const outline = plate({ front: T - 0.5, rear: T - 52, zb: 6, top, rearTop: 24, frontTop: 11 });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.2;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "matteblue", name: "frontWing.endplate", F: YF, A: outline, B: outline, s0, s1: s0 + 1.2, label: "endplate" });
    M.box("frontWing", "carbon2", [T - 50, side > 0 ? span - 4 : -span, 6], [T - 0.5, side > 0 ? span : -span + 4, 6.8], { r: 0.4, name: "frontWing.footplate", label: "footplate" });
    // The 2019 rules cleared the endplate's inner face of turning vanes and cascades; what is left is a strake under
    // the main plane, inside the endplate (after photographs of the car).
    const vane = plate({ front: T - 3, rear: T - 34, zb: 4.8, top: curve([[T - 34, 7.4], [T - 18, 7.2], [T - 3, 7.6]]), rearTop: 7.4, frontTop: 6.4 });
    const vy = side > 0 ? span - 9 : -span + 9 - 0.8;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "matteblue", name: "frontWing.vane", F: YF, A: vane, B: vane, s0: vy, s1: vy + 0.8, label: "vane" });
    for (const x of [T - 36, T - 46]) {
      const y = side * (span - 0.4);
      M.box("frontWing", "alu", [x - 1.2, Math.min(y, y - side * 2.5), 17], [x + 1.2, Math.max(y, y - side * 2.5), 23], { r: 0.3, name: "frontWing.adjuster", label: "adjuster" });
      M.bolt("frontWing", [x, y - side * 2.5, 20], [0, -side, 0], 0.7, 0.4);
    }
  }
  // Two pylons from the underside of the nose down to the main plane.
  for (const side of [1, -1]) {
    // Short, since the low nose sits just above the wing.
    const pylon = [[T0 - 11, 12.6], [T0 - 23, 11.6], [T0 - 23, 15.6], [T0 - 11, 15.2]];
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "carbon", name: "frontWing.pylon", F: YF, A: pylon, B: pylon, s0: side * 7 - 0.6, s1: side * 7 + 0.6, label: "pylon" });
  }
  return M;
}

// ---------- rear wing ----------
export function rearWing(CAR, M = model()) {
  // 950 mm wide over the endplates, the endplates ending at x = -234.5; its top 800 mm above the reference plane.
  const span = CAR.rearSpan;
  const DZ = 16 + CAR.rearWingDrop;
  const el = (name, le, chord, z, incidence, mat, label, y0 = -span, y1 = span) =>
    wing(M, "rearWing", mat, name, y0, y1, 2.5, () => ({ le, chord, z, thickness: 0.1, incidence, camber: 0.05 }), label);
  const BX = -CAR.rearWingBack;
  el("rearWing.main", -163.5 + BX, 22, 63.8 + DZ, 8, "matteblue", "rwmain");
  el("rearWing.flap", -177.5 + BX, 15, 72.3 + DZ, 34, "matteblue", "rwflap");
  gurney(M, "rearWing", "rearWing.gurney", -span + 1, span - 1, -189.8 + BX, 80.4 + DZ, 1.2);
  // No beam wing: the 2014 rules banned it.
  // Endplates with five louvre slots near the top rear, a footplate, and bolts along the main plane joint.
  const top = curve([[-194.5 + BX, 81.8 + DZ], [-184.5 + BX, 83 + DZ], [-175 + BX, 81.3 + DZ], [-169 + BX, 76.8 + DZ]]);
  const outline = plate({ front: -168 + BX, rear: -194.5 + BX, zb: 38, top, rearTop: 81.8 + DZ, frontTop: 70.8 + DZ });
  // Louvres near the top rear corner, after photographs of the car.
  const slots = [0, 1, 2, 3, 4].map((i) => rounded([[-192 + BX, 60.8 + DZ + i * 3.4], [-180.5 + BX, 60.8 + DZ + i * 3.4], [-180.5 + BX, 62.4 + DZ + i * 3.4], [-192 + BX, 62.4 + DZ + i * 3.4]], 0.7, 3).reverse());
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.4;
    M.shape("rearWing", "matteblue", YF, outline, s0, s0 + 1.4, { holes: slots, bevel: 0.25, name: "rearWing.endplate", label: "rwendplate" });
    M.box("rearWing", "carbon2", [-194.5 + BX, side > 0 ? span - 0.5 : -span - 1.9, 37.4], [-168 + BX, side > 0 ? span + 1.9 : -span + 0.5, 38.2], { r: 0.4, name: "rearWing.footplate", label: "rwendplate" });
    for (const x of [-172.5, -178.5, -184.5, -190]) M.bolt("rearWing", [x + BX, side * (span + 1.4), 65.3 + DZ], [0, side, 0], 0.6, 0.3);
  }
  // DRS (new in 2011): an actuator in a fairing between the main plane and the flap, which the driver opens to
  // shed drag on the straights in the zones the rules allow.
  M.box("rearWing", "carbon", [-181 + BX, -1.4, 66.2 + DZ], [-173 + BX, 1.4, 72.5 + DZ], { r: 0.6, name: "rearWing.drs", label: "drs" });
  M.cyl("rearWing", "steel", frameAlong([-178 + BX, 0, 72.5 + DZ], Z), 0, 1.2, 0.35, { name: "rearWing.drsrod", label: "drs" });
  // Two pylons from the gearbox to the main plane, either side of the tailpipe (their form: representative).
  for (const side of [1, -1]) M.shape("rearWing", "carbon", YF, rounded([[-176, 34.94], [-186, 33], [-185 + BX, 63.09 + DZ], [-173 + BX, 64.09 + DZ]], 0.8, 3), side > 0 ? 3.8 : -5, side > 0 ? 5 : -3.8, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
  return M;
}

// ---------- sidepods: radiator cores ----------
export function sidepodDetails(CAR, M = model()) {
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    // Radiator core just inside the mouth: a dark matrix of thin fins.
    for (let i = 0; i < 9; i++) {
      const y = side * (45 + i * 2.2);
      M.box(piece, "black", [CAR.podFront - 4.5, Math.min(y, y + side * 0.25), 11], [CAR.podFront - 1.5, Math.max(y, y + side * 0.25), 36], { r: 0.05, name: `${piece}.fin`, label: "radiator" });
    }
    for (let k = 0; k < 6; k++) M.box(piece, "steel", [CAR.podFront - 4.4, side > 0 ? 44 : -64, 12.5 + k * 4], [CAR.podFront - 1.6, side > 0 ? 64 : -44, 12.8 + k * 4], { r: 0.05, name: `${piece}.tube`, label: "radiator" });
    // No chimneys or flip-ups, as under the rules since 2009.
  }
  return M;
}

// ---------- floor and diffuser ----------
export function floorDetails(CAR, M = model()) {
  const F = frame([0, 0, 0], Z, X, Y);
  // Stepped floor: a wide outer plane and a raised central step under the tub.
  const FH = CAR.floorHalf - 2;
  const D0 = CAR.diffuserStart;
  // 2021 rules: the floor's edge ahead of each rear tyre cut in diagonally, 100 mm inboard at the tyre.
  const cut = CAR.floorCut2021 ? 10 : 0;
  M.shape("chassis", "carbon2", F, rounded([[CAR.floorFront, -FH], [CAR.floorFront, FH], [-80, FH], [-100, FH - cut], [-100, 46], [D0, 46], [D0, -46], [-100, -46], [-100, -FH + cut], [-80, -FH]], 3, 4), 4, 6, { bevel: 0.3, name: "chassis.floor", label: "floor" });
  // Plank under the centre with titanium skid blocks set into it.
  M.box("chassis", "gold", [-60, -10, 3], [80, 10, 4], { r: 0.6, name: "chassis.plank", label: "plank" });
  for (const x of [-40, 10, 60]) M.box("chassis", "ti", [x - 3, -6, 2.6], [x + 3, 6, 3], { r: 0.4, name: "chassis.skid", label: "plank" });
  // Diffuser ramp with five channels between fences (2017 rules): from 175 mm ahead of the rear axle, up to
  // 175 mm above the reference plane.
  const ramp = [[D0, 4], [D0, 6], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop - 2]];
  M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "chassis.diffuser", F: YF, A: ramp, B: ramp, s0: -40, s1: 40, label: "diffuser" });
  for (const y of [-40, -24, -8, 8, 24, 40]) {
    const fence = [[D0, 6], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop + 2.5], [D0 - 4, 9]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.fence", F: YF, A: fence, B: fence, s0: y - 0.5, s1: y + 0.5, label: "diffuser" });
  }
  return M;
}
