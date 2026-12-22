// What the cars' inside modules share (inside2026.mjs, inside2004.mjs): small builders for studs, hoses and coolers, and
// a wheel's corner with its brake. Sizes that a season's rules set are passed in. Car coordinates: 10 mm units, x
// forward, y left, z up.
import { X, Y, Z, frame, frameAlong, rounded, rect, circle } from "./model3d.mjs";

export const XF = frame([0, 0, 0], X, Y, Z);
export const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
export const sub = (a, b) => a.map((v, i) => v - b[i]);
const deg = Math.PI / 180;

export function tools(M) {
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
  return { studs, boxes, shape, tube, hose, cooler };
}

// The corners. front/rear: { R: the disc's radius, mid: the caliper's middle in degrees }; thick: the disc's thickness;
// rows of cooling holes; pistons a side; over: how far the caliper stands over the disc; tall: the upright's height, 1 = 310 mm.
export function corners(M, CAR, { front, rear, thick = 3.4, rows = 4, pistons = 4, over = 2.9, tall = 1, lineZ = 40 }) {
  const { studs, shape, tube } = tools(M);
  // The wheel comes further away than its corner, so the brake shows between them.
  const t = (s) => Math.round((s + thick - 3.4) * 100) / 100; // a face beyond the disc, set for one 34 mm thick
  const sector = (r0, r1, a0, a1, n = 14) => [...Array.from({ length: n + 1 }, (_, i) => [r1, a0 + ((a1 - a0) * i) / n]), ...Array.from({ length: n + 1 }, (_, i) => [r0, a1 + ((a0 - a1) * i) / n])].map(([r, a]) => [r * Math.cos(a * deg), r * Math.sin(a * deg)]);
  for (const [end, x, yc, width, R] of [["front", CAR.frontAxle, CAR.frontY, CAR.frontW, front.R], ["rear", CAR.rearAxle, CAR.rearY, CAR.rearW, rear.R]])
    for (const [tag, side] of [["N", 1], ["F", -1]]) {
      const piece = `${end}${tag}`;
      const F = { o: [x, side * (yc - width / 2), CAR.tyreR], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
      const at = (r, a, s) => [F.o[0] + r * Math.cos(a * deg), F.o[1] + side * s, F.o[2] + r * Math.sin(a * deg)];
      const out = [0, side, 0];
      const name = (n) => `${piece}.${n}`;
      // Disc: its edge drilled with rows of cooling holes, driven by bobbins from a titanium bell.
      const bore = R * 0.6;
      M.parts.push({ kind: "ring", piece, mat: "brake", name: name("disc"), F, segments: 96, label: "disc", points: [[bore, 7], [R - 0.15, 7], [R, 7.15], [R, t(10.25)], [R - 0.15, t(10.4)], [bore, t(10.4)], [bore, 7]] });
      const holes = [];
      for (let k = 0; k < rows; k++) for (let i = 0; i < 90; i++) { const a = (i + (k % 2) / 2) * 4; holes.push([at(R - 0.02, a, 7.6 + k * (rows === 4 ? 0.74 : (thick - 1.2) / (rows - 1))), [Math.cos(a * deg), 0, Math.sin(a * deg)]]); }
      studs(piece, "black", name("discholes"), holes, 0.17, 0.04, "disc", 8);
      M.lathe(piece, "ti", F, [[3, 5], [3.4, bore - 1.6], [6.8, bore - 0.5], [t(10.4), bore - 0.5], [t(10.9), bore - 1.4], [t(11.1), 4]], { name: name("bell"), label: "disc" });
      studs(piece, "steel", name("bobbin"), Array.from({ length: 14 }, (_, i) => [at(bore - 0.1, (i * 360) / 14, t(10.2)), out]), 0.55, 0.45, "disc", 12);
      // Caliper on the trailing side, its two halves joined over the disc's edge; its pistons in a row on each side.
      const mid = (end === "front" ? front : rear).mid ?? (end === "front" ? 196 : 168);
      const top = R + over;
      const low = R * 0.56;
      for (const [s0, s1] of [[3.4, 6.5], [t(10.9), t(14)]]) shape(piece, "caliper", F, rounded(sector(low, top, mid - 37, mid + 37), 1.1, 3), s0, s1, 0.35, name("caliper"), "caliper");
      for (const [a0, a1] of [[-37, -27], [-4.5, 4.5], [27, 37]]) shape(piece, "caliper", F, sector(R + 0.5, top, mid + a0, mid + a1, 5), 5.5, t(12), 0, name("caliperbridge"), "caliper");
      for (const s of [6.55, t(10.42)]) shape(piece, "pad", F, sector(R * 0.62, R - 0.25, mid - 26, mid + 26), s, s + 0.45, 0, name("pads"), "pads");
      const pr = (low + R) / 2;
      const spots = (pistons === 4 ? [-28, -9.5, 9.5, 28] : [-24, 0, 24]).map((a) => mid + a);
      studs(piece, "caliper", name("caliper"), spots.map((a) => [at(pr, a, t(13.8)), out]), R * (pistons === 4 ? 0.112 : 0.135), 0.75, "caliper", 28);
      studs(piece, "ti", name("piston"), spots.map((a) => [at(pr, a, t(14.5)), out]), R * 0.07, 0.25, "caliper", 24);
      studs(piece, "steel", name("caliperbolt"), [-33, -19, 0, 19, 33].map((a) => [at(top - 1.05, mid + a, t(13.9)), out]), 0.48, 0.55, "caliper");
      tube(piece, "steel", [at(top - 0.4, mid + 33, t(14.2)), at(top + over * 0.31, mid + 35, t(13)), at(top + over * 0.38, mid + 35, 9), at(top + over * 0.31, mid + 35, 4.6), at(top - 0.4, mid + 33, 3.2)], 0.2, name("caliperpipe"), "caliper");
      // Axle: the flange with its drive pegs, and the threaded nose the wheel nut runs on.
      M.lathe(piece, "ti", F, [[3, 4.4], [11.4, 4.2], [11.6, 6.5], [12.8, 6.5], [13, 3.7], [15.6, 3.5], [16.4, 2.9]], { name: name("axle"), label: "axle" });
      for (let i = 0; i < 6; i++) M.parts.push({ kind: "torus", piece, mat: "steel", name: name("thread"), F, s: 13.5 + i * 0.36, R: 3.52, r: 0.12, label: "axle" });
      studs(piece, "steel", name("peg"), Array.from({ length: 7 }, (_, i) => [at(5.4, (i * 360) / 7, 12.6), out]), 0.62, 2.1, "axle", 16);
      // Upright between the wishbones' outer ends, a speed sensor and the brake line on it.
      const inner = end === "front" ? 16.5 : 12.4;
      const lean = [[-4, -14.5], [4, -14.5], [6.4, -7], [7.4, 0], [6.6, 7], [3.6, 16.5], [-4.4, 16.5], [-6.6, 7], [-7.4, 0], [-6.4, -7]].map(([u, v]) => [u, v * tall]);
      shape(piece, "plate", F, rounded(lean, 1.4, 3), -9.6, -3, 0.5, name("upright"), "upright", [circle(0, 11 * tall, 1.7, 18), circle(-1.6, -10.6 * tall, 1.4, 18), circle(2.4, -10.6 * tall, 1.1, 18)]);
      studs(piece, "steel", name("uprightbolt"), [[-3, 14.6], [2.4, 14.6], [-3, -13], [3, -13], [5.6, 4.6], [-5.6, 4.6]].map(([u, v]) => [[x + u, F.o[1] - side * 9.5, F.o[2] + v * tall], [0, -side, 0]]), 0.6, 0.5, "upright");
      tube(piece, "pad", [[x - 5, side * inner, lineZ], [x - 6, side * 36, lineZ + 1.5], [x - 7, side * (yc - width / 2 - 12), lineZ + 2], [x - 8.6, side * (yc - width / 2 - 7), lineZ + 1], [x - 9.6, side * (yc - width / 2 - 2.4), lineZ - 2]], 0.26, name("brakeline"), "brakeline");
      M.cyl(piece, "anod_red", frameAlong([x - 5, side * inner, lineZ], [0, -side, -0.1]), 0, 1.5, 0.45, { name: name("brakefitting"), label: "brakeline" });
    }
}

// The survival cell's rear opening with its engine studs, and the fuel cell that stands in it.
// `low` lowers the frame's upper corners and pulls them in, for tubs that end low under the engine cover.
export function fuelbay(M, low = 0) {
  const { studs, shape, tube } = tools(M);
  // ---------- behind the tub: the opening the fuel cell (and a hybrid's energy store) sits in ----------
  // In the view it slides out into the engine's bay once the engine is off.
  const opening = rounded([[-28, 7.4], [28, 7.4], [28, 50 - low], [22 - low * 0.6, 62.4 - low], [-22 + low * 0.6, 62.4 - low], [-28, 50 - low]], 3, 5);
  shape("chassis", "void", XF, opening, -40.12, -40.02, 0, "chassis.bay");
  shape("chassis", "carbon2", XF, rounded([[-30.4, 6.4], [30.4, 6.4], [30.4, 51 - low], [23.4 - low * 0.6, 64.8 - low], [-23.4 + low * 0.6, 64.8 - low], [-30.4, 51 - low]], 3.4, 5), -40.6, -40, 0.15, "chassis.bayframe", "enginestud", [opening]);
  for (const [y0, z0] of [[-29.2, 9.6], [29.2, 9.6], [-29.2, 30], [29.2, 30], [-18 + low * 0.6, 63.6 - low], [18 - low * 0.6, 63.6 - low]]) {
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

}
