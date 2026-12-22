// The 2026 cars' wings and floor in detail, for each car's 3D view and its parts' own pages. The rules' figures and the
// builders are shared; every outline that sets one car apart comes from its own aero3d.mjs.
import { X, Y, Z, frame, frameAlong, model } from "./model3d.mjs";
import { aerofoil, blade, both, ccw, curve, range, wall } from "./body2026.mjs";

export { curve };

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
export function frontWing2026(CAR, S, M = model()) {
  // Three elements, strongly swept: the leading edge stands level with the nose's tip on the centre line and 150 mm
  // further back at the endplates; the trailing edge curves back outboard. The main plane passes under the nose, the
  // nose stands on two pylons on it, and the two flaps begin either side of the nose. The outlines are each car's own.
  const TIP = 61.6;
  const v = (y) => Math.abs(y);
  const { lead, cut1, cut2, trail, zl, z1, z2, zt, mats } = S;
  wing(M, "frontWing", mats.main, "frontWing.main", -TIP, TIP, 1.6, (y) => between([lead(v(y)), zl(v(y))], [cut1(v(y)), z1(v(y))], 0.1, 0.05), "fwmain");
  for (const side of [1, -1]) {
    const [i, o] = [side * 11.5, side * TIP];
    wing(M, "frontWing", mats.flap, "frontWing.flap", i, o, 1.6, (y) => between([cut1(v(y)) + 3.4, z1(v(y)) + 1.5], [cut2(v(y)), z2(v(y))], 0.085, 0.07), "fwflap");
    wing(M, "frontWing", mats.flap2, "frontWing.flap2", i, o, 1.6, (y) => between([cut2(v(y)) + 3, z2(v(y)) + 1.4], [trail(v(y)), zt(v(y))], 0.075, 0.08), "fwflap2");
    // The strip on the last flap's trailing edge.
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", points: range(13, TIP - 1, 4).map((y) => [r3(trail(y) - 0.1), r3(side * y), r3(zt(y) + 0.5)]), r: 0.22, label: "gurney" });
    // Slot-gap separators: small upright brackets between the main plane and the first flap, five a side.
    for (const y of [19, 28, 37, 46, 55]) M.shape("frontWing", "carbon", YF, ccw([[cut1(y) + 6, z1(y) - 0.7], [cut1(y) - 3, z1(y) + 0.2], [cut1(y) - 3.6, z1(y) + 2.4], [cut1(y) + 5, z1(y) + 1.6]]), side * y - 0.15, side * y + 0.15, { name: "frontWing.bracket" });
    // Endplate: its front edge rounded, its top level over the rear half, its foot turned out into the footplate.
    M.shape("frontWing", mats.plate, YF, ccw(smoothClosed(S.plate)), side > 0 ? TIP : -TIP - 1.1, side > 0 ? TIP + 1.1 : -TIP, { bevel: 0.3, name: "frontWing.endplate", label: "endplate" });
    // The footplate, a gull section 270 mm wide to the rules' 900 mm: a channel along the endplate, a ridge, and the
    // outer edge rolled down; its front edge swept.
    const gull = [[TIP + 0.6, 10.4], [66, 9.6], [70, 9.8], [74, 11.6], [78, 14.6], [81.6, 16.6], [84.6, 16.4], [87.2, 14.4], [89, 11.6], [90, 9.4]];
    const skin = [...gull, ...[...gull].reverse().map(([y, z], k) => [y - (k < 3 ? 0.5 : 0), z + 0.55])];
    const [f0, f1, f2] = S.foot;
    const foot = (x) => { const poly = skin.map(([y, z]) => [r3(side * y), r3(z - 1.4 * smooth((x - f2 + 25) / 28)), r3(x > f1 ? -0.3 * (y - TIP) : 0)]); return side > 0 ? poly : poly.reverse(); };
    M.parts.push({ kind: "sweep", piece: "frontWing", mat: mats.foot ?? "carbon2", name: "frontWing.footplate", F: XF, caps: ["carbon", "carbon"], stations: [...range(f0, f1, 6), ...range(f1 + 2, f2, 3)].map((x) => ({ s: r3(x), poly: foot(x) })), label: "footplate" });
    // The winglet high on the endplate's outer face: a thin plate, a point at its front and 150 mm wide behind, its
    // outer rear corner turned up; and the small fin on the footplate's rear (gallery photographs, Austria).
    const [d0, d1, dz, dw] = S.dive;
    const out = (x) => 1.2 + dw * smooth((d1 - x) / 22);
    const dive = (x) => {
      const z = dz + (d1 - x) * 0.05;
      const w = out(x);
      const lift = 2.6 * smooth((d0 + 14 - x) / 8);
      const line = [[62.4, 0], [62.4 + w * 0.5, 0.1], [62.4 + w * 0.85, 0.3], [62.4 + w, 0.4 + lift]];
      const poly = [...line, ...[...line].reverse().map(([y, d], k) => [y - (k ? 0 : 0.6), d + 0.7])].map(([y, d]) => [r3(side * y), r3(z + d)]);
      return side > 0 ? poly : poly.reverse();
    };
    M.parts.push({ kind: "sweep", piece: "frontWing", mat: mats.dive ?? "carbon", name: "frontWing.diveplane", F: XF, caps: ["carbon", "carbon"], stations: range(d0, d1, 2).map((x) => ({ s: x, poly: dive(x) })), label: "diveplane" });
    M.parts.push({ ...wall("frontWing", "carbon", "frontWing.footfin", range(f0 + 1, f0 + 13, 2), () => side * 81, () => 16.4, curve([[f0 + 1, 22.6], [f0 + 10, 22], [f0 + 13, 18]]), 0.6), label: "footplate" });
    // The end strip of the flaps by the endplate, and the flap's pivot fairing.
    if (mats.tip) wing(M, "frontWing", mats.tip, "frontWing.tip", side * 57.6, side * 61.2, 0.9, (y) => between([cut2(v(y)) + 1, z2(v(y)) + 2.35], [trail(v(y)) + 0.6, zt(v(y)) + 0.35], 0.03, 0.08), "tip");
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon", name: "frontWing.adjuster", points: S.adjuster.map(([x, y, z]) => [x, side * y, z]), r: 0.75, label: "adjuster" });
    // Strakes under the wing, 450-555 mm out (appendix C2 §27).
    for (const y of [46, 52]) M.shape("frontWing", "carbon", YF, ccw([[lead(y) - 6, 11.4], [268, 15.4], [262, 8.6], [lead(y) - 10, 7.4]]), side * y - 0.25, side * y + 0.25, { bevel: 0.08, name: "frontWing.strake", label: "strake" });
    // The nose's pylons, leaning out from the nose's flank to the main plane (art. C3.10.7).
    M.parts.push({ ...blade("frontWing", mats.pylon, "frontWing.pylon", [S.pylon[0][0], side * S.pylon[0][1], S.pylon[0][2]], [S.pylon[1][0], side * S.pylon[1][1], S.pylon[1][2]], 13, 1.3), label: "pylon" });
    for (const [x, z] of S.bolts) M.bolt("frontWing", [x, side * (TIP + 1.1), z], [0, side, 0], 0.7, 0.3);
  }
  return M;
}

// ---------- rear wing ----------
export function rearWing2026(CAR, S, M = model()) {
  // Three elements between endplates that lean in towards their feet to clear the tyres, the top at the rules' limit.
  // Drawn in Corner Mode, the flaps up.
  const tip = CAR.rearTip;
  const TIP = tip - 1;
  const bow = (y) => 1.1 * (1 - (Math.abs(y) / tip) ** 2);
  const el = (name, le, te, th, camber, label) => wing(M, "rearWing", S.mats[name.split(".")[1]], name, -TIP, TIP, 3, (y) => between([le[0], le[1] - bow(y)], [te[0], te[1] - bow(y)], th, camber), label);
  el("rearWing.main", ...S.main, "rwmain");
  el("rearWing.flap", ...S.flap, "rwflap");
  el("rearWing.flap2", ...S.flap2, "rwflap2");
  for (const side of [1, -1]) M.parts.push({ kind: "tube", piece: "rearWing", mat: "carbon2", name: "rearWing.gurney", points: range(1, TIP - 1, 6).map((y) => [-223, r3(side * y), r3(92 - bow(y))]), r: 0.25, label: "gurney" });
  // Endplates: swept through their height, upright over the wing, drawing in below it.
  const { yOut, xf, xr } = S;
  const ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
  for (const side of [1, -1]) {
    const at = (z) => { const y = yOut(z); const [f, r] = [xf(z), xr(z)]; const pts = range(0, 1, 1 / 10); const outer = pts.map((t) => [f + (r - f) * t, y]); const inner = [...pts].reverse().map((t) => [f + (r - f) * t, y - 1.1 * Math.min(1, 0.45 + 8 * t * (1 - t))]); const poly = [...outer, ...inner].map(([x, q]) => [x, side * q]); return ccw(poly); };
    M.parts.push({ kind: "sweep", piece: "rearWing", mat: S.mats.plate, name: "rearWing.endplate", F: ZF, caps: [S.mats.plate, S.mats.plate], stations: range(S.z0 ?? 29.5, 91.8, 2.4).map((z) => ({ s: r3(z), poly: roundPoly(at(z)) })), label: "rwendplate" });
    // Its rear light, a strip down the trailing edge between 700 and 870 mm up (C14.3.3); its outline is representative.
    const strip = (z) => ccw([[0.3, 0.15], [0.3, -0.95], [-0.45, -0.95], [-0.45, 0.15]].map(([x, y]) => [r3(xr(z) + x), r3(side * (yOut(z) + y))]));
    M.parts.push({ kind: "sweep", piece: "rearWing", mat: "lamp", name: "rearWing.light", F: ZF, caps: ["lamp", "lamp"], stations: range(73, 86, 1).map((z) => ({ s: z, poly: strip(z) })), label: "rwendplate" });
    for (const [x, z] of [[-178, 80], [-190, 81.5], [-202, 85], [-215, 89]]) M.bolt("rearWing", [x, side * tip, z], [0, side, 0], 0.7, 0.3);
    // A coloured flash at the flap's end.
    if (S.mats.flash) wing(M, "rearWing", S.mats.flash, "rearWing.flash", side * 51, side * (TIP - 0.4), 1, (y) => between([-211, 87.6 - bow(y)], [-222.6, 92.2 - bow(y)], 0.02, 0.06), "rwflap2");
    // Its fasteners at the endplate, ringed for the crew.
    M.parts.push({ kind: "studs", piece: "rearWing", mat: S.mats.ring, name: "rearWing.fastener", list: [[-197.6, 82.7], [-201.4, 83.7], [-205.4, 84.8], [-212, 88.2], [-215.6, 89.8]].flatMap(([x, z]) => [[[x, side * 54.4, z - bow(54)], [0.27, 0, 0.963]]]), r: 0.75, h: 0.55, sides: 20, label: "rwflap" });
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

// ---------- floor, channel, tunnels and diffuser ----------
export function floor2026(CAR, S, M = model()) {
  const XR = CAR.rearAxle;
  // The floor's body as one swept solid along x: at every station a closed (y, z) section. 2026 (appendix C2 §4): a
  // wide, nearly flat central channel whose ceiling may rise only to 165 mm at the exit, 300 mm behind the rear axle;
  // outboard of it the tunnels, shallower than 2022-25's, rising to 250 mm. Its plan: a narrow tray under the tub, full width (650 mm from the centre line) beside the sidepods, cut in ahead of
  // the rear tyres.
  const half = curve([...S.half, [CAR.floorRear, 50]]);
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
  // The boards ahead of the sidepods, the 2026 rules' "wheel wake control boards": each car's own upright plates and
  // slats, all on a curve that runs in towards the car; a stay across to the tub.
  const by = S.boardY;
  const wallN = (name, x0, x1, z0, z1, dy, t = 0.6, mat = "carbon") => M.parts.push(...both({ ...wall("chassis", mat, name, range(x0, x1, 3), (x, top) => by(x) + dy - (top ? 1.2 : 0), z0, z1, t), label: "edgewing" }));
  for (const board of S.boards) wallN(...board);
  for (const x of S.posts) M.parts.push(...both({ ...wall("chassis", "carbon2", "chassis.slatpost", range(x, x + 1.2, 0.6), (q, top) => by(q) + (top ? 0.2 : 2.4), () => 10, () => 25, 1.2), label: "edgewing" }));
  M.parts.push(...both({ ...blade("chassis", "carbon", "chassis.boardstay", ...S.boardStay, 4, 1), label: "edgewing" }));
  // The board's foot: a flat shelf inboard of it, low over the ground, that joins the floor's leading edge.
  const shelf = curve([[60, 64], [84, 66], [112, 67.5], [119, 70]]);
  M.parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "chassis.shelf", F: XF, caps: ["carbon", "carbon"], stations: range(56, 113, 3).map((x) => ({ s: r3(x), poly: roundPoly([[shelf(x), 9.4], [by(x) + 2, 9], [by(x) + 2, 9.7], [shelf(x), 10.2]]) })), label: "edgewing" }));
  // The floor's rolled edge beside the pods and, ahead of the rear tyre, the upswept deflector and three slots.
  M.parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "chassis.edgewing", F: XF, caps: ["carbon", "carbon"], stations: range(-80, 48, 4).map((x) => { const h = half(x); const k = 1 - Math.abs((x + 16) / 64) ** 4; return { s: r3(x), poly: roundPoly([[h - 5, 10], [h + 0.5, 11 + 1.2 * k], [h + 0.7, 12 + 1.6 * k], [h - 5, 10.8]]) }; }), label: "edgewing" }));
  M.parts.push(...both({ ...wall("chassis", "pad", "chassis.deflector", range(-117, -78, 3), (x, top) => 60.5 - (top ? 3.5 * smooth((-84 - x) / 28) : 0) - Math.max(0, x + 90) * 0.25, () => 9.8, curve(S.deflector ?? [[-117, 28], [-108, 27], [-96, 21], [-86, 13], [-78, 10.6]]), 0.6), label: "edgewing" }));
  for (let i = 0; i < 3; i++) M.parts.push(...both({ ...blade("chassis", "carbon", "chassis.floorslot", [-90 - i * 7, 60, 10.6], [-85 - i * 7, 64.6, 10.9], 2.4, 1.3), label: "edgewing" }));
  // Diffuser strakes at the exit: a vertical strake at each tunnel's outer wall and the channel's side.
  for (const side of [1, -1]) for (const y of [34.5, 44]) {
    const strake = [[XR - 20, deck(XR - 20) - 2], [CAR.floorRear, CAR.tunnelTop + 1.4], [CAR.floorRear, CAR.tunnelTop + 4], [XR - 20, deck(XR - 20) + 1]];
    M.parts.push({ kind: "loft", piece: "chassis", mat: "carbon2", name: "chassis.strake", F: YF, A: ccw(strake), B: ccw(strake), s0: side * y - 0.4, s1: side * y + 0.4, label: "diffuser" });
  }
  return M;
}
