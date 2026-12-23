// What stands under a 2004-08 car's bodywork, for its 3D view: the corners, the radiators and their hoses, the electronics
// and looms, and the fuel cell. The teams have published none of it: shapes and places are representative, their sizes
// and limits from the FIA technical regulations of the time (the 2005 text): one disc a wheel, at most 278 mm across and
// 28 mm thick (11.3); one aluminium caliper with at most six pistons (11.2); one or two tethers a wheel (10.3); a single
// rubber bladder for the fuel, surrounded by the survival cell (6.1-6.3). Car coordinates: 10 mm units, x forward, y left, z up.
import { X, Z, frameAlong, model, rounded, rect } from "./model3d.mjs";
import { blade } from "./body2026.mjs";
import { corners, fuelbay, tools, unit } from "./inside.mjs";


// The radiators in the sidepods, leaning forward: water on both sides, the oil's behind the right one.
// `at` is the water radiator's rear lower edge, `y` how far out it runs.
export function radiators(S, M = model()) {
  const { cooler, hose } = tools(M);
  const R = { at: [-22, 12.5], tilt: 48, L: 44, T: 5, y: [35.6, 60.4], ...S.radiator };
  for (const side of [1, -1]) {
    const y = (v) => side * v;
    const [y0, y1] = R.y;
    const P = cooler(side, "water", R.at, R.tilt, R.L, R.T, y0, y1, 1.25, "radiator");
    hose("chassis", "pad", [P(R.L + 1.1, 2.4, y0 + 2.6), [R.at[0] + 18, y(y0 + 1), 47], [R.at[0], y(y0), 45], [-36, y(y0 - 0.6), 35], [-43.5, y(33.5), 28]], 1.5, "cooling.waterhose", "waterhose");
    hose("chassis", "pad", [P(-1.1, 2.4, y0 + 3), [R.at[0] - 6, y(y0 + 3), 12.8], [-36, y(y0 + 1), 14], [-43.5, y(34), 17]], 1.5, "cooling.waterhose", "waterhose");
    for (const [z, w] of [[28, 19], [17, 15]]) hose("engine", "alu", [[-50, y(15), w - 1], [-48, y(20), w], [-46, y(27), z - 2], [-43.8, y(33), z]], 1.4, "engine.waterpipe", "waterhose");
    if (side < 0) {
      const Q = cooler(side, "oil", [R.at[0] - 11, 12.5], R.tilt, 25, 3.4, y0 + 2.4, y1 - 8, 1.25, "oilcooler");
      hose("chassis", "hose", [Q(26, 1.7, y0 + 4), [R.at[0] - 4, y(y0 + 4), 36], [-36, y(y0 + 4), 30], [-43.5, y(38.6), 24]], 0.9, "cooling.oilhose", "oilcooler");
      hose("chassis", "hose", [Q(-1, 1.7, y0 + 6), [-37, y(y0 + 6), 13], [-43.5, y(38.6), 20]], 0.9, "cooling.oilhose", "oilcooler");
    }
  }
  return M;
}

export function inside2004(CAR, S, M = model()) {
  const { studs, boxes, shape, tube, hose } = tools(M);
  corners(M, CAR, { front: { R: 13.9 }, rear: { R: 13.9 }, thick: 2.8, rows: 3, pistons: 3, over: 1.6, tall: 0.86, lineZ: 43, ...S.corners });

  // Wishbone pick-ups on the tub and the gearbox, each with its bolt, and the tethers in the wishbones' inner ends.
  for (const end of ["front", "rear"]) {
    const legs = S.members[end].filter(([name]) => name === "leg" || name === "trackrod").map((m) => m[2]);
    for (const side of [1, -1]) {
      const tag = side > 0 ? "N" : "F";
      const piece = end === "front" ? "chassis" : "gearbox";
      for (const [x, y, z] of legs) {
        const F = { o: [x, 0, z], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
        boxes(piece, "ti", `${piece}.pickup`, F, [[-1.3, 0.8, y - 3, 1.3, 1.25, y + 0.5], [-1.3, -1.25, y - 3, 1.3, -0.8, y + 0.5]], "pickup");
        studs(piece, "steel", `${piece}.pickupbolt`, [[[x, side * (y - 0.6), z - 1.45], Z]], 0.45, 2.9, "pickup");
      }
      for (const [x, y, z] of (S.tethers ?? [0, 2]).map((i) => legs[i])) {
        tube(`${end}${tag}`, "tether", [[x, side * (y - 0.2), z], [x + 0.3, side * (y - 1.6), z - 0.1], [x + 0.6, side * (y - 3), z - 0.7]], 0.34, `${end}${tag}.tether`, "tether");
        M.parts.push({ kind: "torus", piece: `${end}${tag}`, mat: "tether", name: `${end}${tag}.tether`, F: { o: [x + 0.6, side * (y - 3.9), z - 1], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] }, s: 0, R: 0.85, r: 0.3, label: "tether" });
      }
    }
  }

  // Under the sidepods: they stay on the tub when the bodywork comes off.
  radiators(S, M);
  for (const side of [1, -1]) {
    const y = (v) => side * v;
    const F = { o: [0, 0, 0], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
    const id = side > 0 ? "ecu" : "powerbox";
    shape("chassis", "alu", F, rounded(rect(-38, 23, -20, 35), 1, 3), 31, 34.6, 0.35, "electronics.box", id);
    boxes("chassis", "alu", "electronics.boxfins", F, Array.from({ length: 10 }, (_, i) => [-36.8 + i * 1.6, 25.5, 34.4, -36.3 + i * 1.6, 33.8, 35.2]), id);
    studs("chassis", "steel", "electronics.boxbolt", [[-37, 24], [-21, 24], [-37, 34], [-21, 34]].map(([u, v]) => [[u, y(34.5), v], [0, side, 0]]), 0.4, 0.4, id);
    const plug = ["anod_blue", "anod_red", "anod_gold"];
    for (let i = 0; i < 3; i++) {
      const p = [-35 + i * 5, y(33), 35];
      M.cyl("chassis", plug[i], frameAlong(p, Z), 0, 1.8, 1.05, { name: "electronics.plug", label: "loom" });
      M.cyl("chassis", "black", frameAlong(p, Z), 1.8, 2.8, 0.8, { name: "electronics.plug", label: "loom" });
      tube("chassis", "loom", [[p[0], p[1], 37.6], [p[0] + 0.4, y(33), 41 + i * 0.5], [p[0] + 5, y(32.4), 47 + i * 0.7], [p[0] + 12, y(32), 49.6 + i * 0.75]], 0.42, "electronics.lead", "loom");
      const run = [[24, y(31.9), 48.6 + i * 0.95], [2, y(32), 49.4 + i * 0.95], [-20, y(32), 49.4 + i * 0.95], [-34, y(31.8), 45 + i * 1.2], [-41, y(30.5), 40 + i * 2.6]];
      tube("chassis", "loom", run, 0.46, "electronics.loom", "loom");
      M.cyl("chassis", plug[i], frameAlong(run.at(-1), unit([-1, side * -0.2, -0.3])), 0, 2, 0.9, { name: "electronics.plug", label: "loom" });
    }
    boxes("chassis", "alu", "electronics.clip", F, [10, -4, -17].map((x) => [x, 48.4, 30.6, x + 0.7, 52.6, 32.8]), "loom");
    // A stay from the tub to the floor's edge.
    M.parts.push({ ...blade("chassis", "carbon", "chassis.floorstay", [20, y(31), 30], [18, y(S.floorstay ?? 60), 10.6], 1.8, 0.7), label: "floorstay" });
  }
  // The coolant's header tank on the left, behind the radiator.
  const [hx, hy, hz] = S.header ?? [-32, 45, 31];
  const tank = { o: [hx, hy, hz], a: Z, u: X, v: [0, 1, 0] };
  M.lathe("chassis", "alu", tank, [[0, 2], [0.8, 3.1], [10.6, 3.1], [11.8, 2.2], [12, 1.5], [13.2, 1.5]], { name: "cooling.header", label: "header" });
  M.cyl("chassis", "anod_blue", tank, 12.8, 13.8, 1.8, { name: "cooling.headercap", label: "header" });
  for (const s of [2.6, 8.6]) M.parts.push({ kind: "torus", piece: "chassis", mat: "steel", name: "cooling.headerband", F: tank, s, R: 3.12, r: 0.2 });
  M.parts.push(blade("chassis", "carbon2", "cooling.headerbracket", [hx, 31, hz + 5], [hx, hy - 3, hz + 5], 2.4, 0.8));
  hose("chassis", "pad", [[hx, hy, hz + 0.4], [hx, hy + 0.2, hz - 5], [hx - 3, hy - 2, hz - 11], [-43, 41, 19]], 0.6, "cooling.headerhose", "header");

  fuelbay(M, S.bayLow);
  return M;
}
