// The F2004's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow
// photographs of the car; exact profiles and settings were never published. Car coordinates: 10 mm units,
// x forward, y to the left side, z up; nose tip at x = 245, rear axle at x = -155.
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
  // 2004 rules: the front wing may be at most 1,400 mm wide, so its endplates stand ahead of the front tyres.
  const span = 68.8;
  const T = CAR.noseTip;
  const spoon = (y, lift) => {
    const t = Math.min(1, Math.max(0, (Math.abs(y) - 12) / (span - 12)));
    return lift * (t * t * (3 - 2 * t));
  };
  // Main plane: neutral in the middle 24 cm (the rules' flat section), drooping into a spoon outboard. Painted
  // red on top, as in photographs of the car.
  wing(M, "frontWing", "red", "frontWing.main", -span, span, 2, (y) => ({ le: T - 1, chord: 29 - 3 * spoon(y, 1), z: 9.6 + spoon(y, 3.6), thickness: 0.085, incidence: 4 + spoon(y, 5) }), "fwmain");
  // Two flaps, the upper only outboard; each ends in a Gurney strip.
  for (const side of [1, -1]) {
    wing(M, "frontWing", "red", "frontWing.flap", side * 6, side * span, 2, (y) => ({ le: T - 25, chord: 19, z: 14.6 + spoon(y, 3.6), thickness: 0.07, incidence: 16 + spoon(y, 6) }), "fwflap");
    wing(M, "frontWing", "red", "frontWing.flap2", side * 22, side * span, 2, (y) => ({ le: T - 39, chord: 12, z: 20.5 + spoon(y, 3.6), thickness: 0.07, incidence: 28 + spoon(y, 6) }), "fwflap2");
    gurney(M, "frontWing", "frontWing.gurney", side * 22, side * (span - 1), T - 50.2, 26.8 + 1.2);
  }
  // Endplates: thin, tall at the back, a curved top falling to the nose; a footplate turned out at the foot,
  // a small turning vane inside, and the flap adjuster brackets with their bolts.
  const top = curve([[T - 51, 24], [T - 40, 27.5], [T - 24, 26], [T - 10, 21], [T - 1, 15]]);
  const outline = plate({ front: T - 0.5, rear: T - 52, zb: 4.5, top, rearTop: 22, frontTop: 12 });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.2;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "red", name: "frontWing.endplate", F: YF, A: outline, B: outline, s0, s1: s0 + 1.2, label: "endplate" });
    M.box("frontWing", "carbon2", [T - 50, side > 0 ? span - 1 : -span - 5.5, 4.5], [T - 0.5, side > 0 ? span + 5.5 : -span + 1, 5.3], { r: 0.5, name: "frontWing.footplate", label: "footplate" });
    const vane = plate({ front: T - 6, rear: T - 30, zb: 5, top: curve([[T - 30, 15], [T - 18, 17], [T - 6, 13]]), rearTop: 14, frontTop: 11 });
    const vy = side > 0 ? span - 9 : -span + 9 - 0.8;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "carbon", name: "frontWing.vane", F: YF, A: vane, B: vane, s0: vy, s1: vy + 0.8, label: "vane" });
    for (const x of [T - 36, T - 46]) {
      const y = side * (span - 0.4);
      M.box("frontWing", "alu", [x - 1.2, Math.min(y, y - side * 2.5), 18], [x + 1.2, Math.max(y, y - side * 2.5), 24], { r: 0.3, name: "frontWing.adjuster", label: "adjuster" });
      M.bolt("frontWing", [x, y - side * 2.5, 21], [0, -side, 0], 0.7, 0.4);
    }
  }
  // Pylons from the nose down to the main plane.
  for (const side of [1, -1]) {
    const pylon = [[T - 11, 12.58], [T - 23, 11.58], [T - 23, 20], [T - 11, 20]];
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "carbon", name: "frontWing.pylon", F: YF, A: pylon, B: pylon, s0: side * 7 - 0.6, s1: side * 7 + 0.6, label: "pylon" });
  }
  return M;
}

// ---------- rear wing ----------
export function rearWing(CAR, M = model()) {
  // Placed so the car's overall length comes to the published 4,545 mm (the rear endplates end at x = -209.5).
  // Its top stops at 800 mm above the reference plane (the floor's underside, z = 4), the period's height limit
  // for anything more than 150 mm behind the rear axle.
  const span = 50;
  const el = (name, le, chord, z, incidence, mat, label, y0 = -span, y1 = span) =>
    wing(M, "rearWing", mat, name, y0, y1, 2.5, () => ({ le, chord, z, thickness: 0.1, incidence, camber: 0.05 }), label);
  el("rearWing.main", -178.5, 22, 63.8, 8, "red", "rwmain");
  el("rearWing.flap", -192.5, 15, 72.3, 34, "red", "rwflap");
  gurney(M, "rearWing", "rearWing.gurney", -span + 1, span - 1, -204.8, 80.4, 1.2);
  // Beam wing low down, split by the central pylon. Its outer ends run deeper (the leading edge reaches forward over
  // the last 20 cm) and a Gurney strip runs its full width, as Atlas F1's launch analysis describes.
  const deep = (y) => {
    const t = Math.min(1, Math.max(0, (Math.abs(y) - 30) / 18));
    return 7 * t * t * (3 - 2 * t);
  };
  for (const [a, b] of [[-span, -1.4], [1.4, span]]) {
    wing(M, "rearWing", "carbon", "rearWing.beam", a, b, 2.5, (y) => ({ le: -190 + deep(y), chord: 11 + deep(y), z: 41.5, thickness: 0.1, incidence: 4, camber: 0.05 }), "beam");
    gurney(M, "rearWing", "rearWing.beamgurney", a, b, -201, 42.2, 1.2, "beam");
  }
  // Endplates with five louvre slots near the top rear, a footplate, and bolts along the main plane joint.
  const top = curve([[-209.5, 81.8], [-199.5, 83.8], [-190, 81.3], [-184, 76.8]]);
  // Its front edge stops just behind the rear tyre.
  const outline = plate({ front: -183, rear: -209.5, zb: 38, top, rearTop: 81.8, frontTop: 70.8 });
  const slots = [0, 1, 2, 3, 4].map((i) => rounded([[-207, 46.8 + i * 3.4], [-191.5, 46.8 + i * 3.4], [-191.5, 48.4 + i * 3.4], [-207, 48.4 + i * 3.4]], 0.7, 3).reverse());
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.4;
    M.shape("rearWing", "red", YF, outline, s0, s0 + 1.4, { holes: slots, bevel: 0.25, name: "rearWing.endplate", label: "rwendplate" });
    M.box("rearWing", "carbon2", [-209.5, side > 0 ? span - 0.5 : -span - 4.5, 37.4], [-183, side > 0 ? span + 4.5 : -span + 0.5, 38.2], { r: 0.4, name: "rearWing.footplate", label: "rwendplate" });
    for (const x of [-187.5, -193.5, -199.5, -205]) M.bolt("rearWing", [x, side * (span + 1.4), 65.3], [0, side, 0], 0.6, 0.3);
  }
  // Central pylon from the crash structure to the main plane.
  M.shape("rearWing", "carbon", YF, rounded([[-188, 32.8], [-198, 31.8], [-200, 63.09], [-188, 64.09]], 0.8, 3), -1.2, 1.2, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
  return M;
}

// ---------- sidepods: radiator cores, chimneys, flip-ups and barge boards ----------
export function sidepodDetails(CAR, M = model()) {
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    // Radiator core just inside the mouth: a dark matrix of thin fins.
    for (let i = 0; i < 9; i++) {
      const y = side * (45 + i * 2.2);
      M.box(piece, "black", [CAR.podFront - 4.5, Math.min(y, y + side * 0.25), 11], [CAR.podFront - 1.5, Math.max(y, y + side * 0.25), 36], { r: 0.05, name: `${piece}.fin`, label: "radiator" });
    }
    for (let k = 0; k < 6; k++) M.box(piece, "steel", [CAR.podFront - 4.4, side > 0 ? 44 : -64, 12.5 + k * 4], [CAR.podFront - 1.6, side > 0 ? 64 : -44, 12.8 + k * 4], { r: 0.05, name: `${piece}.tube`, label: "radiator" });
    // Chimney outlet on the pod top near the back: a raised cowl with a dark slot.
    M.shape(piece, "red", XF, rounded([[side * 49, 38], [side * 58, 38], [side * 57, 43], [side * 50, 43]].map((p) => p), 1, 3), -46, -34, { bevel: 0.5, name: `${piece}.chimney`, label: "chimney" });
    M.box(piece, "void", [-46.2, side > 0 ? 50.5 : -56.5, 39], [-45.9, side > 0 ? 56.5 : -50.5, 42.4], { r: 0.3, name: `${piece}.outlet`, label: "chimney" });
    // Flip-up winglet ahead of the rear wheel, after photographs of the car (the F2004 at Monaco, 2004, in the gallery: a tall red vane with the Bridgestone mark). Its foot stands
    // on the floor's outer edge and it leans back, rising to about 300 mm above the floor just ahead of the tyre.
    const flip = rounded(ccw([[-88, 6], [-100, 6], [-121, 29], [-118, 34], [-111, 35], [-91, 11]]), 1, 3);
    M.shape(piece, "red", YF, flip, side > 0 ? 58 : -59, side > 0 ? 59 : -58, { bevel: 0.25, name: `${piece}.flipup`, label: "flipup" });
  }
  return M;
}

// ---------- floor and diffuser ----------
export function floorDetails(CAR, M = model()) {
  const F = frame([0, 0, 0], Z, X, Y);
  // Stepped floor: a wide outer plane and a raised central step under the tub.
  M.shape("chassis", "carbon2", F, rounded([[96, -70], [96, 70], [-100, 70], [-100, 46], [-136, 46], [-136, -46], [-100, -46], [-100, -70]], 3, 4), 4, 6, { bevel: 0.3, name: "chassis.floor", label: "floor" });
  // Plank under the centre with titanium skid blocks set into it.
  M.box("chassis", "gold", [-60, -10, 3], [80, 10, 4], { r: 0.6, name: "chassis.plank", label: "plank" });
  for (const x of [-40, 10, 60]) M.box("chassis", "ti", [x - 3, -6, 2.6], [x + 3, 6, 3], { r: 0.4, name: "chassis.skid", label: "plank" });
  // Diffuser ramp with five channels between fences.
  const ramp = [[-136, 4], [-136, 6], [-200, 20], [-200, 18]];
  M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "chassis.diffuser", F: YF, A: ramp, B: ramp, s0: -40, s1: 40, label: "diffuser" });
  for (const y of [-40, -24, -8, 8, 24, 40]) {
    const fence = [[-136, 6], [-200, 20], [-200, 26], [-140, 9]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.fence", F: YF, A: fence, B: fence, s0: y - 0.5, s1: y + 0.5, label: "diffuser" });
  }
  return M;
}
