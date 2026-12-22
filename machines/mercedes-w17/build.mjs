// Mercedes-AMG F1 W17 E Performance (2026), whole car on a display plinth, engine cover off. Built from the MCL38's
// drawing (2024) and the 2026 rules: a wheelbase of 3,400 mm (the rules' maximum, Mercedes' own figure), the car
// 1,900 mm wide on 18 in wheels under narrower tyres (280 and 375 mm) whose rims show their spokes inside an annular
// disc, a three-element front wing 1,800 mm wide whose flap moves (active aerodynamics), a broad nose on two pylons over
// it, a three-element rear wing whose flap drops on the straights, no beam wing but a brace between the endplates, a
// flatter floor, no barge boards, and the halo. The 1.6 V6 turbo hybrid power unit (Mercedes-AMG F1 M17 E Performance,
// 350 kW from its MGU-K, no MGU-H) is drawn with its turbo split between the front and the rear of the engine
// (representative); pushrods at both ends (Mercedes' specification).
// Units: 1 world unit = 10 mm. x runs forward, y to the viewer's side, z up; the plinth top is z = 0.
// Assemblies come off on click (live.js); every pose they can reach is proved by `--audit`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/kit/iso-kit.mjs";
import * as G from "../../kit/kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/kit/tube.mjs";
import * as A from "../../kit/kit/audit.mjs";
import { kitScript } from "../../kit/scripts/inline-kit.mjs";
import { OUT, emitFigure, pick, readMeta } from "../../scripts/lib/emit.mjs";
import { CAR, GROUPS, PAINT, PIECES, RIM, SPRING, STAGGER, groupStates } from "./model.mjs";
import { SCULPTED, SHAPE, sculpt } from "./sculpt.mjs";
import { floorDetails, frontWing as frontWing3d, rearWing as rearWing3d } from "./aero3d.mjs";
import { inside } from "../../scripts/lib/inside2026.mjs";
import { place } from "../../scripts/lib/transform.mjs";
import { smoothPath } from "../../scripts/lib/model3d.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const META = readMeta(HERE);
const W = 1080;
const H = 700;
const AZ = 57;
const EL = 27;

const BASE = { x: -300, y: -118, w: 670, d: 236, r: 10 };
const BASE_H = 10;
const FOOT_H = 7;

const P = k.fitProjection(
  [...k.boxCorners(BASE, -BASE_H - FOOT_H, 0), [0, 0, 97], [-240, 0, 104], [-240, 40, 104], [-240, -40, 104], [CAR.noseTip + 4, 0, 30], [CAR.noseTip, 101, 26], [CAR.noseTip, -101, 26], [CAR.frontAxle, 101, 72], [CAR.rearAxle, 101, 72], [-223, 64, 92], [-223, -64, 92], [0, 0, 150]],
  W,
  H,
  { pad: 22, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const at = (p) => k.iso(p, P);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const XF = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const YF = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);

// ---------- materials (true colour; the same in both themes) ----------
const MATS = {
  red: "#c4121c",
  red2: "#a90f18",
  // The 2024 livery (model.mjs).
  ...PAINT,
  carbon: "#2e3136",
  carbon2: "#25272b",
  rubber: "#1e1f22",
  // The wheel covers were black.
  rim: "#33363c",
  alu: "#9aa0a6",
  steel: "#8a929b",
  ti: "#8c867b",
  black: "#26282c",
  gold: "#c9a24a",
  plate: "#555c64",
  pad: "#2a2b2e",
  polish: "#c3c8cd",
  brake: "#3b3532",
  lamp: "#d0202a",
  mag: "#8e9398",
};
const HEAT = ["#5a4a6e", "#6e4a73", "#8a5a5c", "#a36f45", "#bb8e4f", "#c9a866"];
HEAT.forEach((c, i) => (MATS[`heat${i}`] = c));
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const css = (rgb) => `#${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
const mul = (c, f) => css(hex(c).map((v) => v * f));
const mix = (c, d, t) => css(hex(c).map((v, i) => v + (hex(d)[i] - v) * t));
const matCss = Object.entries(MATS)
  .map(([name, c]) => {
    const top = mix(c, "#ffffff", 0.16);
    return `.m-${name}{--anatomy-paper:${mul(c, 0.8)};--anatomy-face:${c};--anatomy-top:${top};--anatomy-lit-top:${top};--anatomy-shade-0:${mul(c, 0.6)};--anatomy-shade-1:${mul(c, 0.72)};--anatomy-shade-2:${mul(c, 0.85)};--anatomy-shade-3:${mul(c, 0.97)};--anatomy-hi:${mul(c, 0.34)};--anatomy-mid:${mul(c, 0.52)};--anatomy-lo:${mul(c, 0.66)};--anatomy-faint:${mul(c, 0.78)};--anatomy-dot:${mul(c, 0.28)}}`;
  })
  .join("\n");

// ---------- recorder ----------
const R = A.recorder(P, { order: STAGGER, spring: SPRING });
const { nameFor } = R;
const record = R.solid;
const moveOf = (piece) => PIECES[piece].move;
function put(piece, ref, svg, { bias = 0, shapes = [], name, route, chunk } = {}) {
  R.put({ piece, ride: piece, at: ref, bias, svg, move: moveOf(piece), shapes, name: name ?? nameFor(`${piece}.item`), route, chunk });
}
const wrap = (mat, inner) => `<g class="m-${mat}">${inner}</g>`;
// Every part, as plain data for the 3D view (same world units, frames and assembly moves as the drawing).
const MESH = [];
const r2 = (v) => (Array.isArray(v) ? v.map(r2) : typeof v === "number" ? Math.round(v * 1000) / 1000 : v);
const frameData = (F) => r2({ o: F.o, a: F.a, u: F.u, v: F.v });
const mesh = (part) => MESH.push(r2(part));
const S = (paths, style = {}) => k.solidSvg(paths, { tone: "hi", ...style });

// A convex body lofted between two convex sections along a frame's axis. Each quad side is shaded by its
// own normal, the hull is the fill and outline, and creases mark the sharp edges. It is recorded as a stack
// of short prisms of the interpolated section, so the audit sees the taper.
const ccw = (poly) => {
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i];
    const [x1, y1] = poly[(i + 1) % poly.length];
    area += x0 * y1 - x1 * y0;
  }
  return area < 0 ? [...poly].reverse() : poly;
};
const lerpPoly = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
const inFrame = (F, s, [x, y]) => G.add3(G.add3(G.add3(F.o, G.mul3(F.a, s)), G.mul3(F.u, x)), G.mul3(F.v, y));
function loftPaths(F, A0, B0, s0, s1) {
  const Aa = ccw(A0);
  const Bb = ccw(B0);
  const n = Aa.length;
  const L = G.lightOf(P);
  const a3 = Aa.map((p) => inFrame(F, s0, p));
  const b3 = Bb.map((p) => inFrame(F, s1, p));
  const centre = G.mul3([...a3, ...b3].reduce((sum, p) => G.add3(sum, p), [0, 0, 0]), 1 / (2 * n));
  const outward = (normal, mid) => (G.dot3(normal, G.sub3(mid, centre)) < 0 ? G.mul3(normal, -1) : normal);
  const buckets = [[], [], [], [], []];
  const normals = [];
  const seen = [];
  for (let j = 0; j < n; j++) {
    const q = [a3[j], a3[(j + 1) % n], b3[(j + 1) % n], b3[j]];
    const normal = G.unit3(outward(G.cross3(G.sub3(q[2], q[0]), G.sub3(q[3], q[1])), G.mul3(q.reduce((s, p) => G.add3(s, p), [0, 0, 0]), 0.25)));
    normals.push(normal);
    const visible = G.dot3(normal, V) > 1e-6;
    seen.push(visible);
    if (visible) buckets[G.bandOf(G.dot3(normal, L))].push(k.pathOf(q.map(at), true));
  }
  const caps = [
    [a3, G.mul3(F.a, -1)],
    [b3, F.a],
  ].map(([pts, axis]) => {
    const normal = G.unit3(outward(axis, G.mul3(pts.reduce((s, p) => G.add3(s, p), [0, 0, 0]), 1 / n)));
    const visible = G.dot3(normal, V) > 1e-6;
    if (visible) buckets[G.bandOf(G.dot3(normal, L))].push(k.pathOf(pts.map(at), true));
    return { pts, visible };
  });
  const creases = [];
  for (let j = 0; j < n; j++) {
    const prev = (j - 1 + n) % n;
    const sharp = G.dot3(normals[j], normals[prev]) < Math.cos(0.42);
    if (sharp && seen[j] && seen[prev]) creases.push(k.pathOf([at(a3[j]), at(b3[j])]));
    for (const cap of caps) if (cap.visible && seen[j]) creases.push(k.pathOf([at(cap.pts[j]), at(cap.pts[(j + 1) % n])]));
  }
  const hull = G.hullOf([...a3, ...b3].map(at));
  return { fill: k.pathOf(hull, true), outline: k.pathOf(hull, true), crease: creases.join(""), top: buckets[4].join(""), shades: buckets.slice(0, 4).map((list) => list.join("")) };
}
function loft(piece, mat, F, A0, B0, s0, s1, { name, inner = "", extra = "", bias = 0, owner, slice = 4 } = {}) {
  const id = nameFor(name ?? `${piece}.loft`);
  const paths = loftPaths(F, A0, B0, s0, s1);
  mesh({ kind: "loft", piece, mat, name: name ?? piece, F: frameData(F), A: ccw(A0), B: ccw(B0), s0, s1 });
  const count = A0 === B0 ? 1 : Math.max(1, Math.ceil(Math.abs(s1 - s0) / slice));
  const shapes = [];
  for (let i = 0; i < count; i++) {
    const t0 = i / count;
    const t1 = (i + 1) / count;
    shapes.push(record(A.prism(F, ccw(lerpPoly(A0, B0, (t0 + t1) / 2)), s0 + (s1 - s0) * t0, s0 + (s1 - s0) * t1, { name: id, owner })));
  }
  const mid = lerpPoly(A0, B0, 0.5);
  const c = mid.reduce((s, p) => [s[0] + p[0] / mid.length, s[1] + p[1] / mid.length], [0, 0]);
  put(piece, inFrame(F, (s0 + s1) / 2, c), wrap(mat, S(paths, { inner }) + extra), { bias, name: id, shapes });
  return { id, paths };
}
const prism = (piece, mat, F, poly, s0, s1, options) => loft(piece, mat, F, poly, poly, s0, s1, options);
// Livery: a colour field painted on one side face of a loft (the face from section vertex i to vertex j, before
// ccw). `samples` are [u, t0, t1]: at u (within s0..s1) the field runs from fraction t0 to t1 of the way from i
// to j. It is drawn in the face's own shade, in the paint's colours, and goes in the loft's `inner` so the panel
// lines stay on top.
function paintField(mat, F, A0, B0, s0, s1, i, j, samples) {
  const sec = (u) => lerpPoly(A0, B0, (u - s0) / (s1 - s0));
  const on = (u, t) => {
    const q = sec(u);
    return inFrame(F, u, [q[i][0] + (q[j][0] - q[i][0]) * t, q[i][1] + (q[j][1] - q[i][1]) * t]);
  };
  const lower = samples.map(([u, t0]) => on(u, t0));
  const upper = samples.map(([u, , t1]) => on(u, t1));
  const ring = [...lower, ...upper.reverse()];
  const uMid = (samples[0][0] + samples[samples.length - 1][0]) / 2;
  const mid = sec(uMid);
  const c = inFrame(F, uMid, mid.reduce((sum, p) => [sum[0] + p[0] / mid.length, sum[1] + p[1] / mid.length], [0, 0]));
  const face = G.mul3(ring.reduce((sum, p) => G.add3(sum, p), [0, 0, 0]), 1 / ring.length);
  const [p0, p1] = [on(s0, 0), on(s1, 1)];
  const [p2, p3] = [on(s1, 0), on(s0, 1)];
  let n = G.unit3(G.cross3(G.sub3(p1, p0), G.sub3(p3, p2)));
  if (G.dot3(n, G.sub3(face, c)) < 0) n = G.mul3(n, -1);
  if (G.dot3(n, V) <= 1e-6) return "";
  const band = G.bandOf(G.dot3(n, G.lightOf(P)));
  const d = k.pathOf(ring.map(at), true);
  return `<g class="m-${mat}">${band === 4 ? `<path class="iso-top" d="${d}"/>` : `<path class="iso-shade" data-shade="${band}" d="${d}"/>`}</g>`;
}
function boxAt(piece, mat, min, max, { name, extra = "", inner = "", bias = 0, owner, bevel = 0.4, steps = 2, r = 0.6 } = {}) {
  const id = nameFor(name ?? `${piece}.box`);
  const plan = { x: min[0], y: min[1], w: max[0] - min[0], d: max[1] - min[1], r };
  mesh({ kind: "box", piece, mat, name: name ?? piece, min, max, r });
  put(piece, G.mul3(G.add3(min, max), 0.5), wrap(mat, S(k.slabOf(plan, min[2], max[2] - min[2], P, steps, bevel), { inner }) + extra), { bias, name: id, shapes: [record(A.box(min, max, { name: id, owner }))] });
  return id;
}
function turned(piece, mat, F, profile, { name, inner = "", extra = "", bias = 0, owner, smooth, steps } = {}) {
  const id = nameFor(name ?? `${piece}.turned`);
  const paths = G.solidOf(profile, F, P, { ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}) });
  const traced = smooth?.radius ? Array.from({ length: 41 }, (_, i) => { const t = profile[0][0] + ((profile[profile.length - 1][0] - profile[0][0]) * i) / 40; return [t, smooth.radius(t)]; }) : profile.map(([t, r]) => [t, r]);
  mesh({ kind: "lathe", piece, mat, name: name ?? piece, F: frameData(F), profile: traced });
  const curved = profile.some((p) => p[2]);
  const shape = record(A.solid(F, profile, { name: id, owner, radius: smooth?.radius ?? null, curve: curved && !smooth?.slope ? profile : undefined }));
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  put(piece, G.add3(F.o, G.mul3(F.a, mid)), wrap(mat, S(paths, { inner }) + extra), { bias, name: id, shapes: [shape] });
  return shape;
}
function discAt(piece, mat, F, s0, s1, r, { name, extra = "", bias = 0, owner, bevel = 0 } = {}) {
  const id = nameFor(name ?? `${piece}.disc`);
  mesh({ kind: "lathe", piece, mat, name: name ?? piece, F: frameData(F), profile: [[s0, r], [s1, r]] });
  put(piece, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(mat, S(G.disc(s0, s1, r, F, P, { bevel })) + extra), { bias, name: id, shapes: [record(A.disc(F, s0, s1, r, { name: id, owner }))] });
  return id;
}
function ballAt(piece, mat, centre, r, { name, owner } = {}) {
  const id = nameFor(name ?? `${piece}.ball`);
  mesh({ kind: "ball", piece, mat, name: name ?? piece, c: centre, r });
  put(piece, centre, wrap(mat, S(G.sphereOf(centre, r, P, { steps: 28 }))), { name: id, shapes: [record(A.ball(centre, r, { name: id, owner }))] });
  return id;
}
function tubeItems(piece, route, r, { mat = "steel", mats, name, owner, gaps = [], caps = true, maxLength = 14, rims, free = [false, false], ends, bundle, touch } = {}) {
  const id = nameFor(name ?? `${piece}.tube`);
  R.route(id, route, r, { owner: owner ?? id, gaps, rims, free, ends, bundle, touch, piece, move: moveOf(piece), ride: piece });
  const pieces = tubePieces(route, r, P, { maxLength, spacing: Math.max(0.8, Math.min(2.2, r * 0.3)), gaps, caps });
  mesh({ kind: "tube", piece, mat: mats ? mats(0.5) : mat, mats: mats ? [0, 0.2, 0.4, 0.6, 0.8, 1].map(mats) : null, name: name ?? piece, points: route, r, gaps });
  const total = G.pathLength(route);
  pieces.forEach((part, index) => {
    const m = mats ? mats((part.from + part.to) / 2 / total) : mat;
    put(piece, part.mid, wrap(m, tubeSvg(part, { tone: "hi" })), { name: `${id}:${index}`, route: id, chunk: index, shapes: [A.tube(part.points, part.radii)] });
  });
  return id;
}
// A straight rod between two balls: its axis passes through both centres, and each end's rim sits on its ball.
function link(piece, mat, c0, r0, c1, r1, r, { name, free = [false, false] } = {}) {
  const dir = G.unit3(G.sub3(c1, c0));
  const p0 = G.add3(c0, G.mul3(dir, Math.sqrt(r0 * r0 - r * r)));
  const p1 = G.sub3(c1, G.mul3(dir, Math.sqrt(r1 * r1 - r * r)));
  return tubeItems(piece, [p0, p1], r, { mat, name, free, caps: false, maxLength: 12 });
}

// ---------- plinth (static, back layer) ----------
const back = [];
back.push(`<path class="iso-halo" d="${k.haloOf(BASE, -BASE_H - FOOT_H, BASE_H, P)}"/>`);
const FEET = k.corners(BASE, 22).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
for (const [x, y] of FEET) {
  back.push(wrap("pad", S(k.cylinder(x, y, 11, -BASE_H - FOOT_H, 2, P, 28))));
  back.push(wrap("steel", S(k.cylinder(x, y, 7.5, -BASE_H - FOOT_H + 2, FOOT_H - 2, P, 28))));
}
const SCREWS = k.corners(BASE, 12);
back.push(
  wrap(
    "plate",
    S(k.slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.4), { inner: Ln(k.sideSeam(BASE, -BASE_H / 2, P, 8), { tone: "lo" }) }) +
      Ln(k.planOutline(k.insetPlan(BASE, 6), 0, P), { tone: "lo" }) +
      Ln(SCREWS.map(([x, y]) => k.ring(x, y, 2.8, 0, P, 18)).join(""), { tone: "lo" }) +
      Dots(SCREWS.map(([x, y]) => at([x, y, 0])), { size: 0.6, tone: "hi" }),
  ),
);
record(A.box([BASE.x, BASE.y, -BASE_H], [BASE.x + BASE.w, BASE.y + BASE.d, 0], { name: "stand.base", ground: true }));
// Wheel pads: four rubber mats the tyres stand on.
for (const [x, y, w] of [
  [CAR.frontAxle, CAR.frontY, CAR.frontW],
  [CAR.frontAxle, -CAR.frontY, CAR.frontW],
  [CAR.rearAxle, CAR.rearY, CAR.rearW],
  [CAR.rearAxle, -CAR.rearY, CAR.rearW],
]) {
  const pad = { x: x - 26, y: y - w / 2 - 5, w: 52, d: w + 10, r: 3 };
  back.push(wrap("pad", S(k.slabOf(pad, 0, 0.8, P, 3), { crease: "none" }) + Ln(k.planOutline(k.insetPlan(pad, 3), 0.8, P, 3), { tone: "lo" })));
}
// Ruler along the near edge: a tick every 10 units (100 mm), a major every 50 (500 mm).
const STRIP = { x: -260, y: BASE.y + BASE.d - 15, w: 570, d: 8, r: 1 };
back.push(wrap("polish", S(k.slabOf(STRIP, 0, 0.8, P, 3), { crease: "none" })));
const TICKS = k.topTicks(STRIP.x + 5, STRIP.x + STRIP.w - 5, 10, 5, STRIP.y + 0.6, 0.8, [2.4, 5], P);
back.push(wrap("polish", Ln(TICKS.minor, { tone: "mid" }) + Ln(TICKS.major, { tone: "hi" }) + Dots([at([STRIP.x + 2.4, STRIP.y + 4, 0.8]), at([STRIP.x + STRIP.w - 2.4, STRIP.y + 4, 0.8])], { size: 0.5, tone: "hi" })));
// Label plate, rear corner.
const LABEL = { x: BASE.x + 10, y: 20, w: 30, d: 70, r: 1.5 };
back.push(
  wrap(
    "polish",
    S(k.slabOf(LABEL, 0, 1, P, 3)) +
      Ln(k.planOutline(k.insetPlan(LABEL, 1.8), 1, P), { tone: "lo" }) +
      k.faceTextSvg(k.topMatrix([LABEL.x + 10, LABEL.y + LABEL.d - 7], 1, P, "y"), "W17 · 2026", { size: 5, tone: "hi" }) +
      Ln([0, 1, 2].map((row) => k.onTop([[LABEL.x + 16 + row * 3.4, LABEL.y + 7], [LABEL.x + 16 + row * 3.4, LABEL.y + [52, 40, 46][row]]], 1, P)).join(""), { tone: "lo", free: true }) +
      Dots([at([LABEL.x + LABEL.w / 2, LABEL.y + 2.8, 1]), at([LABEL.x + LABEL.w / 2, LABEL.y + LABEL.d - 2.8, 1])], { size: 0.5, tone: "hi" }),
  ),
);

// ---------- chassis: floor, monocoque, nose, roll hoop ----------
const sym = (half) => [...half, ...half.map(([y, z]) => [-y, z]).reverse()];
const FLOOR_Z = CAR.floorZ;
// Floor (2026 rules): one plate from behind the front wheels to the rear axle, its edges flat; under it (seen only
// in the 3D view) a flatter underside than 2022-25's: the tunnels shallower, their central channel rising only to
// 165 mm at the exit, 300 mm behind the rear axle (appendix C2 §4). Behind the rear axle the diffuser: a low central
// channel over the gearbox, which slides straight out above it, and the two outer exits, rising to 250 mm.
const floorBolts = [...[60, 80, 100, 120, 140, 160], ...[-110, -90, -70, -50, -30, -10, 10, 30]].map((x) => at([x, CAR.floorHalf - 3, FLOOR_Z]));
boxAt("chassis", "carbon2", [-120, -CAR.floorHalf, FLOOR_Z - 2], [CAR.floorFront, CAR.floorHalf, FLOOR_Z], { name: "chassis.floor", r: 3, bevel: 0.6, steps: 4, extra: Dots(floorBolts, { size: 0.5, tone: "hi" }) });
boxAt("chassis", "gold", [-95, -10, FLOOR_Z - 3], [CAR.frontAxle - 43, 10, FLOOR_Z - 2], { name: "chassis.plank", r: 1, bevel: 0.2, steps: 2 });
// The floor narrows under the rear suspension; behind the rear axle the diffuser's ramps begin.
// (Each box sits just inside the ramp behind it and a little below the floor, so neither shares a surface with it.)
for (const [y0, y1] of [[-42, -18], [-14.5, 14.5], [18, 42]]) boxAt("chassis", "carbon2", [-150, y0, FLOOR_Z - 2.3], [-120, y1, FLOOR_Z - 0.3], { name: "chassis.floor-rear", r: 1, steps: 3 });
// The central channel: up to 165 mm at the exit, 300 mm behind the rear axle.
const DIFF = [
  [-150, FLOOR_Z - 2],
  [-150, FLOOR_Z],
  [CAR.floorRear, CAR.diffuserTop],
  [CAR.floorRear, CAR.diffuserTop - 2],
];
prism("chassis", "carbon", YF, DIFF, -15.5, 15.5, { name: "chassis.diffuser" });
// The outer exits either side, clear of the rear wishbones. The rules let them rise to 250 mm; the drawing stops
// them at 200 mm, under the gearbox's underside, so the gearbox slides straight out over them and the painter's
// order stays simple (the floor's own 3D page shows the full exit). Their strakes are in the 3D view too.
// (The ramp's top starts a little above the box's, so the ramp always hides the joint.)
const RAMP_TOP = 20;
const TUNNEL = [
  [-150, FLOOR_Z - 2],
  [-150, FLOOR_Z + 0.2],
  [CAR.floorRear, RAMP_TOP],
  [CAR.floorRear, RAMP_TOP - 2],
];
for (const side of [1, -1]) prism("chassis", "carbon", YF, TUNNEL, side > 0 ? 17 : -44, side > 0 ? 44 : -17, { name: "chassis.tunnel" });

// The floor boards (2026 rules, art. C3.5.5): a vertical plate along each floor edge ahead of the sidepods, from
// 675 to 1,300 mm behind the front axle, 90 to 325 mm up (appendix C2 §34.6), turning the front wheels' wake out.
// Drawn to 1,230 mm, clear of the pod's inlet.
for (const side of [1, -1]) prism("chassis", "carbon2", YF, [[CAR.frontAxle - 67.5, FLOOR_Z], [CAR.frontAxle - 123, FLOOR_Z], [CAR.frontAxle - 123, 16], [CAR.frontAxle - 105, 32.5], [CAR.frontAxle - 67.5, 32.5]], side > 0 ? 59.5 : -60.5, side > 0 ? 60.5 : -59.5, { name: "chassis.board" });

// Monocoque, cockpit section, then the footwell and the raised nose.
const COCKPIT = sym([
  [36, CAR.tubZ],
  [42, 26],
  [40, 56],
  [32, 64],
]);
const FOOT = sym([
  [18, 20],
  [21, 23],
  [21, CAR.bulkTop - 8],
  [16, CAR.bulkTop],
]);
// The nose falls from the bulkhead to a low, broad tip over the front wing's main plane (2026 rules: at least 200 mm
// wide 25 mm behind the tip, appendix C2 §34.7), standing on two pylons.
const TIP = sym([
  [11, 14],
  [12.5, 15.5],
  [12.5, CAR.tipTop - 1.5],
  [9.5, CAR.tipTop],
]);
const CAP = sym([
  [9, 14],
  [10.5, 15],
  [10.5, CAR.tipTop - 2],
  [8, CAR.tipTop - 1],
]);
// The nose's length from its root to the tip section, and its underside (it falls 6, to the tip's 14).
const NOSE_L = CAR.noseTip - 5 - CAR.noseRoot;
// Its underside levels out at the tip's height 25 behind the tip, so the front wing's pylons can slide forward off it.
const NOSE_MID = CAR.noseTip - 30;
const lerpSec = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
const MID = lerpSec(FOOT, TIP, (NOSE_MID - CAR.noseRoot) / NOSE_L).map(([y, z], i) => [y, i === 0 || i === 7 ? 14 : z]);
const noseUnder = (x) => (x >= NOSE_MID ? 14 : 20 - (6 * (x - CAR.noseRoot)) / (NOSE_MID - CAR.noseRoot));
// A closed rounded rectangle on a planar face: `face(u, v)` maps face coordinates to world.
function panelOn(face, u0, v0, w, h, r = 1.2, n = 4) {
  const pts = [];
  const arc = (cu, cv, a0) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (Math.PI / 2);
      pts.push(face(cu + r * Math.cos(a), cv + r * Math.sin(a)));
    }
  };
  arc(u0 + w - r, v0 + r, -Math.PI / 2);
  arc(u0 + w - r, v0 + h - r, 0);
  arc(u0 + r, v0 + h - r, Math.PI / 2);
  arc(u0 + r, v0 + r, Math.PI);
  return k.pathOf(pts.map(at), true);
}
const circleOn = (face, cu, cv, r, n = 20) => k.pathOf(Array.from({ length: n }, (_, i) => face(cu + r * Math.cos((i / n) * 2 * Math.PI), cv + r * Math.sin((i / n) * 2 * Math.PI))).map(at), true);
// The tub's near upper side (y falls 2 for every 30 up) and the nose's top (z falls from the bulkhead to the tip).
const tubSide = (x, z) => [x, 42 - (2 * (z - 26)) / 30 + 0.05, z];
const noseTop = (x, y) => [x, y, CAR.bulkTop - ((CAR.bulkTop - CAR.tipTop) * (x - CAR.noseRoot)) / NOSE_L + 0.05];
const cockpitInner =Ln(k.onTop([[-26, -24], [36, -24], [44, -16], [44, 16], [36, 24], [-26, 24]], 64, P, false), { tone: "lo" });
// A seam along the near side, running edge to edge (the side faces the viewer; the far one never shows).
const sideAt = (x0, x1, y, z) => Ln(k.pathOf([at([x0, y, z]), at([x1, y, z])]), { tone: "lo" });
const tubBolts = Dots(Array.from({ length: 8 }, (_, i) => at([-34 + i * 12, 41.53, 33])), { size: 0.55, tone: "hi" });
// Fuel filler flap behind the driver's shoulder, and two access panels on fasteners: one over the pod, one ahead of it.
const tubPanels = [panelOn(tubSide, -2, 47.5, 38, 6.5, 1.4), panelOn(tubSide, 49.5, 29, 8.5, 22, 1.4), circleOn(tubSide, -30, 50.5, 3.2), circleOn(tubSide, -30, 50.5, 2.2)].join("");
const tubFasteners = Dots([...[0, 9, 18, 27, 34].map((x) => at(tubSide(x, 52.3))), ...[31, 36, 41, 46].map((z) => at(tubSide(53.75, z)))], { size: 0.45, tone: "hi" });
loft("chassis", "paintblack", XF, COCKPIT, COCKPIT, CAR.tubRear, 60, { name: "chassis.tub", inner: sideAt(CAR.tubRear, 60, 42 - 2 * (14 / 30), 40) + Ln(tubPanels, { tone: "lo" }), extra: tubBolts + tubFasteners });
// The cockpit and what stands round it sit this far ahead of the older cars' place, as measured on the W17's side
// photograph (sculpt.mjs): the engine and its tank take the length behind the driver.
const AHEAD = 16;
// The cockpit opening: a recess painted on the tub's top face, with its padded rim and the headrest.
const OPEN = [
  [-14, -22],
  [34, -22],
  [42, -14],
  [42, 14],
  [34, 22],
  [-14, 22],
].map(([x, y]) => [x + AHEAD, y]);
// Seen through the opening, clipped by it: the recess walls that face the viewer, the seat back on the rear
// wall, and the steering wheel on its column, in the plane x = 30.
const cockpitView = (() => {
  const DEEP = 20;
  const L = G.lightOf(P);
  const ring = OPEN.map(([x, y]) => [x, y]);
  const walls = [];
  for (let i = 0; i < ring.length; i++) {
    const [x0, y0] = ring[i];
    const [x1, y1] = ring[(i + 1) % ring.length];
    // The wall's normal pointing into the opening (the ring runs clockwise seen from above).
    const n = G.unit3([-(y1 - y0), x1 - x0, 0]);
    const inward = G.dot3(n, [10 + AHEAD - x0, -y0, 0]) > 0 ? n : G.mul3(n, -1);
    if (G.dot3(inward, V) <= 1e-6) continue;
    const quad = k.pathOf([[x0, y0, 64], [x1, y1, 64], [x1, y1, 64 - DEEP], [x0, y0, 64 - DEEP]].map(at), true);
    const shades = ["", "", "", ""];
    const band = G.bandOf(G.dot3(inward, L));
    if (band < 4) shades[band] = quad;
    walls.push(S({ fill: quad, outline: quad, crease: "", top: band === 4 ? quad : "", shades }, { tone: "lo" }));
  }
  const onWall = (pts) => k.pathOf(pts.map(([y, z]) => at([AHEAD - 13.9, y, z])), true);
  const seat = Array.from({ length: 13 }, (_, i) => {
    const t = (i / 12) * Math.PI;
    return [-15 * Math.cos(t), 58 - 10 * Math.sin(t) ** 0.6];
  });
  const seatPath = onWall([[-15, 62], ...seat, [15, 62]]);
  // Steering wheel: a flat butterfly leaning back towards the driver (its top 6 behind its foot), two grips,
  // a display and the hub, on a column that runs forward and down under the front rim.
  const wheelAt = (y, h) => [AHEAD + 24 - 0.6 * h, y, 53 + 0.8 * h];
  const onWheel = (pts) => k.pathOf(pts.map(([y, h]) => at(wheelAt(y, h))), true);
  const WHEEL = [[-13, 2], [-13, 8], [-9, 10], [9, 10], [13, 8], [13, 2], [9, 0], [-9, 0]];
  const grips = [-1, 1].map((s) => onWheel([[s * 10, 0.9], [s * 12.4, 2.1], [s * 12.4, 7.7], [s * 10, 9]])).join("");
  const display = onWheel([[-4.5, 5.5], [4.5, 5.5], [4.5, 8.5], [-4.5, 8.5]]);
  const hub = wheelAt(0, 4);
  const column = k.pathOf([[hub[0], -1.2, hub[2]], [AHEAD + 42, -1.2, 46], [AHEAD + 42, 1.2, 46], [hub[0], 1.2, hub[2]]].map(at), true);
  const floor = k.onTop(OPEN, 64 - DEEP, P, true);
  return (
    `<clipPath id="w17-cockpit"><path d="${k.onTop(OPEN, 64, P, true)}"/></clipPath>` +
    `<g clip-path="url(#w17-cockpit)"><path class="f-void" d="${floor}"/>` +
    wrap("carbon", walls.join("")) +
    wrap("pad", S({ fill: seatPath, outline: seatPath, crease: "", top: "", shades: ["", "", "", seatPath] }, { tone: "lo" })) +
    wrap("steel", S({ fill: column, outline: column, crease: "", top: "", shades: ["", "", column, ""] }, { tone: "lo" })) +
    wrap("plate", S({ fill: onWheel(WHEEL), outline: onWheel(WHEEL), crease: "", top: "", shades: ["", "", "", onWheel(WHEEL)] }, { tone: "lo" }) + `<g class="m-rubber">${Ln(grips, { tone: "faint" })}</g>` + `<g class="m-pad">${Ln(display, { tone: "faint" })}</g>` + Dots([at(wheelAt(0, 4))], { size: 0.7, tone: "lo" })) +
    `</g>`
  );
})();
put("chassis", [10 + AHEAD, 0, 64.2], `<path class="f-void" d="${k.onTop(OPEN, 64, P, true)}"/>${cockpitView}${Ln(k.onTop(OPEN, 64, P, true), { tone: "lo" })}`, { name: "chassis.cockpit", bias: 0.2, shapes: [record(A.box([AHEAD - 14, -22, 64], [AHEAD + 42, 22, 64.2], { name: "chassis.cockpit" }))] });
boxAt("chassis", "carbon", [AHEAD - 24, -24, 64], [AHEAD - 14, 24, 70], { name: "chassis.headrest", r: 2, steps: 3, bevel: 0.6 });
// Padded rim: a foam bolster along each side of the opening, with its stitch seam wrapping the corners.
for (const side of [1, -1]) {
  // The halo stands over the pads, so they stop short of its front.
  const plan = { x: AHEAD - 14, y: side > 0 ? 22 : -26, w: CAR.halo ? 36 : 50, d: 4, r: 1.6 };
  boxAt("chassis", "pad", [plan.x, plan.y, 64], [plan.x + plan.w, plan.y + plan.d, 67], { name: "chassis.rimpad", r: 1.6, steps: 4, bevel: 0.6, inner: Ln(k.sideSeam(plan, 65.5, P, 4), { tone: "faint" }) });
}
// The scuttle's near side is twisted (it runs from the tub's side to the bulkhead's), so its panel is laid on
// the bilinear patch between the two edges: h runs 0 to 27 from the lower edge to the upper.
const scuttleSide = (x, h) => {
  const t = (x - 60) / 40;
  const lo = [x, 42 - 21 * t, 26 - 3 * t];
  const hi = [x, 40 - 19 * t, 56 - (64 - CAR.bulkTop) * t];
  return G.add3(G.add3(lo, G.mul3(G.sub3(hi, lo), h / 27)), [0, 0.05, 0]);
};
// (The panel sits above the silver/black line, which crosses this face at h 8 to 16.)
const scuttlePanel = panelOn(scuttleSide, 66, 15.5, 26, 9, 1.6);
const scuttlePins = Dots([[67.6, 17.1], [90.4, 17.1], [67.6, 22.9], [90.4, 22.9]].map(([x, h]) => at(scuttleSide(x, h))), { size: 0.45, tone: "hi" });
// Its top is a plane (z falls to the bulkhead's top over 40): the dash access hatch, on six fasteners.
const scuttleTop = (x, y) => [x, y, 64 - ((64 - CAR.bulkTop) * (x - 60)) / 40 + 0.05];
const dashHatch = panelOn(scuttleTop, 78, -9, 17, 18, 2.4);
const dashPins = Dots([[79.8, -7.2], [86.5, -7.2], [93.2, -7.2], [79.8, 7.2], [86.5, 7.2], [93.2, 7.2]].map(([x, y]) => at(scuttleTop(x, y))), { size: 0.45, tone: "hi" });
// The 2026 livery along the chassis and nose, after photographs of the car (gallery photographs 2 and 5) and as in
// sculpt.mjs: Mercedes silver over the upper half, black under a line at half the section's height, a Petronas green
// line where the two meet. Each section is cut across its side faces (between its points 1 and 2, the same on every
// section, so the halves loft cleanly): the lower half is drawn as its own black loft under the silver one.
const splitSec = (sec) => {
  const zs = sec.map(([, z]) => z);
  const h = (Math.min(...zs) + Math.max(...zs)) / 2;
  const f = (h - sec[1][1]) / (sec[2][1] - sec[1][1]);
  const c = [sec[1][0] + (sec[2][0] - sec[1][0]) * f, h];
  const cm = [-c[0], h];
  return { lower: [sec[0], sec[1], c, cm, sec[6], sec[7]], upper: [c, sec[2], sec[3], sec[4], sec[5], cm], cut: c };
};
function liveryLoft(A0, B0, s0, s1, { name, upper = {}, lower = {} }) {
  const a = splitSec(A0);
  const b = B0 === A0 ? a : splitSec(B0); // one prism, as before, when the section is constant
  // The green line: a band 0.9 tall on the near side's silver face, just above the cut (its vertices 0 and 1).
  const tall = (u) => {
    const t = (u - s0) / (s1 - s0);
    return (a.upper[1][1] + (b.upper[1][1] - a.upper[1][1]) * t) - (a.cut[1] + (b.cut[1] - a.cut[1]) * t);
  };
  const line = paintField("paintteal", XF, a.upper, b.upper, s0, s1, 0, 1, Array.from({ length: 7 }, (_, i) => s0 + ((s1 - s0) * i) / 6).map((u) => [u, 0, Math.min(0.5, 0.9 / tall(u))]));
  loft("chassis", "paintblack", XF, a.lower, b.lower, s0, s1, { name: `${name}lo`, ...lower });
  loft("chassis", "paintsilver", XF, a.upper, b.upper, s0, s1, { name, ...upper, inner: line + (upper.inner ?? "") });
}
liveryLoft(COCKPIT, FOOT, 60, 100, { name: "chassis.scuttle", upper: { slice: 8, inner: Ln(scuttlePanel + dashHatch, { tone: "lo" }), extra: scuttlePins + dashPins } });
// Rocker covers: a hatch over each front rocker on the bulkhead top, on four fasteners, and the damper hatch between them.
const bulkTop = (x, y) => [x, y, CAR.bulkTop + 0.05];
const FA = CAR.frontAxle;
const rockerCovers = [panelOn(bulkTop, FA - 12, 5, 24, 10, 2), panelOn(bulkTop, FA - 12, -15, 24, 10, 2), panelOn(bulkTop, FA - 38, -8, 22, 16, 2)].join("");
const coverPins = Dots([...[1, -1].flatMap((s) => [[FA - 10, 6.6], [FA + 10, 6.6], [FA - 10, 13.4], [FA + 10, 13.4]].map(([x, y]) => at(bulkTop(x, s * y)))), ...[[FA - 36, -6.4], [FA - 18, -6.4], [FA - 36, 6.4], [FA - 18, 6.4]].map(([x, y]) => at(bulkTop(x, y)))], { size: 0.45, tone: "hi" });
// The bulkhead's near side (the plane y = 21): a steering-rack access panel clear of the suspension brackets.
const bulkSide = (x, z) => [x, 21.05, z];
const rackPanel = panelOn(bulkSide, 104, 38.5, 22, 9, 1.4);
const rackPins = Dots([[105.6, 40.1], [124.4, 40.1], [105.6, 45.9], [124.4, 45.9]].map(([x, z]) => at(bulkSide(x, z))), { size: 0.45, tone: "hi" });
liveryLoft(FOOT, FOOT, 100, CAR.noseRoot, { name: "chassis.bulkhead", lower: { inner: sideAt(100, CAR.noseRoot, 21, 30) }, upper: { inner: Ln(rockerCovers + rackPanel, { tone: "lo" }), extra: coverPins + rackPins } });
// Nose: the fixing pins at its root, a ballast hatch on top and the cockpit-cooling inlet near the tip.
const noseInlet = panelOn(noseTop, CAR.noseTip - 26, -2.4, 10, 4.8, 2.2);
const noseHatch = panelOn(noseTop, CAR.noseRoot + 6, -7, 28, 14, 2.4);
// The nose's near side (y falls 12 over its length): the bonded seam of the crash box's lower skin, on latch pins.
const noseSide = (x, z) => [x, 21 - (11 * (x - CAR.noseRoot)) / NOSE_L + 0.05, z];
const noseSeam = panelOn(noseSide, CAR.noseRoot + 2, 22.5, 36, 5, 1.6);
const noseLatches = Dots([10, 22, 34].map((d) => at(noseSide(CAR.noseRoot + d, 25))), { size: 0.45, tone: "hi" });
const nosePins = Dots([...[-12, -4, 4, 12].map((y) => at(noseTop(CAR.noseRoot + 4, y))), ...[[CAR.noseRoot + 8, -5], [CAR.noseRoot + 32, -5], [CAR.noseRoot + 8, 5], [CAR.noseRoot + 32, 5]].map(([x, y]) => at(noseTop(x, y)))], { size: 0.45, tone: "hi" });
liveryLoft(FOOT, MID, CAR.noseRoot, NOSE_MID, { name: "chassis.nose", lower: { inner: Ln(noseSeam, { tone: "lo" }), extra: noseLatches }, upper: { inner: Ln(noseHatch, { tone: "lo" }), extra: nosePins } });
liveryLoft(MID, TIP, NOSE_MID, CAR.noseTip - 5, { name: "chassis.nosefront", upper: { extra: `<path class="f-void" d="${noseInlet}"/>${Ln(noseInlet, { tone: "lo" })}` } });
liveryLoft(TIP, CAP, CAR.noseTip - 5, CAR.noseTip, { name: "chassis.nosetip" });
// Two keel plates under the bulkhead, close together, that carry the lower front wishbones (representative).
for (const side of [1, -1]) boxAt("chassis", "carbon", [CAR.frontAxle - 24, side > 0 ? CAR.keelY - 3 : -CAR.keelY, CAR.keelZ], [CAR.frontAxle + 15, side > 0 ? CAR.keelY : -CAR.keelY + 3, 20], { name: "chassis.keel", r: 0.6, steps: 2, bevel: 0.3 });
// Roll hoop and airbox over the tub's rear, an intake facing forward.
const HOOP_A = sym([
  [16, 64],
  [14, 82],
  [9, 92],
  [4, 96],
]);
const HOOP_B = sym([
  [20, 64],
  [17, 78],
  [10, 88],
  [4, 91],
]);
loft("chassis", "paintblack", XF, HOOP_B, HOOP_A, AHEAD - 38, AHEAD - 24, { name: "chassis.airbox" });
const INTAKE = Array.from({ length: 24 }, (_, i) => {
  const t = (i / 24) * Math.PI * 2;
  return [AHEAD - 23.99, 6.5 * Math.cos(t), 85 + 5 * Math.sin(t)];
});
const splitter = Ln(k.pathOf([at([AHEAD - 23.99, 0, 80]), at([AHEAD - 23.99, 0, 90])]), { tone: "mid" });
put("chassis", [AHEAD - 23.8, 0, 85], `<path class="f-void" d="${k.pathOf(INTAKE.map(at), true)}"/>${splitter}${Ln(k.pathOf(INTAKE.map(at), true), { tone: "lo" })}`, { name: "chassis.intake", bias: 0.3, shapes: [record(A.box([AHEAD - 24, -6.5, 80], [AHEAD - 23.9, 6.5, 90], { name: "chassis.intake" }))] });
// T-camera on the airbox's crown: a stalk standing on the crown's front step (the loft is recorded in four
// steps of 3.5; the front one's top is at z 95.4), then the cross pod with its two lenses facing forward.
boxAt("chassis", "carbon", [AHEAD - 27, -1, 95.375], [AHEAD - 24.5, 1, 100], { name: "chassis.tcamstalk", r: 0.3, bevel: 0 });
boxAt("chassis", "carbon", [AHEAD - 29.75, -7, 100], [AHEAD - 21.75, 7, 103.5], { name: "chassis.tcam", r: 1.6, steps: 3, bevel: 0.5, extra: Dots([at([AHEAD - 21.75, 4.5, 101.75]), at([AHEAD - 21.75, -4.5, 101.75])], { size: 0.6, tone: "hi" }) });
// Mirrors on posts at the cockpit shoulders.
for (const side of [1, -1]) {
  boxAt("chassis", "carbon", [AHEAD + 36, side > 0 ? 28 : -31, 64], [AHEAD + 40, side > 0 ? 31 : -28, 68], { name: "chassis.mirrorpost", r: 0.4, bevel: 0 });
  boxAt("chassis", "paintblack", [AHEAD + 34, side > 0 ? 25 : -36, 68], [AHEAD + 42, side > 0 ? 36 : -25, 73], { name: "chassis.mirror", r: 1.2, steps: 3, bevel: 0.4 });
}
// The halo (2018 rules): a titanium hoop over the cockpit on two feet behind the driver, on the headrest, and a
// central pillar in front of the driver down to the tub. Its exact shape follows photographs (representative).
if (CAR.halo) {
  const HR = 2.3;
  const NODE = [AHEAD + 51, 0, 84];
  const NODE_R = 3.3;
  const into = Math.sqrt(NODE_R * NODE_R - HR * HR);
  ballAt("chassis", "paintblack", NODE, NODE_R, { name: "chassis.halonode" });
  for (const side of [1, -1]) {
    // From a foot on the headrest's top, up and forward around the cockpit to the node over the dash; each end
    // meets its mount square on.
    const pts = [[-19, side * 19, 70], [-19, side * 19, 79], [-6, side * 19.6, 86.5], [12, side * 18.6, 87], [30, side * 12.5, 85.6]].map(([x, y, z]) => [x + AHEAD, y, z]);
    const dir = G.unit3(G.sub3([AHEAD + 43, side * 6.5, 84.8], NODE));
    const route = G.fillet([...pts, G.add3(NODE, G.mul3(dir, into + 3)), G.add3(NODE, G.mul3(dir, into))], 10, 12, { P, tube: HR });
    tubeItems("chassis", route, HR, { mat: "paintblack", name: `chassis.halo${side > 0 ? "N" : "F"}`, caps: [false, false], maxLength: 10 });
  }
  // The pillar: from the node down to the tub's top just ahead of the cockpit opening.
  const down = G.unit3([4, 0, -8]);
  // The scuttle's loft is recorded in five flat steps of 8; the foot stands upright on the middle of the second one.
  const foot = [AHEAD + 56, 0, 64 - ((64 - CAR.bulkTop) * 12) / 40];
  const pillar = [G.add3(NODE, G.mul3(down, into)), G.add3(NODE, G.mul3(down, into + 2.5)), G.add3(foot, [0, 0, 5]), foot];
  tubeItems("chassis", G.fillet(pillar, 3, 12, { P, tube: HR }), HR, { mat: "paintblack", name: "chassis.halopillar", caps: [false, false], maxLength: 8 });
}
// No barge boards: the 2022 rules took them away; the floor's fences under its front do their work (3D view).

// Suspension pick-up brackets on the tub (front) and gearbox (rear) are set below with each corner.

// ---------- sidepods ----------
const POD_IN = 42;
function pod(side) {
  const piece = side > 0 ? "podN" : "podF";
  const s = (list) => ccw(list.map(([y, z]) => [side * y, z]));
  // The W17's sidepods after photographs of the car: a wide inlet set high above the floor, a deep undercut under it that
  // runs back, broad shoulders, the body falling and drawing in toward the gearbox.
  const FRONT = s([
    [POD_IN, FLOOR_Z],
    [48, FLOOR_Z],
    [48, 30],
    [58, 38],
    [70, 50],
    [66, 57],
    [POD_IN, 59],
  ]);
  const MID = s([
    [POD_IN, FLOOR_Z],
    [48, FLOOR_Z],
    [48, 16],
    [66, 22],
    [74, 42],
    [68, 52],
    [POD_IN, 54],
  ]);
  const TAIL = s([
    [POD_IN, FLOOR_Z],
    [44, FLOOR_Z],
    [44, 12],
    [56, 14],
    [58, 24],
    [52, 30],
    [POD_IN, 30],
  ]);
  const inlet = [
    [POD_IN + 3, 40],
    [56, 40],
    [66.5, 50],
    [64, 55],
    [POD_IN + 3, 56.5],
  ].map(([y, z]) => at([CAR.podFront + 0.05, side * y, z]));
  const grille = [48, 52, 56, 60].map((y) => k.pathOf([at([CAR.podFront + 0.05, side * y, 40 + Math.max(0, y - 56) * 0.95]), at([CAR.podFront + 0.05, side * y, 56.5 - (y - 45) * 0.08])])).join("");
  // The leaning side face between the undercut and the widest point, on any two sections: `v` runs 0 to 20 up the face.
  const sideFace = (xa, A0, xb, B0) => (x, v) => {
    const t = (x - xa) / (xb - xa);
    const [lo, hi] = [3, 4].map((i) => [0, 1].map((j) => A0[i][j] + (B0[i][j] - A0[i][j]) * t));
    return [x, side * (lo[0] + ((hi[0] - lo[0]) * v) / 20 + 0.05), lo[1] + ((hi[1] - lo[1]) * v) / 20];
  };
  // The inlet section's side: a radiator access panel on four fasteners.
  const inletSide = sideFace(20, MID, CAR.podFront, FRONT);
  const inletPanel = side > 0 ? Ln(panelOn(inletSide, 25, 4, 22, 11, 1.6), { tone: "lo" }) : "";
  const inletPins = side > 0 ? Dots([[26.6, 5.6], [45.4, 5.6], [26.6, 13.4], [45.4, 13.4]].map(([x, z]) => at(inletSide(x, z))), { size: 0.45, tone: "hi" }) : "";
  // The Petronas green sweep (gallery photographs 2 and 5; sculpt.mjs): along the pod's widest point from the inlet
  // back, falling with the tail towards the floor ahead of the rear wheel. A band on the shoulder face just above the
  // widest point (that point and the next one up, the same vertices on all three sections).
  const wide = MID.findIndex(([y]) => Math.abs(y) === 74);
  const shoulder = MID.findIndex(([y, z]) => Math.abs(y) === 68 && z === 52);
  const sweep = (A0, B0, s0, s1, t1) => (side > 0 ? paintField("paintteal", XF, A0, B0, s0, s1, wide, shoulder, [[s0, 0, t1], [s1, 0, t1]]) : "");
  loft(piece, "paintblack", XF, MID, FRONT, 20, CAR.podFront, { name: `${piece}.inlet`, inner: sweep(MID, FRONT, 20, CAR.podFront, 0.09) + inletPanel, extra: inletPins + `<path class="f-void" d="${k.pathOf(inlet, true)}"/>${Ln(grille, { tone: "mid" })}${Ln(k.pathOf(inlet, true), { tone: "lo" })}` });
  let podDetail = "";
  let podInner = "";
  if (side > 0) {
    const podSide = sideFace(-14, MID, 20, MID);
    podInner = Ln(k.pathOf([at(podSide(-14, 15)), at(podSide(20, 15))]), { tone: "lo" });
    // The "bathtub": the scooped channel along the top, drawn as its rim line and a shaded trough.
    const trough = k.planOutline({ x: -12, y: 46, w: 30, d: 18, r: 4 }, 53, P, 5);
    // The side-impact panel below the seam, on four fasteners.
    podInner += Ln(panelOn(podSide, -10, 2, 26, 10, 1.6), { tone: "lo" });
    const panelPins = [[-8.4, 3.6], [14.4, 3.6], [-8.4, 10.4], [14.4, 10.4]].map(([x, z]) => at(podSide(x, z)));
    podDetail = `${Ln(trough, { tone: "lo" })}${Dots([-10, -2, 6, 14].map((x) => at(podSide(x, 17.5))), { size: 0.5, tone: "hi" })}${Dots(panelPins, { size: 0.45, tone: "hi" })}`;
  }
  loft(piece, "paintblack", XF, MID, MID, -14, 20, { name: `${piece}.body`, inner: sweep(MID, MID, -14, 20, 0.09) + podInner, extra: podDetail });
  // Cooling exits: five gills across the tail's sloping top (z climbs 22 to 24 over 34), each a closed slot that
  // shows the dark radiator duct behind it, plus a cover seam where the tail meets the body.
  const tailTop = (x, y) => {
    const t = (x - CAR.podRear) / 34;
    return [x, side * y, 30 + t * (24 - (2 * (y - POD_IN)) / (10 + 16 * t)) + 0.05];
  };
  const gills = [0, 1, 2, 3, 4].map((i) => {
    const x = -42 + i * 5.2;
    const reach = 50 + (16 * (x + 2.2 - CAR.podRear)) / 34 - 2.4;
    return panelOn(tailTop, x, 44.5, 2.4, reach - 44.5, 1.1, 3);
  });
  const gillDuct = gills.join("");
  // The tail's near side: a cover panel over the exhaust bay.
  const tailSide = sideFace(CAR.podRear, TAIL, -14, MID);
  const tailPanel = side > 0 ? Ln(panelOn(tailSide, -42, 3, 20, 13, 1.4), { tone: "lo" }) : "";
  const tailPins = side > 0 ? Dots([[-40.4, 5.5], [-23.6, 5.5], [-40.4, 13.5], [-23.6, 13.5]].map(([x, z]) => at(tailSide(x, z))), { size: 0.45, tone: "hi" }) : "";
  loft(piece, "paintblack", XF, TAIL, MID, CAR.podRear, -14, { name: `${piece}.taper`, inner: sweep(TAIL, MID, CAR.podRear, -14, 0.09) + tailPanel, extra: `<path class="f-void" d="${gillDuct}"/>${Ln(gillDuct, { tone: "lo" })}${tailPins}` });
}
pod(1);
pod(-1);

// ---------- wheels ----------
function wheel(piece, x, yc, width, side) {
  const inner = yc - (side * width) / 2;
  const F = G.frameOf([x, inner, CAR.tyreR], [0, side, 0], [1, 0, 0], [0, 0, 1]);
  const w = width;
  const Rt = CAR.tyreR;
  const Rr = CAR.rimR;
  // The tyre is drawn as a solid wheel: its inner face is closed (the hub hides it), its outer face carries the rim.
  // Shoulder: from the bead (r = Rr + 7) to the tread over 8 units, an analytic curve so the shading is smooth.
  const R0 = Rr + 7;
  const SH = 8;
  const radius = (s) => {
    const d = Math.min(s, w - s, SH);
    return R0 + (Rt - R0) * (1 - (1 - d / SH) ** 2.6);
  };
  const slope = (s) => {
    const d = Math.min(s, w - s);
    if (d >= SH) return 0;
    const v = ((Rt - R0) * 2.6 * (1 - d / SH) ** 1.6) / SH;
    return s < w / 2 ? v : -v;
  };
  const knots = [0, 0.5, 1, 2, 3, 4, 5, 6, 7, SH, w - SH, w - 7, w - 6, w - 5, w - 4, w - 3, w - 2, w - 1, w - 0.5, w];
  const profile = knots.map((s, i) => [s, radius(s), i > 0 && i < knots.length - 1 ? 1 : 0]);
  const id = nameFor(`${piece}.tyre`);
  // 2009: slick tyres, no grooves.
  const grooves = CAR.slick ? "" : [0.2, 0.4, 0.6, 0.8].map((f) => G.arcOf(F, 8 + (w - 16) * f, Rt, P)).join("");
  const bead = side > 0 ? G.circleOf(F, w, Rr + 4.2, P) : "";
  const tyre = turned(piece, "rubber", F, profile, { name: id, smooth: { slope, radius, rows: 6 }, inner: (grooves ? Ln(grooves, { tone: "mid" }) : "") + Ln(bead, { tone: "mid" }) });
  // Rim face (2026 rules, art. C10.7.5): an annular disc closes the outer face between the lip and the spokes' roots,
  // and the spokes show inside it, round the centre-lock nut. The full covers of 2022-25 are gone.
  const spokes = G.spokesOf(F, w + 0.2, 3.6, Rr - 7.2, 7, P);
  const rimRing = G.circleOf(F, w + 0.2, Rr - 1.2, P) + G.circleOf(F, w + 0.2, Rr - 7, P) + G.circleOf(F, w + 0.2, 6.2, P);
  discAt(piece, "rim", F, w - 0.4, w + 0.2, Rr, { name: `${piece}.rim`, owner: id, extra: side > 0 ? Ln(spokes, { tone: "lo" }) + Ln(rimRing, { tone: "lo" }) : "" });
  // In the 3D view the rim gets a spoked face, so the annular disc is its own thin ring over its outer part.
  if (CAR.wheelCovers) mesh({ kind: "ring", piece, mat: "pad", name: `${piece}.cover`, F: frameData(F), points: [[Rr - 6.6, w + 0.5], [Rr - 0.2, w + 0.5]], segments: 48 });
  discAt(piece, "polish", F, w + 0.2, w + 2.4, 4.2, { name: `${piece}.nut`, extra: side > 0 ? Dots(G.dotsOf(F, w + 2.4, 2.6, 6, P, { all: true }), { size: 0.45, tone: "hi" }) : "" });
  // Carbon brake disc between the hub and the wheel.
  discAt(piece, "brake", F, -3, 0, 13, { name: `${piece}.brake`, extra: Ln(G.arcOf(F, -1.5, 13, P), { tone: "lo" }) });
  return { F, inner, w, tyre };
}

// ---------- suspension corners ----------
// Each corner: wheel, upright inside the rim, two wishbones of two legs each, a pushrod and a track rod.
// Legs are straight rods between ball joints; the inner balls ride with the corner, the brackets stay put.
function corner(piece, { x, yc, width, side, host, wishbones, pushTop, rocker, trackRod, pushDx = 3, pushDz = 0, pull = false }) {
  const wh = wheel(piece, x, yc, width, side);
  // The upright stands just inboard of the brake disc.
  const yIn = wh.inner - side * 11;
  const yOut = wh.inner - side * 3;
  const up = [Math.min(yIn, yOut), Math.max(yIn, yOut)];
  boxAt(piece, "ti", [x - 4.5, up[0], CAR.tyreR - 12], [x + 4.5, up[1], CAR.tyreR + 12], { name: `${piece}.upright`, r: 1, steps: 2, bevel: 0.3 });
  // Brake caliper astride the disc's trailing edge, flush with the wheel, and a brake duct on the upright's
  // leading face whose mouth faces forward.
  const sy = (s) => wh.inner + side * s;
  const span = (s0, s1) => [Math.min(sy(s0), sy(s1)), Math.max(sy(s0), sy(s1))];
  const cal = span(-4, 0);
  boxAt(piece, "plate", [x - 18, cal[0], CAR.tyreR - 5], [x - 13, cal[1], CAR.tyreR + 5], { name: `${piece}.caliper`, r: 0.8, steps: 2, bevel: 0.3, extra: Dots([at([x - 15.5, sy(-4) - side * 0.05, CAR.tyreR - 3]), at([x - 15.5, sy(-4) - side * 0.05, CAR.tyreR + 3])], { size: 0.45, tone: "hi" }) });
  const duct = span(-10, -3);
  const mouth = k.pathOf([[-9, -2], [-4, -2], [-4, 5], [-9, 5]].map(([s, z]) => at([x + 13.05, sy(s), CAR.tyreR + z])), true);
  boxAt(piece, "carbon", [x + 4.5, duct[0], CAR.tyreR - 3], [x + 13, duct[1], CAR.tyreR + 6], { name: `${piece}.brakeduct`, r: 0.6, steps: 2, bevel: 0.3, extra: `<path class="f-void" d="${mouth}"/>${Ln(mouth, { tone: "lo" })}` });
  // The front lip (2026 rules, art. C3.14.3, optional): a short plate over the top of each front tyre on a post from
  // the brake drum, to manage the tyre's wake; it comes off with the corner.
  if (CAR.frontWinglets && piece.startsWith("front")) {
    const post = span(-9, -5);
    boxAt(piece, "carbon", [x - 1.2, post[0], CAR.tyreR + 12], [x + 1.2, post[1], 2 * CAR.tyreR + 2.5], { name: `${piece}.wingletpost`, r: 0.3, bevel: 0 });
    const plateY = side > 0 ? [post[0], wh.inner + side * (width + 2)] : [wh.inner + side * (width + 2), post[1]];
    boxAt(piece, "paintblack", [x - 9, plateY[0], 2 * CAR.tyreR + 2.5], [x + 9, plateY[1], 2 * CAR.tyreR + 3.3], { name: `${piece}.winglet`, r: 2, steps: 3, bevel: 0.3 });
  }
  const faceY = yIn;
  const BR = 1.6;
  const LEG = 0.9;
  for (const wb of wishbones) {
    const outer = [x + wb.dx, faceY - side * BR, wb.z];
    ballAt(piece, "steel", outer, BR, { name: `${piece}.balljoint` });
    for (const [bx, bz] of wb.inner) {
      // A wishbone may mount on its own face of the host (the lower front ones on the V-keel).
      const hy = wb.hostY ?? host.y;
      const bracketMin = [bx - 2, side > 0 ? hy : -hy - 3, bz - 2];
      const bracketMax = [bx + 2, side > 0 ? hy + 3 : -hy, bz + 2];
      boxAt(host.piece, "ti", bracketMin, bracketMax, { name: `${host.piece}.bracket`, r: 0.4, bevel: 0 });
      const innerBall = [bx, side * (hy + 3 + BR), bz];
      ballAt(piece, "steel", innerBall, BR, { name: `${piece}.innerball` });
      link(piece, "carbon", innerBall, BR, outer, BR, LEG, { name: `${piece}.leg` });
    }
  }
  // Pushrod from the bottom of the upright up to the rocker on the tub or gearbox; or a pull rod from the top
  // of the upright down to a rocker low on the gearbox.
  const pushLow = [x + pushDx, faceY - side * BR, (pull ? CAR.tyreR + 2 : CAR.tyreR - 8) + pushDz];
  ballAt(piece, "steel", pushLow, BR, { name: `${piece}.pushball` });
  const top = [pushTop[0], side * pushTop[1], pushTop[2]];
  ballAt(piece, "steel", top, 1.4, { name: `${piece}.rockerball` });
  link(piece, "polish", pushLow, BR, top, 1.4, 0.8, { name: `${piece}.pushrod` });
  // Rocker: a bell crank on the host, under the pushrod's top ball. At the front the rockers sit inside the nose,
  // under their hatches, and the pushrod's top ball is the fitting where it enters the nose's upper flank.
  if (rocker && pull) boxAt(host.piece, "ti", [rocker[0] - 3, side > 0 ? host.y : -host.y - 2.6, top[2] - 5.4], [rocker[0] + 3, side > 0 ? host.y + 2.6 : -host.y, top[2] - 1.4], { name: `${host.piece}.rocker`, r: 0.8, bevel: 0.2 });
  else if (rocker) boxAt(host.piece, "ti", [rocker[0] - 3, side > 0 ? rocker[1] : -rocker[1] - 4, host.topAt ? host.topAt(rocker[0] + 3) - 0.1 : rocker[2]], [rocker[0] + 3, side > 0 ? rocker[1] + 4 : -rocker[1], top[2] - 1.4], { name: `${host.piece}.rocker`, r: 0.8, bevel: 0.2 });
  if (trackRod) {
    const outer = [x + trackRod.dx, faceY - side * 1.3, trackRod.z];
    ballAt(piece, "steel", outer, 1.3, { name: `${piece}.trackball` });
    boxAt(host.piece, "ti", [trackRod.x - 2, side > 0 ? host.y : -host.y - 3, trackRod.z - 2], [trackRod.x + 2, side > 0 ? host.y + 3 : -host.y, trackRod.z + 2], { name: `${host.piece}.bracket`, r: 0.4, bevel: 0 });
    const innerBall = [trackRod.x, side * (host.y + 3 + 1.3), trackRod.z];
    ballAt(piece, "steel", innerBall, 1.3, { name: `${piece}.rackball` });
    link(piece, "steel", innerBall, 1.3, outer, 1.3, 0.7, { name: `${piece}.trackrod` });
  }
  return wh;
}
const FRONT_HOST = { piece: "chassis", y: 21 };
const REAR_HOST = { piece: "gearbox", y: CAR.gearboxHalf, topAt: (x) => (x >= -150 ? 40 : 40 - ((-150 - x) / 36) * 7) };
for (const side of [1, -1]) {
  corner(side > 0 ? "frontN" : "frontF", {
    x: CAR.frontAxle,
    yc: side * CAR.frontY,
    width: CAR.frontW,
    side,
    host: FRONT_HOST,
    wishbones: [
      { dx: -1, z: CAR.tyreR - 10, hostY: CAR.keelY, inner: [[CAR.frontAxle - 18, 16], [CAR.frontAxle + 12, 16]] },
      { dx: 1, z: CAR.tyreR + 10, inner: [[CAR.frontAxle - 16, 46], [CAR.frontAxle + 10, 46]] },
    ],
    // Pushrod (Mercedes' specification): from the bottom of the upright up into the bulkhead's upper flank, where the
    // rocker sits inside the nose under its hatch.
    pushTop: [CAR.frontAxle + 1.5, 19.7, CAR.bulkTop - 1.5],
    pull: CAR.pullFront,
    rocker: null,
    trackRod: { dx: 4, z: CAR.tyreR + 6, x: CAR.frontAxle + 8 },
  });
  corner(side > 0 ? "rearN" : "rearF", {
    x: CAR.rearAxle,
    yc: side * CAR.rearY,
    width: CAR.rearW,
    side,
    host: REAR_HOST,
    // The rear wishbones high, over the diffuser (representative).
    wishbones: [
      { dx: -1, z: CAR.tyreR - 6, inner: [[-142, 28], [-170, 29]] },
      { dx: 1, z: CAR.tyreR + 9, inner: [[-143, 37], [-166, 35.5]] },
    ],
    // Pushrod (Mercedes' specification): from the bottom of the upright up to a rocker standing on the gearbox's top.
    // Its rod rises from ahead of the lower wishbone's outer joint, over the wishbone's front leg.
    // The rockers stand outboard enough on the case's top for the tailpipe to pass between them.
    // Its rod rises from the upright's rear, between the upper wishbone's two legs.
    pushTop: [CAR.rearAxle - 3, 11, 48],
    pushDx: 3,
    pushDz: 2,
    pull: CAR.pullRear,
    rocker: [CAR.rearAxle - 3, 6.2, 39.5],
    trackRod: { dx: -4, z: CAR.tyreR - 6, x: -184 },
  });
}

// ---------- gearbox and crash structure ----------
// Its underside sits high enough to clear the diffuser, so the gearbox slides straight out.
const GB = [
  [CAR.engineRear, 12],
  [CAR.engineRear, 40],
  [-150, 40],
  [-186, 33],
  [-186, 23],
  [-150, 22.5],
  [-118, 22.5],
];
prism("gearbox", "mag", YF, GB, -CAR.gearboxHalf, CAR.gearboxHalf, {
  name: "gearbox.case",
  extra: Dots([-118, -130, -142, -154, -166, -178].map((x) => at([x, CAR.gearboxHalf, x > -150 ? 38 : 38 - ((-150 - x) / 36) * 7])), { size: 0.5, tone: "hi" }),
});
const CRASH = [
  [-186, 23],
  [-186, 33],
  [-206, 31],
  [-206, 24.5],
];
// Its rear half rises to the light, whose centre the rules put 295-305 mm up, 750 mm behind the final drive (C14.3.2).
const CRASH_END = [
  [-206, 24.5],
  [-206, 31],
  [-229.4, 37.4],
  [-229.4, 28.6],
];
prism("gearbox", "carbon", YF, CRASH, -8, 8, { name: "gearbox.crash" });
prism("gearbox", "carbon", YF, CRASH_END, -5.5, 5.5, { name: "gearbox.crash" });
boxAt("gearbox", "lamp", [-230.8, -3, 29], [-229.4, 3, 37], { name: "gearbox.light", r: 0.4, bevel: 0 });
// Torsion bars and dampers lying on the gearbox top, between the rockers.
for (const y of [-3.5, 3.5]) turned("gearbox", "steel", G.frameOf([-127, y, 41.6], [-1, 0, 0], [0, 1, 0], [0, 0, 1]), [[0, 1.6], [18, 1.6]], { name: "gearbox.damper" });

// ---------- engine: the M17, simplified outside, plenum off ----------
// A 90° V6 with the turbocharger drawn split in two, as Mercedes' 2014-25 units were: the compressor at the front of
// the engine, against the tub, and the turbine at the rear, joined by a bare shaft through the vee (the 2026 rules
// took the MGU-H off it). Drawn with the plenum off so the shaft shows. Whether the M17 keeps the split layout, the
// block's length and every internal size were not published: representative.
const ENG = { name: "engine.casting" };
const CRANK = sym([
  [16, 8],
  [20, 13],
  [20, 30],
]);
prism("engine", "alu", XF, CRANK, CAR.blockRear, CAR.tubRear, { owner: ENG.name, name: "engine.crankcase", extra: Dots([-54, -64, -74].map((x) => at([x, 20, 22])), { size: 0.5, tone: "hi" }) });
const bank = (side) =>
  ccw(
    [
      [4, 30],
      [16, 30],
      [34, 48],
      [24, 58],
    ].map(([y, z]) => [side * y, z]),
  );
const cover = (side) =>
  ccw(
    [
      [34, 48],
      [37, 51],
      [27, 61],
      [24, 58],
    ].map(([y, z]) => [side * y, z]),
  );
for (const side of [1, -1]) {
  prism("engine", "alu", XF, bank(side), CAR.blockRear + 2, CAR.blockFront, { owner: ENG.name, name: "engine.bank" });
  const coils = [-54, -64, -74].map((x) => at([x, side * 32, 56]));
  // The rib runs from the rearmost coil (its end sits on the coil, since the cover's rear edge is hidden) to the front edge.
  const rib = Ln(k.pathOf([at([-74, side * 32, 56]), at([CAR.blockFront - 1, side * 32, 56])]), { tone: "lo" });
  prism("engine", "carbon", XF, cover(side), CAR.blockRear + 3, CAR.blockFront - 1, { owner: ENG.name, name: "engine.camcover", inner: rib, extra: Dots(coils, { size: 1.6, tone: "hi" }) + Dots(coils, { size: 0.6, tone: "lo" }) });
}
// The turbo's axis, along the car's centre line above the crank.
const TZ = 44;
const AX = (x) => G.frameAlong([x, 0, TZ], [-1, 0, 0]);
// Compressor at the front, on a bracket on the crankcase's nose; its eye faces up into the airbox duct.
boxAt("engine", "alu", [-48, -4, 30], [-41, 4, 35], { name: "engine.compressorfoot", r: 0.4, bevel: 0 });
turned("engine", "alu", AX(-40.5), [[0, 6], [0.8, 8.4], [2.5, 9], [5.5, 9], [7, 7.6], [7.5, 5]], { name: "engine.compressor", extra: Dots([at([-40.5, 0, TZ])], { size: 1.4, tone: "lo" }) });
// The shaft through the vee, bare since 2026, in a bearing carrier in the middle.
turned("engine", "steel", AX(-48), [[0, 1.1], [12, 1.1]], { name: "engine.shaft" });
turned("engine", "alu", AX(-60), [[0, 2.2], [0.6, 2.8], [5.4, 2.8], [6, 2.2]], { name: "engine.shaftbearing" });
turned("engine", "steel", AX(-66), [[0, 1.1], [22, 1.1]], { name: "engine.shaft2" });
// Behind the block: the bell housing over the clutch, and on it the turbine, fed from both banks.
boxAt("engine", "alu", [CAR.engineRear, -12, 8], [CAR.blockRear, 12, 37], { name: "engine.bellhousing", r: 1, steps: 2, bevel: 0.4 });
turned("engine", "heat5", AX(-88), [[0, 4.8], [0.8, 6.6], [2, 7], [5, 7], [6, 5.6]], { name: "engine.turbine", owner: "engine.turbine" });
// The turbine's inlet housing, where both banks' pipes come in from the sides.
for (const side of [1, -1]) boxAt("engine", "heat5", [-93.5, side > 0 ? 7 : -9.5, TZ - 3.5], [-88.5, side > 0 ? 9.5 : -7, TZ + 3.5], { name: "engine.turbineinlet", r: 0.6, steps: 2, bevel: 0.2 });
// MGU-K: low on the left of the block, geared to the crank at the front; 350 kW since 2026, so bigger than before.
turned("engine", "alu", G.frameAlong([-50, 25.2, 14.5], [-1, 0, 0]), [[0, 4.8], [0.8, 5.6], [19, 5.6], [20, 4.8]], { name: "engine.mguk" });
// Exhaust: three primaries a side, from a flange on each port down and back into a collector, then a pipe up and in
// to the turbine's side.
const CYL = [-54, -64, -74];
const LEVEL = [12, 17.5, 23];
const COLLECT_X = -80;
const RUN_Y = 38;
const PIPE_R = 1.4;
for (const side of [1, -1]) {
  const n = G.unit3([0, side, -1]);
  const tag = side > 0 ? "N" : "F";
  CYL.forEach((x, i) => {
    const port = [x, side * 25, 39];
    const out = G.add3(port, G.mul3(n, 4));
    const down = [x, side * RUN_Y, LEVEL[i]];
    const end = [COLLECT_X, side * RUN_Y, LEVEL[i]];
    const route = G.fillet([port, out, down, end], PIPE_R * 2.6, 12, { P, tube: PIPE_R });
    const id = tubeItems("engine", route, PIPE_R, { mats: (t) => `heat${Math.min(5, Math.floor(t * 6))}`, name: `engine.primary${tag}${i + 1}`, gaps: [[0, 1.2]], caps: [true, true], rims: [2.6, PIPE_R] });
    discAt("engine", "steel", G.frameAlong(G.add3(port, G.mul3(n, 0.6)), n), -0.6, 0.6, 2.6, { name: `engine.flange${tag}${i + 1}`, owner: id });
  });
  const CF = G.frameAlong([COLLECT_X, side * RUN_Y, 17.5], [-1, 0, 0]);
  const coneR = (s) => 2.4 + 6 * (1 - s / 6) ** 1.5;
  const coneSlope = (s) => (-6 * 1.5 * Math.sqrt(Math.max(0, 1 - s / 6))) / 6;
  turned("engine", "heat5", CF, Array.from({ length: 7 }, (_, i) => [i, coneR(i), i > 0 && i < 6 ? 1 : 0]), { name: `engine.collector${tag}`, smooth: { slope: coneSlope, radius: coneR, rows: 5 } });
  const cross = G.fillet([[COLLECT_X - 6, side * RUN_Y, 17.5], [-92, side * RUN_Y, 17.5], [-91, side * 24, TZ - 7], [-91, side * 18, TZ], [-91, side * 9.5, TZ]], 5, 12, { P, tube: 2.2 });
  tubeItems("engine", cross, 2.2, { mat: "heat5", name: `engine.crossover${tag}`, caps: [false, false], maxLength: 10 });
}
// The single tailpipe (2014 rules: one exit, on the centre line, angled up), from the turbine back over the
// gearbox to its mouth under the rear wing. It comes out with the engine, once the rear wing is off.
// 2026 rules: the exit 390-400 mm behind the rear axle, above 350 mm (art. C3.9.2); the pipe rises over the dampers and
// passes over the rear wing's brace. It is carried by the gearbox here (the engine lifts off its front end), as in the 3D view.
// A flanged joint standing on the gearbox's top takes the pipe's front end, where the turbine's outlet meets it.
turned("gearbox", "steel", AX(-98), [[0, 4], [1.5, 4]], { name: "gearbox.tailflange" });
// (It clears the pushrod rockers standing on the gearbox's top before it drops.)
const TAIL = G.fillet([[-98, 0, TZ], [-101, 0, TZ], [-105, 0, 46.5], [-118, 0, 49.8], [-146, 0, 50], [-162, 0, 48], [-176, 0, 43], [-188, 0, CAR.tailZ + 0.2], [CAR.tailX, 0, CAR.tailZ]], 3, 12, { P, tube: 3 });
tubeItems("gearbox", TAIL, 3, { mat: "heat5", name: "gearbox.tailpipe", caps: [false, true], maxLength: 12, rims: [3.3, 3.4] });
// A hanger from the crash structure holds the pipe's mouth (art. C3.9.2 g): a post, an arm under the pipe, a post up
// to the mouth.
boxAt("gearbox", "carbon", [-191, -0.6, 32.4], [-189.5, 0.6, 35.4], { name: "gearbox.tailpost", r: 0.2, bevel: 0 });
boxAt("gearbox", "carbon", [-199, -0.6, 35.4], [-189.5, 0.6, 36], { name: "gearbox.tailhanger", r: 0.2, bevel: 0 });
boxAt("gearbox", "carbon", [-199, -0.6, 36], [-197.5, 0.6, CAR.tailZ - 3.6], { name: "gearbox.tailpost2", r: 0.2, bevel: 0 });
turned("gearbox", "heat5", G.frameAlong([CAR.tailX, 0, CAR.tailZ], [-1, 0, 0]), [[0, 3.6], [4.5, 3.6]], { name: "gearbox.tailtip", extra: `<path class="f-void" d="${G.circleOf(G.frameAlong([CAR.tailX - 4.5, 0, CAR.tailZ], [-1, 0, 0]), 0, 2.6, P, 28)}"/>` });

// ---------- wings ----------
// Front wing (2026 rules): up to three elements between two endplates (art. C3.10.1), the main plane running under the
// nose, which stands on two pylons over it (art. C3.10.7); the flap moves for Straight Mode (art. C3.10.10). Profiles
// reach 675 mm from the centre line, the endplates 680 mm and their footplates 900 mm, so the wing is 1,800 mm wide
// (appendix C2 §22-24). Drawn unswept; the 3D view sweeps the tips back.
const T0 = CAR.noseTip + 7;
const FW_IN = 60;
const SPAN_F = CAR.frontSpan;
const FOOT_F = CAR.frontFoot;
const FW_MAIN = [
  [T0 - 2, 8.6],
  [T0 - 24, 9.4],
  [T0 - 24, 11],
  [T0 - 6, 10.6],
];
const FW_FLAP = [
  [T0 - 16, 11.6],
  [T0 - 33, 13.2],
  [T0 - 33, 14],
  [T0 - 18, 12.6],
];
const FW_FLAP2 = [
  [T0 - 27, 14.2],
  [T0 - 40, 17.6],
  [T0 - 40, 18.8],
  [T0 - 29, 15.4],
];
// The main plane's top (z climbs 0.4 over 18) carries the hinge brackets of the flaps; the far endplate's inner
// face, its fasteners.
const fMainTop = (x, y) => [x, y, 10.6 + ((T0 - 6 - x) * 0.4) / 18 + 0.05];
// The flap's hinge brackets on the main plane's top, near the tips: the flap turns on them for Straight Mode.
const hingeYs = [22, 48, -56, -30];
const fwHinges = hingeYs.map((y) => panelOn(fMainTop, T0 - 22, y, 12, 8, 1.4)).join("");
const hingePinsF = Dots(hingeYs.flatMap((y) => [T0 - 19, T0 - 13].map((x) => at(fMainTop(x, y + 4)))), { size: 0.45, tone: "hi" });
prism("frontWing", "paintblack", YF, FW_MAIN, -FW_IN, FW_IN, { name: "frontWing.main", inner: Ln(fwHinges, { tone: "lo" }), extra: hingePinsF });
prism("frontWing", "paintblack", YF, FW_FLAP, -FW_IN, FW_IN, { name: "frontWing.flap" });
for (const side of [1, -1]) {
  prism("frontWing", "paintblack", YF, FW_FLAP2, side > 0 ? 15 : -FW_IN, side > 0 ? FW_IN : -15, { name: "frontWing.flap2" });
  // The tip: a filler between the elements' ends and the endplate, where the elements roll into the plate.
  prism("frontWing", "paintblack", YF, [[T0 - 4, 8], [T0 - 42, 8], [T0 - 42, 18], [T0 - 24, 18], [T0 - 4, 11]], side > 0 ? FW_IN : -SPAN_F + 1.2, side > 0 ? SPAN_F - 1.2 : -FW_IN, { name: "frontWing.tip" });
  // The nose stands on two pylons from the main plane (2026 rules, art. C3.10.7: within 50-150 mm of the centre line).
  prism("frontWing", "paintblack", YF, [[T0 - 6, 10.6], [T0 - 14, 10.8], [T0 - 14, 13.95], [T0 - 6, 13.95]], side * 10 - 1.2, side * 10 + 1.2, { name: "frontWing.pylon" });
}
// The near endplate's outer face: the flap adjuster's slot and the fasteners of the wing's mounting brackets.
const fwPlate = (x, z) => [x, SPAN_F + 0.05, z];
const fwSlot = panelOn(fwPlate, T0 - 31.2, 12.5, 2.4, 9, 1.1, 3);
const fwPins = Dots([[T0 - 4, 9], [T0 - 14, 9], [T0 - 40, 21], [T0 - 47, 20]].map(([x, z]) => at(fwPlate(x, z))), { size: 0.45, tone: "hi" });
for (const side of [1, -1]) {
  // Endplate (2026 rules): a plate curving up from a footplate to a top edge that falls toward the nose, its lower
  // rear corner carrying a small diveplane turned out (appendix C2 §23, §26).
  prism("frontWing", "paintblack", YF, [[T0 - 0.5, 7], [T0 - 51, 7], [T0 - 51, 22], [T0 - 36, 26], [T0 - 14, 20], [T0 - 2, 12]], side > 0 ? SPAN_F - 1.2 : -SPAN_F, side > 0 ? SPAN_F : -SPAN_F + 1.2, { name: "frontWing.endplate", extra: side > 0 ? `<path class="f-void" d="${fwSlot}"/>${Ln(fwSlot, { tone: "lo" })}${fwPins}` : Dots([45, 38, 31, 24, 17].map((d) => at([T0 - d, -SPAN_F + 1.25, 21 - (45 - d) * 0.2])), { size: 0.45, tone: "hi" }) });
  // Footplates: a flat plate along the endplate's foot, turned outboard to the wing's full 900 mm (appendix C2 §24) and
  // a shorter one inboard (§25).
  boxAt("frontWing", "carbon2", [T0 - 50, side > 0 ? SPAN_F - 4 : -FOOT_F, 6], [T0 - 1, side > 0 ? FOOT_F : -SPAN_F + 4, 7], { name: "frontWing.footplate", r: 0.6, steps: 2, bevel: 0.2 });
  // The diveplane on the outer face.
  boxAt("frontWing", "paintblack", [T0 - 46, side > 0 ? SPAN_F : -SPAN_F - 3, 17.5], [T0 - 32, side > 0 ? SPAN_F + 3 : -SPAN_F, 18.3], { name: "frontWing.diveplane", r: 0.8, steps: 2, bevel: 0.2 });
  // Flap adjuster: a thumbwheel on the endplate's outer face at the flap's pivot, and the slot it rides in.
  const outer = side > 0 ? SPAN_F : -SPAN_F;
  const AF = G.frameOf([T0 - 30, outer, 17], [0, side, 0], [1, 0, 0], [0, 0, 1]);
  discAt("frontWing", "polish", AF, 0, 1.4, 2.2, { name: "frontWing.adjuster", extra: side > 0 ? Dots(G.dotsOf(AF, 1.4, 1.2, 6, P, { all: true }), { size: 0.35, tone: "hi" }) : "" });
}
// Rear wing (2026 rules): up to three elements between two endplates (art. C3.11.1), their top 880 mm up, the flap
// dropping for Straight Mode (art. C3.11.6); no beam wing, but a brace between the endplates 310-350 mm up (appendix
// C2 §33.14); the endplates from 250 mm up, notched at the top rear corner (§31, §33.20); two pylons up from the
// gearbox (representative).
const TOP = CAR.rearWingTop;
const TIP_R = CAR.rearTip;
const SPAN_R = CAR.rearSpan;
const RW_MAIN = [
  [-172, TOP - 9.5],
  [-194, TOP - 11.5],
  [-194, TOP - 8.5],
  [-176, TOP - 6.5],
];
const RW_FLAP = [
  [-186, TOP - 5.6],
  [-202, TOP - 3],
  [-202, TOP - 1.2],
  [-188, TOP - 3.6],
];
const RW_FLAP2 = [
  [-199, TOP - 1.5],
  [-211, TOP - 0.2],
  [-211, TOP + 0.8],
  [-201, TOP - 0.2],
];
// The main plane's top (z falls 2 over 20) carries the pylon's mounting plate; the flap's (z climbs 3.8 over 14)
// its two hinge brackets near the tips.
const mainTop = (x, y) => [x, y, TOP - 6.5 + 0.111 * (x + 176) + 0.05];
const flapTop = (x, y) => [x, y, TOP - 3.6 - ((x + 188) * 2.4) / 14 + 0.05];
const pylonPlate = panelOn(mainTop, -192, -6, 13, 12, 1.4);
const pylonPins = Dots([[-190.4, -4.4], [-180.6, -4.4], [-190.4, 4.4], [-180.6, 4.4]].map(([x, y]) => at(mainTop(x, y))), { size: 0.45, tone: "hi" });
const hinges = [1, -1].map((s) => panelOn(flapTop, -200, s > 0 ? 36 : -44, 9, 8, 1.4)).join("");
const hingePins = Dots([1, -1].flatMap((s) => [-198, -193].map((x) => at(flapTop(x, s * 40)))), { size: 0.45, tone: "hi" });
const EP_T = 1.4;
prism("rearWing", "paintblack", YF, RW_MAIN, -TIP_R, TIP_R, { name: "rearWing.main", inner: Ln(pylonPlate, { tone: "lo" }), extra: pylonPins });
prism("rearWing", "paintblack", YF, RW_FLAP, -TIP_R, TIP_R, { name: "rearWing.flap", inner: Ln(hinges, { tone: "lo" }), extra: hingePins });
prism("rearWing", "paintblack", YF, RW_FLAP2, -TIP_R, TIP_R, { name: "rearWing.flap2" });
// The brace: one slim stay between the endplates' feet, 310-350 mm up and 375-625 mm behind the rear axle
// (appendix C2 §33.14), reaching 375 mm from the centre line, where the beam wing of 2022-25 was; the pylons split it.
const BRACE = [
  [-200, 31.6],
  [-212, 32.4],
  [-212, 34.6],
  [-200, 34.4],
];
const BRACE_Y = 37.5;
for (const side of [1, -1]) prism("rearWing", "paintblack", YF, BRACE, side > 0 ? 6 : -BRACE_Y, side > 0 ? BRACE_Y : -6, { name: "rearWing.brace" });
for (const side of [1, -1]) {
  // Endplate (2026 rules, appendix C2 §31): from 250 mm up to the wing's top, its front edge swept back below the
  // main plane to clear the rear tyre, its rear edge cut forward below, a notch out of its top rear corner (§33.20).
  const rwPlate = (x, z) => [x, TIP_R + EP_T + 0.05, z];
  const seam = panelOn(rwPlate, -222, 44, 9, 8, 1.4);
  const pins = side > 0 ? Dots([-176, -186, -196].map((x) => at([x, TIP_R + EP_T, TOP - 12])), { size: 0.5, tone: "hi" }) + Ln(seam, { tone: "lo" }) : "";
  // The far endplate shows its inner face: the bolts that hold the three elements and the brace.
  const innerBolts = side < 0 ? Dots([[-175, TOP - 10], [-184, TOP - 9.6], [-193, TOP - 5], [-205, TOP - 1.6], [-206, 33]].map(([x, z]) => at([x, -TIP_R + 0.05, z])), { size: 0.5, tone: "hi" }) : "";
  prism("rearWing", "paintblack", YF, [[-172, 70], [-184, 60], [-191, 50], [-194, 40], [-196, 25], [-200, 25], [-230, 32.5], [-230, 62.5], [-218, 86], [-213.5, 84], [-213.5, TOP + 0.8], [-172, TOP + 0.8]], side > 0 ? TIP_R : -TIP_R - EP_T, side > 0 ? TIP_R + EP_T : -TIP_R, { name: "rearWing.endplate", extra: pins + innerBolts });
}
// Two pylons from the gearbox up to the main plane, either side of the tailpipe (their form: representative).
const pylonSide = (x, z) => [x, 6.05, z];
const pylonSlot = panelOn(pylonSide, -180, 56, 4, 8, 2, 4);
for (const side of [1, -1]) prism("rearWing", "carbon", YF, [[-172, 35.8], [-182, 33.9], [-190, TOP - 10.95], [-178, TOP - 9.6]], side > 0 ? 4.6 : -6, side > 0 ? 6 : -4.6, { name: "rearWing.pylon", extra: side > 0 ? `<path class="f-void" d="${pylonSlot}"/>${Ln(pylonSlot, { tone: "lo" })}${Dots([[-178, 45], [-182, 54], [-186, 63]].map(([x, z]) => at(pylonSide(x, z))), { size: 0.45, tone: "hi" })}` : "" });

// ---------- assemble ----------
const STATES = groupStates();
// --mesh writes only the 3D view's part data: the drawing's depth sort is the slow step.
const MESH_ONLY = process.argv.includes("--mesh");
if (!MESH_ONLY) A.settle(R, P, { states: STATES.depth });
R.items.sort((a, b) => a.key - b.key);
const groups = R.items.map((item, index) => {
  const [mx, my, mz] = item.move;
  return `<g class="it" data-piece="${item.piece}" data-k="${item.key.toFixed(2)}" data-m="${mx.toFixed(1)},${my.toFixed(1)},${mz.toFixed(1)}" data-i="${index}">${item.svg}</g>`;
});

const unit = (vector) => {
  const o = at([0, 0, 0]);
  const p = at(vector);
  return [p[0] - o[0], p[1] - o[1]];
};
const FIG = META.figure;
const CSS = readFileSync(join(HERE, "w17.css"), "utf8") + matCss;
const LIVE = readFileSync(join(HERE, "live.js"), "utf8");
const GROUP_ORDER = ["frontWing", "front", "bodywork", "engine", "rear", "gearbox", "rearWing", "chassis"];

// The engine cover exists only in the 3D view (the drawing is cover-off): a hump from the airbox to the
// gearbox that lifts away first whenever the sidepods or the engine come off.
const COVER = [
  [-38, [[42, 8], [42, 44], [24, 72], [8, 94]]],
  [-60, [[42, 8], [42, 44], [34, 62], [12, 72]]],
  [-90, [[42, 8], [42, 44], [34, 62], [12, 68]]],
  [-110, [[44, 8], [44, 44], [30, 58], [9, 63]]],
  [-130, [[44, 10], [44, 40], [22, 50], [6, 54]]],
  [-160, [[28, 18], [28, 36], [14, 46], [4, 50]]],
  [-186, [[10, 22], [10, 34], [7, 38], [3, 41]]],
];
for (let i = 0; i < COVER.length - 1; i++) mesh({ kind: "loft", piece: "cover", mat: "paintblack", name: "cover.engine", F: frameData(XF), A: ccw(sym(COVER[i][1])), B: ccw(sym(COVER[i + 1][1])), s0: COVER[i][0], s1: COVER[i + 1][0] });
// Also only in 3D: the sidepods part far enough to show the coolers behind them, and before the engine does; each wheel comes further away than its corner, so the brake shows between them, and the fuel cell and
// the energy store slide out of the tub's rear into the engine's bay once the engine is off.
const WHEELS = { frontN: "wheelFN", frontF: "wheelFF", rearN: "wheelRN", rearF: "wheelRF" };
const PIECES3D = { ...PIECES, cover: { move: [0, 0, 92] }, engine: { move: [0, 0, 63] }, podN: { move: [0, 112, 0] }, podF: { move: [0, -112, 0] }, ...Object.fromEntries(Object.entries(WHEELS).map(([corner, wheel]) => [wheel, { move: PIECES[corner].move.map((v) => v * 2.25) }])), cell: { move: [-47, 0, 0] }, store: { move: [-49, 0, 0] } };
const STAGGER3D = ["cover", ...STAGGER.flatMap((id) => (WHEELS[id] ? [WHEELS[id], id] : id === "engine" ? [id, "store", "cell"] : [id]))];
const withWheels = (ids) => ids.flatMap((id) => (WHEELS[id] ? [WHEELS[id], id] : [id]));
const GROUPS3D = { ...GROUPS, front: withWheels(GROUPS.front), rear: withWheels(GROUPS.rear), bodywork: ["cover", ...GROUPS.bodywork], engine: ["cover", ...GROUPS.bodywork, ...GROUPS.engine, "store", "cell"], chassis: ["cover", ...withWheels(GROUPS.chassis), "store", "cell"] };
// The systems' parts keep their own pages' explanations: their labels carry the system's slug (two systems may use the same id).
const from = (slug, parts) => parts.map((part) => (part.label ? { ...part, label: `${slug}:${part.label}` } : part));

// The detailed system models, read from their built files and placed in the car.
function detailed() {
  const TAIL = { o: [CAR.tailX, 0, CAR.tailZ], a: [-1, 0, 0.04], u: [0, 1, 0], v: [0.04, 0, 1] };
  const load = (slug) => from(slug, JSON.parse(readFileSync(join(OUT, "..", "public", "models", `${slug}.mesh.json`), "utf8")).parts);
  return [
    // Power unit: the compressor's face against the tub's rear bulkhead, its sump plate on the floor. The energy
    // store and its control electronics sit inside the tub, under the fuel cell, and the short tailpipe stub is replaced by
    // the full pipe to its mouth under the rear wing (its exit 390-400 mm behind the rear axle, 2026 rules).
    ...place(load("mercedes-m17").filter((part) => !/^(es|tail)\./.test(part.name)), { at: [CAR.tubRear, 0, 8], piece: "engine" }),
    ...place(load("mercedes-m17").filter((part) => /^es\./.test(part.name)), { at: [CAR.tubRear + 1.4, 0, 8], piece: "store" }),
    // Gearbox: modelled in the car's own coordinates.
    ...place(load("mercedes-w17-gearbox"), { piece: "gearbox" }),
    // Steering wheel in the cockpit, its display turned to face the driver.
    ...place(load("mercedes-w17-steering"), { turn: 180, at: [55, 0, 58], piece: "chassis" }),
    // The single tailpipe, from the turbine's outlet over the gearbox to its mouth (it comes out with the gearbox).
    { kind: "tube", piece: "gearbox", mat: "steel", name: "gearbox.tailpipe3d", points: smoothPath([[-94, 0, 35], [-100, 0, 38], [-120, 0, 44], [-150, 0, 44], [-178, 0, CAR.tailZ + 1], [CAR.tailX, 0, CAR.tailZ]], 8), r: 3 },
    { kind: "ring", piece: "gearbox", mat: "ti", name: "gearbox.tailmouth3d", F: TAIL, points: [[3.02, 0], [3.2, 0], [3.5, 3], [3.4, 3.15], [3.25, 3], [2.9, 0]] },
    { kind: "lathe", piece: "gearbox", mat: "void", name: "gearbox.tailmouth3d", F: TAIL, profile: [[0.05, 2.95], [0.12, 2.95]] },
  ];
}

// 3D part data for the orbit view: every part with its assembly, material colour and the explode moves.
mkdirSync(OUT, { recursive: true });
const MODELS = join(HERE, "../../public/models");
mkdirSync(MODELS, { recursive: true });
const MESH_JSON = JSON.stringify({
  unit: "10 mm",
  // In 3D the nose rockers sit under the bodywork (the pushrods disappear into it) and the pick-up brackets are carbon.
  // The wings, floor and diffuser come from the detailed aero module, and the engine, gearbox and steering
  // wheel from their own detailed models (the same parts their pages show), placed where they sit in the car.
  parts: [
    ...detailed(),
    ...MESH.filter((part) => !SCULPTED.test(part.name) && !/^chassis\.(tub|scuttle|bulkhead|nose|nosefront|nosetip)lo$/.test(part.name) && !/^(chassis\.rocker|frontWing\..*|rearWing\..*|chassis\.(floor|floor-rear|plank|diffuser|tunnel|fence)|engine\..*|gearbox\.(case|crash|light|damper|rocker|deck|tailpipe|tailtip|tailbracket|tailflange|tailpost|tailpost2|tailhanger))$/.test(part.name)).map((part) => (/\.bracket$/.test(part.name) ? { ...part, mat: "carbon2" } : /\.tyre$/.test(part.name) ? { ...part, slick: true, bore: CAR.rimR - 0.8 } : /\.rim$/.test(part.name) ? { ...part, wheel: { spokes: 7, nut: "metalnut", tip: "paintlime" } } : part)).map((part) => (/^(front|rear)[NF]\.(tyre|rim)$/.test(part.name) ? { ...part, piece: WHEELS[part.piece] } : part)),
    ...sculpt(CAR).filter((part) => !/^sculpt\.(fw|rw|steering)/.test(part.name)),
    ...from("mercedes-w17-frontwing", frontWing3d(CAR).parts),
    ...from("mercedes-w17-rearwing", rearWing3d(CAR).parts),
    ...from("mercedes-w17-floor", floorDetails(CAR).parts),
    ...inside(CAR, SHAPE).parts,
  ],
  merge: true, glow: "#06090a", scale3d: {}, mats: { ...MATS, ...(RIM ? { rimPaint: RIM } : {}), hv: "#f07818", metalnut: "#b88a1c", paintlime: "#d3e80f" }, pieces: PIECES3D, groups: GROUPS3D, stagger: STAGGER3D, spring: SPRING, car: CAR,
  // Logos as decals in the 3D view (logos.json; the artwork in logos/, served from /models/logos/<slug>/).
  logos: JSON.parse(readFileSync(join(HERE, "logos.json"), "utf8")).placements.map(({ logo, ...p }) => ({ url: `/models/logos/${META.slug}/${logo}.svg`, ...p })) });
writeFileSync(join(OUT, `${META.slug}.mesh.json`), MESH_JSON);
writeFileSync(join(MODELS, `${META.slug}.mesh.json`), MESH_JSON);
console.log(`mesh · ${MESH.length} parts`);
if (MESH_ONLY) process.exit(0);

emitFigure({
  slug: META.slug,
  title: pick(META.title, "en"),
  pageHtml: k.pageHtml,
  render: (lang) => {
    const t = (value) => pick(value, lang);
    const live = t(FIG.live);
    const backSvg = k.figureSvg({ width: W, height: H, label: t(FIG.label), body: back.join(""), className: "f-back" });
    const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg f-front" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g class="f-car">${groups.join("")}</g></svg>`;
    const parts = GROUP_ORDER.map((id, index) => `<button type="button" class="f-part" data-group="${id}"><span class="f-num">${String(index + 1).padStart(2, "0")}</span>${live.groups[id].name}</button>`).join("");
    const corners = `<div class="iso-plate-corners" aria-hidden="true"><span class="iso-plate-corner" data-corner="fig">${t(FIG.fig)}</span><span class="iso-plate-corner" data-corner="title">${t(FIG.title)}</span><span class="iso-plate-corner" data-corner="hint" data-hint>${t(FIG.hint)}</span><span class="iso-plate-corner" data-corner="readout" data-readout>${live.rest}</span></div>`;
    const stage = `<div class="f-stage" tabindex="0" role="application" aria-roledescription="${lang === "tr" ? "etkileşimli çizim" : "interactive drawing"}" aria-label="${t(FIG.aria)}">${backSvg}${frontSvg}<p class="f-live" aria-live="polite" data-live></p></div>`;
    const keys = FIG.keys.map((key) => `<span class="iso-key"><svg class="iso-swatch" data-mark="${key.mark}" viewBox="0 0 16 10" aria-hidden="true"><path d="M1 5h14"/></svg>${t(key.label)}</span>`).join("");
    const body = `<figure class="iso-figure w17"><div class="iso-plate">${corners}${stage}</div><figcaption class="iso-legend"><span class="f-parts">${parts}</span><span class="iso-keys">${keys}</span><span class="iso-caption">${t(FIG.caption)}</span></figcaption></figure>`;
    const DATA = {
      W,
      H,
      V,
      EX: unit([1, 0, 0]),
      EY: unit([0, 1, 0]),
      EZ: unit([0, 0, 1]),
      groups: GROUPS,
      order: GROUP_ORDER,
      stagger: STAGGER,
      spring: SPRING,
      t: { ...live, labels: undefined, hintTouch: t(FIG.hintTouch) },
      cutaway: `/${lang}/mercedes-m17/`,
    };
    return { body, css: CSS, script: kitScript() + LIVE.replace("__DATA__", JSON.stringify(DATA)) };
  },
});
console.log(`${R.items.length} items · ${R.solids.length} solids · ${R.tubes.length} tubes`);
A.auditOrExit(R, P, { frames: STATES.frames, apart: true, crowd: [] });
