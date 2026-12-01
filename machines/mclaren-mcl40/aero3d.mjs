// The MCL40's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow
// photographs of the car; exact profiles and settings were never published. The 2026 rules set their size (FIA 2026
// Formula 1 Regulations, section C, issue 17, appendix C2): a front wing of up to three elements whose profiles reach
// 675 mm from the centre line, its endplates 680 mm and their footplates 900 mm, the nose standing on two pylons over
// the main plane; a rear wing of up to three elements whose profiles and endplates reach 575 mm, their top 880 mm
// above the reference plane, with no beam wing but a brace between the endplates 310-350 mm up; and the active
// aerodynamics of 2026, by which the FIA's standard electronics drop the rear flap and the front flap into Straight
// Mode on the straights and lift them back into Corner Mode (art. C3.10.10, C3.11.6). A floor whose underside is
// flatter than 2022-25's: a wide central channel that may rise only to 165 mm at the exit, outer tunnels to 250 mm,
// fences at the throat, a raised foot along each edge and a vertical board ahead of each sidepod.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; the front wing's leading edge at x = 312 on
// the centre line, the rear axle at x = -155.
import { X, Y, Z, frame, frameAlong, model, rounded } from "../../scripts/lib/model3d.mjs";
import { aerofoil, ccw, curve, plate, range } from "./sculpt.mjs";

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
  // Three elements, the main plane running the full width under the nose; outboard the elements sweep back and
  // lift into a spoon, and each ends in the endplate. The flap (the rearmost element) is the one the car's
  // electronics turn for Straight Mode.
  const span = CAR.frontSpan;
  const inner = 60;
  const T0 = CAR.noseTip + 7;
  const sweep = (y) => CAR.frontSweep * smooth((Math.abs(y) - 22) / (span - 22));
  const spoon = (y, lift) => lift * smooth((Math.abs(y) - 8) / (inner - 8));
  const el = (name, mat, le, chord, z, inc, label, y0, y1) => wing(M, "frontWing", mat, name, y0, y1, 2, (y) => ({ le: T0 - sweep(y) - le, chord: chord - 2 * spoon(y, 1), z: z + spoon(y, 1.6), thickness: 0.08, incidence: inc + spoon(y, 4) }), label);
  // Livery after the gallery photographs: the elements, pylons and diveplanes black, the endplates papaya.
  el("frontWing.main", "paintblack", 0, 22, 9.2, 3, "fwmain", -inner, inner);
  el("frontWing.flap", "paintblack", 16, 15, 11.4, 12, "fwflap", -inner, inner);
  for (const side of [1, -1]) {
    el("frontWing.flap2", "paintblack", 27, 13, 14.6, 22, "fwflap2", side * 15, side * inner);
    gurney(M, "frontWing", "frontWing.gurney", side * 17, side * (inner - 1), T0 - CAR.frontSweep - 39.8, 19.6 + 1.3);
  }
  // Endplates at the swept tips: a thin plate curving up from a footplate to a top edge that falls toward the nose,
  // its lower rear corner turned out into a diveplane (2026 rules: appendix C2 §23, §26).
  const T = T0 - CAR.frontSweep;
  const top = curve([[T - 50, 24], [T - 38, 26.5], [T - 22, 24], [T - 8, 17], [T - 1, 12]]);
  const outline = plate({ front: T - 0.5, rear: T - 51, zb: 7.5, top, rearTop: 22, frontTop: 10 });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span - 1.2 : -span;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "paintorange", name: "frontWing.endplate", F: YF, A: outline, B: outline, s0, s1: s0 + 1.2, label: "endplate" });
    // The tip: the elements' ends curl into the endplate (a filler between the last section and the plate).
    const tip = [[T - 4, 8], [T - 42, 8], [T - 42, 18], [T - 24, 18], [T - 4, 11]];
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "paintblack", name: "frontWing.tip", F: YF, A: ccw(tip), B: ccw(tip), s0: side > 0 ? inner : -span + 1.2, s1: side > 0 ? span - 1.2 : -inner, label: "tip" });
    // Footplates: outboard to the wing's full 900 mm (§24), a short one inboard (§25).
    M.box("frontWing", "carbon2", [T - 50, side > 0 ? span - 4 : -CAR.frontFoot, 6.6], [T - 1, side > 0 ? CAR.frontFoot : -span + 4, 7.2], { r: 0.4, name: "frontWing.footplate", label: "footplate" });
    // The diveplane: a small cambered vane on the endplate's outer face, low at the rear.
    const dp = rounded([[T - 44, 16], [T - 32, 18.5], [T - 30, 20.5], [T - 46, 18]], 0.6, 3);
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "paintblack", name: "frontWing.diveplane", F: YF, A: dp, B: dp, s0: side > 0 ? span : -span - 3.5, s1: side > 0 ? span + 3.5 : -span, label: "diveplane" });
    // A strake under the wing, 450-555 mm out (§27).
    const strake = [[T - 14, 7.5], [T - 32, 7.5], [T - 32, 12], [T - 18, 11]];
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "carbon", name: "frontWing.strake", F: YF, A: ccw(strake), B: ccw(strake), s0: side * 50 - 0.3, s1: side * 50 + 0.3, label: "strake" });
    for (const x of [T - 34, T - 44]) M.bolt("frontWing", [x, side * (span - 0.1), 15], [0, side, 0], 0.7, 0.4);
  }
  // The nose stands on two pylons from the main plane, 50-150 mm from the centre line (art. C3.10.7).
  for (const side of [1, -1]) M.box("frontWing", "paintblack", [T0 - 14, side * 10 - 1.2, 10.7], [T0 - 6, side * 10 + 1.2, 13.95], { r: 0.4, name: "frontWing.pylon", label: "pylon" });
  // The flap's actuator: a small fairing on the main plane by each pylon, which the electronics drive (art. C3.10.10;
  // its form representative).
  for (const side of [1, -1]) M.box("frontWing", "carbon", [T0 - 14, side * 13 - 1, 10.9], [T0 - 8, side * 13 + 1, 12.6], { r: 0.4, name: "frontWing.adjuster", label: "adjuster" });
  return M;
}

// ---------- rear wing ----------
export function rearWing(CAR, M = model()) {
  // 2026 rules: the profiles 1,150 mm wide, their top 880 mm up; the endplates reach from 250 mm up, their top rear
  // corner notched; the flap drops for Straight Mode; a brace below, between the endplates.
  const span = CAR.rearSpan;
  const tip = CAR.rearTip;
  const top = CAR.rearWingTop;
  const el = (name, le, chord, z, incidence, mat, label) =>
    wing(M, "rearWing", mat, name, -tip + 2, tip - 2, 2, () => ({ le, chord, z, thickness: 0.1, incidence, camber: 0.05 }), label);
  el("rearWing.main", -172, 22, top - 9.5, 8, "paintorange", "rwmain");
  el("rearWing.flap", -186, 16, top - 4.6, 26, "paintorange", "rwflap");
  el("rearWing.flap2", -199, 12, top - 1, 36, "paintorange", "rwflap2");
  gurney(M, "rearWing", "rearWing.gurney", -span, span, -210.8, top + 0.2, 1.0);
  // Endplates (appendix C2 §31): from 250 mm up to the wing's top, the front edge swept back below the main plane to
  // clear the rear tyre, the rear edge cut forward below, a notch out of the top rear corner (§33.20).
  const outline = ccw([[-172, 70], [-184, 60], [-191, 50], [-194, 40], [-196, 25], [-200, 25], [-230, 32.5], [-230, 62.5], [-218, 86], [-213.5, 84], [-213.5, top + 0.8], [-172, top + 0.8]]);
  for (const side of [1, -1]) {
    const s0 = side > 0 ? tip - 1.2 : -tip;
    M.shape("rearWing", "paintorange", YF, outline, s0, s0 + 1.2, { bevel: 0.25, name: "rearWing.endplate", label: "rwendplate" });
    for (const x of [-176, -186, -196]) M.bolt("rearWing", [x, side * tip, 60], [0, side, 0], 0.6, 0.3);
  }
  // The brace: one slim stay between the endplates' feet, 310-350 mm up (§33.14), where the beam wing was.
  const brace = (y1) => wing(M, "rearWing", "paintorange", "rearWing.brace", -y1, y1, 2.5, () => ({ le: -200, chord: 12, z: 33, thickness: 0.1, incidence: 4, camber: 0.02 }), "brace");
  brace(37.5);
  // Straight Mode: an actuator in a fairing on the centre line (§33.16) that drops the flap by a fixed angle in under
  // 400 ms when the electronics command it, and lifts it back for Corner Mode (art. C3.11.6).
  M.box("rearWing", "carbon", [-191, -1.4, top - 8], [-181, 1.4, top - 2.5], { r: 0.6, name: "rearWing.drs", label: "drs" });
  M.cyl("rearWing", "steel", frameAlong([-189, 0, top - 2.5], Z), 0, 1.2, 0.35, { name: "rearWing.drsrod", label: "drs" });
  // Two pylons from the gearbox up through the brace to the main plane, either side of the tailpipe (their form:
  // representative).
  for (const side of [1, -1]) M.shape("rearWing", "carbon", YF, rounded([[-172, 35.8], [-182, 33.9], [-190, top - 10], [-178, top - 9.2]], 0.8, 3), side > 0 ? 4.6 : -6, side > 0 ? 6 : -4.6, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
  return M;
}

// ---------- sidepods: radiator cores ----------
export function sidepodDetails(CAR, M = model()) {
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    // Radiator core just inside the mouth: a dark matrix of thin fins, leaning back.
    for (let i = 0; i < 9; i++) {
      const y = side * (49 + i * 2.2);
      M.box(piece, "black", [CAR.podFront - 4.5, Math.min(y, y + side * 0.25), 25], [CAR.podFront - 1.5, Math.max(y, y + side * 0.25), 47], { r: 0.05, name: `${piece}.fin`, label: "radiator" });
    }
    for (let k = 0; k < 6; k++) M.box(piece, "steel", [CAR.podFront - 4.4, side > 0 ? 48 : -68, 26 + k * 3.6], [CAR.podFront - 1.6, side > 0 ? 68 : -48, 26.3 + k * 3.6], { r: 0.05, name: `${piece}.tube`, label: "radiator" });
  }
  return M;
}

// ---------- floor, channel, tunnels and diffuser ----------
export function floorDetails(CAR, M = model()) {
  const FH = CAR.floorHalf - 2;
  const XR = CAR.rearAxle;
  // The floor's body as one swept solid along x: at every station a closed (y, z) section. 2026 (appendix C2 §4): a
  // wide, nearly flat central channel (to 345 mm from the centre line) whose ceiling may rise only to 165 mm at the
  // exit, 300 mm behind the rear axle; outboard of it the tunnels, shallower than 2022-25's, rising to 250 mm; the
  // outer edge a raised foot at 50 mm. The plank runs under the channel.
  const half = curve([[CAR.floorFront, 40], [140, 60], [118, 85], [66, 85], [40, FH], [5, FH], [XR + 35, 65], [XR - 10, 52], [CAR.floorRear, 40]]);
  const ceiling = curve([[CAR.floorFront, 8], [120, 8.5], [40, 8], [XR + 60, 7.5], [XR + 20, 9], [XR - 10, 15], [CAR.floorRear, CAR.tunnelTop]]);
  const centre = curve([[CAR.floorFront, 4], [XR + 55, 4], [XR + 10, 5.5], [XR - 15, 10.5], [CAR.floorRear, CAR.diffuserTop]]);
  const deck = curve([[CAR.floorFront, 6], [140, 7.5], [100, 8.5], [40, 9.5], [XR + 60, 9], [XR, 17], [XR - 20, 22], [CAR.floorRear, CAR.tunnelTop + 1.5]]);
  const keelHalf = 34;
  const tunnelIn = (x) => keelHalf + 2 + 1.5 * smooth((x - XR) / 120);
  function floorSection(x) {
    const h = half(x);
    const zc = ceiling(x);
    const zk = centre(x);
    const zd = deck(x);
    const edge = Math.max(4, Math.min(zk, zc - 1.5));
    const tIn = tunnelIn(x);
    const tOut = h - 5;
    const out = [];
    // Underside, from the near edge inward: the foot, the near tunnel's arch, the wide channel, the far tunnel, the far foot.
    const arch = (y0, y1, zLow, zHigh) => {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        out.push([y0 + (y1 - y0) * t, zLow + (zHigh - zLow) * Math.sin(t * Math.PI) ** 0.7]);
      }
    };
    out.push([h, edge + 1], [tOut + 1, edge + 0.6]);
    arch(tOut, tIn, edge + 0.3, zc);
    out.push([keelHalf, zk], [-keelHalf, zk]);
    arch(-tIn, -tOut, edge + 0.3, zc);
    out.push([-tOut - 1, edge + 0.6], [-h, edge + 1]);
    // The top: the far edge up, across the deck, down the near edge.
    out.push([-h, edge + 2.2], [-h + 4, zd + 0.5], [0, zd + 1.5], [h - 4, zd + 0.5], [h, edge + 2.2]);
    return out;
  }
  const xs = range(CAR.floorRear, CAR.floorFront, 4);
  M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "chassis.floor", F: XF, caps: ["carbon2", "carbon2"], stations: xs.map((x) => ({ s: r3(x), poly: roundPoly(ccw(floorSection(x))) })), label: "floor" });
  // Plank under the channel with titanium skid blocks set into it (art. C3.6).
  M.box("chassis", "gold", [XR + 60, -10, 3], [CAR.frontAxle - 43, 10, 4.2], { r: 0.6, name: "chassis.plank", label: "plank" });
  for (const x of [XR + 70, 30, CAR.frontAxle - 55]) M.box("chassis", "ti", [x - 3, -6, 2.6], [x + 3, 6, 3], { r: 0.4, name: "chassis.skid", label: "plank" });
  // The floor fences of 2026 stand at the throat, ahead of the rear axle (appendix C2 §33.3: between 315 mm ahead of
  // and 135 mm behind it, 170-310 mm from the centre line, up to 225 mm tall): three curved vanes a side under the
  // floor, turning the air into the tunnels.
  for (const side of [1, -1]) for (let i = 0; i < 3; i++) {
    const x0 = XR + 28 - i * 6;
    const y = side * (18 + i * 5.5);
    const fence = [[x0 - 24, 4.2], [x0, 4.2], [x0 + 3, 7.5 - i * 0.5], [x0 - 10, 9.5 - i * 0.8], [x0 - 24, 7.5 - i * 0.6]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "chassis.fence", F: YF, A: ccw(fence), B: ccw(fence), s0: y - 0.35, s1: y + 0.35, label: "fence" });
  }
  // The floor's foot: the raised edge along each side (appendix C2 §34.1: 50 mm up, out to 850 mm beside the inlets).
  for (const side of [1, -1]) {
    const ys = range(118, XR + 30, 5);
    M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon", name: "chassis.edgewing", F: XF, caps: ["carbon", "carbon"], stations: ys.map((x) => { const h = half(x) - 1; const z = Math.max(4, Math.min(centre(x), ceiling(x) - 1.5)); return { s: r3(x), poly: roundPoly(ccw(side > 0 ? [[h - 3, z + 1.3], [h + 1.8, z + 2.6], [h + 2.2, z + 3.4], [h - 3, z + 2.4]] : [[-(h - 3), z + 2.4], [-(h + 2.2), z + 3.4], [-(h + 1.8), z + 2.6], [-(h - 3), z + 1.3]])) }; }), label: "edgewing" });
  }
  // Diffuser strakes at the exit: a vertical strake at each tunnel's outer wall and the channel's side.
  for (const side of [1, -1]) for (const y of [keelHalf + 0.5, 44]) {
    const strake = [[XR - 20, deck(XR - 20) - 2], [CAR.floorRear, CAR.tunnelTop + 1.4], [CAR.floorRear, CAR.tunnelTop + 4], [XR - 20, deck(XR - 20) + 1]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.strake", F: YF, A: ccw(strake), B: ccw(strake), s0: side * y - 0.4, s1: side * y + 0.4, label: "diffuser" });
  }
  return M;
}
