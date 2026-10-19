// Ferrari Tipo 056 V8 (2006), 3D. Published: 2,398 cc, 90° V8 (the angle the 2006 rules set), 32 valves,
// bore 98 mm and stroke 39.74 mm (it.wikipedia). Built from this site's Tipo 053 V10 model with one cylinder
// fewer on each bank, on the same cylinder pitch, so the block is one pitch (about 100 mm) shorter; the black
// open plenum with its fuel rails and the bare aluminium cam covers follow the Museo Ferrari photographs of a
// 2007 Tipo 056. Every dimension is estimated (about 500 mm long, 550 mm across the heads); the internal
// layout was not published. Units: 10 mm, x forward (the front face is x = 0), y across, z up; the crank
// axis is at z = 12, the sump plate at z = 0.
import { X, Y, Z, circle, frame, frameAlong, model, rect, rounded, smoothPath, writeModel } from "../../scripts/lib/model3d.mjs";

const M = model();
const PER_BANK = 4; // cylinders on each bank (the Tipo 053 V10 has five)
const L = 50; // block length, front face to rear face (the V10's is 60)
const CRANK = 12;
const S2 = Math.SQRT1_2;
const AXIAL = (x0 = 0) => frame([x0, 0, 0], [-1, 0, 0], Y, Z); // outlines in (y, z), extruded rearward from x0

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
// Scavenge pump stack along the left lower side, pressure pump at the front, with a red filler cap.
for (let i = 0; i < 4; i++) M.cyl("ancillary", "alu", frameAlong([-8 - i * 6.2, 18.2, 6], X), -5.2, 0, 2.3, { name: "ancillary.scavenge", label: "oilpump" });
M.cyl("ancillary", "anod_red", frameAlong([-16, -18.5, 9], [0, -1, 0]), 0, 1.6, 1.7, { name: "ancillary.oilcap", label: "oilcap" });
M.cyl("ancillary", "alu", frameAlong([-16, -17, 9], [0, -1, 0]), -1, 0.2, 2.2, { name: "ancillary.oilneck", label: "oilcap" });

// ---------- cylinder banks and heads ----------
for (const side of [1, -1]) {
  // Cylinder block, from the crankcase up to the deck.
  M.shape("block", "alu", AXIAL(0), rounded(bankQuad(side, 8, 22, -6.5, 6.5), 1, 3), 1, L - 1, { bevel: 0.4, name: "block.bank", label: "block" });
  // Head: deck to cam carrier, machined, wider than the block.
  M.shape("heads", "alu", AXIAL(0), rounded(bankQuad(side, 22, 31, -7.6, 7.6), 1.2, 4), 0.5, L - 0.5, { bevel: 0.6, name: "heads.head", label: "head" });
  // Bare aluminium cam cover (the Museo Ferrari photographs of the 056; the 053 had red ones) over both camshafts, with its bolt rows and two inspection bosses.
  M.shape("camcovers", "alu", AXIAL(0), rounded(bankQuad(side, 31, 34.8, -6.6, 6.6), 1.6, 5), 2.5, L - 2.5, { bevel: 0.8, name: "camcovers.cover", label: "camcover" });
  for (let x = -5; x > -L + 3; x -= 5) for (const w of [-7.1, 7.1]) {
    const [y, z] = onBank(side, 31.4, w);
    M.bolt("camcovers", [x, y, z], [0, side * S2, S2], 0.75, 0.45);
  }
  for (const x of [-12, -36]) {
    const [y, z] = onBank(side, 34.8, 0);
    M.cyl("camcovers", "alu", frameAlong([x, y, z], [0, side * S2, S2]), 0, 0.8, 2.2, { name: "camcovers.boss", label: "camcover" });
  }
  // Head bolts down the outer face.
  for (let x = -4; x > -L + 2; x -= 10.4) {
    const [y, z] = onBank(side, 26.5, 7.6);
    M.bolt("heads", [x, y, z], [0, side * S2, -S2], 1.0, 0.6);
  }
}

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

// ---------- intake: trumpets in the vee, fuel rails, and the open carbon airbox over them ----------
for (const side of [1, -1]) {
  for (let i = 0; i < PER_BANK; i++) {
    const x = -6.5 - i * 10.4 - (side > 0 ? 0 : 1.6);
    const [y, z] = onBank(side, 30, -7.6);
    const base = [x, y - side * 1.5, z + 1.5];
    // A polished trumpet rising out of each port, its bell mouth flared.
    M.ring("intake", "polish", frameAlong(base, [0, -side * 0.35, 1]), [[2.1, 0], [1.9, 4], [2.2, 7.5], [3.1, 9], [3.4, 9.5]], { name: "intake.trumpet", label: "trumpet", segments: 32 });
  }
  // Fuel rail along the trumpets, with an injector cap at each.
  const [ry, rz] = onBank(side, 33, -10);
  M.cyl("intake", "polish", frameAlong([-2, ry, rz + 3], [-1, 0, 0]), 0, L - 6, 0.9, { name: "intake.rail", label: "rail" });
  for (let i = 0; i < PER_BANK; i++) M.cyl("intake", "black", frameAlong([-6.5 - i * 10.4, ry, rz + 2], Z), -1.2, 0.2, 0.7, { name: "intake.injector", label: "rail" });
}
// Airbox: an open-topped black plenum between the heads (after the Museo Ferrari photographs of the 056) (U-section), with front and rear walls.
// Tall, nearly vertical walls as in the photographs; the rim is close to the full width of the heads.
const U = [[-26.5, 58], [-26.5, 60], [-23.5, 41], [-9.5, 33], [9.5, 33], [23.5, 41], [26.5, 60], [26.5, 58], [25.2, 58], [22.2, 42], [8.6, 35], [-8.6, 35], [-22.2, 42], [-25.2, 58]];
M.shape("airbox", "black", AXIAL(-0.5), rounded(U, 0.6, 2), 0, L - 1, { bevel: 0.2, name: "airbox.shell", label: "airbox" });
for (const x0 of [-0.5, -L + 1.5]) M.shape("airbox", "black", AXIAL(x0), rounded([[-26.5, 60], [-23.5, 41], [-9.5, 33], [9.5, 33], [23.5, 41], [26.5, 60]], 1, 3), 0, 1, { bevel: 0.2, name: "airbox.end", label: "airbox" });
for (let x = -4; x > -L + 3; x -= 7) for (const side of [1, -1]) {
  M.cyl("airbox", "steel", frameAlong([x, side * 26.4, 57.5], [0, side, 0]), 0, 0.4, 0.55, { name: "airbox.fastener" });
  M.cyl("airbox", "steel", frameAlong([x, side * 24.2, 46], [0, side, 0]), 0, 0.4, 0.55, { name: "airbox.fastener" });
}

// ---------- exhausts: four polished primaries per bank into a collector and an upward periscope ----------
for (const side of [1, -1]) {
  const tag = side > 0 ? "N" : "F";
  for (let i = 0; i < PER_BANK; i++) {
    const x = -6.5 - i * 10.4 - (side > 0 ? 0 : 1.6);
    const port = onBank(side, 26.5, 7.6);
    const out = onBank(side, 24, 13);
    // Each primary leaves its port, drops outside the bank, then runs back in a tight bundle.
    const lane = i - (PER_BANK - 1) / 2;
    const points = [
      [x, port[0], port[1]],
      [x - 1.5, out[0], out[1]],
      [x - 6, side * (29.5 + Math.abs(lane) * 0.8), 13 + lane * 3.1],
      [-L + 4, side * (28 + lane * 1.3), 12.5 + lane * 2.9],
      [-L - 4, side * 25, 13],
    ];
    M.tube(`exhaust${tag}`, "chrome", smoothPath(points, 10), 2.25, { name: `exhaust${tag}.primary`, label: "primary" });
    M.cyl(`exhaust${tag}`, "polish", frameAlong([x, port[0], port[1]], [0, side * S2, -S2]), -0.6, 0.8, 2.6, { name: `exhaust${tag}.flange`, label: "primary" });
  }
  // Collector: the four pipes merge into one, which turns up and back as the periscope, its mouth flared.
  const C0 = [-L - 4, side * 25, 13];
  M.lathe(`exhaust${tag}`, "chrome", frameAlong(C0, [-1, 0, 0]), [[0, 7.4], [3, 6.6], [7, 4.4]], { name: `exhaust${tag}.collector`, label: "collector" });
  const peri = smoothPath([[-L - 11, side * 25, 13], [-L - 15, side * 25, 15], [-L - 18, side * 24, 24], [-L - 20, side * 22, 34]], 10);
  M.tube(`exhaust${tag}`, "chrome", peri, 4.4, { name: `exhaust${tag}.periscope`, label: "periscope" });
  M.ring(`exhaust${tag}`, "chrome", frameAlong([-L - 20, side * 22, 34], [-0.25, -side * 0.15, 1]), [[4.4, 0], [4.9, 3], [6.6, 6.5], [7.6, 7.8]], { name: `exhaust${tag}.mouth`, label: "periscope", segments: 48 });
}

// ---------- rear: clutch and flywheel ----------
const BACK = frameAlong([-L, 0, CRANK], [-1, 0, 0]);
M.lathe("clutch", "steel", BACK, [[0, 0], [0, 5.6], [0.8, 5.6], [0.8, 0]], { name: "clutch.flywheel", label: "clutch" });
M.lathe("clutch", "carbon", BACK, [[0.8, 0], [0.8, 4.4], [4.6, 4.4], [4.6, 0]], { name: "clutch.pack", label: "clutch" });
for (const s of [1.6, 2.6, 3.6]) M.torus("clutch", "green", BACK, s, 4.45, 0.18, { name: "clutch.mark" });
M.lathe("clutch", "alu", BACK, [[4.6, 0], [4.6, 1.8], [6.4, 1.6], [6.4, 0]], { name: "clutch.hub", label: "clutch" });

writeModel("ferrari-tipo-056", {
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
