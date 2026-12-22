// McLaren MCL40 gearbox, 3D. Published (McLaren's specification): McLaren's own eight-speed sequential gearbox with
// reverse, hydraulically actuated from the paddles, in a carbon-fibre main case, with a carbon-plate clutch. The ratios
// and the internal layout were not published: the internals follow the usual layout (an input shaft over a layshaft,
// eight pairs, a reverse idler, a selector barrel, a crown-wheel differential) and the rockers suit the pushrods the
// car has; representative. Same coordinates as the car: 10 mm units, x forward, the power unit's bell housing ending
// at x = -96, the rear axle at x = -155.
import { X, Y, Z, circle, frame, frameAlong, model, rect, rounded, smoothPath, writeModel } from "../../scripts/lib/model3d.mjs";

const M = model();
const SIDE = (y = 0) => frame([0, y, 0], Y, X, Z); // outlines in (x, z), thickness along y
const ALONG = (y, z) => frame([0, y, z], X, Y, Z); // shafts along x

// ---------- case: left half, a perimeter wall, and a removable right-hand cover ----------
const CASE = rounded([[-96, 12], [-96, 40], [-150, 40], [-186, 33], [-186, 23], [-150, 22.5], [-118, 22.5]], 2.2, 6);
const inset = (poly, d) => {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
  const cz = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  return poly.map(([x, z]) => {
    const dx = x - cx;
    const dz = z - cz;
    const l = Math.hypot(dx, dz) || 1;
    return [x - (dx / l) * d, z - (dz / l) * d];
  });
};
M.shape("case", "carbon", SIDE(), CASE, -12, -0.5, { bevel: 0.6, name: "case.left" });
M.shape("case", "carbon", SIDE(), CASE, -0.5, 8.5, { holes: [inset(CASE, 1.6).reverse()], bevel: 0.3, name: "case.wall", label: "case" });
M.shape("cover", "carbon", SIDE(), CASE, 8.5, 12, { bevel: 0.5, name: "cover.plate", label: "cover" });
// Stiffening ribs cast into the cover, and its ring of bolts.
for (const x of [-120, -132, -144, -160, -172]) M.box("cover", "carbon2", [x - 0.5, 12, 22], [x + 0.5, 12.7, 36], { r: 0.25, name: "cover.rib" });
const coverBolts = inset(CASE, 0.9).filter((_, i) => i % 3 === 0);
for (const [x, z] of coverBolts) M.bolt("cover", [x, 12, z], Y, 0.8, 0.45);
for (const [x, z] of coverBolts) M.bolt("case", [x, -12, z], [0, -1, 0], 0.8, 0.45);

// ---------- bellhousing flange that bolts to the engine ----------
const BELL = frame([-96, 0, 0], [-1, 0, 0], Y, Z);
const bell = rounded(rect(-20, 8, 20, 33), 4, 6);
M.shape("case", "mag", BELL, bell, 0, 6, { holes: [circle(0, 22, 6.5, 32)], bevel: 0.6, name: "case.bell", label: "bell" });
for (const [y, z] of [[-17, 11], [-17, 20], [-17, 30], [17, 11], [17, 20], [17, 30], [-8, 31], [8, 31], [-8, 10], [8, 10]]) M.bolt("case", [-102, y, z], [-1, 0, 0], 1, 0.6);
// Input shaft spline showing in the bellhousing, where the clutch hub goes.
M.cyl("internals", "gear", frameAlong([-91, 0, 22], X), -3, 0, 2.2, { name: "internals.input", label: "input" });

// ---------- gear cluster: an input shaft over a layshaft, eight pairs and a reverse idler ----------
const MAIN = { y: 4, z: 32 };
const LAY = { y: 4, z: 21.5 };
const C = MAIN.z - LAY.z; // centre distance
M.cyl("internals", "gear", ALONG(MAIN.y, MAIN.z), -102, -178, 1.2, { name: "internals.mainshaft", label: "mainshaft" });
M.cyl("internals", "gear", ALONG(LAY.y, LAY.z), -102, -178, 1.2, { name: "internals.layshaft", label: "layshaft" });
for (let i = 0; i < 8; i++) {
  const x0 = -110 - i * 3.4;
  // First gear: smallest on the input shaft; eighth: largest.
  const rm = 2.6 + i * 0.56;
  const rl = C - rm;
  const width = 2.1 - i * 0.12;
  const pitch = 0.38;
  M.gear("internals", "gear", ALONG(MAIN.y, MAIN.z), x0 - width, x0, rm, Math.max(10, Math.round((rm * 2 * Math.PI) / pitch / 2.6)), { name: `internals.gear${i + 1}m`, label: `g${i + 1}`, depth: 0.32 });
  M.gear("internals", "steel", ALONG(LAY.y, LAY.z), x0 - width, x0, rl, Math.max(10, Math.round((rl * 2 * Math.PI) / pitch / 2.6)), { name: `internals.gear${i + 1}l`, label: `g${i + 1}`, depth: 0.32 });
}
// Reverse: an idler between the shafts, off to one side.
const xr = -146.5;
M.gear("internals", "gear", ALONG(MAIN.y, MAIN.z), xr - 1.6, xr, 2.8, 14, { name: "internals.revm", label: "rev", depth: 0.3 });
M.gear("internals", "steel", ALONG(LAY.y, LAY.z), xr - 1.6, xr, 3.2, 16, { name: "internals.revl", label: "rev", depth: 0.3 });
M.gear("internals", "anod_red", ALONG(MAIN.y + 4.6, (MAIN.z + LAY.z) / 2), xr - 1.6, xr, 2.2, 11, { name: "internals.idler", label: "rev", depth: 0.3 });
// Selector barrel over the cluster, with three forks reaching down to the sliding collars.
M.lathe("internals", "steel", ALONG(MAIN.y, 37.3), [[-110, 1.3], [-148, 1.3]], { name: "internals.barrel", label: "barrel" });
for (const x of [-114, -124, -133, -143]) {
  M.box("internals", "anod_blue", [x - 0.3, MAIN.y - 0.4, 33.8], [x + 0.3, MAIN.y + 0.4, 36.2], { r: 0.1, name: "internals.fork", label: "barrel" });
  M.torus("internals", "anod_blue", frameAlong([x, MAIN.y, MAIN.z], X), 0, 2.2, 0.28, { name: "internals.collar" });
}

// ---------- differential and drive shafts ----------
const DIFF = frame([-155, 0, 26], Y, X, Z);
M.lathe("diff", "mag", DIFF, [[-7, 0], [-7, 4.5], [-5, 6.2], [3, 6.2], [5, 4.5], [5, 0]], { name: "diff.housing", label: "diff" });
M.gear("diff", "gear", DIFF, 5, 6.6, 7.8, 46, { name: "diff.crown", label: "diff", depth: 0.4, bore: 3 });
for (const side of [1, -1]) {
  const F = frameAlong([-155, 0, 26], [0, side, 0]);
  M.cyl("diff", "steel", F, 6, 14, 1.3, { name: "diff.output" });
  // Tripod CV joint housing at the case side, then the shaft to the wheel.
  M.lathe("diff", "gear", F, [[13, 0], [13, 2.4], [14, 3.2], [17.5, 3.2], [18.5, 2], [19, 0]], { name: "diff.cv", label: "cv" });
  M.cyl("diff", "steel", F, 19, 30, 1.0, { name: "diff.driveshaft", label: "cv" });
}

// ---------- shift actuator, valve block and hoses ----------
M.box("actuator", "alu", [-136, -9, 40], [-124, -2, 44], { r: 0.6, name: "actuator.valves", label: "valves" });
M.lathe("actuator", "alu", ALONG(-5.5, 46.5), [[-140, 1.6], [-126, 1.6]], { name: "actuator.cylinder", label: "actuator" });
M.lathe("actuator", "chrome", ALONG(-5.5, 46.5), [[-147, 0.55], [-140, 0.55]], { name: "actuator.rod", label: "actuator" });
for (const [i, y] of [[0, -7.5], [1, -3.5]]) {
  M.cyl("actuator", "anod_blue", frameAlong([-128 - i * 5, y, 44], Z), 0, 1.2, 0.7, { name: "actuator.fitting" });
  M.tube("actuator", "steel", smoothPath([[-128 - i * 5, y, 45.2], [-128 - i * 5, y, 48], [-108, y - 4, 49], [-100, y - 8, 46]], 6), 0.45, { name: "actuator.hose" });
}

// ---------- rear crash structure and rear light ----------
// The light's rear face stands on the centre line at least 750 mm behind the final drive, its centre 295-305 mm above
// the reference plane (2026 rules, C14.3.2). Photographs from behind show a square-cut box closed by a papaya frame
// round a round lens in a bright ring; its length between is estimated.
const REARWARD = frame([0, 0, 0], X, Y, Z);
const crashAt = (y, z0, z1) => rounded([[-y, z0], [y, z0], [y, z1], [-y, z1]], 1.2, 4);
M.sweep("crash", "carbon", REARWARD, [[-229.4, crashAt(4.6, 27.4, 38.4)], [-206, crashAt(5.8, 25.4, 36.6)], [-186, crashAt(8, 23, 34)]].map(([s, poly]) => ({ s, poly })), { name: "crash.box" });
M.parts.at(-1).label = "crash";
M.shape("crash", "paintorange", frame([-229.4, 0, 0], [-1, 0, 0], Y, Z), crashAt(4.6, 27.4, 38.4), 0, 1, { bevel: 0.25, name: "crash.lightframe", label: "light" });
const lens = (w, h) => Array.from({ length: 40 }, (_, i) => [w * Math.cos((i / 40) * Math.PI * 2), 33 + h * Math.sin((i / 40) * Math.PI * 2)]);
M.shape("crash", "polish", frame([-230.4, 0, 0], [-1, 0, 0], Y, Z), lens(3.2, 3.2), 0, 0.3, { bevel: 0.08, name: "crash.lightring", label: "light" });
M.shape("crash", "lamp", frame([-230.7, 0, 0], [-1, 0, 0], Y, Z), lens(2.1, 2.1), 0, 0.15, { name: "crash.light", label: "light" });

// ---------- rear suspension: pull rods to rockers low on the case's sides ----------
// The rod comes down from the top of the upright to a rocker on the case's side; the rocker twists a torsion bar
// lying along the case and works a damper beside it (positions representative).
for (const side of [1, -1]) {
  M.box("case", "ti", [-156.5, side > 0 ? 12 : -14.6, 24.6], [-150.5, side > 0 ? 14.6 : -12, 28.6], { r: 0.8, name: "case.rocker", label: "rocker" });
  const T = frameAlong([-150.5, side * 13.3, 26.6], X);
  M.cyl("case", "steel", T, 0, 14, 0.75, { name: "case.torsionbar", label: "torsion" });
  M.cyl("case", "anod_blue", T, 14, 15, 1.1, { name: "case.torsioncap", label: "torsion" });
  const A = ALONG(side * 13.3, 31.2);
  M.lathe("case", "alu", A, [[-149, 0], [-149, 1.05], [-138, 1.05], [-138, 0]], { name: "case.damper", label: "damper" });
  M.lathe("case", "chrome", A, [[-152, 0.45], [-149, 0.45]], { name: "case.damperrod", label: "damper" });
  M.cyl("case", "anod_blue", A, -138, -136.5, 1.25, { name: "case.dampercap", label: "damper" });
}

writeModel("mclaren-mcl40-gearbox", {
  parts: M.parts,
  pieces: {
    case: { move: [0, 0, 0] },
    cover: { move: [0, 30, 0] },
    internals: { move: [0, 14, 10] },
    diff: { move: [0, -30, -2] },
    actuator: { move: [0, 0, 14] },
    crash: { move: [-26, 0, 0] },
  },
  groups: { cover: ["cover"], internals: ["cover", "internals"], diff: ["diff"], actuator: ["actuator"], crash: ["crash"], case: ["cover", "internals", "diff", "actuator", "crash"] },
  stagger: ["cover", "actuator", "crash", "internals", "diff", "case"],
  mats: { paintorange: "#ff8000" },
  stage: { auto: true, az: 62, el: 26, zoom: 1.8 },
});
