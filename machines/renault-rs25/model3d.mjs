// Renault RS25 V10 (2005), the engine of the Renault R25, 3D. Sources in sources.md. The bank angle is what
// sets it apart from the other two V10s on this site: 72°, where the Ferrari 053 and the BMW P84 are 90°, so
// the banks stand taller and closer together and the whole engine is narrower. Length, width and every
// internal dimension were not published; the layout follows photographs of Renault's V10s on show and the
// dimensions are estimated, the same as the other V10s here. The look follows Morio's photographs of the RS25
// at the Museo Fernando Alonso (Wikimedia Commons, CC BY-SA 4.0): a tall foil-wrapped plenum with a flat lid,
// cast cam covers with a carbon coil strip, red filler caps, and exhausts that sweep up behind the block. Units: 10 mm, x forward (the front face is
// x = 0), y across, z up; the crank axis is at z = 12, the sump plate at z = 0.
import { X, Y, Z, frame, frameAlong, model, rect, rounded, smoothPath, writeModel } from "../../scripts/lib/model3d.mjs";

const M = model();
const L = 60; // block length, front face to rear face
const CRANK = 12;
const HALF = (36 * Math.PI) / 180; // half the 72° vee
const SIN = Math.sin(HALF);
const COS = Math.cos(HALF);
const AXIAL = (x0 = 0) => frame([x0, 0, 0], [-1, 0, 0], Y, Z); // outlines in (y, z), extruded rearward from x0
const SIDE = frame([0, 0, 0], Y, X, Z); // outlines in (x, z), extruded across y

// A point on a bank: t along the cylinder axis from the crank, w across it (positive toward the vee's outside).
const onBank = (side, t, w) => [side * (SIN * t + COS * w), CRANK + COS * t - SIN * w];
const outward = (side) => [0, side * COS, -SIN];
const upBank = (side) => [0, side * SIN, COS];
const bankQuad = (side, t0, t1, w0, w1) => {
  const pts = [onBank(side, t0, w0), onBank(side, t0, w1), onBank(side, t1, w1), onBank(side, t1, w0)];
  return side > 0 ? pts : pts.reverse();
};
// Cylinder positions along the block: the far bank is offset rearward by the width of a big-end bearing.
const cylX = (side, i) => -6.5 - i * 10.4 - (side > 0 ? 0 : 1.6);

// ---------- crankcase and sump ----------
const CASE = rounded([[-14, 2], [14, 2], [15.5, 6], [15.5, 15], [10.5, 21], [-10.5, 21], [-15.5, 15], [-15.5, 6]], 1.5, 4);
M.shape("block", "alu", AXIAL(0), CASE, 1, L - 1, { bevel: 0.5, name: "block.crankcase", label: "block" });
M.shape("block", "mag", AXIAL(-1), rounded(rect(-14.5, 0, 14.5, 2), 0.8, 3), 0, L + 2, { bevel: 0.3, name: "block.sump", label: "sump" });
for (let x = -3; x > -L; x -= 6) for (const side of [1, -1]) M.bolt("block", [x, side * 14.7, 1.2], [0, side, 0], 0.8, 0.4);
// Scavenge pumps in a row low on the right-hand side, each with its outlet union; the oil filler on the left
// with a red cap, as on the engine on show.
for (let i = 0; i < 5; i++) {
  M.cyl("ancillary", "alu", frameAlong([-6 - i * 5.4, -16.8, 6.2], X), -4.6, 0, 2.1, { name: "ancillary.scavenge", label: "oilpump" });
  M.cyl("ancillary", "anod_blue", frameAlong([-8.3 - i * 5.4, -18.6, 6.2], [0, -1, 0]), 0, 0.9, 0.8, { name: "ancillary.union", label: "oilpump" });
}
M.cyl("ancillary", "alu", frameAlong([-18, 15.4, 10], [0, 1, 0]), -1, 0.4, 2.2, { name: "ancillary.oilneck", label: "oilcap" });
M.cyl("ancillary", "cap_red", frameAlong([-18, 15.8, 10], [0, 1, 0]), 0, 1.6, 1.8, { name: "ancillary.oilcap", label: "oilcap" });

// ---------- cylinder banks and heads ----------
for (const side of [1, -1]) {
  // Cylinder block, from the crankcase up to the deck: taller than the 90° engines' (t 8 to 23).
  M.shape("block", "alu", AXIAL(0), rounded(bankQuad(side, 8, 23, -6.3, 6.3), 1, 3), 1, L - 1, { bevel: 0.4, name: "block.bank", label: "block" });
  // Head: deck to cam carrier.
  M.shape("heads", "alu", AXIAL(0), rounded(bankQuad(side, 23, 31.5, -7.4, 7.4), 1.2, 4), 0.5, L - 0.5, { bevel: 0.6, name: "heads.head", label: "head" });
  // Cam cover: a flat cast cover over both camshafts; along its inner edge a carbon strip covers the row of
  // ignition coils, one per cylinder.
  M.shape("camcovers", "alu", AXIAL(0), rounded(bankQuad(side, 31.5, 34, -6.9, 6.9), 1.4, 5), 2, L - 2, { bevel: 0.6, name: "camcovers.cover", label: "camcover" });
  M.shape("camcovers", "carbon", AXIAL(0), rounded(bankQuad(side, 33.6, 35.4, -6.2, -0.6), 0.6, 4), 4, L - 4, { bevel: 0.4, name: "camcovers.strip", label: "coil" });
  for (let i = 0; i < 5; i++) {
    const [y, z] = onBank(side, 35.4, -3.4);
    M.cyl("camcovers", "black", frameAlong([cylX(side, i), y, z], upBank(side)), 0, 0.8, 1.3, { name: "camcovers.coil", label: "coil" });
  }
  for (let x = -5; x > -L + 3; x -= 6) for (const w of [-7.4, 7.4]) {
    const [y, z] = onBank(side, 31.7, w);
    M.bolt("camcovers", [x, y, z], upBank(side), 0.7, 0.4);
  }
  // Head bolts down the outer face.
  for (let x = -4; x > -L + 2; x -= 10.4) {
    const [y, z] = onBank(side, 27, 7.4);
    M.bolt("heads", [x, y, z], outward(side), 1.0, 0.6);
  }
}

// ---------- front: timing cover, water pumps, engine mounts, valve air ----------
const FRONT = frame([0, 0, 0], X, Y, Z);
const corner = (side, t, w) => onBank(side, t, w);
const timing = rounded([[-15.5, 2], [15.5, 2], [15.5, 15], corner(1, 33, 7.4), corner(1, 35, -6), [0, 26], corner(-1, 35, -6), corner(-1, 33, 7.4), [-15.5, 15]], 2, 5);
M.shape("front", "mag", FRONT, timing, 0, 2.4, { bevel: 0.6, name: "front.timing", label: "timing" });
for (const side of [1, -1]) {
  // Water pumps low and wide on the front face, their outlets turned up the sides toward the heads.
  M.cyl("front", "alu", frameAlong([2.4, side * 10.5, 6], X), 0, 3.6, 3, { name: "front.waterpump", label: "waterpump" });
  M.cyl("front", "alu", frameAlong([2.4, side * 10.5, 6], X), 3.6, 4.8, 1.5, { name: "front.pumphub", label: "waterpump" });
  M.tube("front", "steel", smoothPath([[4.4, side * 13.2, 7], [4.4, side * 16.5, 11], [3.2, side * 18.6, 18], [1.2, side * 19.4, 22]], 8), 0.9, { name: "front.waterhose", label: "waterpump" });
  // Cam drive housings at the top of each bank.
  const [y, z] = onBank(side, 30, 0);
  // A large round black cover over each bank's cam drive.
  M.cyl("front", "black", frameAlong([2.4, y, z], X), 0, 1.4, 5.6, { name: "front.camdrive", label: "timing" });
  M.cyl("front", "cap_red", frameAlong([2.4, side * 7.5, 3.6], X), 0, 1.8, 1.7, { name: "front.cap", label: "oilcap" });
  // Mounting bosses that bolt to the chassis bulkhead.
  M.cyl("front", "steel", frameAlong([2.4, side * 13.5, 16], X), 0, 2.2, 1.3, { name: "front.mount", label: "mount" });
  M.cyl("front", "steel", frameAlong([2.4, ...onBank(side, 33, 7)], X), 0, 2.2, 1.3, { name: "front.mount", label: "mount" });
}
for (const [y, z] of [[-12, 3.5], [12, 3.5], [-4, 24], [4, 24], [0, 3.5], [-14, 12.5], [14, 12.5]]) M.bolt("front", [2.4, y, z], X, 0.85, 0.5);
// Pneumatic valve air: a regulator on the timing cover with a blue bottle connection.
M.box("front", "black", [2.4, -3, 14], [5.2, 3, 19], { r: 0.6, name: "front.regulator", label: "pneumatic" });
M.cyl("front", "anod_blue", frameAlong([5.2, 0, 16.5], X), 0, 1.1, 1.1, { name: "front.gauge", label: "pneumatic" });
for (const side of [1, -1]) {
  const [y, z] = onBank(side, 34, 0);
  M.tube("front", "steel", smoothPath([[4, side * 3, 17.5], [4.6, side * 6.5, 22], [3.4, y * 0.85, z - 1], [1.2, y, z]], 8), 0.35, { name: "front.airline" });
}

// ---------- intake: trumpets in the narrow vee, fuel rails, a low carbon plenum with a forward neck ----------
for (const side of [1, -1]) {
  for (let i = 0; i < 5; i++) {
    const [y, z] = onBank(side, 30.5, -7.4);
    const base = [cylX(side, i), y - side * 0.8, z + 1];
    // Short trumpets, leaning in toward the middle of the vee.
    M.ring("intake", "polish", frameAlong(base, [0, -side * 0.5, 1]), [[1.9, 0], [1.75, 3], [2, 5.6], [2.8, 6.8], [3.1, 7.2]], { name: "intake.trumpet", label: "trumpet", segments: 32 });
  }
  const [ry, rz] = onBank(side, 33, -9.6);
  M.cyl("intake", "polish", frameAlong([-2, ry, rz + 2.4], [-1, 0, 0]), 0, 54, 0.8, { name: "intake.rail", label: "rail" });
  for (let i = 0; i < 5; i++) M.cyl("intake", "black", frameAlong([cylX(side, i), ry, rz + 1.6], Z), -1.2, 0.2, 0.65, { name: "intake.injector", label: "rail" });
}
// The plenum: a tall box standing in the narrow vee, wrapped in heat-reflective foil and closed by a flat
// lid; in the car the airbox duct over the driver's head lands on it. (The BMW's is lower, under a stepped
// carbon hump; the Ferrari's an open carbon tray.)
const BOX = rounded([[-20.5, 60], [-20.5, 46], [-17.5, 39], [-8, 33.5], [8, 33.5], [17.5, 39], [20.5, 46], [20.5, 60]], 2.2, 4);
M.shape("airbox", "foil", AXIAL(-0.8), BOX, 0, L - 1.6, { bevel: 0.8, name: "airbox.shell", label: "airbox" });
M.shape("airbox", "carbon", AXIAL(0), rounded(rect(-22, 60, 22, 61.4), 0.6, 2), 0, L, { bevel: 0.5, name: "airbox.lid", label: "airbox" });
for (const side of [1, -1]) for (let x = -5; x > -L + 3; x -= 9) M.cyl("airbox", "steel", frameAlong([x, side * 21.4, 61.4], Z), 0, 0.35, 0.55, { name: "airbox.fastener" });
// Crankcase breather hose from the front of the box over to the near bank.
M.tube("airbox", "black", smoothPath([[-3, 6, 61.4], [-1, 9, 63.5], [1.5, 15, 60], [1.8, 20, 52], [1.6, 22, 44]], 8), 0.75, { name: "airbox.breather", label: "airbox" });

// ---------- exhausts: five primaries per bank into one collector low behind the block, then a swept tailpipe ----------
// As on the engine on show: polished steel, the primaries drop from the ports and run back in a bundle; past
// the clutch they merge and the tailpipe sweeps up and back to above the heads, its mouth cut at an angle.
// (The P84's run straight back low; the Ferrari 053's stay red-hot-coloured periscopes beside the block.)
for (const side of [1, -1]) {
  const tag = side > 0 ? "N" : "F";
  const C = [-L - 6, side * 23, 10];
  for (let i = 0; i < 5; i++) {
    const x = cylX(side, i);
    const port = onBank(side, 27, 7.4);
    const out = onBank(side, 24.5, 11.5);
    const lane = i - 2;
    const points = [
      [x, port[0], port[1]],
      [x - 1.2, out[0], out[1]],
      [x - 6, side * (27.5 + Math.abs(lane) * 0.6), 11 + lane * 2.6],
      [-L + 6, side * (25.5 + lane * 1.1), 10 + lane * 2.4],
      [C[0] + 1, side * (23 + lane * 0.6), 10 + lane * 0.8],
    ];
    M.tube(`exhaust${tag}`, "steel", smoothPath(points, 10), 2.1, { name: `exhaust${tag}.primary`, label: "primary" });
    M.cyl(`exhaust${tag}`, "polish", frameAlong([x, port[0], port[1]], outward(side)), -0.6, 0.8, 2.5, { name: `exhaust${tag}.flange`, label: "primary" });
  }
  // Collector: the five pipes meet in a cone.
  M.lathe(`exhaust${tag}`, "steel", frameAlong([C[0] + 1, C[1], C[2]], [-1, 0, 0]), [[0, 5.6], [3, 5.2], [6.5, 4.4]], { name: `exhaust${tag}.collector`, label: "collector" });
  // Tailpipe: a swan neck from the collector up and back to above the heads, with an angled cut at the mouth.
  const neck = smoothPath([[C[0] - 5.5, C[1], C[2]], [C[0] - 11, C[1], C[2] + 2], [C[0] - 14, C[1] * 0.96, C[2] + 14], [C[0] - 13, C[1] * 0.92, C[2] + 30], [C[0] - 17, C[1] * 0.9, C[2] + 40]], 10);
  M.tube(`exhaust${tag}`, "polish", neck, 4.4, { name: `exhaust${tag}.tailpipe`, label: "tailpipe" });
  const end = neck[neck.length - 1];
  const dir = [end[0] - neck[neck.length - 3][0], end[1] - neck[neck.length - 3][1], end[2] - neck[neck.length - 3][2]];
  M.ring(`exhaust${tag}`, "polish", frameAlong(end, dir), [[4.4, 0], [4.5, 1.2], [4.6, 2.2]], { name: `exhaust${tag}.mouth`, label: "tailpipe", segments: 40 });
}

// ---------- rear: clutch and flywheel ----------
const BACK = frameAlong([-L, 0, CRANK], [-1, 0, 0]);
M.lathe("clutch", "steel", BACK, [[0, 0], [0, 5.4], [0.8, 5.4], [0.8, 0]], { name: "clutch.flywheel", label: "clutch" });
M.lathe("clutch", "carbon", BACK, [[0.8, 0], [0.8, 4.3], [4.4, 4.3], [4.4, 0]], { name: "clutch.pack", label: "clutch" });
for (const s of [1.6, 2.6, 3.6]) M.torus("clutch", "green", BACK, s, 4.35, 0.18, { name: "clutch.mark" });
M.lathe("clutch", "alu", BACK, [[4.4, 0], [4.4, 1.8], [6.2, 1.6], [6.2, 0]], { name: "clutch.hub", label: "clutch" });

writeModel("renault-rs25", {
  parts: M.parts,
  mats: { cap_red: "#c0161d" },
  pieces: {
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
  },
  groups: {
    airbox: ["airbox"],
    intake: ["airbox", "intake"],
    camcovers: ["airbox", "intake", "camcovers"],
    exhaust: ["exhaustN", "exhaustF"],
    front: ["front"],
    clutch: ["clutch"],
    block: ["airbox", "intake", "camcovers", "exhaustN", "exhaustF", "front", "clutch"],
  },
  stagger: ["airbox", "intake", "camcovers", "exhaustN", "exhaustF", "front", "clutch", "block", "heads", "ancillary"],
  stage: { auto: true, az: 40, el: 24, zoom: 2.1 },
});
