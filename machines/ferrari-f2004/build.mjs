// Ferrari F2004 (2004), whole car on a display plinth, engine cover off.
// Units: 1 world unit = 10 mm. x runs forward, y to the viewer's side, z up; the plinth top is z = 0.
// Assemblies come off on click (live.js); every pose they can reach is proved by `--audit`.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/kit/iso-kit.mjs";
import * as G from "../../kit/kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/kit/tube.mjs";
import * as A from "../../kit/kit/audit.mjs";
import { kitScript } from "../../kit/scripts/inline-kit.mjs";
import { emitFigure, pick, readMeta } from "../../scripts/lib/emit.mjs";
import { CAR, GROUPS, PIECES, SPRING, STAGGER, groupStates } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const META = readMeta(HERE);
const W = 1080;
const H = 700;
const AZ = 57;
const EL = 27;

const BASE = { x: -272, y: -112, w: 544, d: 224, r: 10 };
const BASE_H = 10;
const FOOT_H = 7;

const P = k.fitProjection(
  [...k.boxCorners(BASE, -BASE_H - FOOT_H, 0), [0, 0, 97], [-205, 0, 96], [-205, 52, 96], [-205, -52, 96], [CAR.noseTip + 4, 0, 30], [0, 0, 150]],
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
  carbon: "#2e3136",
  carbon2: "#25272b",
  rubber: "#1e1f22",
  rim: "#7d848c",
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
function boxAt(piece, mat, min, max, { name, extra = "", inner = "", bias = 0, owner, bevel = 0.4, steps = 2, r = 0.6 } = {}) {
  const id = nameFor(name ?? `${piece}.box`);
  const plan = { x: min[0], y: min[1], w: max[0] - min[0], d: max[1] - min[1], r };
  put(piece, G.mul3(G.add3(min, max), 0.5), wrap(mat, S(k.slabOf(plan, min[2], max[2] - min[2], P, steps, bevel), { inner }) + extra), { bias, name: id, shapes: [record(A.box(min, max, { name: id, owner }))] });
  return id;
}
function turned(piece, mat, F, profile, { name, inner = "", extra = "", bias = 0, owner, smooth, steps } = {}) {
  const id = nameFor(name ?? `${piece}.turned`);
  const paths = G.solidOf(profile, F, P, { ...(smooth !== undefined ? { smooth } : {}), ...(steps ? { steps } : {}) });
  const curved = profile.some((p) => p[2]);
  const shape = record(A.solid(F, profile, { name: id, owner, radius: smooth?.radius ?? null, curve: curved && !smooth?.slope ? profile : undefined }));
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  put(piece, G.add3(F.o, G.mul3(F.a, mid)), wrap(mat, S(paths, { inner }) + extra), { bias, name: id, shapes: [shape] });
  return shape;
}
function discAt(piece, mat, F, s0, s1, r, { name, extra = "", bias = 0, owner, bevel = 0 } = {}) {
  const id = nameFor(name ?? `${piece}.disc`);
  put(piece, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), wrap(mat, S(G.disc(s0, s1, r, F, P, { bevel })) + extra), { bias, name: id, shapes: [record(A.disc(F, s0, s1, r, { name: id, owner }))] });
  return id;
}
function ballAt(piece, mat, centre, r, { name, owner } = {}) {
  const id = nameFor(name ?? `${piece}.ball`);
  put(piece, centre, wrap(mat, S(G.sphereOf(centre, r, P, { steps: 28 }))), { name: id, shapes: [record(A.ball(centre, r, { name: id, owner }))] });
  return id;
}
function tubeItems(piece, route, r, { mat = "steel", mats, name, owner, gaps = [], caps = true, maxLength = 14, rims, free = [false, false], ends, bundle, touch } = {}) {
  const id = nameFor(name ?? `${piece}.tube`);
  R.route(id, route, r, { owner: owner ?? id, gaps, rims, free, ends, bundle, touch, piece, move: moveOf(piece), ride: piece });
  const pieces = tubePieces(route, r, P, { maxLength, spacing: Math.max(0.8, Math.min(2.2, r * 0.3)), gaps, caps });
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
const STRIP = { x: -240, y: BASE.y + BASE.d - 15, w: 480, d: 8, r: 1 };
back.push(wrap("polish", S(k.slabOf(STRIP, 0, 0.8, P, 3), { crease: "none" })));
const TICKS = k.topTicks(STRIP.x + 5, STRIP.x + STRIP.w - 5, 10, 5, STRIP.y + 0.6, 0.8, [2.4, 5], P);
back.push(wrap("polish", Ln(TICKS.minor, { tone: "mid" }) + Ln(TICKS.major, { tone: "hi" }) + Dots([at([STRIP.x + 2.4, STRIP.y + 4, 0.8]), at([STRIP.x + STRIP.w - 2.4, STRIP.y + 4, 0.8])], { size: 0.5, tone: "hi" })));
// Label plate, rear corner.
const LABEL = { x: -262, y: 20, w: 30, d: 70, r: 1.5 };
back.push(
  wrap(
    "polish",
    S(k.slabOf(LABEL, 0, 1, P, 3)) +
      Ln(k.planOutline(k.insetPlan(LABEL, 1.8), 1, P), { tone: "lo" }) +
      k.faceTextSvg(k.topMatrix([LABEL.x + 10, LABEL.y + LABEL.d - 7], 1, P, "y"), "F2004 · 2004", { size: 5, tone: "hi" }) +
      Ln([0, 1, 2].map((row) => k.onTop([[LABEL.x + 16 + row * 3.4, LABEL.y + 7], [LABEL.x + 16 + row * 3.4, LABEL.y + [52, 40, 46][row]]], 1, P)).join(""), { tone: "lo", free: true }) +
      Dots([at([LABEL.x + LABEL.w / 2, LABEL.y + 2.8, 1]), at([LABEL.x + LABEL.w / 2, LABEL.y + LABEL.d - 2.8, 1])], { size: 0.5, tone: "hi" }),
  ),
);

// ---------- chassis: floor, monocoque, nose, roll hoop ----------
const sym = (half) => [...half, ...half.map(([y, z]) => [-y, z]).reverse()];
const FLOOR_Z = CAR.floorZ;
// Floor: a stepped plate under the tub and pods, narrowing ahead of the rear wheels, then the diffuser.
const floorBolts = [...[52, 62, 72, 82, 92], ...[-96, -86, -76, -66, -56]].map((x) => at([x, 69, FLOOR_Z]));
boxAt("chassis", "carbon2", [-100, -72, FLOOR_Z - 2], [96, 72, FLOOR_Z], { name: "chassis.floor", r: 3, bevel: 0.6, steps: 4, extra: Dots(floorBolts, { size: 0.5, tone: "hi" }) });
boxAt("chassis", "carbon2", [-136, -46, FLOOR_Z - 2], [-100, 46, FLOOR_Z], { name: "chassis.floor-rear", r: 1, steps: 3 });
boxAt("chassis", "gold", [-60, -10, FLOOR_Z - 3], [80, 10, FLOOR_Z - 2], { name: "chassis.plank", r: 1, bevel: 0.2, steps: 2 });
// Diffuser: a ramp rising from the floor's trailing edge to the crash structure, seen as a plate along y.
const DIFF = [
  [-136, FLOOR_Z - 2],
  [-136, FLOOR_Z],
  [-200, CAR.diffuserTop],
  [-200, CAR.diffuserTop - 2],
];
prism("chassis", "carbon", YF, DIFF, -40, 40, { name: "chassis.diffuser" });
for (const y of [-40, -20, 20, 40]) prism("chassis", "carbon2", YF, [[-136, FLOOR_Z], [-200, CAR.diffuserTop], [-200, CAR.diffuserTop + 4], [-136, FLOOR_Z + 2]], y - 0.6, y + 0.6, { name: "chassis.fence" });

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
  [21, 50],
  [16, 58],
]);
const TIP = sym([
  [7, 20],
  [9, 23],
  [9, 30],
  [6, 33],
]);
const CAP = sym([
  [3, 21],
  [5, 23],
  [5, 27],
  [3, 29],
]);
const cockpitInner = Ln(k.onTop([[-26, -24], [36, -24], [44, -16], [44, 16], [36, 24], [-26, 24]], 64, P, false), { tone: "lo" });
// A seam along the near side, running edge to edge (the side faces the viewer; the far one never shows).
const sideAt = (x0, x1, y, z) => Ln(k.pathOf([at([x0, y, z]), at([x1, y, z])]), { tone: "lo" });
const tubBolts = Dots(Array.from({ length: 8 }, (_, i) => at([-34 + i * 12, 41.53, 33])), { size: 0.55, tone: "hi" });
loft("chassis", "red", XF, COCKPIT, COCKPIT, CAR.tubRear, 60, { name: "chassis.tub", inner: sideAt(CAR.tubRear, 60, 42 - 2 * (14 / 30), 40), extra: tubBolts });
// The cockpit opening: a recess painted on the tub's top face, with its padded rim and the headrest.
const OPEN = [
  [-14, -22],
  [34, -22],
  [42, -14],
  [42, 14],
  [34, 22],
  [-14, 22],
];
put("chassis", [10, 0, 64.2], `<path class="f-void" d="${k.onTop(OPEN, 64, P, true)}"/>${Ln(k.onTop(OPEN, 64, P, true), { tone: "lo" })}`, { name: "chassis.cockpit", bias: 0.2, shapes: [record(A.box([-14, -22, 64], [42, 22, 64.2], { name: "chassis.cockpit" }))] });
boxAt("chassis", "carbon", [-24, -24, 64], [-14, 24, 70], { name: "chassis.headrest", r: 2, steps: 3, bevel: 0.6 });
loft("chassis", "red", XF, COCKPIT, FOOT, 60, 100, { name: "chassis.scuttle" });
prism("chassis", "red", XF, FOOT, 100, CAR.noseRoot, { name: "chassis.bulkhead", inner: sideAt(100, CAR.noseRoot, 21, 36) });
loft("chassis", "red", XF, FOOT, TIP, CAR.noseRoot, CAR.noseTip - 5, { name: "chassis.nose" });
loft("chassis", "red", XF, TIP, CAP, CAR.noseTip - 5, CAR.noseTip, { name: "chassis.nosetip" });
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
loft("chassis", "red", XF, HOOP_B, HOOP_A, -38, -24, { name: "chassis.airbox" });
const INTAKE = Array.from({ length: 24 }, (_, i) => {
  const t = (i / 24) * Math.PI * 2;
  return [-23.99, 6.5 * Math.cos(t), 85 + 5 * Math.sin(t)];
});
put("chassis", [-23.8, 0, 85], `<path class="f-void" d="${k.pathOf(INTAKE.map(at), true)}"/>${Ln(k.pathOf(INTAKE.map(at), true), { tone: "lo" })}`, { name: "chassis.intake", bias: 0.3, shapes: [record(A.box([-24, -6.5, 80], [-23.9, 6.5, 90], { name: "chassis.intake" }))] });
// Mirrors on posts at the cockpit shoulders.
for (const side of [1, -1]) {
  boxAt("chassis", "carbon", [36, side > 0 ? 28 : -31, 64], [40, side > 0 ? 31 : -28, 68], { name: "chassis.mirrorpost", r: 0.4, bevel: 0 });
  boxAt("chassis", "red", [34, side > 0 ? 25 : -36, 68], [42, side > 0 ? 36 : -25, 73], { name: "chassis.mirror", r: 1.2, steps: 3, bevel: 0.4 });
}
// Barge boards beside the pods' inlets, standing on the floor.
for (const side of [1, -1]) prism("chassis", "carbon", YF, [[58, FLOOR_Z], [92, FLOOR_Z], [88, 26], [66, 30]], side * 60 - 0.6, side * 60 + 0.6, { name: "chassis.bargeboard" });

// Suspension pick-up brackets on the tub (front) and gearbox (rear) are set below with each corner.

// ---------- sidepods ----------
const POD_IN = 42;
function pod(side) {
  const piece = side > 0 ? "podN" : "podF";
  const s = (list) => ccw(list.map(([y, z]) => [side * y, z]));
  const FRONT = s([
    [POD_IN, FLOOR_Z],
    [66, FLOOR_Z],
    [68, 10],
    [68, 34],
    [62, 42],
    [POD_IN, 42],
  ]);
  const MID = s([
    [POD_IN, FLOOR_Z],
    [70, FLOOR_Z],
    [72, 10],
    [72, 38],
    [66, 46],
    [POD_IN, 46],
  ]);
  const TAIL = s([
    [POD_IN, FLOOR_Z],
    [52, FLOOR_Z],
    [54, 9],
    [54, 22],
    [50, 28],
    [POD_IN, 28],
  ]);
  const inlet = [
    [POD_IN + 3, 12],
    [64, 12],
    [64, 32],
    [60, 38],
    [POD_IN + 3, 38],
  ].map(([y, z]) => at([CAR.podFront + 0.05, side * y, z]));
  const grille = [48, 52, 56, 60].map((y) => k.pathOf([at([CAR.podFront + 0.05, side * y, 12]), at([CAR.podFront + 0.05, side * y, 38])])).join("");
  loft(piece, "red", XF, MID, FRONT, 20, CAR.podFront, { name: `${piece}.inlet`, extra: `<path class="f-void" d="${k.pathOf(inlet, true)}"/>${Ln(grille, { tone: "mid" })}${Ln(k.pathOf(inlet, true), { tone: "lo" })}` });
  let podDetail = "";
  let podInner = "";
  if (side > 0) {
    podInner = Ln(k.pathOf([at([-14, 72, 26]), at([20, 72, 26])]), { tone: "lo" });
    const louvres = [0, 1, 2, 3].map((i) => k.planOutline({ x: -10 + i * 7, y: 48, w: 3.5, d: 14, r: 1.7 }, 46, P, 4)).join("");
    podDetail = `<path class="f-void" d="${louvres}"/>${Ln(louvres, { tone: "lo" })}${Dots([-10, -2, 6, 14].map((x) => at([x, 72, 30])), { size: 0.5, tone: "hi" })}`;
  }
  loft(piece, "red", XF, MID, MID, -14, 20, { name: `${piece}.body`, inner: podInner, extra: podDetail });
  loft(piece, "red", XF, TAIL, MID, CAR.podRear, -14, { name: `${piece}.taper` });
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
  const grooves = [0.2, 0.4, 0.6, 0.8].map((f) => G.arcOf(F, 8 + (w - 16) * f, Rt, P)).join("");
  const bead = side > 0 ? G.circleOf(F, w, Rr + 4.2, P) : "";
  const tyre = turned(piece, "rubber", F, profile, { name: id, smooth: { slope, radius, rows: 6 }, inner: Ln(grooves, { tone: "mid" }) + Ln(bead, { tone: "mid" }) });
  // Rim face, flush with the sidewall, ten spokes and a centre-lock nut.
  const spokes = G.spokesOf(F, w + 0.2, 3.6, Rr - 1.2, 10, P);
  const rimRing = G.circleOf(F, w + 0.2, Rr - 1.2, P);
  discAt(piece, "rim", F, w - 0.4, w + 0.2, Rr, { name: `${piece}.rim`, owner: id, extra: side > 0 ? Ln(spokes, { tone: "lo" }) + Ln(rimRing, { tone: "lo" }) : "" });
  discAt(piece, "polish", F, w + 0.2, w + 2.4, 4.2, { name: `${piece}.nut`, extra: side > 0 ? Dots(G.dotsOf(F, w + 2.4, 2.6, 6, P, { all: true }), { size: 0.45, tone: "hi" }) : "" });
  // Carbon brake disc between the hub and the wheel.
  discAt(piece, "brake", F, -3, 0, 13, { name: `${piece}.brake`, extra: Ln(G.arcOf(F, -1.5, 13, P), { tone: "lo" }) });
  return { F, inner, w, tyre };
}

// ---------- suspension corners ----------
// Each corner: wheel, upright inside the rim, two wishbones of two legs each, a pushrod and a track rod.
// Legs are straight rods between ball joints; the inner balls ride with the corner, the brackets stay put.
function corner(piece, { x, yc, width, side, host, wishbones, pushTop, rocker, trackRod, pushDx = 3 }) {
  const wh = wheel(piece, x, yc, width, side);
  // The upright stands just inboard of the brake disc.
  const yIn = wh.inner - side * 11;
  const yOut = wh.inner - side * 3;
  const up = [Math.min(yIn, yOut), Math.max(yIn, yOut)];
  boxAt(piece, "ti", [x - 4.5, up[0], CAR.tyreR - 12], [x + 4.5, up[1], CAR.tyreR + 12], { name: `${piece}.upright`, r: 1, steps: 2, bevel: 0.3 });
  const faceY = yIn;
  const BR = 1.6;
  const LEG = 0.9;
  for (const wb of wishbones) {
    const outer = [x + wb.dx, faceY - side * BR, wb.z];
    ballAt(piece, "steel", outer, BR, { name: `${piece}.balljoint` });
    for (const [bx, bz] of wb.inner) {
      const bracketMin = [bx - 2, side > 0 ? host.y : -host.y - 3, bz - 2];
      const bracketMax = [bx + 2, side > 0 ? host.y + 3 : -host.y, bz + 2];
      boxAt(host.piece, "ti", bracketMin, bracketMax, { name: `${host.piece}.bracket`, r: 0.4, bevel: 0 });
      const innerBall = [bx, side * (host.y + 3 + BR), bz];
      ballAt(piece, "steel", innerBall, BR, { name: `${piece}.innerball` });
      link(piece, "carbon", innerBall, BR, outer, BR, LEG, { name: `${piece}.leg` });
    }
  }
  // Pushrod from the bottom of the upright up to the rocker on the tub or gearbox.
  const pushLow = [x + pushDx, faceY - side * BR, CAR.tyreR - 8];
  ballAt(piece, "steel", pushLow, BR, { name: `${piece}.pushball` });
  const top = [pushTop[0], side * pushTop[1], pushTop[2]];
  ballAt(piece, "steel", top, 1.4, { name: `${piece}.rockerball` });
  link(piece, "polish", pushLow, BR, top, 1.4, 0.8, { name: `${piece}.pushrod` });
  // Rocker: a bell crank on the host, under the pushrod's top ball.
  boxAt(host.piece, "ti", [rocker[0] - 3, side > 0 ? rocker[1] : -rocker[1] - 4, host.topAt ? host.topAt(rocker[0] + 3) - 0.1 : rocker[2]], [rocker[0] + 3, side > 0 ? rocker[1] + 4 : -rocker[1], top[2] - 1.4], { name: `${host.piece}.rocker`, r: 0.8, bevel: 0.2 });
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
      { dx: -1, z: CAR.tyreR - 10, inner: [[CAR.frontAxle - 18, 24], [CAR.frontAxle + 12, 24]] },
      { dx: 1, z: CAR.tyreR + 10, inner: [[CAR.frontAxle - 16, 46], [CAR.frontAxle + 10, 46]] },
    ],
    pushTop: [CAR.frontAxle + 1.5, 13, 66],
    rocker: [CAR.frontAxle + 1.5, 9, 58],
    trackRod: { dx: 4, z: CAR.tyreR + 2, x: CAR.frontAxle + 8 },
  });
  corner(side > 0 ? "rearN" : "rearF", {
    x: CAR.rearAxle,
    yc: side * CAR.rearY,
    width: CAR.rearW,
    side,
    host: REAR_HOST,
    wishbones: [
      { dx: -1, z: CAR.tyreR - 10, inner: [[-142, 22], [-170, 24]] },
      { dx: 1, z: CAR.tyreR + 9, inner: [[-142, 36], [-166, 35]] },
    ],
    pushTop: [CAR.rearAxle + 1.5, 8, 45],
    pushDx: -5,
    rocker: [CAR.rearAxle + 1.5, 4, 39.5],
    trackRod: { dx: -4, z: CAR.tyreR - 3, x: -180 },
  });
}

// ---------- gearbox and crash structure ----------
// Its underside clears the diffuser ramp all the way back, so the gearbox slides straight out.
const GB = [
  [CAR.engineRear, 12],
  [CAR.engineRear, 40],
  [-150, 40],
  [-186, 33],
  [-186, 22],
  [-150, 21],
];
prism("gearbox", "mag", YF, GB, -CAR.gearboxHalf, CAR.gearboxHalf, {
  name: "gearbox.case",
  extra: Dots([-118, -130, -142, -154, -166, -178].map((x) => at([x, CAR.gearboxHalf, x > -150 ? 38 : 38 - ((-150 - x) / 36) * 7])), { size: 0.5, tone: "hi" }),
});
const CRASH = [
  [-186, 22],
  [-186, 33],
  [-206, 31],
  [-206, 24],
];
prism("gearbox", "carbon", YF, CRASH, -8, 8, { name: "gearbox.crash" });
boxAt("gearbox", "lamp", [-207.4, -3, 25.5], [-206, 3, 29.5], { name: "gearbox.light", r: 0.4, bevel: 0 });
// Torsion bars and dampers lying on the gearbox top, between the rockers.
for (const y of [-3.5, 3.5]) turned("gearbox", "steel", G.frameOf([-127, y, 41.6], [-1, 0, 0], [0, 1, 0], [0, 0, 1]), [[0, 1.6], [18, 1.6]], { name: "gearbox.damper" });

// ---------- engine: Tipo 053, simplified outside ----------
const ENG = { name: "engine.casting" };
const CRANK = sym([
  [16, 8],
  [20, 13],
  [20, 30],
]);
prism("engine", "alu", XF, CRANK, CAR.engineRear, CAR.tubRear, { owner: ENG.name, name: "engine.crankcase", extra: Dots([-50, -62, -74, -86, -98].map((x) => at([x, 20, 22])), { size: 0.5, tone: "hi" }) });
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
const PLENUM = sym([
  [4, 30],
  [20, 52.4],
  [20, 60],
]);
for (const side of [1, -1]) {
  prism("engine", "alu", XF, bank(side), CAR.engineRear + 2, CAR.tubRear - 2, { owner: ENG.name, name: "engine.bank" });
  const coils = [-52, -64, -76, -88, -100].map((x) => at([x, side * 32, 56]));
  const rib = Ln(k.pathOf([at([CAR.engineRear + 3, side * 32, 56]), at([CAR.tubRear - 3, side * 32, 56])]), { tone: "lo" });
  prism("engine", "red", XF, cover(side), CAR.engineRear + 3, CAR.tubRear - 3, { owner: ENG.name, name: "engine.camcover", inner: rib, extra: Dots(coils, { size: 1.6, tone: "hi" }) + Dots(coils, { size: 0.6, tone: "lo" }) });
}
prism("engine", "carbon", XF, PLENUM, CAR.engineRear + 4, CAR.tubRear - 6, { owner: ENG.name, name: "engine.plenum" });
// Exhaust: five primaries a side, from a flange on each port down and back into a collector, then a periscope tailpipe.
const CYL = [-52, -64, -76, -88, -100];
const LEVEL = [10, 14.5, 19, 23.5, 28];
const COLLECT_X = -108;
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
  const CF = G.frameAlong([COLLECT_X, side * RUN_Y, 19], [-1, 0, 0]);
  const coneR = (s) => 3.4 + 7.2 * (1 - s / 14) ** 1.5;
  const coneSlope = (s) => (-7.2 * 1.5 * Math.sqrt(Math.max(0, 1 - s / 14))) / 14;
  turned("engine", "heat5", CF, Array.from({ length: 15 }, (_, i) => [i, coneR(i), i > 0 && i < 14 ? 1 : 0]), { name: `engine.collector${tag}`, smooth: { slope: coneSlope, radius: coneR, rows: 5 } });
  const tail = G.fillet([[COLLECT_X - 14, side * RUN_Y, 19], [COLLECT_X - 20, side * RUN_Y, 19], [COLLECT_X - 20, side * RUN_Y, 46]], 7, 12, { P, tube: 3.1 });
  tubeItems("engine", tail, 3.1, { mat: "heat5", name: `engine.tailpipe${tag}`, caps: [false, true], maxLength: 10, rims: [3.4, 3.6] });
  turned("engine", "heat5", G.frameAlong([COLLECT_X - 20, side * RUN_Y, 46], [0, 0, 1]), [[0, 3.6], [4, 3.6]], { name: `engine.tailtip${tag}`, extra: `<path class="f-void" d="${G.circleOf(G.frameAlong([COLLECT_X - 20, side * RUN_Y, 50], [0, 0, 1]), 0, 2.6, P, 28)}"/>` });
}

// ---------- wings ----------
// Front wing: main plane and flap between two endplates, hung from the nose on two pylons.
const FW_MAIN = [
  [CAR.noseTip - 2, 10],
  [CAR.noseTip - 30, 9],
  [CAR.noseTip - 30, 11],
  [CAR.noseTip - 6, 13],
];
const FW_FLAP = [
  [CAR.noseTip - 26, 13.6],
  [CAR.noseTip - 44, 19],
  [CAR.noseTip - 44, 20.4],
  [CAR.noseTip - 24, 15.2],
];
const SPAN_F = 86;
prism("frontWing", "carbon", YF, FW_MAIN, -SPAN_F, SPAN_F, { name: "frontWing.main" });
prism("frontWing", "red", YF, FW_FLAP, -SPAN_F, SPAN_F, { name: "frontWing.flap" });
for (const side of [1, -1]) {
  prism("frontWing", "carbon", YF, [[CAR.noseTip + 1, 7], [CAR.noseTip - 50, 7], [CAR.noseTip - 50, 24], [CAR.noseTip - 12, 24]], side > 0 ? SPAN_F : -SPAN_F - 1.2, side > 0 ? SPAN_F + 1.2 : -SPAN_F, { name: "frontWing.endplate" });
  prism("frontWing", "carbon", YF, [[CAR.noseTip - 11, 12 + 0.58], [CAR.noseTip - 23, 11 + 0.58], [CAR.noseTip - 23, 20], [CAR.noseTip - 11, 20]], side * 7 - 0.6, side * 7 + 0.6, { name: "frontWing.pylon" });
}
// Rear wing: two elements between tall endplates, a beam wing low down, on one central pylon.
const RW_MAIN = [
  [-186, 80],
  [-210, 78],
  [-210, 81],
  [-190, 83],
];
const RW_FLAP = [
  [-194, 84.5],
  [-210, 89],
  [-210, 91.5],
  [-196, 86.5],
];
const SPAN_R = 50;
prism("rearWing", "red", YF, RW_MAIN, -SPAN_R, SPAN_R, { name: "rearWing.main" });
prism("rearWing", "red", YF, RW_FLAP, -SPAN_R, SPAN_R, { name: "rearWing.flap" });
for (const side of [1, -1]) prism("rearWing", "carbon", YF, [[-198, 42], [-208, 41], [-208, 43], [-200, 44]], side > 0 ? 1.2 : -SPAN_R, side > 0 ? SPAN_R : -1.2, { name: "rearWing.beam" });
for (const side of [1, -1]) {
  const slot = side > 0 ? Ln(k.pathOf([at([-214, SPAN_R + 1.4, 60]), at([-186 - 2 * (20 / 56), SPAN_R + 1.4, 60])]), { tone: "lo" }) : "";
  const pins = side > 0 ? Dots([-192, -200, -208].map((x) => at([x, SPAN_R + 1.4, 82])), { size: 0.5, tone: "hi" }) : "";
  prism("rearWing", "red", YF, [[-186, 40], [-214, 40], [-214, 96], [-188, 96]], side > 0 ? SPAN_R : -SPAN_R - 1.4, side > 0 ? SPAN_R + 1.4 : -SPAN_R, { name: "rearWing.endplate", inner: slot, extra: pins });
}
prism("rearWing", "carbon", YF, [[-192, 32.4], [-202, 31.4], [-204, 78.5], [-192, 79.5]], -1.2, 1.2, { name: "rearWing.pylon" });

// ---------- assemble ----------
const STATES = groupStates();
A.settle(R, P, { states: STATES.depth });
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
const CSS = readFileSync(join(HERE, "f2004.css"), "utf8") + matCss;
const LIVE = readFileSync(join(HERE, "live.js"), "utf8");
const GROUP_ORDER = ["frontWing", "front", "bodywork", "engine", "rear", "gearbox", "rearWing", "chassis"];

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
    const body = `<figure class="iso-figure f2004"><div class="iso-plate">${corners}${stage}</div><figcaption class="iso-legend"><span class="f-parts">${parts}</span><span class="iso-keys">${keys}</span><span class="iso-caption">${t(FIG.caption)}</span></figcaption></figure>`;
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
      t: { ...live, hintTouch: t(FIG.hintTouch) },
      cutaway: `/${lang}/ferrari-tipo-053/`,
    };
    return { body, css: CSS, script: kitScript() + LIVE.replace("__DATA__", JSON.stringify(DATA)) };
  },
});
console.log(`${R.items.length} items · ${R.solids.length} solids · ${R.tubes.length} tubes`);
A.auditOrExit(R, P, { frames: STATES.frames, apart: true, crowd: [] });
