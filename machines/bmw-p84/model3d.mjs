// BMW P84 V10 (2004), the engine of the Williams FW26, 3D. Published (BMW and Williams launch material):
// normally aspirated 90° V10, 2,998 cc, four pneumatically closed valves per cylinder, aluminium block and
// heads, steel crankshaft, dry-sump lubrication; BMW said the P84 kept its predecessor's size and weight
// (the P83: under 90 kg). Length, width and every internal dimension were not published; the layout follows
// photographs of BMW's 2004-2005 V10s on show and the dimensions are estimated, the same as the other V10 on
// this site. Units: 10 mm, x forward (the front face is x = 0), y across, z up; the crank axis is at
// z = 12, the sump plate at z = 0.
import { X, Y, Z, circle, frame, frameAlong, model, rect, rounded, smoothPath, writeModel } from "../../scripts/lib/model3d.mjs";

const M = model();
const L = 60; // block length, front face to rear face
const CRANK = 12;
const S2 = Math.SQRT1_2;
const AXIAL = (x0 = 0) => frame([x0, 0, 0], [-1, 0, 0], Y, Z); // outlines in (y, z), extruded rearward from x0
const SIDE = frame([0, 0, 0], Y, X, Z); // outlines in (x, z), extruded across y

// A point on a bank: t along the cylinder axis from the crank, w across it (positive toward the vee's outside).
const onBank = (side, t, w) => [side * (S2 * t + S2 * w), CRANK + S2 * t - S2 * w];
const bankQuad = (side, t0, t1, w0, w1) => {
  const pts = [onBank(side, t0, w0), onBank(side, t0, w1), onBank(side, t1, w1), onBank(side, t1, w0)];
  return side > 0 ? pts : pts.reverse();
};

// ---------- crankcase and sump ----------
const CASE = rounded([[-15, 2], [15, 2], [17, 6], [17, 15], [12, 20], [-12, 20], [-17, 15], [-17, 6]], 1.5, 4);
M.shape("block", "alu", AXIAL(0), CASE, 1, L - 1, { bevel: 0.5, name: "block.crankcase", label: "block" });
M.shape("block", "mag", AXIAL(-1), rounded(rect(-16, 0, 16, 2), 0.8, 3), 0, L + 2, { bevel: 0.3, name: "block.sump", label: "sump" });
for (let x = -3; x > -L; x -= 6) for (const side of [1, -1]) M.bolt("block", [x, side * 16.2, 1.2], [0, side, 0], 0.8, 0.4);
// Scavenge pump stack along the left lower side, pressure pump at the front, with a blue filler cap.
for (let i = 0; i < 4; i++) M.cyl("ancillary", "alu", frameAlong([-8 - i * 6.2, 18.2, 6], X), -5.2, 0, 2.3, { name: "ancillary.scavenge", label: "oilpump" });
M.cyl("ancillary", "anod_blue", frameAlong([-16, -18.5, 9], [0, -1, 0]), 0, 1.6, 1.7, { name: "ancillary.oilcap", label: "oilcap" });
M.cyl("ancillary", "alu", frameAlong([-16, -17, 9], [0, -1, 0]), -1, 0.2, 2.2, { name: "ancillary.oilneck", label: "oilcap" });

// ---------- cylinder banks and heads ----------
for (const side of [1, -1]) {
  // Cylinder block, from the crankcase up to the deck.
  M.shape("block", "alu", AXIAL(0), rounded(bankQuad(side, 8, 22, -6.5, 6.5), 1, 3), 1, L - 1, { bevel: 0.4, name: "block.bank", label: "block" });
  // Head: deck to cam carrier, machined, wider than the block.
  M.shape("heads", "alu", AXIAL(0), rounded(bankQuad(side, 22, 31, -7.6, 7.6), 1.2, 4), 0.5, L - 0.5, { bevel: 0.6, name: "heads.head", label: "head" });
  // Carbon cam cover over both camshafts, with its bolt rows and two inspection bosses.
  M.shape("camcovers", "carbon", AXIAL(0), rounded(bankQuad(side, 31, 34.8, -6.6, 6.6), 1.6, 5), 2.5, L - 2.5, { bevel: 0.8, name: "camcovers.cover", label: "camcover" });
  for (let x = -5; x > -L + 3; x -= 5) for (const w of [-7.1, 7.1]) {
    const [y, z] = onBank(side, 31.4, w);
    M.bolt("camcovers", [x, y, z], [0, side * S2, S2], 0.75, 0.45);
  }
  for (const x of [-14, -44]) {
    const [y, z] = onBank(side, 34.8, 0);
    M.cyl("camcovers", "anod_blue", frameAlong([x, y, z], [0, side * S2, S2]), 0, 0.8, 2.2, { name: "camcovers.boss", label: "camcover" });
  }
  // Head bolts down the outer face.
  for (let x = -4; x > -L + 2; x -= 10.4) {
    const [y, z] = onBank(side, 26.5, 7.6);
    M.bolt("heads", [x, y, z], [0, side * S2, -S2], 1.0, 0.6);
  }
}

// Blue braided lines along the top of each head (fuel and oil), and yellow filler caps at the front.
for (const side of [1, -1]) {
  const [y0, z0] = onBank(side, 31.8, 8.4);
  M.tube("heads", "anod_blue", smoothPath([[2, y0, z0 + 1.5], [-3, y0, z0 + 0.6], [-L + 6, y0, z0 + 0.6], [-L + 1, y0 - side * 1.5, z0 - 3]], 8), 0.55, { name: "heads.hose", label: "head" });
}
M.cyl("ancillary", "knob_yellow", frameAlong([-3, -19.4, 15], [0, -1, 0]), 0, 1.4, 1.5, { name: "ancillary.watercap", label: "oilcap" });

// ---------- front: timing cover, water pumps, engine mounts ----------
const FRONT = frame([0, 0, 0], X, Y, Z);
const timing = rounded([[-17, 2], [17, 2], [17, 15], [onBank(1, 33, 7)[0], onBank(1, 33, 7)[1]], [onBank(1, 35, -6)[0], onBank(1, 35, -6)[1]], [0, 24], [onBank(-1, 35, -6)[0], onBank(-1, 35, -6)[1]], [onBank(-1, 33, 7)[0], onBank(-1, 33, 7)[1]], [-17, 15]], 2, 5);
M.shape("front", "mag", FRONT, timing, 0, 2.4, { bevel: 0.6, name: "front.timing", label: "timing" });
for (const side of [1, -1]) {
  M.cyl("front", "alu", frameAlong([2.4, side * 9, 9], X), 0, 3.2, 3.4, { name: "front.waterpump", label: "waterpump" });
  M.torus("front", "green", frameAlong([2.4, side * 9, 9], X), 1.2, 3.45, 0.28, { name: "front.oring" });
  M.cyl("front", "alu", frameAlong([2.4, side * 9, 9], X), 3.2, 4.6, 1.6, { name: "front.pumphub", label: "waterpump" });
  // Cam drive housings at the top of each bank.
  const [y, z] = onBank(side, 30, 0);
  M.cyl("front", "alu", frameAlong([2.4, y, z], X), 0, 1.8, 3.6, { name: "front.camdrive", label: "timing" });
  // Mounting bosses that bolt to the chassis bulkhead.
  M.cyl("front", "steel", frameAlong([2.4, side * 15, 3.5], X), 0, 2.2, 1.3, { name: "front.mount", label: "mount" });
  M.cyl("front", "steel", frameAlong([2.4, ...onBank(side, 33, 8)], X), 0, 2.2, 1.3, { name: "front.mount", label: "mount" });
}
for (const [y, z] of [[-13, 4], [13, 4], [-5, 22], [5, 22], [0, 4], [-14, 13], [14, 13]]) M.bolt("front", [2.4, y, z], X, 0.85, 0.5);
// Pneumatic valve air: a regulator on the timing cover takes air from the car's high-pressure bottle and
// feeds it to each head, where it closes the valves in place of steel springs.
M.box("front", "anod_blue", [2.4, -3.2, 13.5], [5.4, 3.2, 18.5], { r: 0.6, name: "front.regulator", label: "pneumatic" });
M.cyl("front", "steel", frameAlong([5.4, 0, 16], X), 0, 1.2, 1.1, { name: "front.gauge", label: "pneumatic" });
for (const side of [1, -1]) {
  const [y, z] = onBank(side, 33.5, 0);
  M.tube("front", "steel", smoothPath([[4, side * 3.2, 17], [4.6, side * 8, 21], [3.6, y * 0.8, z - 1.5], [1.2, y, z]], 8), 0.35, { name: "front.airline" });
}

// ---------- intake: trumpets in the vee, fuel rails, and the open carbon airbox over them ----------
for (const side of [1, -1]) {
  for (let i = 0; i < 5; i++) {
    const x = -6.5 - i * 10.4 - (side > 0 ? 0 : 1.6);
    const [y, z] = onBank(side, 30, -7.6);
    const base = [x, y - side * 1.5, z + 1.5];
    // A polished trumpet rising out of each port, its bell mouth flared.
    M.ring("intake", "polish", frameAlong(base, [0, -side * 0.35, 1]), [[2.1, 0], [1.9, 4], [2.2, 7.5], [3.1, 9], [3.4, 9.5]], { name: "intake.trumpet", label: "trumpet", segments: 32 });
  }
  // Fuel rail along the trumpets, with an injector cap at each.
  const [ry, rz] = onBank(side, 33, -10);
  M.cyl("intake", "polish", frameAlong([-2, ry, rz + 3], [-1, 0, 0]), 0, 54, 0.9, { name: "intake.rail", label: "rail" });
  for (let i = 0; i < 5; i++) M.cyl("intake", "black", frameAlong([-6.5 - i * 10.4, ry, rz + 2], Z), -1.2, 0.2, 0.7, { name: "intake.injector", label: "rail" });
}
// Airbox: a plenum between the heads (U-section) with front and rear walls, wrapped in heat-reflective foil,
// closed by a carbon lid: a raised hump over the front cylinders and a lower saddle behind, as on the P84/5 at
// the BMW Museum. (The Ferrari 053's airbox is an open carbon tray; this one is closed.)
const U = [[-26.5, 58], [-26.5, 60], [-23.5, 41], [-9.5, 33], [9.5, 33], [23.5, 41], [26.5, 60], [26.5, 58], [25.2, 58], [22.2, 42], [8.6, 35], [-8.6, 35], [-22.2, 42], [-25.2, 58]];
M.shape("airbox", "alu", AXIAL(-0.5), rounded(U, 0.6, 2), 0, L - 1, { bevel: 0.2, name: "airbox.shell", label: "airbox" });
for (const x0 of [-0.5, -L + 1.5]) M.shape("airbox", "alu", AXIAL(x0), rounded([[-26.5, 60], [-23.5, 41], [-9.5, 33], [9.5, 33], [23.5, 41], [26.5, 60]], 1, 3), 0, 1, { bevel: 0.2, name: "airbox.end", label: "airbox" });
const LID = rounded([[1, 59.6], [1, 66], [-1.5, 69], [-21, 69], [-27, 63.6], [-L + 2, 63.6], [-L, 61.6], [-L, 59.6]], 1.4, 4);
M.shape("airbox", "carbon", SIDE, LID, -26.9, 26.9, { bevel: 1.1, name: "airbox.lid", label: "airbox" });
for (let x = -4; x > -L + 3; x -= 7) for (const side of [1, -1]) {
  M.cyl("airbox", "steel", frameAlong([x, side * 26.4, 57.5], [0, side, 0]), 0, 0.4, 0.55, { name: "airbox.fastener" });
  M.cyl("airbox", "steel", frameAlong([x, side * 24.2, 46], [0, side, 0]), 0, 0.4, 0.55, { name: "airbox.fastener" });
}

// ---------- exhausts: five primaries per bank into a collector that runs back low, beside the gearbox ----------
// As on the P84/5 at the BMW Museum: darker, heat-tinted steel, and a straight tailpipe with a flared mouth
// instead of the Ferrari's upturned periscope. The FW26's own exit was not found in any source: representative.
for (const side of [1, -1]) {
  const tag = side > 0 ? "N" : "F";
  for (let i = 0; i < 5; i++) {
    const x = -6.5 - i * 10.4 - (side > 0 ? 0 : 1.6);
    const port = onBank(side, 26.5, 7.6);
    const out = onBank(side, 24, 13);
    // Each primary leaves its port, drops outside the bank, then runs back in a tight bundle.
    const lane = i - 2;
    const points = [
      [x, port[0], port[1]],
      [x - 1.5, out[0], out[1]],
      [x - 6, side * (29.5 + Math.abs(lane) * 0.8), 13 + lane * 3.1],
      [-L + 4, side * (28 + lane * 1.3), 12.5 + lane * 2.9],
      [-L - 4, side * 25, 13],
    ];
    M.tube(`exhaust${tag}`, "steel", smoothPath(points, 10), 2.25, { name: `exhaust${tag}.primary`, label: "primary" });
    M.cyl(`exhaust${tag}`, "polish", frameAlong([x, port[0], port[1]], [0, side * S2, -S2]), -0.6, 0.8, 2.6, { name: `exhaust${tag}.flange`, label: "primary" });
  }
  // Collector: the five pipes merge into one, which runs straight back as the tailpipe, its mouth flared.
  const C0 = [-L - 4, side * 25, 13];
  M.lathe(`exhaust${tag}`, "steel", frameAlong(C0, [-1, 0, 0]), [[0, 7.4], [3, 6.6], [7, 4.4]], { name: `exhaust${tag}.collector`, label: "collector" });
  M.cyl(`exhaust${tag}`, "steel", frameAlong([-L - 11, side * 25, 13], [-1, 0, 0]), 0, 14, 4.4, { name: `exhaust${tag}.tailpipe`, label: "tailpipe" });
  M.torus(`exhaust${tag}`, "polish", frameAlong([-L - 13, side * 25, 13], [-1, 0, 0]), 0, 4.55, 0.35, { name: `exhaust${tag}.clamp`, label: "tailpipe" });
  M.ring(`exhaust${tag}`, "steel", frameAlong([-L - 25, side * 25, 13], [-1, 0, 0]), [[4.4, 0], [4.8, 2], [6, 4.5], [6.6, 5.4]], { name: `exhaust${tag}.mouth`, label: "tailpipe", segments: 48 });
}

// ---------- rear: clutch and flywheel ----------
const BACK = frameAlong([-L, 0, CRANK], [-1, 0, 0]);
M.lathe("clutch", "steel", BACK, [[0, 0], [0, 5.6], [0.8, 5.6], [0.8, 0]], { name: "clutch.flywheel", label: "clutch" });
M.lathe("clutch", "carbon", BACK, [[0.8, 0], [0.8, 4.4], [4.6, 4.4], [4.6, 0]], { name: "clutch.pack", label: "clutch" });
for (const s of [1.6, 2.6, 3.6]) M.torus("clutch", "green", BACK, s, 4.45, 0.18, { name: "clutch.mark" });
M.lathe("clutch", "alu", BACK, [[4.6, 0], [4.6, 1.8], [6.4, 1.6], [6.4, 0]], { name: "clutch.hub", label: "clutch" });

writeModel("bmw-p84", {
  parts: M.parts,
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
  stage: { auto: true, az: 40, el: 24, zoom: 1.75 },
});
