// The W17's aerodynamic parts in detail, for the car's 3D view and each part's own page. Shapes are
// measured on photographs of the car (how: sculpt.mjs, sources.md); exact profiles and settings were never published. The 2026 rules set their size (FIA 2026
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
import { X, Y, Z, frame, frameAlong, model } from "../../scripts/lib/model3d.mjs";
import { aerofoil, blade, both, ccw, curve, range, wall } from "./sculpt.mjs";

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

// An aerofoil set by its leading and trailing edge points in the (x, z) plane.
const between = ([x0, z0], [x1, z1], thickness, camber) => ({ le: x0, chord: Math.hypot(x0 - x1, z1 - z0), z: z0, incidence: (Math.atan2(z1 - z0, x0 - x1) * 180) / Math.PI, thickness, camber });

// ---------- front wing ----------
export function frontWing(CAR, M = model()) {
  // Three elements, strongly swept: the leading edge stands level with the nose's tip on the centre line and 150 mm
  // further back at the endplates; the trailing edge curves back outboard. The main plane passes under the nose, the
  // nose stands on two pylons on it, and the two flaps begin either side of the nose. The outlines are read off the
  // plan-view photograph; the heights off the side and front views.
  const TIP = 61.6;
  const v = (y) => Math.abs(y);
  const lead = curve([[0, 304.5], [10, 303], [20, 300], [30, 296.6], [40, 293], [50, 289.6], [TIP, 286.4]]);
  const cut1 = curve([[0, 289.5], [15, 287], [30, 283.4], [45, 279.6], [TIP, 275]]);
  const cut2 = curve([[10, 277], [15, 276], [30, 270.6], [45, 264], [TIP, 259.5]]);
  const trail = curve([[10, 270], [14, 266.8], [20, 263.6], [30, 257.5], [40, 251.5], [50, 246.8], [TIP, 243.4]]);
  const zl = curve([[0, 9.2], [20, 9.4], [45, 11], [TIP, 12.4]]);
  const z1 = curve([[0, 10.6], [20, 11.4], [45, 14], [TIP, 16]]);
  const z2 = curve([[10, 14.4], [25, 15.2], [45, 18.2], [TIP, 20.6]]);
  const zt = curve([[10, 18.2], [25, 19.6], [45, 23.8], [TIP, 27.2]]);
  wing(M, "frontWing", "paintblack", "frontWing.main", -TIP, TIP, 1.6, (y) => between([lead(v(y)), zl(v(y))], [cut1(v(y)), z1(v(y))], 0.1, 0.05), "fwmain");
  for (const side of [1, -1]) {
    const [i, o] = [side * 11.5, side * TIP];
    wing(M, "frontWing", "paintblack", "frontWing.flap", i, o, 1.6, (y) => between([cut1(v(y)) + 3.4, z1(v(y)) + 1.5], [cut2(v(y)), z2(v(y))], 0.085, 0.07), "fwflap");
    wing(M, "frontWing", "carbon", "frontWing.flap2", i, o, 1.6, (y) => between([cut2(v(y)) + 3, z2(v(y)) + 1.4], [trail(v(y)), zt(v(y))], 0.075, 0.08), "fwflap2");
    // The strip on the last flap's trailing edge.
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", points: range(13, TIP - 1, 4).map((y) => [r3(trail(y) - 0.1), r3(side * y), r3(zt(y) + 0.5)]), r: 0.22, label: "gurney" });
    // Slot-gap separators: small upright brackets between the main plane and the first flap, five a side.
    for (const y of [19, 28, 37, 46, 55]) M.shape("frontWing", "carbon", YF, ccw([[cut1(y) + 6, z1(y) - 0.7], [cut1(y) - 3, z1(y) + 0.2], [cut1(y) - 3.6, z1(y) + 2.4], [cut1(y) + 5, z1(y) + 1.6]]), side * y - 0.15, side * y + 0.15, { name: "frontWing.bracket" });
    // Endplate: its front edge rounded, its top level over the rear half, its foot turned out into the footplate.
    const plateLine = [[222.5, 10.2], [288, 10.2], [289.4, 14], [289, 20], [287, 26], [282.4, 30.8], [274, 35], [263, 38.8], [251, 40.9], [240, 41.4], [232, 41.4], [231.4, 37], [230, 28], [226, 18]];
    M.shape("frontWing", "paintblack", YF, ccw(smoothClosed(plateLine)), side > 0 ? TIP : -TIP - 1.1, side > 0 ? TIP + 1.1 : -TIP, { bevel: 0.3, name: "frontWing.endplate", label: "endplate" });
    // The footplate, a gull section 270 mm wide to the rules' 900 mm: a channel along the endplate, a ridge, and the
    // outer edge rolled down; its front edge swept.
    const gull = [[TIP + 0.6, 10.4], [66, 9.6], [70, 9.8], [74, 11.6], [78, 14.6], [81.6, 16.6], [84.6, 16.4], [87.2, 14.4], [89, 11.6], [90, 9.4]];
    const skin = [...gull, ...[...gull].reverse().map(([y, z], k) => [y - (k < 3 ? 0.5 : 0), z + 0.55])];
    const foot = (x) => { const poly = skin.map(([y, z]) => [r3(side * y), r3(z - 1.4 * smooth((x - 262) / 28)), r3(x > 270 ? -0.3 * (y - TIP) : 0)]); return side > 0 ? poly : poly.reverse(); };
    M.parts.push({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.footplate", F: XF, caps: ["carbon", "carbon"], stations: [...range(219, 270, 6), ...range(272, 287, 3)].map((x) => ({ s: r3(x), poly: foot(x) })), label: "footplate" });
    // The winglet high on the endplate's outer face: a thin plate, a point at its front and 150 mm wide behind, its
    // outer rear corner turned up; and the small fin on the footplate's rear (gallery photographs, Austria).
    const out = (x) => 1.2 + 15 * smooth((272 - x) / 22);
    const dive = (x) => {
      const z = 31.6 + (272 - x) * 0.05;
      const w = out(x);
      const lift = 2.6 * smooth((254 - x) / 8);
      const line = [[62.4, 0], [62.4 + w * 0.5, 0.1], [62.4 + w * 0.85, 0.3], [62.4 + w, 0.4 + lift]];
      const poly = [...line, ...[...line].reverse().map(([y, d], k) => [y - (k ? 0 : 0.6), d + 0.7])].map(([y, d]) => [r3(side * y), r3(z + d)]);
      return side > 0 ? poly : poly.reverse();
    };
    M.parts.push({ kind: "sweep", piece: "frontWing", mat: "carbon", name: "frontWing.diveplane", F: XF, caps: ["carbon", "carbon"], stations: range(240, 272, 2).map((x) => ({ s: x, poly: dive(x) })), label: "diveplane" });
    M.parts.push({ ...wall("frontWing", "carbon", "frontWing.footfin", range(220, 232, 2), () => side * 81, () => 16.4, curve([[220, 22.6], [229, 22], [232, 18]]), 0.6), label: "footplate" });
    // The teal end strip of the flaps by the endplate, and the flap's pivot fairing.
    wing(M, "frontWing", "paintteal", "frontWing.tip", side * 57.6, side * 61.2, 0.9, (y) => between([cut2(v(y)) + 1, z2(v(y)) + 2.35], [trail(v(y)) + 0.6, zt(v(y)) + 0.35], 0.03, 0.08), "tip");
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon", name: "frontWing.adjuster", points: [[270, side * 54.4, 20.6], [262, side * 54.6, 24], [255, side * 54.8, 25.4]], r: 0.75, label: "adjuster" });
    // Strakes under the wing, 450-555 mm out (appendix C2 §27).
    for (const y of [46, 52]) M.shape("frontWing", "carbon", YF, ccw([[lead(y) - 6, 11.4], [268, 15.4], [262, 8.6], [lead(y) - 10, 7.4]]), side * y - 0.25, side * y + 0.25, { bevel: 0.08, name: "frontWing.strake", label: "strake" });
    // The nose's pylons, leaning out from the nose's flank to the main plane (art. C3.10.7).
    M.parts.push({ ...blade("frontWing", "paintblack", "frontWing.pylon", [287, side * 8.8, 20.5], [285, side * 11.6, 11.2], 13, 1.3), label: "pylon" });
    for (const x of [278, 262, 246]) M.bolt("frontWing", [x, side * (TIP + 1.1), 16 + (278 - x) * 0.25], [0, side, 0], 0.7, 0.3);
  }
  return M;
}

// ---------- rear wing ----------
export function rearWing(CAR, M = model()) {
  // Three elements between endplates that lean in towards their feet to clear the tyres. Measured: the leading edge
  // 180 mm behind the rear axle, the trailing edge 690 mm, the top 910 mm above the ground (880 mm above the car's
  // reference plane, the rules' limit). Drawn in Corner Mode, the flaps up.
  const tip = CAR.rearTip;
  const TIP = tip - 1;
  const bow = (y) => 1.1 * (1 - (Math.abs(y) / tip) ** 2);
  const el = (name, le, te, th, camber, label) => wing(M, "rearWing", "paintblack", name, -TIP, TIP, 3, (y) => between([le[0], le[1] - bow(y)], [te[0], te[1] - bow(y)], th, camber), label);
  el("rearWing.main", [-173, 77.6], [-197, 79.8], 0.12, 0.09, "rwmain");
  el("rearWing.flap", [-194.6, 80.8], [-211.6, 85.4], 0.1, 0.08, "rwflap");
  el("rearWing.flap2", [-209.4, 86], [-223, 91.6], 0.09, 0.07, "rwflap2");
  for (const side of [1, -1]) M.parts.push({ kind: "tube", piece: "rearWing", mat: "carbon2", name: "rearWing.gurney", points: range(1, TIP - 1, 6).map((y) => [-223, r3(side * y), r3(92 - bow(y))]), r: 0.25, label: "gurney" });
  // Endplates: swept through their height, upright over the wing, drawing in below it.
  const yOut = curve([[29.5, 42.5], [40, 44.6], [52, 48.6], [62, 53], [70, 56], [77, 57.3], [92, 57.5]]);
  const xf = curve([[29.5, -199], [38, -192], [50, -186], [62, -178], [70, -172.6], [80, -170], [92, -169.4]]);
  const xr = curve([[29.5, -205], [38, -209], [52, -214.6], [62, -220.6], [70, -225.6], [80, -226.6], [92, -226.6]]);
  const ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
  for (const side of [1, -1]) {
    const at = (z) => { const y = yOut(z); const [f, r] = [xf(z), xr(z)]; const pts = range(0, 1, 1 / 10); const outer = pts.map((t) => [f + (r - f) * t, y]); const inner = [...pts].reverse().map((t) => [f + (r - f) * t, y - 1.1 * Math.min(1, 0.45 + 8 * t * (1 - t))]); const poly = [...outer, ...inner].map(([x, q]) => [x, side * q]); return ccw(poly); };
    M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon2", name: "rearWing.endplate", F: ZF, caps: ["carbon2", "carbon2"], stations: range(29.5, 91.8, 2.4).map((z) => ({ s: r3(z), poly: roundPoly(at(z)) })), label: "rwendplate" });
    for (const [x, z] of [[-178, 80], [-190, 81.5], [-202, 85], [-215, 89]]) M.bolt("rearWing", [x, side * tip, z], [0, side, 0], 0.7, 0.3);
    // The teal flash at the flap's end.
    wing(M, "rearWing", "paintteal", "rearWing.flash", side * 51, side * (TIP - 0.4), 1, (y) => between([-211, 87.6 - bow(y)], [-222.6, 92.2 - bow(y)], 0.02, 0.06), "rwflap2");
    // Its fasteners at the endplate, ringed in lime for the crew.
    M.parts.push({ kind: "studs", piece: "rearWing", mat: "paintlime", name: "rearWing.fastener", list: [[-197.6, 82.7], [-201.4, 83.7], [-205.4, 84.8], [-212, 88.2], [-215.6, 89.8]].flatMap(([x, z]) => [[[x, side * 54.4, z - bow(54)], [0.27, 0, 0.963]]]), r: 0.75, h: 0.55, sides: 20, label: "rwflap" });
    M.parts.push({ kind: "studs", piece: "rearWing", mat: "black", name: "rearWing.fastener", list: [[-197.6, 82.7], [-201.4, 83.7], [-205.4, 84.8], [-212, 88.2], [-215.6, 89.8]].flatMap(([x, z]) => [[[x, side * 54.4, z - bow(54)], [0.27, 0, 0.963]]]), r: 0.4, h: 0.62, sides: 6, label: "rwflap" });
  }
  // The brace between the endplates' feet, 310-350 mm up (§33.14), where the beam wing was.
  wing(M, "rearWing", "carbon", "rearWing.brace", -43, 43, 2.5, () => between([-193, 33.4], [-206, 35.2], 0.1, 0.03), "brace");
  // Straight Mode: the actuator's streamlined pod on the centre line over the main plane, its rod to the flap (§33.16).
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon", name: "rearWing.drs", F: XF, caps: ["carbon", "carbon"], stations: range(-196, -168, 1).map((x) => { const t = (x + 196) / 28; const k = Math.max(0.12, Math.sqrt(Math.max(0, 1 - Math.abs(2 * t - 1) ** 2.6))); return { s: r3(x), poly: Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [r3(2.7 * k * Math.cos(a)), r3(93.4 + 3.1 * k * Math.sin(a))]; }) }; }), label: "drs" });
  M.parts.push({ ...blade("rearWing", "carbon", "rearWing.drspost", [-182, 0, 78], [-182, 0, 91.6], 8, 1.4), label: "drs" });
  M.cyl("rearWing", "steel", frameAlong([-195, 0, 93], [-1, 0, -0.12]), 0, 22, 0.42, { name: "rearWing.drsrod", label: "drs" });
  // Two swan-neck pylons from the gearbox to the main plane, either side of the tailpipe.
  for (const side of [1, -1]) M.parts.push({ ...blade("rearWing", "carbon", "rearWing.pylon", [-168, side * 5.4, 42], [-184, side * 6.4, 78.2], 9.5, 1.2), label: "rwpylon" });
  return M;
}
// A closed outline smoothed through its points (Catmull-Rom), its first two points kept as a straight foot.
function smoothClosed(pts, per = 5) {
  const out = [pts[0]];
  const P = (i) => pts[Math.max(1, Math.min(pts.length - 1, i))];
  for (let i = 1; i < pts.length - 1; i++)
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      out.push([0, 1].map((j) => r3(0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))));
    }
  out.push(pts[pts.length - 1]);
  return out;
}

// ---------- sidepods: radiator cores ----------
export function sidepodDetails(CAR, M = model()) {
  // The core stands in the duct behind the mouth, leaning back with the lip: a dark matrix of thin fins.
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    const span = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
    for (let i = 0; i < 16; i++) {
      const [y0, y1] = span(36 + i * 1.5, 36.2 + i * 1.5);
      M.box(piece, "black", [60, y0, 44], [62.4, y1, 62], { r: 0.05, name: `${piece}.fin`, label: "radiator" });
    }
    for (let k = 0; k < 6; k++) {
      const [y0, y1] = span(35, 59.6);
      M.box(piece, "steel", [60.4, y0, 45.4 + k * 3.1], [62.6, y1, 45.7 + k * 3.1], { r: 0.05, name: `${piece}.tube`, label: "radiator" });
    }
  }
  return M;
}

// ---------- floor, channel, tunnels and diffuser ----------
export function floorDetails(CAR, M = model()) {
  const XR = CAR.rearAxle;
  // The floor's body as one swept solid along x: at every station a closed (y, z) section. 2026 (appendix C2 §4): a
  // wide, nearly flat central channel whose ceiling may rise only to 165 mm at the exit, 300 mm behind the rear axle;
  // outboard of it the tunnels, shallower than 2022-25's, rising to 250 mm. Its plan is measured on the photograph from
  // above: a narrow tray under the tub, full width (650 mm from the centre line) beside the sidepods, cut in ahead of
  // the rear tyres.
  const half = curve([[136, 12], [120, 20], [100, 32], [84, 47], [70, 61], [58, 70], [46, 69], [30, 66.5], [10, 65], [-116, 65], [-121, 56.5], [-150, 54], [CAR.floorRear, 50]]);
  const ceiling = curve([[136, 7.4], [100, 7.8], [40, 7.6], [XR + 60, 7.5], [XR + 20, 9], [XR - 10, 15], [CAR.floorRear, CAR.tunnelTop]]);
  const centre = curve([[136, 4], [XR + 55, 4], [XR + 10, 5.5], [XR - 15, 10.5], [CAR.floorRear, CAR.diffuserTop]]);
  const deck = curve([[136, 8.4], [100, 9], [40, 9.4], [XR + 60, 9.4], [XR + 30, 11], [XR, 17], [XR - 20, 22], [CAR.floorRear, CAR.tunnelTop + 1.5]]);
  const keel = (x) => Math.min(34, half(x) * 0.62);
  function floorSection(x) {
    const h = half(x);
    const zc = ceiling(x);
    const zk = centre(x);
    const zd = deck(x);
    const kh = keel(x);
    const edge = Math.max(4, Math.min(zk, zc - 1.5));
    const tIn = kh + (h - kh) * 0.08;
    const tOut = h - (h - kh) * 0.14;
    const out = [];
    const arch = (y0, y1, zLow, zHigh) => {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        out.push([y0 + (y1 - y0) * t, zLow + (zHigh - zLow) * Math.sin(t * Math.PI) ** 0.7]);
      }
    };
    out.push([h, edge + 1], [tOut + (h - tOut) * 0.2, edge + 0.6]);
    arch(tOut, tIn, edge + 0.3, zc);
    out.push([kh, zk], [-kh, zk]);
    arch(-tIn, -tOut, edge + 0.3, zc);
    out.push([-tOut - (h - tOut) * 0.2, edge + 0.6], [-h, edge + 1]);
    // The top: the edge rolls up into the deck.
    out.push([-h, edge + 2.4], [-h + 1.4, zd + 0.1], [-h * 0.8, zd + 0.5], [0, zd + 0.9], [h * 0.8, zd + 0.5], [h - 1.4, zd + 0.1], [h, edge + 2.4]);
    return out;
  }
  const xs = [...range(CAR.floorRear, -122, 4), -121, -119, -117, -116, ...range(-114, 136, 3)];
  M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "chassis.floor", F: XF, caps: ["carbon2", "carbon2"], stations: xs.map((x) => ({ s: r3(x), poly: roundPoly(ccw(floorSection(x))) })), label: "floor" });
  // Plank under the channel with titanium skid blocks set into it (art. C3.6).
  M.box("chassis", "gold", [XR + 60, -10, 3], [CAR.frontAxle - 52, 10, 4.2], { r: 0.6, name: "chassis.plank", label: "plank" });
  for (const x of [XR + 70, 30, CAR.frontAxle - 62]) M.box("chassis", "ti", [x - 3, -6, 2.6], [x + 3, 6, 3], { r: 0.4, name: "chassis.skid", label: "plank" });
  // The floor fences of 2026 stand at the throat, ahead of the rear axle (appendix C2 §33.3: between 315 mm ahead of
  // and 135 mm behind it, 170-310 mm from the centre line, up to 225 mm tall): three curved vanes a side.
  for (const side of [1, -1]) for (let i = 0; i < 3; i++) {
    const x0 = XR + 28 - i * 6;
    const y = side * (18 + i * 5.5);
    const fence = [[x0 - 24, 4.2], [x0, 4.2], [x0 + 3, 7.5 - i * 0.5], [x0 - 10, 9.5 - i * 0.8], [x0 - 24, 7.5 - i * 0.6]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "chassis.fence", F: YF, A: ccw(fence), B: ccw(fence), s0: y - 0.35, s1: y + 0.35, label: "fence" });
  }
  // The splitters on the floor's leading edge under the inlets, five short upright vanes a side (front view).
  for (const [i, y] of [36, 41.5, 47, 52.5, 58].entries()) M.parts.push(...both({ ...wall("chassis", "carbon", "chassis.splitter", range(66 + (58 - y) * 0.75, 86 + (58 - y) * 0.62, 4), (x) => y + (x - 80) * 0.12, () => 8.6, (x) => 22 - i * 0.5 - Math.max(0, 74 - x) * 0.55, 0.45), label: "fence" }));
  // The boards ahead of the sidepods, the 2026 rules' "wheel wake control boards" (measured: side and plan views): a
  // tall upper board that tapers back to a point at the pod's foot, under it a deep slat and two thin ones, all on a
  // curve that runs in towards the car; a stay across to the tub.
  const by = curve([[48, 73], [62, 75.6], [80, 80.4], [104, 86.8], [119, 86.4]]);
  const wallN = (name, x0, x1, z0, z1, dy, t = 0.6) => M.parts.push(...both({ ...wall("chassis", "carbon", name, range(x0, x1, 3), (x, top) => by(x) + dy - (top ? 1.2 : 0), z0, z1, t), label: "edgewing" }));
  wallN("chassis.board", 50, 113, curve([[50, 25.2], [66, 24.4], [74, 24], [119, 24]]), curve([[50, 25.9], [73, 36], [119, 36.2]]), 0);
  wallN("chassis.slat", 58, 113, () => 17, curve([[58, 21], [70, 23], [119, 23]]), 0.8);
  wallN("chassis.slat", 52, 113, () => 13.6, () => 16, 1.8);
  wallN("chassis.slat", 50, 119, () => 9.6, curve([[50, 11.4], [108, 12.6], [119, 11]]), 2.8);
  for (const x of [76, 92, 108]) M.parts.push(...both({ ...wall("chassis", "carbon2", "chassis.slatpost", range(x, x + 1.2, 0.6), (q, top) => by(q) + (top ? 0.2 : 2.4), () => 10, () => 25, 1.2), label: "edgewing" }));
  M.parts.push(...both({ ...blade("chassis", "carbon", "chassis.boardstay", [107, 23, 34], [107, 86, 33], 4, 1), label: "edgewing" }));
  // The board's foot: a flat shelf inboard of it, low over the ground, that joins the floor's leading edge.
  const shelf = curve([[60, 64], [84, 66], [112, 67.5], [119, 70]]);
  M.parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "chassis.shelf", F: XF, caps: ["carbon", "carbon"], stations: range(56, 113, 3).map((x) => ({ s: r3(x), poly: roundPoly([[shelf(x), 9.4], [by(x) + 2, 9], [by(x) + 2, 9.7], [shelf(x), 10.2]]) })), label: "edgewing" }));
  // The floor's rolled edge beside the pods and, ahead of the rear tyre, the upswept deflector and three slots.
  M.parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "chassis.edgewing", F: XF, caps: ["carbon", "carbon"], stations: range(-80, 48, 4).map((x) => { const h = half(x); const k = 1 - Math.abs((x + 16) / 64) ** 4; return { s: r3(x), poly: roundPoly([[h - 5, 10], [h + 0.5, 11 + 1.2 * k], [h + 0.7, 12 + 1.6 * k], [h - 5, 10.8]]) }; }), label: "edgewing" }));
  M.parts.push(...both({ ...wall("chassis", "pad", "chassis.deflector", range(-117, -78, 3), (x, top) => 60.5 - (top ? 3.5 * smooth((-84 - x) / 28) : 0) - Math.max(0, x + 90) * 0.25, () => 9.8, curve([[-117, 28], [-108, 27], [-96, 21], [-86, 13], [-78, 10.6]]), 0.6), label: "edgewing" }));
  for (let i = 0; i < 3; i++) M.parts.push(...both({ ...blade("chassis", "carbon", "chassis.floorslot", [-90 - i * 7, 60, 10.6], [-85 - i * 7, 64.6, 10.9], 2.4, 1.3), label: "edgewing" }));
  // Diffuser strakes at the exit: a vertical strake at each tunnel's outer wall and the channel's side.
  for (const side of [1, -1]) for (const y of [34.5, 44]) {
    const strake = [[XR - 20, deck(XR - 20) - 2], [CAR.floorRear, CAR.tunnelTop + 1.4], [CAR.floorRear, CAR.tunnelTop + 4], [XR - 20, deck(XR - 20) + 1]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.strake", F: YF, A: ccw(strake), B: ccw(strake), s0: side * y - 0.4, s1: side * y + 0.4, label: "diffuser" });
  }
  return M;
}
