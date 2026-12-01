// The SF16-H's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow
// photographs of the car; exact profiles and settings were never published. The rules set their size: the 2014
// front wing (1,650 mm wide, cut from 1,800 mm) and a 750 mm wide rear wing with no beam wing below it (banned in
// 2014), the drag reduction system (DRS) opening the rear flap; a diffuser behind the rear axle at most 125 mm
// high. Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing leading edge at x = 331
// (CAR.wingLE), the short nose's tip at x = 300, rear axle at x = -155.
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
  // 1,650 mm wide, so its endplates stand in front of the front tyres.
  const span = CAR.frontSpan;
  const T = CAR.wingLE ?? CAR.noseTip;
  const UP = -0.6;
  const spoon = (y, lift) => {
    const t = Math.min(1, Math.max(0, (Math.abs(y) - 12) / (span - 12)));
    return lift * (t * t * (3 - 2 * t));
  };
  // Main plane: the rules' neutral section across the middle 500 mm, then sweeping down into a low spoon
  // outboard (after photographs of the car); Ferrari red, as on the car.
  wing(M, "frontWing", "paintred", "frontWing.main", -span, span, 2, (y) => ({ le: T - 1, chord: 30 - 3 * spoon(y, 1), z: 11.6 + UP - spoon(y, 3.2), thickness: 0.085, incidence: 4 + spoon(y, 5) }), "fwmain");
  // Two flaps outboard of the nose, each ending in a Gurney strip; white over the red main plane, as in the
  // photographs of the car.
  for (const side of [1, -1]) {
    wing(M, "frontWing", "paintwhite", "frontWing.flap", side * 26, side * span, 2, (y) => ({ le: T - 25, chord: 19, z: 13.4 + UP - spoon(y, 2.2), thickness: 0.07, incidence: 16 + spoon(y, 8) }), "fwflap");
    wing(M, "frontWing", "paintwhite", "frontWing.flap2", side * 34, side * span, 2, (y) => ({ le: T - 39, chord: 12, z: 18.5 + UP - spoon(y, 1.2), thickness: 0.07, incidence: 30 + spoon(y, 8) }), "fwflap2");
    gurney(M, "frontWing", "frontWing.gurney", side * 34, side * (span - 1), T - 50.2, 24.8 + UP + 1.2);
  }
  // Endplates: thin, tall at the back, a curved top falling to the nose; a footplate turned out at the foot,
  // a small turning vane inside, and the flap adjuster brackets with their bolts.
  const top = curve([[T - 51, 26], [T - 40, 28], [T - 24, 26], [T - 10, 20], [T - 1, 14]]);
  const outline = plate({ front: T - 0.5, rear: T - 52, zb: 6, top, rearTop: 24, frontTop: 11 });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.2;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "paintwhite", name: "frontWing.endplate", F: YF, A: outline, B: outline, s0, s1: s0 + 1.2, label: "endplate" });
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
  // Cascades: a pair of short raised elements over the outer main plane, just inside each endplate, held by a
  // small fence at their inner end (the 2014-16 wings all carried them; after the photographs of the car).
  for (const side of [1, -1]) {
    const y0 = side * (span - 21);
    const y1 = side * (span - 1.5);
    wing(M, "frontWing", "paintwhite", "frontWing.cascade", y0, y1, 2, () => ({ le: T - 7, chord: 11, z: 20.5 + UP, thickness: 0.08, incidence: 18 }), "fwflap2");
    wing(M, "frontWing", "paintred", "frontWing.cascade", y0, y1, 2, () => ({ le: T - 19, chord: 9, z: 24 + UP, thickness: 0.08, incidence: 30 }), "fwflap2");
    const fence = plate({ front: T - 5, rear: T - 30, zb: 10, top: curve([[T - 30, 29], [T - 18, 27], [T - 5, 22]]), rearTop: 29, frontTop: 21 });
    const fy = side > 0 ? span - 21.6 : -span + 21;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "paintwhite", name: "frontWing.cascadefence", F: YF, A: fence, B: fence, s0: fy, s1: fy + 0.6, label: "fwflap2" });
  }
  // Two pylons from the underside of the nose down to the main plane.
  for (const side of [1, -1]) {
    // Short, since the SF16-H's low nose tip sits just above the wing.
    // They lean forward from the short nose's tip (x = CAR.noseTip) down onto the main plane's centre section.
    const N = CAR.noseTip;
    const pylon = [[T - 18, 12.6], [T - 29, 11.6], [N - 10, 15.6], [N - 1, 15.2]];
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "carbon", name: "frontWing.pylon", F: YF, A: pylon, B: pylon, s0: side * (CAR.pylonY ?? 7) - 0.6, s1: side * (CAR.pylonY ?? 7) + 0.6, label: "pylon" });
  }
  return M;
}

// ---------- rear wing ----------
export function rearWing(CAR, M = model()) {
  // 750 mm wide over the endplates, the endplates ending at x = -204.5 (about 500 mm behind the rear axle, after
  // the side photograph).
  const span = CAR.rearSpan;
  const DZ = 16;
  const el = (name, le, chord, z, incidence, mat, label, y0 = -span, y1 = span) =>
    wing(M, "rearWing", mat, name, y0, y1, 2.5, () => ({ le, chord, z, thickness: 0.1, incidence, camber: 0.05 }), label);
  const BX = -CAR.rearWingBack;
  el("rearWing.main", -163.5 + BX, 22, 63.8 + DZ, 8, "paintred", "rwmain");
  el("rearWing.flap", -177.5 + BX, 15, 72.3 + DZ, 34, "paintwhite", "rwflap");
  gurney(M, "rearWing", "rearWing.gurney", -span + 1, span - 1, -189.8 + BX, 80.4 + DZ, 1.2);
  // No beam wing: the 2014 rules banned it.
  // Endplates with five louvre slots near the top rear, a footplate, and bolts along the main plane joint.
  const top = curve([[-194.5 + BX, 97.8], [-184.5 + BX, 99], [-175 + BX, 97.3], [-169 + BX, 92.8]]);
  const outline = plate({ front: -168 + BX, rear: -194.5 + BX, zb: 38, top, rearTop: 97.8, frontTop: 86.8 });
  // Louvres near the top rear corner, after photographs of the car.
  const slots = [0, 1, 2, 3, 4].map((i) => rounded([[-192 + BX, 76.8 + i * 3.4], [-180.5 + BX, 76.8 + i * 3.4], [-180.5 + BX, 78.4 + i * 3.4], [-192 + BX, 78.4 + i * 3.4]], 0.7, 3).reverse());
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.4;
    M.shape("rearWing", "paintred", YF, outline, s0, s0 + 1.4, { holes: slots, bevel: 0.25, name: "rearWing.endplate", label: "rwendplate" });
    M.box("rearWing", "carbon2", [-194.5 + BX, side > 0 ? span - 0.5 : -span - 1.9, 37.4], [-168 + BX, side > 0 ? span + 1.9 : -span + 0.5, 38.2], { r: 0.4, name: "rearWing.footplate", label: "rwendplate" });
    for (const x of [-172.5, -178.5, -184.5, -190]) M.bolt("rearWing", [x + BX, side * (span + 1.4), 65.3 + DZ], [0, side, 0], 0.6, 0.3);
  }
  // DRS (new in 2011): an actuator in a fairing between the main plane and the flap, which the driver opens to
  // shed drag on the straights in the zones the rules allow.
  M.box("rearWing", "carbon", [-181 + BX, -1.4, 82.2], [-173 + BX, 1.4, 88.5], { r: 0.6, name: "rearWing.drs", label: "drs" });
  M.cyl("rearWing", "steel", frameAlong([-178 + BX, 0, 88.5], Z), 0, 1.2, 0.35, { name: "rearWing.drsrod", label: "drs" });
  // Two pylons from the gearbox to the main plane, either side of the tailpipe (their form: representative).
  for (const side of [1, -1]) M.shape("rearWing", "carbon", YF, rounded([[-176, 34.94], [-186, 33], [-185 + BX, 63.09 + DZ], [-173 + BX, 64.09 + DZ]], 0.8, 3), side > 0 ? 3.8 : -5, side > 0 ? 5 : -3.8, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
  // The "monkey seat": a small two-element winglet carried on the pylons just above the tailpipe, which the
  // exhaust's flow helps to work (the rules left a narrow box free on the centre line). The SF16-H ran one at most
  // races of 2016 (after photographs of the car; its exact size is representative).
  for (const [le, chord, z, inc] of [[-180.5, 11, 66, 8], [-190.5, 7, 68.6, 28]]) el("rearWing.monkeyseat", le, chord, z, inc, "carbon", "rwpylon", -11, 11);
  return M;
}

// ---------- sidepods: radiator cores ----------
export function sidepodDetails(CAR, M = model()) {
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    // Radiator core just inside the mouth: a dark matrix of thin fins.
    for (let i = 0; i < 9; i++) {
      const y = side * (45 + i * 2.2);
      M.box(piece, "black", [CAR.podFront - 4.5, Math.min(y, y + side * 0.25), 11], [CAR.podFront - 1.5, Math.max(y, y + side * 0.25), 46], { r: 0.05, name: `${piece}.fin`, label: "radiator" });
    }
    for (let k = 0; k < 8; k++) M.box(piece, "steel", [CAR.podFront - 4.4, side > 0 ? 44 : -64, 12.5 + k * 4.4], [CAR.podFront - 1.6, side > 0 ? 64 : -44, 12.8 + k * 4.4], { r: 0.05, name: `${piece}.tube`, label: "radiator" });
    // No chimneys or flip-ups, as under the rules since 2009.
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
  // reference plane. Since 2014 the single tailpipe points up at the rear wing, not down at the diffuser.
  const ramp = [[-155, 4], [-155, 6], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop - 2]];
  M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "chassis.diffuser", F: YF, A: ramp, B: ramp, s0: -40, s1: 40, label: "diffuser" });
  for (const y of [-40, -24, -8, 8, 24, 40]) {
    const fence = [[-155, 6], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop + 2.5], [-159, 9]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.fence", F: YF, A: fence, B: fence, s0: y - 0.5, s1: y + 0.5, label: "diffuser" });
  }
  return M;
}
