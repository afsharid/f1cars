// The 2.4-litre 90° V8 of the 2006–13 rules, shared by the engines of that era on this site (Mercedes FO 108W
// and FO 108Z, Renault RS27). The rules fixed what they share: eight cylinders in a 90° vee, a 98 mm maximum
// bore, a 95 kg minimum weight, pneumatic valves of the period. What tells them apart is passed in: the cam
// covers' finish, the plenum's form, how the exhausts leave (up through the bodywork in 2009; low at the floor
// for an exhaust-blown diffuser in 2011; to the sidepods' tops in 2012), and the KERS motor-generator (MGU) where
// the car ran one. Block length, width and every internal dimension were not published: they are estimated.
// Units: 10 mm, x forward (the front face is x = 0), y across, z up; the crank axis at z = 12, the sump at z = 0.
import { X, Y, Z, frame, frameAlong, model, rect, rounded, smoothPath } from "./model3d.mjs";

// options:
//   L          block length, front face to rear face (default 56)
//   cover      cam cover material; strip: the coil strip's material; caps: filler cap material
//   plenum     "neck" (a carbon box with a forward neck that meets the airbox duct), "foil" (a tall
//              foil-wrapped box with a flat lid), "box" (a big flat-topped carbon box overhanging the banks), or
//              "low" (a wide, low carbon box)
//   plenumMat  the plenum's material
//   exhaust    "up" (tailpipes rising through the bodywork), "low" (run back and out to the floor ahead of the
//              rear tyres) or "ramp" (short pipes to the sidepods' tops)
//   kers       true: a motor-generator low on the left of the block, driven from the front gear train, with
//              orange high-voltage cables
export function buildV8({ L = 56, cover = "alu", strip = "carbon", caps = "cap_red", plenum = "neck", plenumMat = "carbon", exhaust = "up", kers = false, pipe = "steel" } = {}) {
  const M = model();
  const CRANK = 12;
  const HALF = Math.PI / 4; // half the 90° vee
  const SIN = Math.sin(HALF);
  const COS = Math.cos(HALF);
  const AXIAL = (x0 = 0) => frame([x0, 0, 0], [-1, 0, 0], Y, Z);
  // A point on a bank: t along the cylinder axis from the crank, w across it (positive toward the outside).
  const onBank = (side, t, w) => [side * (SIN * t + COS * w), CRANK + COS * t - SIN * w];
  const outward = (side) => [0, side * COS, -SIN];
  const upBank = (side) => [0, side * SIN, COS];
  const bankQuad = (side, t0, t1, w0, w1) => {
    const pts = [onBank(side, t0, w0), onBank(side, t0, w1), onBank(side, t1, w1), onBank(side, t1, w0)];
    return side > 0 ? pts : pts.reverse();
  };
  // Four cylinders a bank, 106 mm apart; the far bank offset rearward by a big-end bearing's width.
  const cylX = (side, i) => -8 - i * 10.6 - (side > 0 ? 0 : 1.6);

  // ---------- crankcase and sump ----------
  const CASE = rounded([[-14, 2], [14, 2], [15.5, 6], [15.5, 14], [11, 19], [-11, 19], [-15.5, 14], [-15.5, 6]], 1.5, 4);
  M.shape("block", "alu", AXIAL(0), CASE, 1, L - 1, { bevel: 0.5, name: "block.crankcase", label: "block" });
  M.shape("block", "mag", AXIAL(-1), rounded(rect(-14.5, 0, 14.5, 2), 0.8, 3), 0, L + 2, { bevel: 0.3, name: "block.sump", label: "sump" });
  for (let x = -3; x > -L; x -= 6) for (const side of [1, -1]) M.bolt("block", [x, side * 14.7, 1.2], [0, side, 0], 0.8, 0.4);
  // Scavenge pumps low on the right; the oil filler on the left.
  for (let i = 0; i < 4; i++) {
    M.cyl("ancillary", "alu", frameAlong([-6 - i * 5.4, -16.8, 6.2], X), -4.6, 0, 2.1, { name: "ancillary.scavenge", label: "oilpump" });
    M.cyl("ancillary", "anod_blue", frameAlong([-8.3 - i * 5.4, -18.6, 6.2], [0, -1, 0]), 0, 0.9, 0.8, { name: "ancillary.union", label: "oilpump" });
  }
  M.cyl("ancillary", "alu", frameAlong([-18, 15.4, 10], [0, 1, 0]), -1, 0.4, 2.2, { name: "ancillary.oilneck", label: "oilcap" });
  M.cyl("ancillary", caps, frameAlong([-18, 15.8, 10], [0, 1, 0]), 0, 1.6, 1.8, { name: "ancillary.oilcap", label: "oilcap" });

  // ---------- cylinder banks, heads and cam covers ----------
  for (const side of [1, -1]) {
    M.shape("block", "alu", AXIAL(0), rounded(bankQuad(side, 8, 22, -6.3, 6.3), 1, 3), 1, L - 1, { bevel: 0.4, name: "block.bank", label: "block" });
    M.shape("heads", "alu", AXIAL(0), rounded(bankQuad(side, 22, 30.5, -7.4, 7.4), 1.2, 4), 0.5, L - 0.5, { bevel: 0.6, name: "heads.head", label: "head" });
    M.shape("camcovers", cover, AXIAL(0), rounded(bankQuad(side, 30.5, 33, -6.9, 6.9), 1.4, 5), 2, L - 2, { bevel: 0.6, name: "camcovers.cover", label: "camcover" });
    M.shape("camcovers", strip, AXIAL(0), rounded(bankQuad(side, 32.6, 34.4, -6.2, -0.6), 0.6, 4), 4, L - 4, { bevel: 0.4, name: "camcovers.strip", label: "coil" });
    for (let i = 0; i < 4; i++) {
      const [y, z] = onBank(side, 34.4, -3.4);
      M.cyl("camcovers", "black", frameAlong([cylX(side, i), y, z], upBank(side)), 0, 0.8, 1.3, { name: "camcovers.coil", label: "coil" });
    }
    for (let x = -5; x > -L + 3; x -= 6) for (const w of [-7.4, 7.4]) {
      const [y, z] = onBank(side, 30.7, w);
      M.bolt("camcovers", [x, y, z], upBank(side), 0.7, 0.4);
    }
    for (let x = -4; x > -L + 2; x -= 10.6) {
      const [y, z] = onBank(side, 26, 7.4);
      M.bolt("heads", [x, y, z], outward(side), 1.0, 0.6);
    }
  }

  // ---------- front: timing cover, water pumps, mounts, valve air ----------
  const FRONT = frame([0, 0, 0], X, Y, Z);
  const timing = rounded([[-15.5, 2], [15.5, 2], [15.5, 14], onBank(1, 32, 7.4), onBank(1, 34, -6), [0, 24], onBank(-1, 34, -6), onBank(-1, 32, 7.4), [-15.5, 14]], 2, 5);
  M.shape("front", "mag", FRONT, timing, 0, 2.4, { bevel: 0.6, name: "front.timing", label: "timing" });
  for (const side of [1, -1]) {
    M.cyl("front", "alu", frameAlong([2.4, side * 10.5, 6], X), 0, 3.6, 3, { name: "front.waterpump", label: "waterpump" });
    M.cyl("front", "alu", frameAlong([2.4, side * 10.5, 6], X), 3.6, 4.8, 1.5, { name: "front.pumphub", label: "waterpump" });
    M.tube("front", "steel", smoothPath([[4.4, side * 13.2, 7], [4.4, side * 16.5, 11], [3.2, side * 19.6, 18], [1.2, side * 20.6, 22]], 8), 0.9, { name: "front.waterhose", label: "waterpump" });
    const [y, z] = onBank(side, 29, 0);
    M.cyl("front", "mag", frameAlong([2.4, y, z], X), 0, 1.4, 4.8, { name: "front.camdrive", label: "timing" });
    M.cyl("front", "steel", frameAlong([2.4, side * 13.5, 15], X), 0, 2.2, 1.3, { name: "front.mount", label: "mount" });
    M.cyl("front", "steel", frameAlong([2.4, ...onBank(side, 32, 7)], X), 0, 2.2, 1.3, { name: "front.mount", label: "mount" });
  }
  for (const [y, z] of [[-12, 3.5], [12, 3.5], [-4, 22], [4, 22], [0, 3.5], [-14, 12], [14, 12]]) M.bolt("front", [2.4, y, z], X, 0.85, 0.5);
  M.box("front", "black", [2.4, -3, 13], [5.2, 3, 18], { r: 0.6, name: "front.regulator", label: "pneumatic" });
  M.cyl("front", "anod_blue", frameAlong([5.2, 0, 15.5], X), 0, 1.1, 1.1, { name: "front.gauge", label: "pneumatic" });
  for (const side of [1, -1]) {
    const [y, z] = onBank(side, 33, 0);
    M.tube("front", "steel", smoothPath([[4, side * 3, 16.5], [4.6, side * 6.5, 21], [3.4, y * 0.85, z - 1], [1.2, y, z]], 8), 0.35, { name: "front.airline" });
  }

  // ---------- intake: trumpets in the vee, fuel rails, the plenum ----------
  for (const side of [1, -1]) {
    for (let i = 0; i < 4; i++) {
      const [y, z] = onBank(side, 29.5, -7.4);
      M.ring("intake", "polish", frameAlong([cylX(side, i), y - side * 0.8, z + 1], [0, -side * 0.4, 1]), [[1.9, 0], [1.75, 3], [2, 5.6], [2.8, 6.8], [3.1, 7.2]], { name: "intake.trumpet", label: "trumpet", segments: 32 });
    }
    const [ry, rz] = onBank(side, 32, -9.6);
    M.cyl("intake", "polish", frameAlong([-2, ry, rz + 2.4], [-1, 0, 0]), 0, L - 8, 0.8, { name: "intake.rail", label: "rail" });
    for (let i = 0; i < 4; i++) M.cyl("intake", "black", frameAlong([cylX(side, i), ry, rz + 1.6], Z), -1.2, 0.2, 0.65, { name: "intake.injector", label: "rail" });
  }
  if (plenum === "foil") {
    const BOX = rounded([[-21, 56], [-21, 44], [-18, 36], [-8, 31.5], [8, 31.5], [18, 36], [21, 44], [21, 56]], 2.2, 4);
    M.shape("airbox", plenumMat, AXIAL(-0.8), BOX, 0, L - 1.6, { bevel: 0.8, name: "airbox.shell", label: "airbox" });
    M.shape("airbox", "carbon", AXIAL(0), rounded(rect(-22.5, 56, 22.5, 57.4), 0.6, 2), 0, L, { bevel: 0.5, name: "airbox.lid", label: "airbox" });
  } else if (plenum === "box") {
    // Wider than the banks, flat on top, its sides slanting in to the cam covers below.
    const BOX = rounded([[-25, 54], [-25, 45], [-19, 37.5], [-8, 32], [8, 32], [19, 37.5], [25, 45], [25, 54]], 2.4, 4);
    M.shape("airbox", plenumMat, AXIAL(-0.5), BOX, 0, L - 1, { bevel: 1, name: "airbox.shell", label: "airbox" });
    M.shape("airbox", plenumMat, AXIAL(0), rounded(rect(-25.5, 54, 25.5, 55.2), 0.8, 2), 0, L, { bevel: 0.5, name: "airbox.lid", label: "airbox" });
  } else if (plenum === "low") {
    const BOX = rounded([[-24, 44], [-23, 38], [-16, 32], [-8, 31.5], [8, 31.5], [16, 32], [23, 38], [24, 44], [14, 48], [-14, 48]], 2.4, 4);
    M.shape("airbox", plenumMat, AXIAL(-1), BOX, 0, L - 2, { bevel: 0.9, name: "airbox.shell", label: "airbox" });
    // A ridge along the top where the duct from the roll hoop lands.
    M.shape("airbox", plenumMat, AXIAL(-6), rounded(rect(-6, 47, 6, 52), 2.4, 4), 0, L - 14, { bevel: 0.7, name: "airbox.ridge", label: "airbox" });
  } else {
    // A carbon box over the vee, rounded on top, its forward neck rising to meet the airbox duct.
    const BOX = rounded([[-21, 46], [-20, 38], [-15, 32.5], [-8, 31.5], [8, 31.5], [15, 32.5], [20, 38], [21, 46], [13, 52], [-13, 52]], 2.6, 4);
    M.shape("airbox", plenumMat, AXIAL(-1), BOX, 0, L - 2, { bevel: 0.9, name: "airbox.shell", label: "airbox" });
    M.shape("airbox", plenumMat, AXIAL(-0.5), rounded([[-9, 50], [-8, 56], [8, 56], [9, 50]], 2, 4), 0, 16, { bevel: 0.7, name: "airbox.neck", label: "airbox" });
  }
  for (const side of [1, -1]) for (let x = -5; x > -L + 3; x -= 9) M.cyl("airbox", "steel", frameAlong([x, side * 21.4, 44], [0, side, 0]), 0, 0.35, 0.55, { name: "airbox.fastener" });

  // ---------- exhausts: four primaries a bank into a collector, then the tailpipe ----------
  for (const side of [1, -1]) {
    const tag = side > 0 ? "N" : "F";
    const C = [-L - 6, side * 23, 10];
    for (let i = 0; i < 4; i++) {
      const x = cylX(side, i);
      const port = onBank(side, 26, 7.4);
      const out = onBank(side, 23.5, 11.5);
      const lane = i - 1.5;
      const points = [
        [x, port[0], port[1]],
        [x - 1.2, out[0], out[1]],
        [x - 6, side * (27.5 + Math.abs(lane) * 0.6), 11 + lane * 2.6],
        [-L + 6, side * (25.5 + lane * 1.1), 10 + lane * 2.4],
        [C[0] + 1, side * (23 + lane * 0.6), 10 + lane * 0.8],
      ];
      M.tube(`exhaust${tag}`, pipe, smoothPath(points, 10), 2.1, { name: `exhaust${tag}.primary`, label: "primary" });
      M.cyl(`exhaust${tag}`, "polish", frameAlong([x, port[0], port[1]], outward(side)), -0.6, 0.8, 2.5, { name: `exhaust${tag}.flange`, label: "primary" });
    }
    M.lathe(`exhaust${tag}`, pipe, frameAlong([C[0] + 1, C[1], C[2]], [-1, 0, 0]), [[0, 5.2], [3, 4.8], [6.5, 4]], { name: `exhaust${tag}.collector`, label: "collector" });
    let tail;
    if (exhaust === "low") {
      // Back, out and down to the floor just ahead of the rear tyre, where the gas blows the diffuser's edge.
      tail = smoothPath([[C[0] - 5.5, C[1], C[2]], [C[0] - 12, side * 27, 7.5], [C[0] - 22, side * 34, 3.5], [C[0] - 30, side * 40, 2.5]], 12);
    } else if (exhaust === "ramp") {
      // A short pipe up and out to an exit on the sidepod's top, aimed back and down along its ramp.
      tail = smoothPath([[C[0] - 5.5, C[1], C[2]], [C[0] - 9, side * 26, 14], [C[0] - 8, side * 31, 22], [C[0] - 14, side * 34, 26]], 12);
    } else {
      // A swan neck from the collector up and back, out through the top of the bodywork.
      tail = smoothPath([[C[0] - 5.5, C[1], C[2]], [C[0] - 11, C[1], C[2] + 2], [C[0] - 14, C[1] * 0.96, C[2] + 14], [C[0] - 13, C[1] * 0.92, C[2] + 30], [C[0] - 17, C[1] * 0.9, C[2] + 40]], 10);
    }
    M.tube(`exhaust${tag}`, pipe, tail, 3.6, { name: `exhaust${tag}.tailpipe`, label: "tailpipe" });
    const end = tail[tail.length - 1];
    const back = tail[tail.length - 3];
    M.ring(`exhaust${tag}`, "polish", frameAlong(end, [end[0] - back[0], end[1] - back[1], end[2] - back[2]]), [[3.6, 0], [3.7, 1], [3.8, 1.8]], { name: `exhaust${tag}.mouth`, label: "tailpipe", segments: 40 });
  }

  // ---------- KERS motor-generator ----------
  if (kers) {
    // Low on the left of the block, driven from the front gear train; its cables run back to the battery and
    // the power electronics under the fuel cell.
    const MG = frameAlong([-4, 19.5, 7.5], [-1, 0, 0]);
    M.lathe("kers", "alu", MG, [[0, 0], [0, 4.4], [1, 5], [15, 5], [16, 4.2], [16, 0]], { name: "kers.mgu", label: "kers" });
    for (const s of [3, 6, 9, 12]) M.torus("kers", "alu", MG, s, 5.05, 0.3, { name: "kers.fin" });
    M.cyl("kers", "black", frameAlong([-4, 19.5, 7.5], X), 0, 2, 3, { name: "kers.drive", label: "kers" });
    M.box("kers", "black", [-16, 22.5, 6], [-8, 25.5, 10], { r: 0.6, name: "kers.terminal", label: "kers" });
    for (const dz of [0, 2.2]) M.tube("kers", "hv", smoothPath([[-10, 25.5, 7 + dz], [-12, 27, 8 + dz], [-6, 27.5, 13 + dz], [2, 26, 15 + dz]], 10), 0.6, { name: "kers.cable", label: "kers" });
  }

  // ---------- rear: clutch and flywheel ----------
  const BACK = frameAlong([-L, 0, CRANK], [-1, 0, 0]);
  M.lathe("clutch", "steel", BACK, [[0, 0], [0, 5.4], [0.8, 5.4], [0.8, 0]], { name: "clutch.flywheel", label: "clutch" });
  M.lathe("clutch", "carbon", BACK, [[0.8, 0], [0.8, 4.3], [4.4, 4.3], [4.4, 0]], { name: "clutch.pack", label: "clutch" });
  for (const s of [1.6, 2.6, 3.6]) M.torus("clutch", "green", BACK, s, 4.35, 0.18, { name: "clutch.mark" });
  M.lathe("clutch", "alu", BACK, [[4.4, 0], [4.4, 1.8], [6.2, 1.6], [6.2, 0]], { name: "clutch.hub", label: "clutch" });

  const pieces = {
    block: { move: [0, 0, 0] },
    heads: { move: [0, 0, 0] },
    ancillary: { move: [0, 0, 0] },
    camcovers: { move: [0, 0, 16] },
    airbox: { move: [0, 0, 30] },
    intake: { move: [0, 0, 18] },
    exhaustN: { move: [0, 26, 0] },
    exhaustF: { move: [0, -26, 0] },
    front: { move: [18, 0, 0] },
    clutch: { move: [-20, 0, 0] },
    ...(kers ? { kers: { move: [0, 24, -4] } } : {}),
  };
  const groups = {
    airbox: ["airbox"],
    intake: ["airbox", "intake"],
    camcovers: ["airbox", "intake", "camcovers"],
    exhaust: ["exhaustN", "exhaustF"],
    front: ["front"],
    clutch: ["clutch"],
    ...(kers ? { kers: ["exhaustN", "kers"] } : {}),
    block: ["airbox", "intake", "camcovers", "exhaustN", "exhaustF", "front", "clutch", ...(kers ? ["kers"] : [])],
  };
  const stagger = ["airbox", "intake", "camcovers", "exhaustN", "exhaustF", ...(kers ? ["kers"] : []), "front", "clutch", "block", "heads", "ancillary"];
  return { parts: M.parts, pieces, groups, stagger };
}
