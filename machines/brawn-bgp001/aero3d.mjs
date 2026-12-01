// The BGP 001's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow
// photographs of the car; exact profiles and settings were never published. The 2009 rules set their size: a
// front wing 1,800 mm wide and lower, with a flap the driver can adjust; a rear wing 750 mm wide and 950 mm high;
// a diffuser behind the rear axle at most 175 mm high; no chimneys, flip-ups or other small bodywork appendages.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; nose tip and front wing leading edge at
// x = 273.5, rear axle at x = -155.
import { X, Y, Z, frame, frameAlong, model, rounded } from "../../scripts/lib/model3d.mjs";
import { aerofoil, ccw, curve, plate, range } from "./sculpt.mjs";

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
  wing(M, "frontWing", "paintwhite", "frontWing.main", -span, span, 2, (y) => ({ le: T - 1, chord: 30 - 3 * spoon(y, 1), z: 11.6 + UP - spoon(y, 3.2), thickness: 0.085, incidence: 4 + spoon(y, 5) }), "fwmain");
  // Two flaps outboard of the nose; the upper one is the flap the driver could adjust from the cockpit (new for
  // 2009). Each ends in a Gurney strip.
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
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "paintfluo", name: "frontWing.vane", F: YF, A: vane, B: vane, s0: vy, s1: vy + 0.8, label: "vane" });
    for (const x of [T - 36, T - 46]) {
      const y = side * (span - 0.4);
      M.box("frontWing", "alu", [x - 1.2, Math.min(y, y - side * 2.5), 17], [x + 1.2, Math.max(y, y - side * 2.5), 23], { r: 0.3, name: "frontWing.adjuster", label: "adjuster" });
      M.bolt("frontWing", [x, y - side * 2.5, 20], [0, -side, 0], 0.7, 0.4);
    }
  }
  // Two pylons from the underside of the nose down to the main plane.
  for (const side of [1, -1]) {
    const pylon = [[T - 11, 12.6], [T - 23, 11.6], [T - 23, 19.6], [T - 11, 19.4]];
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
  el("rearWing.main", -163.5 + BX, 22, 63.8 + DZ, 8, "paintwhite", "rwmain");
  el("rearWing.flap", -177.5 + BX, 15, 72.3 + DZ, 34, "paintblack", "rwflap");
  gurney(M, "rearWing", "rearWing.gurney", -span + 1, span - 1, -189.8 + BX, 80.4 + DZ, 1.2);
  // Beam wing low down, split by the central pylon.
  for (const [a, b] of [[-span, -1.4], [1.4, span]]) el("rearWing.beam", -175 + BX, 11, 41.5, 4, "carbon", "beam", a, b);
  // Endplates, a footplate, and bolts along the main plane joint. After photographs of the car (the rear view
  // at the 2009 German GP, in the gallery): plain flat white plates whose lower front corner is cut away in a
  // long concave curve over the rear tyre, with a short diagonal row of small slits near the top front corner
  // (not the 2005-08 cars' big horizontal louvres at the top rear, which the earlier model carried).
  const top = curve([[-194.5 + BX, 97.8], [-184.5 + BX, 99], [-175 + BX, 97.3], [-169 + BX, 92.8]]);
  const F0 = -168 + BX;
  const R0 = -194.5 + BX;
  const outline = (() => {
    const pts = [[R0, 38], [R0, 97.8]];
    for (let i = 1; i < 18; i++) {
      const x = R0 + ((F0 - R0) * i) / 18;
      pts.push([x, top(x)]);
    }
    pts.push([F0, 86.8], [F0, 66], [F0 - 1.2, 58], [F0 - 3.5, 51], [F0 - 7, 45], [F0 - 11.5, 40.5], [F0 - 15, 38]);
    return ccw(pts.map(([x, z]) => [r3(x), r3(z)]));
  })();
  const slots = [0, 1, 2, 3, 4, 5].map((i) => {
    const x = F0 - 3.2 - i * 1.7;
    const z = 85.5 - i * 1.6;
    return rounded([[x - 0.35, z], [x + 0.35, z], [x + 0.35, z + 3.2], [x - 0.35, z + 3.2]], 0.3, 2).reverse();
  });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.4;
    M.shape("rearWing", "paintwhite", YF, outline, s0, s0 + 1.4, { holes: slots, bevel: 0.25, name: "rearWing.endplate", label: "rwendplate" });
    M.box("rearWing", "carbon2", [-194.5 + BX, side > 0 ? span - 0.5 : -span - 1.9, 37.4], [-168 + BX, side > 0 ? span + 1.9 : -span + 0.5, 38.2], { r: 0.4, name: "rearWing.footplate", label: "rwendplate" });
    for (const x of [-172.5, -178.5, -184.5, -190]) M.bolt("rearWing", [x + BX, side * (span + 1.4), 65.3 + DZ], [0, side, 0], 0.6, 0.3);
  }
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
  // Diffuser ramp with five channels between fences: 2009 rules, from the rear axle line, at most 175 mm above
  // the reference plane. The double diffuser's upper deck is on the crash structure (the gearbox's model).
  const ramp = [[-155, 4], [-155, 6], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop - 2]];
  M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "chassis.diffuser", F: YF, A: ramp, B: ramp, s0: -40, s1: 40, label: "diffuser" });
  for (const y of [-40, -24, -8, 8, 24, 40]) {
    const fence = [[-155, 6], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop + 2.5], [-159, 9]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.fence", F: YF, A: fence, B: fence, s0: y - 0.5, s1: y + 0.5, label: "diffuser" });
  }
  return M;
}
