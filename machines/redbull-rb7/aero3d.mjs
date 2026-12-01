// The RB7's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow
// photographs of the car; exact profiles and settings were never published. The rules set their size: the 2009
// front wing (1,800 mm wide) and rear wing (750 mm wide, 950 mm high), with the 2011 drag reduction system (DRS)
// opening the rear flap; a diffuser behind the rear axle cut to 125 mm in 2011, with no second deck; no chimneys
// or flip-ups. Car coordinates: 10 mm units, x forward, y to the left side, z up; nose tip and front wing leading
// edge at x = 282, rear axle at x = -155.
import { X, Y, Z, frame, frameAlong, model, rounded } from "../../scripts/lib/model3d.mjs";
import { aerofoil, curve, plate, range } from "./sculpt.mjs";

const XF = frame([0, 0, 0], X, Y, Z);
const YF = frame([0, 0, 0], Y, X, Z);
const r3 = (v) => Math.round(v * 1000) / 1000;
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
  // 1,800 mm wide, so its endplates stand just outboard of the front tyres; lower than the 2004-08 wings.
  const span = CAR.frontSpan;
  const T = CAR.noseTip;
  const UP = -0.6;
  const spoon = (y, lift) => {
    const t = Math.min(1, Math.max(0, (Math.abs(y) - 12) / (span - 12)));
    return lift * (t * t * (3 - 2 * t));
  };
  // Main plane: the rules' neutral section across the middle 500 mm, then sweeping down into a low spoon
  // outboard (after photographs of the car).
  wing(M, "frontWing", "mattenavy", "frontWing.main", -span, span, 2, (y) => ({ le: T - 1, chord: 30 - 3 * spoon(y, 1), z: 11.6 + UP - spoon(y, 3.2), thickness: 0.085, incidence: 4 + spoon(y, 5) }), "fwmain");
  // Two flaps outboard of the nose, each ending in a Gurney strip.
  for (const side of [1, -1]) {
    wing(M, "frontWing", "mattenavy", "frontWing.flap", side * 26, side * span, 2, (y) => ({ le: T - 25, chord: 19, z: 13.4 + UP - spoon(y, 2.2), thickness: 0.07, incidence: 16 + spoon(y, 8) }), "fwflap");
    wing(M, "frontWing", "mattenavy", "frontWing.flap2", side * 34, side * span, 2, (y) => ({ le: T - 39, chord: 12, z: 18.5 + UP - spoon(y, 1.2), thickness: 0.07, incidence: 30 + spoon(y, 8) }), "fwflap2");
    gurney(M, "frontWing", "frontWing.gurney", side * 34, side * (span - 1), T - 50.2, 24.8 + UP + 1.2);
  }
  // The cascades, after photographs of the car (the museum car in the gallery): a two-tier stack of short
  // winglets over the outboard main plane, ahead of the flaps and inboard of each endplate, each tier carried
  // between two vertical fences. Sizes estimated from the photographs.
  for (const side of [1, -1]) {
    const y0 = side * (span - 25);
    const y1 = side * (span - 9);
    wing(M, "frontWing", "mattenavy", "frontWing.cascade", Math.min(y0, y1), Math.max(y0, y1), 2, () => ({ le: T - 9, chord: 9, z: 19.5, thickness: 0.09, incidence: 14, camber: 0.06 }), "fwflap2");
    wing(M, "frontWing", "mattenavy", "frontWing.cascade", Math.min(y0, y1) + (side > 0 ? 5 : 0), Math.max(y0, y1) - (side > 0 ? 0 : 5), 2, () => ({ le: T - 15, chord: 8, z: 24.5, thickness: 0.09, incidence: 20, camber: 0.06 }), "fwflap2");
    const fence = plate({ front: T - 7, rear: T - 26, zb: 9, top: curve([[T - 26, 27.5], [T - 16, 27.5], [T - 7, 22]]), rearTop: 26.5, frontTop: 20 });
    for (const fy of [side * (span - 25), side * (span - 17)]) M.parts.push({ kind: "loft", piece: "frontWing", mat: "mattenavy", name: "frontWing.fence", F: YF, A: fence, B: fence, s0: fy - 0.35, s1: fy + 0.35, label: "vane" });
  }
  // Endplates: thin, tall at the back, a curved top falling to the nose; a footplate turned out at the foot,
  // a small turning vane inside, and the flap adjuster brackets with their bolts.
  const top = curve([[T - 51, 26], [T - 40, 28], [T - 24, 26], [T - 10, 20], [T - 1, 14]]);
  const outline = plate({ front: T - 0.5, rear: T - 52, zb: 6, top, rearTop: 24, frontTop: 11 });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.2;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "mattenavy", name: "frontWing.endplate", F: YF, A: outline, B: outline, s0, s1: s0 + 1.2, label: "endplate" });
    M.box("frontWing", "carbon2", [T - 50, side > 0 ? span - 4 : -span, 6], [T - 0.5, side > 0 ? span : -span + 4, 6.8], { r: 0.4, name: "frontWing.footplate", label: "footplate" });
    const vane = plate({ front: T - 6, rear: T - 30, zb: 8, top: curve([[T - 30, 17], [T - 18, 19], [T - 6, 15]]), rearTop: 16, frontTop: 13 });
    const vy = side > 0 ? span - 9 : -span + 9 - 0.8;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "paintred", name: "frontWing.vane", F: YF, A: vane, B: vane, s0: vy, s1: vy + 0.8, label: "vane" });
    for (const x of [T - 36, T - 46]) {
      const y = side * (span - 0.4);
      M.box("frontWing", "alu", [x - 1.2, Math.min(y, y - side * 2.5), 17], [x + 1.2, Math.max(y, y - side * 2.5), 23], { r: 0.3, name: "frontWing.adjuster", label: "adjuster" });
      M.bolt("frontWing", [x, y - side * 2.5, 20], [0, -side, 0], 0.7, 0.4);
    }
  }
  // Two pylons from the underside of the nose down to the main plane.
  for (const side of [1, -1]) {
    // Long, since the RB7's nose stands high above the wing.
    const pylon = [[T - 11, 12.6], [T - 23, 11.6], [T - 23, 32.8], [T - 11, 34.2]];
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "carbon", name: "frontWing.pylon", F: YF, A: pylon, B: pylon, s0: side * 7 - 0.6, s1: side * 7 + 0.6, label: "pylon" });
  }
  return M;
}

// ---------- rear wing ----------
export function rearWing(CAR, M = model()) {
  // 2009 rules: 750 mm wide over the endplates and 950 mm high, so narrow and tall; the endplates end at
  // x = -194.5.
  const span = CAR.rearSpan;
  const DZ = 16;
  const el = (name, le, chord, z, incidence, mat, label, y0 = -span, y1 = span) =>
    wing(M, "rearWing", mat, name, y0, y1, 2.5, () => ({ le, chord, z, thickness: 0.1, incidence, camber: 0.05 }), label);
  const BX = -CAR.rearWingBack;
  el("rearWing.main", -163.5 + BX, 22, 63.8 + DZ, 8, "mattenavy", "rwmain");
  el("rearWing.flap", -177.5 + BX, 15, 72.3 + DZ, 34, "paintblack", "rwflap");
  gurney(M, "rearWing", "rearWing.gurney", -span + 1, span - 1, -189.8 + BX, 80.4 + DZ, 1.2);
  // Beam wing low down, split by the central pylon.
  for (const [a, b] of [[-span, -1.4], [1.4, span]]) el("rearWing.beam", -175 + BX, 11, 41.5, 4, "carbon", "beam", a, b);
  // Endplates with five louvre slots near the top rear, a footplate, and bolts along the main plane joint.
  const top = curve([[-194.5 + BX, 97.8], [-184.5 + BX, 99], [-175 + BX, 97.3], [-169 + BX, 92.8]]);
  const outline = plate({ front: -168 + BX, rear: -194.5 + BX, zb: 38, top, rearTop: 97.8, frontTop: 86.8 });
  // Louvres near the top rear corner, after photographs of the car.
  const slots = [0, 1, 2, 3, 4].map((i) => rounded([[-192 + BX, 76.8 + i * 3.4], [-180.5 + BX, 76.8 + i * 3.4], [-180.5 + BX, 78.4 + i * 3.4], [-192 + BX, 78.4 + i * 3.4]], 0.7, 3).reverse());
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.4;
    M.shape("rearWing", "mattenavy", YF, outline, s0, s0 + 1.4, { holes: slots, bevel: 0.25, name: "rearWing.endplate", label: "rwendplate" });
    M.box("rearWing", "carbon2", [-194.5 + BX, side > 0 ? span - 0.5 : -span - 1.9, 37.4], [-168 + BX, side > 0 ? span + 1.9 : -span + 0.5, 38.2], { r: 0.4, name: "rearWing.footplate", label: "rwendplate" });
    for (const x of [-172.5, -178.5, -184.5, -190]) M.bolt("rearWing", [x + BX, side * (span + 1.4), 65.3 + DZ], [0, side, 0], 0.6, 0.3);
  }
  // DRS (new in 2011): an actuator in a fairing between the main plane and the flap, which the driver opens to
  // shed drag on the straights in the zones the rules allow.
  M.box("rearWing", "carbon", [-191, -1.4, 82.2], [-183, 1.4, 88.5], { r: 0.6, name: "rearWing.drs", label: "drs" });
  M.cyl("rearWing", "steel", frameAlong([-188, 0, 88.5], Z), 0, 1.2, 0.35, { name: "rearWing.drsrod", label: "drs" });
  // Central pylon from the gearbox to the main plane.
  M.shape("rearWing", "carbon", YF, rounded([[-173, 35.53], [-183, 33.58], [-185 + BX, 63.09 + DZ], [-173 + BX, 64.09 + DZ]], 0.8, 3), -1.2, 1.2, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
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
    // No chimneys or flip-ups: the 2009 rules removed such small bodywork appendages.
  }
  return M;
}

// ---------- floor and diffuser ----------
export function floorDetails(CAR, M = model()) {
  const F = frame([0, 0, 0], Z, X, Y);
  // Stepped floor: a wide outer plane and a raised central step under the tub.
  M.shape("chassis", "carbon2", F, rounded([[96, -70], [96, 70], [-100, 70], [-100, 46], [-155, 46], [-155, -46], [-100, -46], [-100, -70]], 3, 4), 4, 6, { bevel: 0.3, name: "chassis.floor", label: "floor" });
  // Plank under the centre with titanium skid blocks set into it.
  M.box("chassis", "gold", [-60, -10, 3], [80, 10, 4], { r: 0.6, name: "chassis.plank", label: "plank" });
  for (const x of [-40, 10, 60]) M.box("chassis", "ti", [x - 3, -6, 2.6], [x + 3, 6, 3], { r: 0.4, name: "chassis.skid", label: "plank" });
  // Diffuser ramp with five channels between fences: from the rear axle line, at most 125 mm above the
  // reference plane (2011 rules). The exhausts end on the floor just ahead of it, by the rear tyres, and blow its
  // flanks (the tailpipes are the engine's).
  const ramp = [[-155, 4], [-155, 6], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop - 2]];
  M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "chassis.diffuser", F: YF, A: ramp, B: ramp, s0: -40, s1: 40, label: "diffuser" });
  for (const y of [-40, -24, -8, 8, 24, 40]) {
    const fence = [[-155, 6], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop + 2.5], [-159, 9]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.fence", F: YF, A: fence, B: fence, s0: y - 0.5, s1: y + 0.5, label: "diffuser" });
  }
  return M;
}
