// The MCL38's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes follow
// photographs of the car; exact profiles and settings were never published. The 2022 rules set their size (FIA 2022
// Technical Regulations, appendix 1): a front wing of up to four elements whose profiles reach 900 mm from the centre
// line and whose endplates 975 mm, joined to the nose; a rear wing whose profiles reach 480 mm from the centre line
// and whose tips roll down into the endplates 615 mm out, their top 910 mm above the reference plane, with the drag
// reduction system (DRS) opening the flap and a two-element beam wing below between 325 and 500 mm up; a floor
// whose underside is two Venturi tunnels, from an inlet behind the front wheels, past a throat ahead of the rear
// axle, to a diffuser whose exit may reach 310 mm up 450 mm behind the rear axle, with fences at the inlets and
// an edge wing along each side.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; the front wing's leading edge at x = 325 on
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
  // MCL38 colours (photographs of the car, 2024): the main plane, the first flap and the endplates bare anthracite
  // carbon, the two upper flaps papaya.
  // Four elements, the main plane running the full width under the nose; outboard the elements sweep back and
  // lift into a spoon, and each ends in the endplate, which the 2022 rules merge with the wing's tip.
  const span = CAR.frontSpan;
  const inner = 90;
  const T0 = CAR.noseTip + 7;
  const sweep = (y) => CAR.frontSweep * smooth((Math.abs(y) - 30) / (span - 30));
  const spoon = (y, lift) => lift * smooth((Math.abs(y) - 10) / (inner - 10));
  // The nose sits on the second element over the middle; the main plane dips under it (the "spoon" of the
  // photographs: its middle lower than its ends).
  const el = (name, mat, le, chord, z, inc, label, y0, y1) => wing(M, "frontWing", mat, name, y0, y1, 2, (y) => ({ le: T0 - sweep(y) - le, chord: chord - 2 * spoon(y, 1), z: z + spoon(y, 1.6), thickness: 0.08, incidence: inc + spoon(y, 4) }), label);
  el("frontWing.main", "matteblack", 0, 22, 9.2, 3, "fwmain", -inner, inner);
  el("frontWing.flap", "matteblack", 16, 15, 11.4, 12, "fwflap", -inner, inner);
  for (const side of [1, -1]) {
    el("frontWing.flap2", "paintorange", 27, 12, 14.6, 20, "fwflap2", side * 15, side * inner);
    el("frontWing.flap3", "paintorange", 36, 9, 18.2, 30, "fwflap3", side * 16.5, side * inner);
    gurney(M, "frontWing", "frontWing.gurney", side * 17, side * (inner - 1), T0 - CAR.frontSweep - 44.4, 22.6 + 1.5);
  }
  // Endplates at the swept tips: a thin plate curving up from a footplate to a top edge that falls toward the nose,
  // its lower rear corner turned out into a diveplane (2022 rules: one diveplane a side).
  const T = T0 - CAR.frontSweep;
  const top = curve([[T - 50, 24], [T - 38, 26.5], [T - 22, 24], [T - 8, 17], [T - 1, 12]]);
  const outline = plate({ front: T - 0.5, rear: T - 51, zb: 7, top, rearTop: 22, frontTop: 10 });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span - 1.2 : -span;
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "matteblack", name: "frontWing.endplate", F: YF, A: outline, B: outline, s0, s1: s0 + 1.2, label: "endplate" });
    // The tip: the elements' ends curl into the endplate (a filler between the last section and the plate).
    const tip = [[T - 4, 8], [T - 46, 8], [T - 46, 20], [T - 24, 20], [T - 4, 11]];
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "matteblack", name: "frontWing.tip", F: YF, A: ccw(tip), B: ccw(tip), s0: side > 0 ? inner : -span + 1.2, s1: side > 0 ? span - 1.2 : -inner, label: "tip" });
    M.box("frontWing", "carbon2", [T - 50, side > 0 ? span - 4 : -span, 6.6], [T - 1, side > 0 ? span : -span + 4, 7.2], { r: 0.4, name: "frontWing.footplate", label: "footplate" });
    // The diveplane: a small cambered vane on the endplate's outer face, low at the rear.
    const dp = rounded([[T - 44, 16], [T - 32, 18.5], [T - 30, 20.5], [T - 46, 18]], 0.6, 3);
    M.parts.push({ kind: "loft", piece: "frontWing", mat: "paintorange", name: "frontWing.diveplane", F: YF, A: dp, B: dp, s0: side > 0 ? span : -span - 3.5, s1: side > 0 ? span + 3.5 : -span, label: "diveplane" });
    for (const x of [T - 34, T - 44]) M.bolt("frontWing", [x, side * (span - 0.1), 15], [0, side, 0], 0.7, 0.4);
  }
  // The nose's underside meets the second element: two short joining blocks either side of the centre.
  for (const side of [1, -1]) M.box("frontWing", "matteblack", [T0 - 26, side * 3 - 1.2, 11.4], [T0 - 16, side * 3 + 1.2, 14], { r: 0.4, name: "frontWing.joint", label: "joint" });
  return M;
}

// ---------- rear wing ----------
export function rearWing(CAR, M = model()) {
  // 2022 rules: the profiles 960 mm wide, their top 910 mm up; the tips roll down into the endplates, which reach
  // no higher than the main plane's underside; a two-element beam wing below, between the endplates.
  const span = CAR.rearSpan;
  const tip = CAR.rearTip;
  const top = CAR.rearWingTop;
  // Over the outer 130 mm the sections curl down toward the endplate (the "rolled" tip).
  const roll = (y, drop) => drop * smooth((Math.abs(y) - span) / (tip - span - 2));
  const el = (name, le, chord, z, incidence, mat, label) =>
    wing(M, "rearWing", mat, name, -tip + 2, tip - 2, 2, (y) => ({ le, chord, z: z - roll(y, 6), thickness: 0.1, incidence: incidence - roll(y, 10), camber: 0.05 }), label);
  el("rearWing.main", -178, 24, top - 9.5, 8, "paintorange", "rwmain");
  el("rearWing.flap", -193, 16, top - 1.5, 32, "paintorange", "rwflap");
  gurney(M, "rearWing", "rearWing.gurney", -span, span, -206.6, top - 0.2, 1.1);
  // Endplates: from the beam wing's level up to the main plane's underside, swept forward at the bottom and cut
  // back at the top rear (2022 rules: their body between 140 and 680 mm behind the rear axle).
  // Swept back below the main plane to clear the rear tyre, which stands inboard of its outer face.
  const outline = ccw([[-193, 34], [-223, 34], [-223, 64], [-212, 78], [-204, top - 9], [-190, top - 10.5], [-178, top - 9.5], [-178, 72], [-182, 64], [-188, 54], [-192, 40]]);
  for (const side of [1, -1]) {
    const s0 = side > 0 ? tip - 1.2 : -tip;
    M.shape("rearWing", "paintorange", YF, outline, s0, s0 + 1.2, { bevel: 0.25, name: "rearWing.endplate", label: "rwendplate" });
    for (const x of [-176, -184, -192]) M.bolt("rearWing", [x, side * (tip - (side > 0 ? 0 : 0)), 60], [0, side, 0], 0.6, 0.3);
  }
  // The beam wing: two short-chord elements under the main plane, from endplate to endplate (2022 rules: between
  // 325 and 500 mm up, 270 to 550 mm behind the rear axle); the tailpipe passes under its middle.
  // MCL38 colours (photographs of the car, 2024): the main plane, flap and endplates papaya, the beam wing bare
  // anthracite carbon.
  if (CAR.beamWing) {
    const beam = (name, le, chord, z, inc, label, y1) => wing(M, "rearWing", "matteblack", name, -y1, y1, 2.5, () => ({ le, chord, z, thickness: 0.11, incidence: inc, camber: 0.06 }), label);
    beam("rearWing.beam", -184, 12, 42.6, 12, "beam", 49);
    beam("rearWing.beam2", -196, 9, 47.6, 26, "beam", tip - 1.2);
  }
  // DRS: an actuator in a fairing between the main plane and the flap, which the driver opens to shed drag on
  // the straights in the zones the rules allow; the flap hinges 670 mm up at its ends (2022 rules).
  M.box("rearWing", "carbon", [-194, -1.4, top - 8], [-186, 1.4, top - 2.5], { r: 0.6, name: "rearWing.drs", label: "drs" });
  M.cyl("rearWing", "steel", frameAlong([-191, 0, top - 2.5], Z), 0, 1.2, 0.35, { name: "rearWing.drsrod", label: "drs" });
  // Two pylons from the gearbox up through the beam wing to the main plane, either side of the tailpipe (their
  // form: representative).
  for (const side of [1, -1]) M.shape("rearWing", "carbon", YF, rounded([[-176, 34.9], [-186, 33], [-196, top - 10], [-182, top - 9.2]], 0.8, 3), side > 0 ? 4.6 : -6, side > 0 ? 6 : -4.6, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
  return M;
}

// ---------- sidepods: radiator cores ----------
export function sidepodDetails(CAR, M = model()) {
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    // Radiator core just inside the tall mouth: a dark matrix of thin fins, leaning back.
    for (let i = 0; i < 9; i++) {
      const y = side * (49 + i * 2.2);
      M.box(piece, "black", [CAR.podFront - 4.5, Math.min(y, y + side * 0.25), 25], [CAR.podFront - 1.5, Math.max(y, y + side * 0.25), 47], { r: 0.05, name: `${piece}.fin`, label: "radiator" });
    }
    for (let k = 0; k < 6; k++) M.box(piece, "steel", [CAR.podFront - 4.4, side > 0 ? 48 : -68, 26 + k * 3.6], [CAR.podFront - 1.6, side > 0 ? 68 : -48, 26.3 + k * 3.6], { r: 0.05, name: `${piece}.tube`, label: "radiator" });
  }
  return M;
}

// ---------- floor, tunnels and diffuser ----------
export function floorDetails(CAR, M = model()) {
  const F = frame([0, 0, 0], Z, X, Y);
  const FH = CAR.floorHalf - 2;
  const XR = CAR.rearAxle;
  // The floor's body as one swept solid along x: at every station a closed (y, z) section whose underside is the
  // two tunnels. From the inlet behind the front wheels the tunnel ceilings sit low; they fall to the throat ahead
  // of the rear axle, then climb to the diffuser's exit (2022 rules, appendix 1: the ceiling may rise from 75 mm
  // above the reference plane 700 mm ahead of the rear axle to 310 mm at the exit, 450 mm behind it). Between the
  // tunnels the central keel carries the plank; outboard of them the floor's edge runs flat.
  const half = curve([[CAR.floorFront, 30], [150, 52], [120, 70], [96, FH], [5, FH], [XR + 35, 65], [XR - 10, 52], [CAR.floorRear, 37.5]]);
  const ceiling = curve([[CAR.floorFront, 10], [140, 12], [90, 11], [40, 9.5], [XR + 60, 7.5], [XR + 20, 9], [XR - 10, 16], [CAR.floorRear, CAR.tunnelTop]]);
  const centre = curve([[CAR.floorFront, 4], [XR + 45, 4], [XR + 10, 5.5], [XR - 20, 11], [CAR.floorRear, CAR.diffuserTop]]);
  const deck = curve([[CAR.floorFront, 6], [140, 7.5], [100, 8.5], [40, 9.5], [XR + 60, 9], [XR, 18], [XR - 20, 24], [CAR.floorRear, CAR.tunnelTop + 1.5]]);
  const keelHalf = 13;
  const tunnelIn = (x) => keelHalf + 3 + 2 * smooth((x - XR) / 120);
  function floorSection(x) {
    const h = half(x);
    const zc = ceiling(x);
    const zk = centre(x);
    const zd = deck(x);
    const edge = Math.max(4, Math.min(zk, zc - 1.5));
    const tIn = tunnelIn(x);
    const tOut = h - 7;
    const out = [];
    // Underside, from the near edge inward: the edge strip, the near tunnel's arch, the keel, the far tunnel, the far edge.
    const arch = (y0, y1, zLow, zHigh) => {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        out.push([y0 + (y1 - y0) * t, zLow + (zHigh - zLow) * Math.sin(t * Math.PI) ** 0.7]);
      }
    };
    out.push([h, edge], [tOut + 1, edge]);
    arch(tOut, tIn, edge, zc);
    out.push([keelHalf, zk], [-keelHalf, zk]);
    arch(-tIn, -tOut, edge, zc);
    out.push([-tOut - 1, edge], [-h, edge]);
    // The top: the far edge up, across the deck, down the near edge.
    out.push([-h, edge + 1.2], [-h + 4, zd + 0.5], [0, zd + 1.5], [h - 4, zd + 0.5], [h, edge + 1.2]);
    return out;
  }
  const xs = range(CAR.floorRear, CAR.floorFront, 4);
  M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "chassis.floor", F: XF, caps: ["carbon2", "carbon2"], stations: xs.map((x) => ({ s: r3(x), poly: roundPoly(ccw(floorSection(x))) })), label: "floor" });
  // Plank under the keel with titanium skid blocks set into it (2022 rules: from 430 mm behind the front axle to
  // 600 mm ahead of the rear one).
  M.box("chassis", "gold", [XR + 60, -10, 3], [CAR.frontAxle - 43, 10, 4.2], { r: 0.6, name: "chassis.plank", label: "plank" });
  for (const x of [XR + 70, 30, CAR.frontAxle - 55]) M.box("chassis", "ti", [x - 3, -6, 2.6], [x + 3, 6, 3], { r: 0.4, name: "chassis.skid", label: "plank" });
  // The floor fences at the tunnel inlets: four curved vanes a side standing under the floor's front, turning the
  // air into the tunnels (2022 rules: between 760 and 1,290 mm behind the front axle, up to 450 mm tall).
  for (const side of [1, -1]) for (let i = 0; i < 4; i++) {
    const x0 = CAR.frontAxle - 76 - i * 10;
    const y = side * (22 + i * 9);
    const fence = [[x0 - 22, 4.2], [x0, 4.2], [x0 + 6, 9.5 - i * 0.6], [x0 - 10, 13 - i * 1.2], [x0 - 22, 10 - i]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "chassis.fence", F: YF, A: ccw(fence), B: ccw(fence), s0: y - 0.35, s1: y + 0.35, label: "fence" });
  }
  // The floor edge wing: a narrow, slightly raised lip along each side of the floor, between the front wheels and
  // the rear ones (2022 rules: art. 3.5.3).
  for (const side of [1, -1]) {
    const ys = range(105, XR + 30, 5);
    M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon", name: "chassis.edgewing", F: XF, caps: ["carbon", "carbon"], stations: ys.map((x) => { const h = half(x) - 1; const z = Math.max(4, Math.min(centre(x), ceiling(x) - 1.5)); return { s: r3(x), poly: roundPoly(ccw(side > 0 ? [[h - 3, z + 1.3], [h + 1.8, z + 2.6], [h + 2.2, z + 3.4], [h - 3, z + 2.4]] : [[-(h - 3), z + 2.4], [-(h + 2.2), z + 3.4], [-(h + 1.8), z + 2.6], [-(h - 3), z + 1.3]])) }; }), label: "edgewing" });
  }
  // Diffuser fences at the exit: a vertical strake at each tunnel's outer wall and the keel's side.
  for (const side of [1, -1]) for (const y of [keelHalf + 0.5, 26]) {
    const strake = [[XR - 20, deck(XR - 20) - 2], [CAR.floorRear, CAR.tunnelTop + 1.4], [CAR.floorRear, CAR.tunnelTop + 4], [XR - 20, deck(XR - 20) + 1]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.strake", F: YF, A: ccw(strake), B: ccw(strake), s0: side * y - 0.4, s1: side * y + 0.4, label: "diffuser" });
  }
  return M;
}
