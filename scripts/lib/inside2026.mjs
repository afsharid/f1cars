// What stands under a 2026 car's bodywork, for the car's 3D view: the corners (brake, caliper, upright, axle), the coolers
// and their pipes, the electronics and looms, the side impact structures, the fuel cell and the energy store. The teams
// have published none of it: shapes and places are representative, their sizes and limits from the FIA 2026 Formula 1
// Regulations, section C, issue 17 (28 April 2026): discs at most 34 mm thick, 325-345 mm across at the front and
// 260-280 mm at the rear, holes of at least 2.5 mm (C11.3); one aluminium caliper a wheel, at most four pairs of
// pistons (C11.2); three tethers a wheel (C14.4.1); two side impact structures a side (C13.5.1); six M12 studs between
// the survival cell and the engine (C5.4.17); one rubber fuel bladder ahead of the engine, within 450 mm of the centre
// line (C6.1); the energy store in one enclosure of at least 35 kg under it (C5.17); a header tank (C5.22.1).
// Car coordinates (sculpt.mjs): 10 mm units, x forward, y left, z up.
import { X, Y, Z, frame, frameAlong, model, rounded, rect, slot } from "./model3d.mjs";
import { blade } from "./body2026.mjs";
import { corners, fuelbay, tools, unit } from "./inside.mjs";

const r1 = (v) => Math.round(v * 10) / 10;

export function inside(CAR, S, M = model()) {
  const { studs, boxes, shape, tube, hose, cooler } = tools(M);

  // ---------- corners ----------
  corners(M, CAR, { front: { R: 17 }, rear: { R: 13.8 } });
  // Wishbone pick-ups on the tub and the gearbox, each with its bolt; the tethers' loops stay in the wishbones' inner ends.
  const inner = (end, names) => names.map((name) => [end, ...S.members[end].find((m) => m[0] === name)[2]]);
  const PICK = [...inner("front", ["uwbfront", "uwbrear", "lwbfront", "lwbrear", "steer"]), ...inner("rear", ["uwbfront", "lwbfront", "lwbrear", "toe"])];
  for (const side of [1, -1]) {
    const tag = side > 0 ? "N" : "F";
    for (const [end, x, y, z] of PICK) {
      const piece = end === "front" ? "chassis" : "gearbox";
      const F = { o: [x, 0, z], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
      boxes(piece, "ti", `${piece}.pickup`, F, [[-1.3, 0.8, y - 3.5, 1.3, 1.25, y + 0.5], [-1.3, -1.25, y - 3.5, 1.3, -0.8, y + 0.5]], "pickup");
      studs(piece, "steel", `${piece}.pickupbolt`, [[[x, side * (y - 0.6), z - 1.45], Z]], 0.45, 2.9, "pickup");
    }
    for (const [end, x, y, z] of [PICK[0], PICK[1], PICK[2], PICK[5], PICK[6], PICK[7]]) {
      const piece = `${end}${tag}`;
      tube(piece, "tether", [[x, side * (y - 0.2), z], [x + 0.3, side * (y - 1.6), z - 0.1], [x + 0.6, side * (y - 3.4), z - 0.7], [x + 0.2, side * (y - 5.5), z - 1.6]], 0.34, `${piece}.tether`, "tether");
      M.parts.push({ kind: "torus", piece, mat: "tether", name: `${piece}.tether`, F: { o: [x + 0.2, side * (y - 6.4), z - 1.9], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, s: 0, R: 0.85, r: 0.3, label: "tether" });
    }
  }

  // ---------- under the sidepods: they stay on the tub when the bodywork comes off ----------
  // How far the charge pipes run under their usual height, where a car's bodywork falls away early.
  const dip = S.dip ?? 0;
  for (const side of [1, -1]) {
    const y = (v) => side * v;
    if (side > 0) {
      // Left: the charge-air cooler and, behind it, the energy recovery system's own water cooler.
      const P = cooler(side, "charge", [9, 15.5], 53, 50, 6, 36.5, 55.5, 1.9, "chargecooler");
      const Q = cooler(side, "ers", [-3, 15.5], 53, 26, 3.4, 37, 53, 1.3, "erscooler");
      hose("chassis", "carbon2", [P(51, 2.6, 40), [31, y(39.5), 58.5], [14, y(38.5), 59], [-12, y(37.5), 56.5 + dip / 2], [-32, y(36), 51 + dip], [-43.5, y(33.4), 48.5 + dip]], 2.3, "cooling.chargein", "chargepipe");
      hose("chassis", "carbon2", [P(-1.1, 3, 55), [4, y(56.5), 15.5], [-10, y(53), 20], [-28, y(46 + dip / 2), 38 + dip / 2], [-43.5, y(36.8 + dip / 4), 54 + dip]], 2.3, "cooling.chargeout", "chargepipe");
      hose("chassis", "pad", [Q(-1, 1.7, 38), [-9, y(39), 13.8], [-20, y(38.5), 13.5], [-37, y(36.5), 14]], 0.85, "cooling.ershose", "erscooler");
      hose("chassis", "pad", [Q(27, 1.7, 40), [6, y(41), 39], [-4, y(42), 34], [-14, y(41), 18], [-37, y(38.6), 16.2]], 0.85, "cooling.ershose", "erscooler");
      // The engine's own ends of the two pipes, parted at their couplings.
      hose("engine", "alu", [[-47, 12, 49], [-46.5, 18, 49.2 + dip / 3], [-45, 26, 48.8 + dip], [-43.8, 33, 48.5 + dip]], 2.2, "engine.chargepipe", "chargepipe");
      hose("engine", "alu", [[-57, 18, 51 + dip / 4], [-55, 25, 53.4 + dip], [-50, 32 + dip / 4, 54.4 + dip], [-43.8, 36.5 + dip / 4, 54 + dip]], 2.2, "engine.chargepipe", "chargepipe");
    } else {
      // Right: the engine's water radiator, the oil cooler behind it.
      const P = cooler(side, "water", [10, 15.5], 53, 50, 5, 36.5, 56, 1.25, "radiator");
      const Q = cooler(side, "oil", [-1, 15.5], 53, 28, 3.6, 37, 54, 1.25, "oilcooler");
      hose("chassis", "pad", [P(51, 2, 40), [32, y(39.5), 58.5], [16, y(38.5), 58.5], [-10, y(37.6), 52], [-30, y(36.6), 38], [-43.5, y(33.5), 27]], 1.6, "cooling.waterhose", "waterhose");
      hose("chassis", "pad", [P(-1.1, 2.5, 55), [4, y(56.5), 15], [-12, y(52), 14.5], [-30, y(43), 17], [-43.5, y(34), 20.5]], 1.6, "cooling.waterhose", "waterhose");
      hose("chassis", "hose", [Q(29, 1.8, 40), [8, y(42), 43], [-6, y(46), 40], [-24, y(44), 28], [-43.5, y(37.4), 23.6]], 0.95, "cooling.oilhose", "oilcooler");
      hose("chassis", "hose", [Q(-1, 1.8, 52), [-8, y(52.5), 14], [-22, y(47), 18], [-43.5, y(37.6), 20.8]], 0.95, "cooling.oilhose", "oilcooler");
      for (const z of [27, 20.5]) hose("engine", "alu", [[-48.4, y(11), z === 27 ? 18 : 14.5], [-47.4, y(18), z === 27 ? 20 : 15.5], [-46, y(26), z - 1.6], [-43.8, y(33), z]], 1.5, "engine.waterpipe", "waterhose");
    }
    // Side impact structures: one high behind the inlet, one low in the floor.
    for (const [x, z, w, h, end] of S.sis) {
      const F = { o: [x, 0, z], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
      M.sweep("chassis", "carbon2", F, [[29, 1], [34, 1], [44, 0.94], [54 * (end / 59), 0.84], [end - 0.5, 0.78], [end, 0.68]].map(([s, k]) => ({ s, poly: rounded(rect((-w / 2) * k, (-h / 2) * k, (w / 2) * k, (h / 2) * k), 1.6 * k, 4) })), { name: "chassis.sis" });
      M.parts.at(-1).label = "sis";
      shape("chassis", "alu", F, rounded(rect(-w / 2 - 1.3, -h / 2 - 1.3, w / 2 + 1.3, h / 2 + 1.3), 1.6, 4), 31.4, 33.4, 0.25, "chassis.sisflange", "sis");
      studs("chassis", "steel", "chassis.sisbolt", [-1, 1].flatMap((a) => [-1, 0, 1].map((b) => [[x + b * (w / 2 - 0.4), y(33.3), z + a * (h / 2 + 0.65)], [0, side, 0]])), 0.36, 0.4, "sis");
    }
    // Electronics on the tub's flank: a finned box with its plugs, a smaller one above it, a header tank behind them.
    const F = { o: [0, 0, 0], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
    const id = side > 0 ? "secu" : "powerbox";
    shape("chassis", "alu", F, rounded(rect(-34, 23, -14, 37), 1, 3), 33, 37.6, 0.35, "electronics.box", id);
    boxes("chassis", "alu", "electronics.boxfins", F, Array.from({ length: 11 }, (_, i) => [-32.6 + i * 1.6, 27, 37.4, -32.1 + i * 1.6, 35.8, 38.4]), id);
    studs("chassis", "steel", "electronics.boxbolt", [[-33, 24], [-15, 24], [-33, 36], [-15, 36]].map(([u, v]) => [[u, y(37.5), v], [0, side, 0]]), 0.4, 0.4, id);
    shape("chassis", "carbon", F, rounded(rect(-10, 40, 4, 48), 0.9, 3), 33, 36.4, 0.3, "electronics.sensorbox", "datalogger");
    const plug = ["anod_blue", "anod_red", "anod_gold", "steel"];
    for (let i = 0; i < 4; i++) {
      const p = [-31 + i * 4.6, y(35.3), 37];
      M.cyl("chassis", plug[i], frameAlong(p, Z), 0, 1.8, 1.05, { name: "electronics.plug", label: "loom" });
      M.cyl("chassis", "black", frameAlong(p, Z), 1.8, 2.8, 0.8, { name: "electronics.plug", label: "loom" });
      tube("chassis", "loom", [[p[0], p[1], 39.6], [p[0] + 0.4, y(35.2), 43 + i * 0.5], [p[0] + 4, y(34.4), 48.4 + i * 0.7], [p[0] + 12, y(33.9), 50.4 + i * 0.75]], 0.42, "electronics.lead", "loom");
    }
    // The main loom along the tub: three bound bundles from the cockpit to the engine, sleeved every so often.
    for (let i = 0; i < 3; i++) {
      const run = [[46, y(33.4), 60.5 - i * 0.2], [30, y(33.8), 55.5 + i * 0.95], [4, y(33.9), 51 + i * 0.95], [-20, y(33.9), 50.6 + i * 0.95], [-34, y(33.6), 46 + i * 1.2], [-41, y(31.5), 40 + i * 2.6]];
      tube("chassis", "loom", run, 0.46, "electronics.loom", "loom");
      M.cyl("chassis", plug[i], frameAlong(run.at(-1), unit([-1, side * -0.2, -0.3])), 0, 2, 0.9, { name: "electronics.plug", label: "loom" });
    }
    boxes("chassis", "alu", "electronics.clip", F, [24, 10, -4, -17].map((x) => [x, 49.6 + (x > 12 ? (x - 4) * 0.17 : 0), 32, x + 0.7, 54.2 + (x > 12 ? (x - 4) * 0.17 : 0), 34.5]), "loom");
    const [hx, hy, hz] = S.header ?? [-26, 46, 41];
    const tank = { o: [hx, y(hy), hz], a: Z, u: X, v: Y };
    M.lathe("chassis", side > 0 ? "alu" : "carbon", tank, [[0, 2], [0.8, 3.1], [10.6, 3.1], [11.8, 2.2], [12, 1.5], [13.2, 1.5]], { name: "cooling.header", label: side > 0 ? "header" : "breather" });
    M.cyl("chassis", side > 0 ? "anod_blue" : "anod_red", tank, 12.8, 13.8, 1.8, { name: "cooling.headercap", label: side > 0 ? "header" : "breather" });
    for (const s of [2.6, 8.6]) M.parts.push({ kind: "torus", piece: "chassis", mat: "steel", name: "cooling.headerband", F: tank, s, R: 3.12, r: 0.2 });
    boxes("chassis", "carbon", "cooling.headerbracket", F, [-3, 3].map((d) => [hx - 1.2, hy + d, Math.min(31.5, hz - 4), hx + 1.2, r1(hy + d + 0.8), hz + 2.6]));
    hose("chassis", "pad", [[hx, y(hy), hz + 0.4], [hx, y(hy + 0.4), hz - 4], [hx + 2, y(hy - 2), hz - 10], [-34, y(41.5), 25], [-43, y(39.5), 25]], 0.6, "cooling.headerhose", side > 0 ? "header" : "breather");
    // A stay from the tub to the floor's edge.
    M.parts.push({ ...blade("chassis", "carbon", "chassis.floorstay", [-12, y(31), 30], [-14, y(56), 9.4], 1.8, 0.7), label: "floorstay" });
  }

  fuelbay(M);

  // ---------- mirrors: the lateral safety light in the outer half of the housing's front ----------
  for (const side of [1, -1]) {
    const n = unit([1, side * 0.32, 0]);
    const F = { o: [S.mirror.x - 14 * 0.32 - 3 + 4.72, side * (S.mirror.y0 + 14.5), S.mirror.z], a: n, u: unit([-n[1] * side, n[0] * side, 0]), v: Z };
    shape("chassis", "polish", F, slot(0, 0, 5, 2.5), -0.4, 0.16, 0.08, "sculpt.mirrorlight", "safetylight");
    shape("chassis", "lens", F, slot(0, 0, 4.2, 1.7), -0.3, 0.26, 0.08, "sculpt.mirrorlens", "safetylight");
  }
  return M;
}
