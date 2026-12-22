// What stands under a 2026 car's bodywork, for the car's 3D view: the corners (brake, caliper, upright, axle), the coolers
// and their pipes, the electronics and looms, the side impact structures, the fuel cell and the energy store. The teams
// have published none of it: shapes and places are representative, their sizes and limits from the FIA 2026 Formula 1
// Regulations, section C, issue 17 (28 April 2026): discs at most 34 mm thick, 325-345 mm across at the front and
// 260-280 mm at the rear, holes of at least 2.5 mm (C11.3); one aluminium caliper a wheel, at most four pairs of
// pistons (C11.2); three tethers a wheel (C14.4.1); two side impact structures a side (C13.5.1); six M12 studs between
// the survival cell and the engine (C5.4.17); one rubber fuel bladder ahead of the engine, within 450 mm of the centre
// line (C6.1); the energy store in one enclosure of at least 35 kg under it (C5.17); a header tank (C5.22.1).
// Car coordinates (sculpt.mjs): 10 mm units, x forward, y left, z up.
import { X, Y, Z, frame, frameAlong, model, rounded, rect, circle, slot } from "./model3d.mjs";
import { blade } from "./body2026.mjs";

const XF = frame([0, 0, 0], X, Y, Z);
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const sub = (a, b) => a.map((v, i) => v - b[i]);
const deg = Math.PI / 180;
const r1 = (v) => Math.round(v * 10) / 10;

export function inside(CAR, S, M = model()) {
  // Many small copies as one mesh: studs are short cylinders [centre, axis], boxes are [u0, v0, s0, u1, v1, s1] in a frame.
  const studs = (piece, mat, name, list, r, h, label, sides = 6) => M.parts.push({ kind: "studs", piece, mat, name, list, r, h, sides, ...(label ? { label } : {}) });
  const boxes = (piece, mat, name, F, list, label) => M.parts.push({ kind: "boxes", piece, mat, name, F, list, ...(label ? { label } : {}) });
  const shape = (piece, mat, F, outline, s0, s1, bevel, name, label, holes) => M.shape(piece, mat, F, outline, s0, s1, { bevel, name, label, holes });
  const tube = (piece, mat, points, r, name, label) => M.parts.push({ kind: "tube", piece, mat, name, points, r, mats: null, ...(label ? { label } : {}) });
  // A hose with a clamp at each end.
  const hose = (piece, mat, points, r, name, label) => {
    tube(piece, mat, points, r, name, label);
    for (const [a, b] of [[points[0], points[1]], [points.at(-1), points.at(-2)]]) M.cyl(piece, "steel", frameAlong(a, unit(sub(b, a))), 0.5, 1.4, r + 0.16, { name: `${name}clamp`, label });
  };

  // ---------- corners ----------
  // The wheel comes further away than its corner, so the brake shows between them.
  const sector = (r0, r1, a0, a1, n = 14) => [...Array.from({ length: n + 1 }, (_, i) => [r1, a0 + ((a1 - a0) * i) / n]), ...Array.from({ length: n + 1 }, (_, i) => [r0, a1 + ((a0 - a1) * i) / n])].map(([r, a]) => [r * Math.cos(a * deg), r * Math.sin(a * deg)]);
  for (const [end, x, yc, width, R] of [["front", CAR.frontAxle, CAR.frontY, CAR.frontW, 17], ["rear", CAR.rearAxle, CAR.rearY, CAR.rearW, 13.8]])
    for (const [tag, side] of [["N", 1], ["F", -1]]) {
      const piece = `${end}${tag}`;
      const F = { o: [x, side * (yc - width / 2), CAR.tyreR], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
      const at = (r, a, s) => [F.o[0] + r * Math.cos(a * deg), F.o[1] + side * s, F.o[2] + r * Math.sin(a * deg)];
      const out = [0, side, 0];
      const name = (n) => `${piece}.${n}`;
      // Disc: 34 mm thick, its edge drilled with rows of cooling holes, driven by bobbins from a titanium bell.
      const bore = R * 0.6;
      M.parts.push({ kind: "ring", piece, mat: "brake", name: name("disc"), F, segments: 96, label: "disc", points: [[bore, 7], [R - 0.15, 7], [R, 7.15], [R, 10.25], [R - 0.15, 10.4], [bore, 10.4], [bore, 7]] });
      const holes = [];
      for (let k = 0; k < 4; k++) for (let i = 0; i < 90; i++) { const a = (i + (k % 2) / 2) * 4; holes.push([at(R - 0.02, a, 7.6 + k * 0.74), [Math.cos(a * deg), 0, Math.sin(a * deg)]]); }
      studs(piece, "black", name("discholes"), holes, 0.17, 0.04, "disc", 8);
      M.lathe(piece, "ti", F, [[3, 5], [3.4, bore - 1.6], [6.8, bore - 0.5], [10.4, bore - 0.5], [10.9, bore - 1.4], [11.1, 4]], { name: name("bell"), label: "disc" });
      studs(piece, "steel", name("bobbin"), Array.from({ length: 14 }, (_, i) => [at(bore - 0.1, (i * 360) / 14, 10.2), out]), 0.55, 0.45, "disc", 12);
      // Caliper on the trailing side, its two halves joined over the disc's edge; four pistons a side.
      const mid = end === "front" ? 196 : 168;
      const top = R + 2.9;
      const low = R * 0.56;
      for (const [s0, s1] of [[3.4, 6.5], [10.9, 14]]) shape(piece, "caliper", F, rounded(sector(low, top, mid - 37, mid + 37), 1.1, 3), s0, s1, 0.35, name("caliper"), "caliper");
      for (const [a0, a1] of [[-37, -27], [-4.5, 4.5], [27, 37]]) shape(piece, "caliper", F, sector(R + 0.5, top, mid + a0, mid + a1, 5), 5.5, 12, 0, name("caliperbridge"), "caliper");
      for (const s of [6.55, 10.42]) shape(piece, "pad", F, sector(R * 0.62, R - 0.25, mid - 26, mid + 26), s, s + 0.45, 0, name("pads"), "pads");
      const pr = (low + R) / 2;
      const spots = [-28, -9.5, 9.5, 28].map((a) => mid + a);
      studs(piece, "caliper", name("caliper"), spots.map((a) => [at(pr, a, 13.8), out]), R * 0.112, 0.75, "caliper", 28);
      studs(piece, "ti", name("piston"), spots.map((a) => [at(pr, a, 14.5), out]), R * 0.07, 0.25, "caliper", 24);
      studs(piece, "steel", name("caliperbolt"), [-33, -19, 0, 19, 33].map((a) => [at(top - 1.05, mid + a, 13.9), out]), 0.48, 0.55, "caliper");
      tube(piece, "steel", [at(top - 0.4, mid + 33, 14.2), at(top + 0.9, mid + 35, 13), at(top + 1.1, mid + 35, 9), at(top + 0.9, mid + 35, 4.6), at(top - 0.4, mid + 33, 3.2)], 0.2, name("caliperpipe"), "caliper");
      // Axle: the flange with its drive pegs, and the threaded nose the wheel nut runs on.
      M.lathe(piece, "ti", F, [[3, 4.4], [11.4, 4.2], [11.6, 6.5], [12.8, 6.5], [13, 3.7], [15.6, 3.5], [16.4, 2.9]], { name: name("axle"), label: "axle" });
      for (let i = 0; i < 6; i++) M.parts.push({ kind: "torus", piece, mat: "steel", name: name("thread"), F, s: 13.5 + i * 0.36, R: 3.52, r: 0.12, label: "axle" });
      studs(piece, "steel", name("peg"), Array.from({ length: 7 }, (_, i) => [at(5.4, (i * 360) / 7, 12.6), out]), 0.62, 2.1, "axle", 16);
      // Upright between the wishbones' outer ends, a speed sensor and the brake line on it.
      const inner = end === "front" ? 16.5 : 12.4;
      const lean = [[-4, -14.5], [4, -14.5], [6.4, -7], [7.4, 0], [6.6, 7], [3.6, 16.5], [-4.4, 16.5], [-6.6, 7], [-7.4, 0], [-6.4, -7]];
      shape(piece, "plate", F, rounded(lean, 1.4, 3), -9.6, -3, 0.5, name("upright"), "upright", [circle(0, 11, 1.7, 18), circle(-1.6, -10.6, 1.4, 18), circle(2.4, -10.6, 1.1, 18)]);
      studs(piece, "steel", name("uprightbolt"), [[-3, 14.6], [2.4, 14.6], [-3, -13], [3, -13], [5.6, 4.6], [-5.6, 4.6]].map(([u, v]) => [[x + u, F.o[1] - side * 9.5, F.o[2] + v], [0, -side, 0]]), 0.6, 0.5, "upright");
      tube(piece, "pad", [[x - 5, side * inner, 40], [x - 6, side * 36, 41.5], [x - 7, side * (yc - width / 2 - 12), 42], [x - 8.6, side * (yc - width / 2 - 7), 41], [x - 9.6, side * (yc - width / 2 - 2.4), 38]], 0.26, name("brakeline"), "brakeline");
      M.cyl(piece, "anod_red", frameAlong([x - 5, side * inner, 40], [0, -side, -0.1]), 0, 1.5, 0.45, { name: name("brakefitting"), label: "brakeline" });
    }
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
  // A cooler: a finned core between end plates and two tanks. `o` is its rear lower edge, leaning forward to the top.
  const cooler = (side, name, o, tilt, L, T, y0, y1, pitch, label) => {
    const [c, s] = [Math.cos(tilt * deg), Math.sin(tilt * deg)];
    const F = { o: [o[0], 0, o[1]], a: [0, side, 0], u: [c, 0, s], v: [s, 0, -c] };
    const P = (u, v, y) => [o[0] + u * c + v * s, side * y, o[1] + u * s - v * c];
    shape("chassis", "black", F, rect(0, 0, L, T), y0, y1, 0, `cooling.${name}`, label);
    boxes("chassis", "alu", `cooling.${name}tubes`, F, Array.from({ length: Math.floor(L / pitch) }, (_, i) => [0.3 + i * pitch, -0.12, y0, 0.3 + i * pitch + pitch * 0.32, T + 0.12, y1]), label);
    boxes("chassis", "fins", `cooling.${name}fins`, F, Array.from({ length: Math.floor((y1 - y0) / 0.75) }, (_, i) => [0, -0.04, y0 + 0.3 + i * 0.75, L, T + 0.04, y0 + 0.38 + i * 0.75]), label);
    boxes("chassis", "mag", `cooling.${name}plates`, F, [[-1, -0.35, y0 - 0.5, L + 1, T + 0.35, y0], [-1, -0.35, y1, L + 1, T + 0.35, y1 + 0.5]], label);
    for (const u of [-1.1, L + 1.1]) M.lathe("chassis", "alu", { o: P(u, T / 2, y0 - 0.5), a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] }, [[0, T * 0.3], [0.5, T * 0.5], [y1 - y0 + 0.5, T * 0.5], [y1 - y0 + 1, T * 0.3]], { name: `cooling.${name}tank`, label });
    return P;
  };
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

  // ---------- behind the tub: the opening the fuel cell and the energy store sit in ----------
  // In the view they slide out of it into the engine's bay once the engine is off.
  const opening = rounded([[-28, 7.4], [28, 7.4], [28, 50], [22, 62.4], [-22, 62.4], [-28, 50]], 3, 5);
  shape("chassis", "void", XF, opening, -40.12, -40.02, 0, "chassis.bay");
  shape("chassis", "carbon2", XF, rounded([[-30.4, 6.4], [30.4, 6.4], [30.4, 51], [23.4, 64.8], [-23.4, 64.8], [-30.4, 51]], 3.4, 5), -40.6, -40, 0.15, "chassis.bayframe", "enginestud", [opening]);
  for (const [y0, z0] of [[-29.2, 9.6], [29.2, 9.6], [-29.2, 30], [29.2, 30], [-18, 63.6], [18, 63.6]]) {
    M.cyl("chassis", "alu", frameAlong([-40.4, y0, z0], [-1, 0, 0]), 0, 0.7, 1.35, { name: "chassis.enginestud", label: "enginestud" });
    M.cyl("chassis", "steel", frameAlong([-40.4, y0, z0], [-1, 0, 0]), 0, 3.4, 0.6, { name: "chassis.enginestud", label: "enginestud" });
  }

  // Fuel cell: one rubber bladder, narrower at the top, with a bolted hatch, straps and its pipes.
  const cell = (k, dz = 0) => rounded([[-26 * k, 22 + dz], [26 * k, 22 + dz], [26 * k, 46], [20.5 * k, 60 - dz], [-20.5 * k, 60 - dz], [-26 * k, 46]], 4, 6);
  M.sweep("cell", "bladder", XF, [[-37.6, 0.93, 2], [-37, 0.965, 1], [-35.8, 0.99, 0.3], [-34, 1, 0], [-18, 1.012, -0.2], [0, 1, 0], [1.6, 0.98, 0.5], [2.6, 0.93, 2]].map(([s, k, dz]) => ({ s, poly: cell(k, dz) })), { name: "cell.bladder" });
  M.parts.at(-1).label = "fuelcell";
  for (const x of [-29, -17, -5]) shape("cell", "strap", XF, cell(1.03, -0.75), x, x + 1.9, 0.1, "cell.strap", "fuelcell", [cell(1.0, 0.1)]);
  const REAR = frame([-37.4, 0, 0], [-1, 0, 0], Y, Z);
  shape("cell", "alu", REAR, rounded(rect(-13, 30, 13, 50), 4, 6), 0, 0.9, 0.2, "cell.hatch", "fuelhatch");
  studs("cell", "steel", "cell.hatchbolt", Array.from({ length: 22 }, (_, i) => { const t = i / 22; const w = 23.6, h = 17.6, per = 2 * (w + h); let d = t * per; let p; if (d < w) p = [-w / 2 + d, -h / 2]; else if ((d -= w) < h) p = [w / 2, -h / 2 + d]; else if ((d -= h) < w) p = [w / 2 - d, h / 2]; else p = [-w / 2, h / 2 - (d - w)]; const k = Math.abs(p[0]) > 10 && Math.abs(p[1]) > 7 ? 0.93 : 1; return [[-38.2, p[0] * k, 40 + p[1] * k], [-1, 0, 0]]; }), 0.42, 0.4, "fuelhatch");
  for (const [y0, z0, mat] of [[-6, 35, "anod_blue"], [2, 35, "anod_red"], [7.5, 43, "anod_gold"]]) {
    M.cyl("cell", mat, frameAlong([-38.2, y0, z0], [-1, 0, 0]), 0, 1.7, 1.15, { name: "cell.fitting", label: "fuelpipe" });
    tube("cell", "hose", [[-39.6, y0, z0], [-41, y0 + 0.6, z0 - 1], [-41.4, y0 + 2.4, z0 - 6], [-40.6, y0 + 3, 25]], 0.6, "cell.pipe", "fuelpipe");
  }
  M.cyl("cell", "alu", frameAlong([-10, 0, 59], Z), 0, 2.2, 3.4, { name: "cell.vent", label: "fuelvent" });
  studs("cell", "steel", "cell.ventbolt", Array.from({ length: 8 }, (_, i) => [[-10 + 2.8 * Math.cos((i * Math.PI) / 4), 2.8 * Math.sin((i * Math.PI) / 4), 61.1], Z]), 0.3, 0.3, "fuelvent");

  // ---------- mirrors: the lateral safety light in the outer half of the housing's front ----------
  for (const side of [1, -1]) {
    const n = unit([1, side * 0.32, 0]);
    const F = { o: [S.mirror.x - 14 * 0.32 - 3 + 4.72, side * (S.mirror.y0 + 14.5), S.mirror.z], a: n, u: unit([-n[1] * side, n[0] * side, 0]), v: Z };
    shape("chassis", "polish", F, slot(0, 0, 5, 2.5), -0.4, 0.16, 0.08, "sculpt.mirrorlight", "safetylight");
    shape("chassis", "lens", F, slot(0, 0, 4.2, 1.7), -0.3, 0.26, 0.08, "sculpt.mirrorlens", "safetylight");
  }
  return M;
}
