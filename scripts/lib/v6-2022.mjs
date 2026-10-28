// The 1.6-litre 90° V6 turbo hybrid power unit of the 2014 rules as frozen for 2022-25, built for the 2022-24 cars on
// this site (Ferrari 066/7, Honda RBPTH001, Mercedes-AMG F1 M15 E Performance). A fork of the 2017-21 cars' builder
// (scripts/lib/v6-2017.mjs). The 2022 rules kept the architecture (six cylinders in a 90° vee, an 80 mm bore, one
// turbocharger, a 120 kW MGU-K on the crank and an MGU-H on the turbo shaft, an energy store and control electronics),
// moved the fuel to E10 (at least 10% advanced sustainable ethanol, art. 16.4.4) and froze the specifications from
// March 2022 to the end of 2025 (appendix 4), so what tells the three apart is their 2021-22 design: where the turbo's
// halves sit (Mercedes and Honda split them, compressor at the front and turbine at the rear with the MGU-H in the vee;
// Ferrari keeps both at the rear), the block's length and the heads' height, the plenum's shape and the covers' colours.
// Extra options over the 2017 builder: plenum "flat" (a wide, low lid) and blockMat (the block's and heads' colour).
// Block length, every internal dimension and the parts' exact shapes were not published: they are estimated.
// Units: 10 mm, x forward (the front face is x = 0), y across, z up; the crank axis at z = 10, the sump at z = 0.
import { X, Y, Z, frame, frameAlong, model, rect, rounded, smoothPath } from "./model3d.mjs";

// options:
//   turbo      "split" (compressor at the front, turbine at the rear, the shaft and MGU-H in the vee) or "rear"
//              (compressor and turbine together behind the engine, the MGU-H between them)
//   wastegate  "merged" (the wastegate pipe joins the tailpipe) or "separate" (its own pipes either side, 2016)
//   cover      cam cover material; plenumMat the plenum's; pipe the exhaust's
//   tail       how far the tailpipe runs back from the turbine (the car's drawing sets its own)
//   L          block length (default 34); H1 the cylinder head's top along the bank (default 26.5; lower is a
//              more compact head); plenum "tall", "low" or "round"; shield a material for a heat shield over the
//              turbine (none by default); coil the ignition coils' caps' material; wrap a material for heat
//              wrap over the exhaust primaries (none by default)
export function buildV6({ turbo = "split", wastegate = "separate", cover = "carbon", plenumMat = "carbon", pipe = "heat3", tail = 12, L: blockL = 34, H1 = 26.5, plenum = "tall", shield = null, coil = "black", wrap = null, blockMat = "alu" } = {}) {
  const M = model();
  const CRANK = 10;
  const HALF = Math.PI / 4; // half the 90° vee
  const SIN = Math.sin(HALF);
  const COS = Math.cos(HALF);
  // The block runs from x = -F (behind the front gear train) to x = -F - L.
  const split = turbo === "split";
  const F = split ? 11 : 2;
  const L = blockL;
  const B = -F - L; // the block's rear face
  const AXIAL = (x0) => frame([x0, 0, 0], [-1, 0, 0], Y, Z);
  // A point on a bank: t along the cylinder axis from the crank, w across it (positive toward the outside).
  const onBank = (side, t, w) => [side * (SIN * t + COS * w), CRANK + COS * t - SIN * w];
  const outward = (side) => [0, side * COS, -SIN];
  const upBank = (side) => [0, side * SIN, COS];
  const bankQuad = (side, t0, t1, w0, w1) => {
    const pts = [onBank(side, t0, w0), onBank(side, t0, w1), onBank(side, t1, w1), onBank(side, t1, w0)];
    return side > 0 ? pts : pts.reverse();
  };
  // Three cylinders a bank (80 mm bore, about 106 mm apart: estimated); the far bank offset by a big-end's width.
  const cylX = (side, i) => -F - 6.5 - i * 10.6 - (side > 0 ? 0 : 1.6);
  // The turbo shaft's axis.
  // The heads' top sets how high everything over the vee sits.
  const DROP = (26.5 - H1) * COS;
  const SHAFT_Z = 27 - DROP;

  // ---------- crankcase and sump ----------
  const CASE = rounded([[-13, 2], [13, 2], [14.5, 6], [14.5, 12], [10, 17], [-10, 17], [-14.5, 12], [-14.5, 6]], 1.5, 4);
  M.shape("block", blockMat, AXIAL(-F), CASE, 0, L, { bevel: 0.5, name: "block.crankcase", label: "block" });
  M.shape("block", "mag", AXIAL(-F + 1), rounded(rect(-13.5, 0, 13.5, 2), 0.8, 3), 0, L + 2, { bevel: 0.3, name: "block.sump", label: "sump" });
  for (let x = -F - 3; x > B; x -= 6) for (const side of [1, -1]) M.bolt("block", [x, side * 13.7, 1.2], [0, side, 0], 0.8, 0.4);
  for (let i = 0; i < 3; i++) M.cyl("ancillary", "alu", frameAlong([-F - 5 - i * 5.4, -15.8, 5.6], X), -4.6, 0, 2, { name: "ancillary.scavenge", label: "oilpump" });

  // ---------- banks, heads and cam covers ----------
  for (const side of [1, -1]) {
    M.shape("block", blockMat, AXIAL(-F), rounded(bankQuad(side, 7, 19, -5.6, 5.6), 1, 3), 0, L, { bevel: 0.4, name: "block.bank", label: "block" });
    M.shape("heads", blockMat, AXIAL(-F + 0.5), rounded(bankQuad(side, 19, H1, -6.8, 6.8), 1.2, 4), 0, L + 1, { bevel: 0.6, name: "heads.head", label: "head" });
    M.shape("camcovers", cover, AXIAL(-F - 1), rounded(bankQuad(side, H1, H1 + 2.5, -6.3, 6.3), 1.4, 5), 0, L - 2, { bevel: 0.6, name: "camcovers.cover", label: "camcover" });
    for (let i = 0; i < 3; i++) {
      const [y, z] = onBank(side, H1 + 2.5, -2.4);
      M.cyl("camcovers", coil, frameAlong([cylX(side, i), y, z], upBank(side)), 0, 0.8, 1.3, { name: "camcovers.coil", label: "coil" });
    }
    for (let x = -F - 4; x > B + 3; x -= 6) for (const w of [-6.8, 6.8]) {
      const [y, z] = onBank(side, H1 + 0.2, w);
      M.bolt("camcovers", [x, y, z], upBank(side), 0.7, 0.4);
    }
  }

  // ---------- front: gear train cover, pumps, mounts ----------
  const timing = rounded([[-14.5, 2], [14.5, 2], [14.5, 12], onBank(1, H1 + 1.5, 6.8), onBank(1, H1 + 2.5, -5.6), [0, 20 - DROP], onBank(-1, H1 + 2.5, -5.6), onBank(-1, H1 + 1.5, 6.8), [-14.5, 12]], 2, 5);
  M.shape("front", "mag", frame([-F, 0, 0], X, Y, Z), timing, 0, 2.2, { bevel: 0.6, name: "front.timing", label: "timing" });
  for (const side of [1, -1]) {
    M.cyl("front", "alu", frameAlong([-F + 2.2, side * 9.5, 5.5], X), 0, 3, 2.7, { name: "front.waterpump", label: "waterpump" });
    M.cyl("front", "steel", frameAlong([-F + 2.2, side * 12.5, 13], X), 0, 2, 1.3, { name: "front.mount", label: "mount" });
  }
  for (const [y, z] of [[-11, 3.5], [11, 3.5], [0, 3.5], [-13, 11], [13, 11]]) M.bolt("front", [-F + 2.2, y, z], X, 0.85, 0.5);

  // ---------- turbocharger and MGU-H ----------
  // Compressor: a volute with its inlet facing up and forward to the airbox duct. Turbine: a smaller volute fed by
  // both banks' exhausts. The MGU-H rides on the shaft between them.
  const compressorAt = split ? [-5, 0, SHAFT_Z] : [B - 12, 0, SHAFT_Z];
  const turbineAt = split ? [B - 6, 0, SHAFT_Z] : [B - 3, 0, SHAFT_Z];
  const CF = frameAlong(compressorAt, X);
  M.lathe("turbo", "alu", CF, [[-3.6, 0], [-3.6, 8.2], [-2, 9.4], [2, 9.4], [3.2, 7.6], [3.6, 5.4], [3.6, 0]], { name: "turbo.compressor", label: "compressor" });
  M.torus("turbo", "alu", CF, 0, 9.4, 1.2, { name: "turbo.volute", label: "compressor" });
  M.ring("turbo", "polish", frameAlong([compressorAt[0] + (split ? 3.6 : 3.6), 0, SHAFT_Z], X), [[5.4, 0], [5.6, 2], [6.4, 3.6]], { name: "turbo.eye", label: "compressor", segments: 40 });
  // Charge air out of the volute's top, to the intercooler (not part of the power unit) and back into the plenum.
  const outlet = [compressorAt[0], 0, SHAFT_Z + 9.4];
  M.tube("turbo", "alu", smoothPath([outlet, [compressorAt[0], 4, SHAFT_Z + 13], [compressorAt[0] - 2, 12, SHAFT_Z + 14]], 8), 2.6, { name: "turbo.charge", label: "charge" });
  const TF = frameAlong(turbineAt, X);
  M.lathe("turbo", "heat4", TF, [[-3, 0], [-3, 5], [-2, 7.2], [2, 7.2], [3, 5.6], [3, 0]], { name: "turbo.turbine", label: "turbine" });
  M.torus("turbo", "heat5", TF, 0, 7.2, 1.3, { name: "turbo.housing", label: "turbine" });
  // A heat shield wrapped over the turbine's top half.
  if (shield) M.ring("turbo", shield, frameAlong([turbineAt[0] - 3.4, 0, SHAFT_Z], X), [[9.4, 0], [9.6, 3.4], [9.4, 6.8]], { name: "turbo.shield", label: "shield", segments: 48 });
  // The shaft and the MGU-H: through the vee (split) or short, between the halves (rear).
  const shaftFront = split ? compressorAt[0] - 3.6 : compressorAt[0] + 3.6;
  const shaftBack = split ? turbineAt[0] + 3 : turbineAt[0] - 3;
  const SF = frameAlong([shaftFront, 0, SHAFT_Z], [-1, 0, 0]);
  M.cyl("turbo", "steel", SF, 0, Math.abs(shaftFront - shaftBack), 1.1, { name: "turbo.shaft", label: "shaft" });
  const hMid = split ? -F - L / 2 : (compressorAt[0] + turbineAt[0]) / 2;
  const HF = frameAlong([hMid + 6, 0, SHAFT_Z], [-1, 0, 0]);
  M.lathe("mguh", "alu", HF, [[0, 0], [0, 3.6], [0.8, 4.4], [11.2, 4.4], [12, 3.6], [12, 0]], { name: "mguh.motor", label: "mguh" });
  for (const s of [2.5, 5, 7.5, 10]) M.torus("mguh", "alu", HF, s, 4.45, 0.25, { name: "mguh.fin" });
  M.box("mguh", "black", [hMid + 6, -1.6, SHAFT_Z + 1.5], [hMid + 8.4, 1.6, SHAFT_Z + 4.2], { r: 0.5, name: "mguh.terminal", label: "mguh" });

  // ---------- plenum over the vee ----------
  // Tall: a flat-topped box with straight sides; low: wide and shallow; round: a domed top.
  const BOXES = {
    tall: [[-19, 42], [-19, 37], [-13, 32.5], [-6, 31.5], [6, 31.5], [13, 32.5], [19, 37], [19, 42], [10, 45], [-10, 45]],
    low: [[-20, 39.5], [-20, 36], [-13, 32.5], [-6, 31.5], [6, 31.5], [13, 32.5], [20, 36], [20, 39.5], [14, 41.5], [-14, 41.5]],
    round: [[-18, 40], [-18, 36], [-13, 32.5], [-6, 31.5], [6, 31.5], [13, 32.5], [18, 36], [18, 40], [12, 45.5], [0, 47.5], [-12, 45.5]],
    flat: [[-21, 38.5], [-21, 35.5], [-13, 32.5], [-6, 31.5], [6, 31.5], [13, 32.5], [21, 35.5], [21, 38.5], [18, 40.5], [-18, 40.5]],
  };
  const BOX = rounded(BOXES[plenum].map(([y, z]) => [y, z - DROP]), plenum === "round" ? 4 : 2.4, 4);
  M.shape("airbox", plenumMat, AXIAL(-F - 1), BOX, 0, L - 2, { bevel: 0.9, name: "airbox.plenum", label: "plenum" });
  // The charge-air return from the intercooler, into the plenum's flank.
  M.tube("airbox", "alu", smoothPath([[-F - 4, 16, 44 - DROP], [-F - 6, 18, 40 - DROP], [-F - 8, 18.5, 38 - DROP]], 8), 2.4, { name: "airbox.return", label: "plenum" });
  for (const side of [1, -1]) for (let x = -F - 5; x > B + 3; x -= 9) M.cyl("airbox", "steel", frameAlong([x, side * (plenum === "low" ? 20.4 : plenum === "round" ? 18.4 : plenum === "flat" ? 21.4 : 19.4), 38 - DROP], [0, side, 0]), 0, 0.35, 0.55, { name: "airbox.fastener" });
  // Injectors: direct injection into each cylinder (500 bar maximum under the rules), on rails along the heads.
  for (const side of [1, -1]) {
    const [ry, rz] = onBank(side, H1 + 0.5, -8.6);
    M.cyl("intake", "polish", frameAlong([-F - 2, ry, rz], [-1, 0, 0]), 0, L - 4, 0.7, { name: "intake.rail", label: "rail" });
    for (let i = 0; i < 3; i++) M.cyl("intake", "black", frameAlong([cylX(side, i), ry, rz - 0.6], Z), -1.2, 0.2, 0.6, { name: "intake.injector", label: "rail" });
  }

  // ---------- exhaust: three primaries a bank into the turbine ----------
  for (const side of [1, -1]) {
    const tag = side > 0 ? "N" : "F";
    for (let i = 0; i < 3; i++) {
      const x = cylX(side, i);
      const port = onBank(side, 23, 6.8);
      const out = onBank(side, 21, 10.5);
      const lane = i - 1;
      const points = [
        [x, port[0], port[1]],
        [x - 1.2, out[0], out[1]],
        [x - 5, side * (24 + Math.abs(lane) * 0.6), 13 + lane * 2.6],
        [B + 2, side * (21 + lane * 1.2), 15 + lane * 2.2],
        [turbineAt[0] + 1, side * 8.5, SHAFT_Z - 2 + lane * 1.4],
      ];
      M.tube(`exhaust${tag}`, wrap ?? pipe, smoothPath(points, 10), wrap ? 2.2 : 1.9, { name: `exhaust${tag}.primary`, label: "primary" });
      M.cyl(`exhaust${tag}`, "polish", frameAlong([x, port[0], port[1]], outward(side)), -0.6, 0.8, 2.3, { name: `exhaust${tag}.flange`, label: "primary" });
    }
    // Wastegate: a valve on each bank's pipes that lets gas round the turbine.
    const wg = [turbineAt[0] + 4, side * 13, SHAFT_Z + 1];
    M.cyl(`exhaust${tag}`, "heat5", frameAlong(wg, Z), -2.4, 2.4, 1.9, { name: `exhaust${tag}.wastegate`, label: "wastegate" });
    M.cyl(`exhaust${tag}`, "black", frameAlong([wg[0], wg[1], wg[2] + 2.4], Z), 0, 1.6, 1.2, { name: `exhaust${tag}.actuator`, label: "wastegate" });
    if (wastegate === "separate") {
      // From 2016, each wastegate's gas leaves through its own small pipe beside the tailpipe.
      M.tube(`exhaust${tag}`, "heat5", smoothPath([[wg[0], wg[1], wg[2] - 2.4], [wg[0] - 4, side * 7, SHAFT_Z - 3], [turbineAt[0] - tail * 0.6, side * 4.6, SHAFT_Z + 2], [turbineAt[0] - tail - 2, side * 4.6, SHAFT_Z + 6]], 10), 1.1, { name: `exhaust${tag}.wgpipe`, label: "wgpipe" });
    } else {
      M.tube(`exhaust${tag}`, "heat5", smoothPath([[wg[0], wg[1], wg[2] - 2.4], [wg[0] - 3, side * 8, SHAFT_Z - 4], [turbineAt[0] - 6, side * 2.5, SHAFT_Z - 2]], 10), 1.1, { name: `exhaust${tag}.wgpipe`, label: "wastegate" });
    }
  }
  // The single tailpipe from the turbine's outlet, back and up (2014 rules: one exit, on the car's centre line).
  const tailPts = smoothPath([[turbineAt[0] - 3, 0, SHAFT_Z - 1], [turbineAt[0] - 5.5, 0, SHAFT_Z - 1.5], [turbineAt[0] - tail * 0.6, 0, SHAFT_Z + 1], [turbineAt[0] - tail, 0, SHAFT_Z + 4]], 10);
  M.tube("tail", pipe, tailPts, 3.4, { name: "tail.tailpipe", label: "tailpipe" });
  const end = tailPts[tailPts.length - 1];
  const back = tailPts[tailPts.length - 3];
  M.ring("tail", "heat5", frameAlong(end, [end[0] - back[0], end[1] - back[1], end[2] - back[2]]), [[3.4, 0], [3.5, 1], [3.6, 1.6]], { name: "tail.mouth", label: "tailpipe", segments: 40 });

  // ---------- MGU-K ----------
  // Low on the left of the block, geared to the crank from the front gear train (120 kW at most).
  const KF = frameAlong([-F - 1, 17.5, 6.5], [-1, 0, 0]);
  M.lathe("mguk", "alu", KF, [[0, 0], [0, 4.2], [1, 4.8], [15, 4.8], [16, 4], [16, 0]], { name: "mguk.motor", label: "mguk" });
  for (const s of [3, 6, 9, 12]) M.torus("mguk", "alu", KF, s, 4.85, 0.3, { name: "mguk.fin" });
  M.cyl("mguk", "black", frameAlong([-F + 1, 17.5, 6.5], X), -2, 0.2, 2.8, { name: "mguk.drive", label: "mguk" });
  M.box("mguk", "black", [-F - 13, 21.4, 5], [-F - 6, 24, 9], { r: 0.6, name: "mguk.terminal", label: "mguk" });

  // ---------- energy store and control electronics ----------
  // In the car both sit inside the monocoque, under the fuel cell, ahead of the engine: placed here where they
  // would be in the car (shape, size and position representative).
  const ES = [2, -13, 0];
  M.box("es", "black", ES, [24, 13, 7], { r: 1.2, name: "es.battery", label: "es" });
  for (let i = 0; i < 5; i++) M.box("es", "carbon", [3.5 + i * 4.2, -12, 7], [6.5 + i * 4.2, 12, 7.6], { r: 0.4, name: "es.rib" });
  M.box("es", "plate", [14, -9, 7.6], [23, 9, 10.4], { r: 0.8, name: "es.ce", label: "ce" });
  // High-voltage cables (orange): MGU-K and MGU-H to the control electronics.
  M.tube("mguk", "hv", smoothPath([[-F - 9.5, 24, 7], [-F - 4, 25, 9], [4, 18, 10], [14, 8, 9.6]], 10), 0.6, { name: "mguk.cable", label: "mguk" });
  M.tube("mguh", "hv", smoothPath([[hMid + 8.4, 0.8, SHAFT_Z + 3.4], [-F - 2, 4, SHAFT_Z + 4.6], [-F + 1, 11, SHAFT_Z + 4], [2, 12.5, 18], [8, 9, 12], [15, 3, 10.4]], 10), 0.6, { name: "mguh.cable", label: "mguh" });

  // ---------- rear: clutch ----------
  const BACK = frameAlong([B, 0, CRANK], [-1, 0, 0]);
  M.lathe("clutch", "steel", BACK, [[0, 0], [0, 4.8], [0.8, 4.8], [0.8, 0]], { name: "clutch.flywheel", label: "clutch" });
  M.lathe("clutch", "carbon", BACK, [[0.8, 0], [0.8, 3.9], [4, 3.9], [4, 0]], { name: "clutch.pack", label: "clutch" });
  M.lathe("clutch", "alu", BACK, [[4, 0], [4, 1.6], [5.6, 1.4], [5.6, 0]], { name: "clutch.hub", label: "clutch" });

  const pieces = {
    block: { move: [0, 0, 0] },
    heads: { move: [0, 0, 0] },
    ancillary: { move: [0, 0, 0] },
    camcovers: { move: [0, 0, 14] },
    airbox: { move: [0, 0, 26] },
    intake: { move: [0, 0, 16] },
    turbo: { move: [0, 0, 40] },
    mguh: { move: [0, 0, 30] },
    exhaustN: { move: [0, 24, 0] },
    exhaustF: { move: [0, -24, 0] },
    tail: { move: [-16, 0, 0] },
    mguk: { move: [0, 22, -2] },
    es: { move: [18, 0, -4] },
    front: { move: [14, 0, 0] },
    clutch: { move: [-18, 0, 0] },
  };
  const groups = {
    airbox: ["airbox"],
    turbo: ["airbox", "turbo", "mguh", "tail"],
    mguh: ["airbox", "mguh"],
    mguk: ["mguk"],
    es: ["es"],
    exhaust: ["exhaustN", "exhaustF", "tail"],
    camcovers: ["airbox", "intake", "camcovers"],
    clutch: ["clutch"],
    block: ["airbox", "intake", "camcovers", "turbo", "mguh", "tail", "exhaustN", "exhaustF", "mguk", "es", "front", "clutch"],
  };
  const stagger = ["airbox", "intake", "camcovers", "mguh", "turbo", "tail", "exhaustN", "exhaustF", "mguk", "es", "front", "clutch", "block", "heads", "ancillary"];
  return { parts: M.parts, pieces, groups, stagger, F, L, compressorAt, turbineAt, SHAFT_Z };
}
