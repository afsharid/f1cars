// Ferrari SF71H (2018), whole car on a display plinth, engine cover off. Built from the W08's drawing (2017), with
// the SF71H's 3,621 mm wheelbase (en.wikipedia), F1Technical's tracks (1,600 mm front, 1,550 mm rear) and the 2018
// rules: the 2017 sizes (2,000 mm wide on 305/405 mm tyres, a front wing 1,800 mm wide, a rear wing 950 mm wide and
// 800 mm high, a 175 mm diffuser) and the halo over the cockpit. The 1.6 V6 turbo hybrid power unit (062 EVO) is
// drawn with both halves of its turbo at the rear (Ferrari did not publish its layout); pull rods at the rear.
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
import { SCULPTED, sculpt } from "./sculpt.mjs";
import { floorDetails, frontWing as frontWing3d, rearWing as rearWing3d, sidepodDetails } from "./aero3d.mjs";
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
  [...k.boxCorners(BASE, -BASE_H - FOOT_H, 0), [0, 0, 97], [-240, 0, 104], [-240, 40, 104], [-240, -40, 104], [CAR.noseTip + 4, 0, 30], [CAR.noseTip, 101, 26], [CAR.noseTip, -101, 26], [CAR.frontAxle, 101, 67], [CAR.rearAxle, 101, 67], [0, 0, 150]],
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
  // The 2014 livery (model.mjs).
  ...PAINT,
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
      k.faceTextSvg(k.topMatrix([LABEL.x + 10, LABEL.y + LABEL.d - 7], 1, P, "y"), "SF71H · 2018", { size: 5, tone: "hi" }) +
      Ln([0, 1, 2].map((row) => k.onTop([[LABEL.x + 16 + row * 3.4, LABEL.y + 7], [LABEL.x + 16 + row * 3.4, LABEL.y + [52, 40, 46][row]]], 1, P)).join(""), { tone: "lo", free: true }) +
      Dots([at([LABEL.x + LABEL.w / 2, LABEL.y + 2.8, 1]), at([LABEL.x + LABEL.w / 2, LABEL.y + LABEL.d - 2.8, 1])], { size: 0.5, tone: "hi" }),
  ),
);

// ---------- chassis: floor, monocoque, nose, roll hoop ----------
const sym = (half) => [...half, ...half.map(([y, z]) => [-y, z]).reverse()];
const FLOOR_Z = CAR.floorZ;
// Floor: a stepped plate under the tub and pods, narrowing ahead of the rear wheels, then the diffuser.
const floorBolts = [...[52, 62, 72, 82, 92], ...[-96, -86, -76, -66, -56]].map((x) => at([x, CAR.floorHalf - 3, FLOOR_Z]));
boxAt("chassis", "carbon2", [-100, -CAR.floorHalf, FLOOR_Z - 2], [CAR.floorFront, CAR.floorHalf, FLOOR_Z], { name: "chassis.floor", r: 3, bevel: 0.6, steps: 4, extra: Dots(floorBolts, { size: 0.5, tone: "hi" }) });
boxAt("chassis", "carbon2", [CAR.diffuserStart, -46, FLOOR_Z - 2], [-100, 46, FLOOR_Z], { name: "chassis.floor-rear", r: 1, steps: 3 });
boxAt("chassis", "gold", [-60, -10, FLOOR_Z - 3], [80, 10, FLOOR_Z - 2], { name: "chassis.plank", r: 1, bevel: 0.2, steps: 2 });
// Diffuser (2017 rules): from 175 mm ahead of the rear axle, a ramp rising to 175 mm, seen as a plate along y.
const DIFF = [
  [CAR.diffuserStart, FLOOR_Z - 2],
  [CAR.diffuserStart, FLOOR_Z],
  [-190, CAR.diffuserTop],
  [-190, CAR.diffuserTop - 2],
];
prism("chassis", "carbon", YF, DIFF, -40, 40, { name: "chassis.diffuser" });
for (const y of [-40, -30, -20, 20, 30, 40]) prism("chassis", "carbon2", YF, [[CAR.diffuserStart, FLOOR_Z], [-190, CAR.diffuserTop], [-190, CAR.diffuserTop + 2.5], [CAR.diffuserStart, FLOOR_Z + 2]], y - 0.6, y + 0.6, { name: "chassis.fence" });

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
// The nose falls steeply from the bulkhead to a low tip just above the front wing (rules since 2014).
const TIP = sym([
  [8, 14],
  [10, 16],
  [10, CAR.tipTop - 2],
  [7, CAR.tipTop],
]);
const CAP = sym([
  [4, 14],
  [6, 16],
  [6, CAR.tipTop - 3],
  [4, CAR.tipTop - 1.5],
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
loft("chassis", "red", XF, COCKPIT, COCKPIT, CAR.tubRear, 60, { name: "chassis.tub", inner: sideAt(CAR.tubRear, 60, 42 - 2 * (14 / 30), 40) + Ln(tubPanels, { tone: "lo" }), extra: tubBolts + tubFasteners });
// The cockpit opening: a recess painted on the tub's top face, with its padded rim and the headrest.
const OPEN = [
  [-14, -22],
  [34, -22],
  [42, -14],
  [42, 14],
  [34, 22],
  [-14, 22],
];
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
    const inward = G.dot3(n, [10 - x0, -y0, 0]) > 0 ? n : G.mul3(n, -1);
    if (G.dot3(inward, V) <= 1e-6) continue;
    const quad = k.pathOf([[x0, y0, 64], [x1, y1, 64], [x1, y1, 64 - DEEP], [x0, y0, 64 - DEEP]].map(at), true);
    const shades = ["", "", "", ""];
    const band = G.bandOf(G.dot3(inward, L));
    if (band < 4) shades[band] = quad;
    walls.push(S({ fill: quad, outline: quad, crease: "", top: band === 4 ? quad : "", shades }, { tone: "lo" }));
  }
  const onWall = (pts) => k.pathOf(pts.map(([y, z]) => at([-13.9, y, z])), true);
  const seat = Array.from({ length: 13 }, (_, i) => {
    const t = (i / 12) * Math.PI;
    return [-15 * Math.cos(t), 58 - 10 * Math.sin(t) ** 0.6];
  });
  const seatPath = onWall([[-15, 62], ...seat, [15, 62]]);
  // Steering wheel: a flat butterfly leaning back towards the driver (its top 6 behind its foot), two grips,
  // a display and the hub, on a column that runs forward and down under the front rim.
  const wheelAt = (y, h) => [24 - 0.6 * h, y, 53 + 0.8 * h];
  const onWheel = (pts) => k.pathOf(pts.map(([y, h]) => at(wheelAt(y, h))), true);
  const WHEEL = [[-13, 2], [-13, 8], [-9, 10], [9, 10], [13, 8], [13, 2], [9, 0], [-9, 0]];
  const grips = [-1, 1].map((s) => onWheel([[s * 10, 0.9], [s * 12.4, 2.1], [s * 12.4, 7.7], [s * 10, 9]])).join("");
  const display = onWheel([[-4.5, 5.5], [4.5, 5.5], [4.5, 8.5], [-4.5, 8.5]]);
  const hub = wheelAt(0, 4);
  const column = k.pathOf([[hub[0], -1.2, hub[2]], [42, -1.2, 46], [42, 1.2, 46], [hub[0], 1.2, hub[2]]].map(at), true);
  const floor = k.onTop(OPEN, 64 - DEEP, P, true);
  return (
    `<clipPath id="sf71h-cockpit"><path d="${k.onTop(OPEN, 64, P, true)}"/></clipPath>` +
    `<g clip-path="url(#sf71h-cockpit)"><path class="f-void" d="${floor}"/>` +
    wrap("carbon", walls.join("")) +
    wrap("pad", S({ fill: seatPath, outline: seatPath, crease: "", top: "", shades: ["", "", "", seatPath] }, { tone: "lo" })) +
    wrap("steel", S({ fill: column, outline: column, crease: "", top: "", shades: ["", "", column, ""] }, { tone: "lo" })) +
    wrap("plate", S({ fill: onWheel(WHEEL), outline: onWheel(WHEEL), crease: "", top: "", shades: ["", "", "", onWheel(WHEEL)] }, { tone: "lo" }) + `<g class="m-rubber">${Ln(grips, { tone: "faint" })}</g>` + `<g class="m-pad">${Ln(display, { tone: "faint" })}</g>` + Dots([at(wheelAt(0, 4))], { size: 0.7, tone: "lo" })) +
    `</g>`
  );
})();
put("chassis", [10, 0, 64.2], `<path class="f-void" d="${k.onTop(OPEN, 64, P, true)}"/>${cockpitView}${Ln(k.onTop(OPEN, 64, P, true), { tone: "lo" })}`, { name: "chassis.cockpit", bias: 0.2, shapes: [record(A.box([-14, -22, 64], [42, 22, 64.2], { name: "chassis.cockpit" }))] });
boxAt("chassis", "carbon", [-24, -24, 64], [-14, 24, 70], { name: "chassis.headrest", r: 2, steps: 3, bevel: 0.6 });
// Padded rim: a foam bolster along each side of the opening, with its stitch seam wrapping the corners.
for (const side of [1, -1]) {
  // The halo stands over the pads, so they stop short of its front.
  const plan = { x: -14, y: side > 0 ? 22 : -26, w: CAR.halo ? 36 : 50, d: 4, r: 1.6 };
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
const scuttlePanel = panelOn(scuttleSide, 66, 8, 26, 12, 1.6);
const scuttlePins = Dots([[67.6, 9.6], [90.4, 9.6], [67.6, 18.4], [90.4, 18.4]].map(([x, h]) => at(scuttleSide(x, h))), { size: 0.45, tone: "hi" });
// Its top is a plane (z falls to the bulkhead's top over 40): the dash access hatch, on six fasteners.
const scuttleTop = (x, y) => [x, y, 64 - ((64 - CAR.bulkTop) * (x - 60)) / 40 + 0.05];
const dashHatch = panelOn(scuttleTop, 66, -11, 26, 22, 2.4);
const dashPins = Dots([[67.8, -9.2], [79, -9.2], [90.2, -9.2], [67.8, 9.2], [79, 9.2], [90.2, 9.2]].map(([x, y]) => at(scuttleTop(x, y))), { size: 0.45, tone: "hi" });
loft("chassis", "red", XF, COCKPIT, FOOT, 60, 100, { name: "chassis.scuttle", inner: Ln(scuttlePanel + dashHatch, { tone: "lo" }), extra: scuttlePins + dashPins });
// Rocker covers: a hatch over each front rocker on the bulkhead top, on four fasteners, and the damper hatch between them.
const bulkTop = (x, y) => [x, y, CAR.bulkTop + 0.05];
const FA = CAR.frontAxle;
const rockerCovers = [panelOn(bulkTop, FA - 12, 5, 24, 10, 2), panelOn(bulkTop, FA - 12, -15, 24, 10, 2), panelOn(bulkTop, FA - 38, -8, 22, 16, 2)].join("");
const coverPins = Dots([...[1, -1].flatMap((s) => [[FA - 10, 6.6], [FA + 10, 6.6], [FA - 10, 13.4], [FA + 10, 13.4]].map(([x, y]) => at(bulkTop(x, s * y)))), ...[[FA - 36, -6.4], [FA - 18, -6.4], [FA - 36, 6.4], [FA - 18, 6.4]].map(([x, y]) => at(bulkTop(x, y)))], { size: 0.45, tone: "hi" });
// The bulkhead's near side (the plane y = 21): a steering-rack access panel clear of the suspension brackets.
const bulkSide = (x, z) => [x, 21.05, z];
const rackPanel = panelOn(bulkSide, 104, 38.5, 22, 9, 1.4);
const rackPins = Dots([[105.6, 40.1], [124.4, 40.1], [105.6, 45.9], [124.4, 45.9]].map(([x, z]) => at(bulkSide(x, z))), { size: 0.45, tone: "hi" });
prism("chassis", "red", XF, FOOT, 100, CAR.noseRoot, { name: "chassis.bulkhead", inner: sideAt(100, CAR.noseRoot, 21, 36) + Ln(rockerCovers + rackPanel, { tone: "lo" }), extra: coverPins + rackPins });
// Nose: the fixing pins at its root, a ballast hatch on top and the cockpit-cooling inlet near the tip.
const noseInlet = panelOn(noseTop, CAR.noseTip - 26, -2.4, 10, 4.8, 2.2);
const noseHatch = panelOn(noseTop, CAR.noseRoot + 6, -7, 28, 14, 2.4);
// The nose's near side (y falls 12 over its length): the bonded seam of the crash box's lower skin, on latch pins.
const noseSide = (x, z) => [x, 21 - (11 * (x - CAR.noseRoot)) / NOSE_L + 0.05, z];
const noseSeam = panelOn(noseSide, CAR.noseRoot + 2, 24, 36, 5, 1.6);
const noseLatches = Dots([10, 22, 34].map((d) => at(noseSide(CAR.noseRoot + d, 26.5))), { size: 0.45, tone: "hi" });
const nosePins = Dots([...[-12, -4, 4, 12].map((y) => at(noseTop(CAR.noseRoot + 4, y))), ...[[CAR.noseRoot + 8, -5], [CAR.noseRoot + 32, -5], [CAR.noseRoot + 8, 5], [CAR.noseRoot + 32, 5]].map(([x, y]) => at(noseTop(x, y)))], { size: 0.45, tone: "hi" });
loft("chassis", "red", XF, FOOT, MID, CAR.noseRoot, NOSE_MID, { name: "chassis.nose", inner: Ln(noseHatch + noseSeam, { tone: "lo" }), extra: `${nosePins}${noseLatches}` });
loft("chassis", "red", XF, MID, TIP, NOSE_MID, CAR.noseTip - 5, { name: "chassis.nosefront", extra: `<path class="f-void" d="${noseInlet}"/>${Ln(noseInlet, { tone: "lo" })}` });
loft("chassis", "red", XF, TIP, CAP, CAR.noseTip - 5, CAR.noseTip, { name: "chassis.nosetip" });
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
loft("chassis", "red", XF, HOOP_B, HOOP_A, -38, -24, { name: "chassis.airbox" });
const INTAKE = Array.from({ length: 24 }, (_, i) => {
  const t = (i / 24) * Math.PI * 2;
  return [-23.99, 6.5 * Math.cos(t), 85 + 5 * Math.sin(t)];
});
const splitter = Ln(k.pathOf([at([-23.99, 0, 80]), at([-23.99, 0, 90])]), { tone: "mid" });
put("chassis", [-23.8, 0, 85], `<path class="f-void" d="${k.pathOf(INTAKE.map(at), true)}"/>${splitter}${Ln(k.pathOf(INTAKE.map(at), true), { tone: "lo" })}`, { name: "chassis.intake", bias: 0.3, shapes: [record(A.box([-24, -6.5, 80], [-23.9, 6.5, 90], { name: "chassis.intake" }))] });
// T-camera on the airbox's crown: a stalk standing on the crown's front step (the loft is recorded in four
// steps of 3.5; the front one's top is at z 95.4), then the cross pod with its two lenses facing forward.
boxAt("chassis", "carbon", [-27, -1, 95.375], [-24.5, 1, 100], { name: "chassis.tcamstalk", r: 0.3, bevel: 0 });
boxAt("chassis", "carbon", [-29.75, -7, 100], [-21.75, 7, 103.5], { name: "chassis.tcam", r: 1.6, steps: 3, bevel: 0.5, extra: Dots([at([-21.75, 4.5, 101.75]), at([-21.75, -4.5, 101.75])], { size: 0.6, tone: "hi" }) });
// Mirrors on posts at the cockpit shoulders.
for (const side of [1, -1]) {
  boxAt("chassis", "carbon", [36, side > 0 ? 28 : -31, 64], [40, side > 0 ? 31 : -28, 68], { name: "chassis.mirrorpost", r: 0.4, bevel: 0 });
  boxAt("chassis", "red", [34, side > 0 ? 25 : -36, 68], [42, side > 0 ? 36 : -25, 73], { name: "chassis.mirror", r: 1.2, steps: 3, bevel: 0.4 });
}
// The halo (2018 rules): a titanium hoop over the cockpit on two feet behind the driver, on the headrest, and a
// central pillar in front of the driver down to the tub. Its exact shape follows photographs (representative).
if (CAR.halo) {
  const HR = 2.3;
  const NODE = [51, 0, 84];
  const NODE_R = 3.3;
  const into = Math.sqrt(NODE_R * NODE_R - HR * HR);
  ballAt("chassis", "red", NODE, NODE_R, { name: "chassis.halonode" });
  for (const side of [1, -1]) {
    // From a foot on the headrest's top, up and forward around the cockpit to the node over the dash; each end
    // meets its mount square on.
    const pts = [[-19, side * 19, 70], [-19, side * 19, 79], [-6, side * 19.6, 86.5], [12, side * 18.6, 87], [30, side * 12.5, 85.6]];
    const dir = G.unit3(G.sub3([43, side * 6.5, 84.8], NODE));
    const route = G.fillet([...pts, G.add3(NODE, G.mul3(dir, into + 3)), G.add3(NODE, G.mul3(dir, into))], 10, 12, { P, tube: HR });
    tubeItems("chassis", route, HR, { mat: "red", name: `chassis.halo${side > 0 ? "N" : "F"}`, caps: [false, false], maxLength: 10 });
  }
  // The pillar: from the node down to the tub's top just ahead of the cockpit opening.
  const down = G.unit3([4, 0, -8]);
  const pillar = [G.add3(NODE, G.mul3(down, into)), G.add3(NODE, G.mul3(down, into + 2.5)), [56.5, 0, 69], [56.5, 0, 64]];
  tubeItems("chassis", G.fillet(pillar, 3, 12, { P, tube: HR }), HR, { mat: "red", name: "chassis.halopillar", caps: [false, false], maxLength: 8 });
}
// Barge boards, freed by the 2017 rules: thin plates standing on the floor, each at its own angle, after
// photographs of the car (the same layout as the 3D model's, sculpt.mjs). The low main board behind the front
// wheel, under the side-impact fairing, toed out toward the sidepod, its lower edge cut into a row of fingers and
// its face slotted; three turning vanes
// ahead of it on the floor's leading edge, each turned outward; the low outer board along the floor's edge, slotted.
// A plate's outline is in (u, z), u forward from (x, y); it is turned `deg` (its front toward the centre line).
const plateFrame = (x, y, deg, side) => {
  const a = (-side * deg * Math.PI) / 180;
  return G.frameOf([x, side * y, 0], [-Math.sin(a), Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0], [0, 0, 1]);
};
// The slots and fingers show on the near plates' outer faces as closed openings, dark behind.
function bargePlate(piece, name, mat, side, { x, y, deg, outline, t = 0.8, slots = [] }) {
  const F = plateFrame(x, y, deg, side);
  const face = (u, z) => inFrame(F, t / 2 + 0.05, [u, z]);
  const marks = side > 0 ? slots.map((poly) => k.pathOf(poly.map(([u, z]) => at(face(u, z))), true)).join("") : "";
  prism(piece, mat, F, outline, -t / 2, t / 2, { name, extra: marks ? `<path class="f-void" d="${marks}"/>${Ln(marks, { tone: "lo" })}` : "" });
}
const slot = (u0, z0, u1, z1, w, lean = 0) => [[u0, z0], [u1, z1], [u1 + lean, z1 + w], [u0 + lean, z0 + w]];
const BB_LEN = Math.hypot(114 - 52, 62.5 - 57.5);
const BB_DEG = (Math.atan2(62.5 - 57.5, 114 - 52) * 180) / Math.PI;
const BB_TOP = [[0, 21], [10, 21.5], [30, 21], [46, 19.5], [56, 17], [BB_LEN, 15.4]];
const fingers = [];
for (let u = 8; u + 1.3 <= 52; u += 4) fingers.push(slot(u, FLOOR_Z + 0.3, u + 1.3, FLOOR_Z + 0.3, 4.2));
for (const side of [1, -1]) {
  bargePlate("chassis", "chassis.bargeboard", "carbon", side, { x: 52, y: 62.5, deg: BB_DEG, outline: [[0, FLOOR_Z], [BB_LEN, FLOOR_Z], ...[...BB_TOP].reverse()], slots: [...fingers, slot(16, 15, 40, 13, 1.3)] });
  for (const [x, y, h] of [[104, 63.5, 16], [100, 67, 14], [96, 70.5, 12]]) bargePlate("chassis", "chassis.bargevane", "carbon", side, { x, y, deg: 12, t: 0.6, outline: [[0, FLOOR_Z], [16, FLOOR_Z], [16, FLOOR_Z + 0.22 * h], [5, FLOOR_Z + 0.97 * h], [2, FLOOR_Z + h], [0, FLOOR_Z + 0.9 * h]] });
  const louvres = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => slot(4 + i * 4.5, FLOOR_Z + 1.6, 6.6 + i * 4.5, FLOOR_Z + 1.6, 3.6, 1.2));
  bargePlate("chassis", "chassis.bargeouter", "carbon2", side, { x: 56, y: 73, deg: -2, t: 0.6, outline: [[0, FLOOR_Z], [48, FLOOR_Z], [48, FLOOR_Z + 2.5], [46, FLOOR_Z + 4], [40, FLOOR_Z + 7], [20, FLOOR_Z + 7.5], [0, FLOOR_Z + 5.5]], slots: louvres });
  // Right behind the front wheel, the SF71H's tall red panel with two vertical slots, standing on a black
  // slotted plate (photographs of the car: red above, carbon below), both in one plane.
  const teeth = [];
  for (let u = 4; u + 1.2 <= 40; u += 4) teeth.push(slot(u, FLOOR_Z + 0.3, u + 1.2, FLOOR_Z + 0.3, 4.7));
  bargePlate("chassis", "chassis.bargepanel", "carbon", side, { x: 117, y: 57.3, deg: 3, t: 0.6, outline: [[0, FLOOR_Z], [42, FLOOR_Z], [42, 18], [0, 18]], slots: teeth });
  bargePlate("chassis", "chassis.bargepanel", "red", side, { x: 117, y: 57.3, deg: 3, t: 0.6, outline: [[1, 18], [45, 18], [45, 39], [41, 44], [31, 47], [15, 46.5], [1, 42]], slots: [[[13, 21], [14.4, 21], [14.4, 40], [13, 40]], [[25, 21], [26.4, 21], [26.4, 41], [25, 41]]] });
}

// Suspension pick-up brackets on the tub (front) and gearbox (rear) are set below with each corner.

// ---------- sidepods ----------
const POD_IN = 42;
// A face of a solid in another colour (a livery's zone): the quad shaded by its own normal, drawn over the face.
function paintFace(mat, pts) {
  const path = k.pathOf(pts.map(at), true);
  const n = G.unit3(G.cross3(G.sub3(pts[2], pts[0]), G.sub3(pts[3], pts[1])));
  const band = G.bandOf(G.dot3(G.dot3(n, V) < 0 ? G.mul3(n, -1) : n, G.lightOf(P)));
  const shades = ["", "", "", ""];
  if (band < 4) shades[band] = path;
  return wrap(mat, S({ fill: path, outline: path, crease: "", top: band === 4 ? path : "", shades }, { tone: "lo" }));
}
const POD_PAINT = "paintblack";
function pod(side) {
  const piece = side > 0 ? "podN" : "podF";
  const s = (list) => ccw(list.map(([y, z]) => [side * y, z]));
  // The livery, after photographs of the car (as the 3D model paints it, sculpt.mjs): red, with a black band low
  // along the floor, up to 110 mm above it. Painted on the near pod's outer face, between a section `A` at x0 and
  // `B` at x1 (the far pod shows only its top).
  const BAND = FLOOR_Z + 11;
  const flank = (A, B, x0, x1) => (side > 0 ? paintFace(POD_PAINT, [[x0, A[2][0], A[2][1]], [x0, A[2][0], BAND], [x1, B[2][0], BAND], [x1, B[2][0], B[2][1]]]) : "");
  const FRONT_R = [
    [POD_IN, FLOOR_Z],
    [66, FLOOR_Z],
    [68, 10],
    [68, 34],
    [62, 42],
    [POD_IN, 42],
  ];
  const MID_R = [
    [POD_IN, FLOOR_Z],
    [70, FLOOR_Z],
    [72, 10],
    [72, 38],
    [66, 46],
    [POD_IN, 46],
  ];
  const TAIL_R = [
    [POD_IN, FLOOR_Z],
    [52, FLOOR_Z],
    [54, 9],
    [54, 22],
    [50, 28],
    [POD_IN, 28],
  ];
  const [FRONT, MID, TAIL] = [FRONT_R, MID_R, TAIL_R].map(s);
  const inlet = [
    [POD_IN + 3, 12],
    [64, 12],
    [64, 32],
    [60, 38],
    [POD_IN + 3, 38],
  ].map(([y, z]) => at([CAR.podFront + 0.05, side * y, z]));
  const grille = [48, 52, 56, 60].map((y) => k.pathOf([at([CAR.podFront + 0.05, side * y, 12]), at([CAR.podFront + 0.05, side * y, 38])])).join("");
  // The inlet section's side: a radiator access panel on four fasteners (the side runs in 4 over 28).
  const inletSide = (x, z) => [x, side * (72 - (4 * (x - 20)) / 28 + 0.05), z];
  const inletPanel = side > 0 ? Ln(panelOn(inletSide, 24, 14, 18, 12, 1.6), { tone: "lo" }) : "";
  const inletPins = side > 0 ? Dots([[25.6, 15.6], [40.4, 15.6], [25.6, 24.4], [40.4, 24.4]].map(([x, z]) => at(inletSide(x, z))), { size: 0.45, tone: "hi" }) : "";
  loft(piece, "red", XF, MID, FRONT, 20, CAR.podFront, { name: `${piece}.inlet`, inner: flank(MID_R, FRONT_R, 20, CAR.podFront) + inletPanel, extra: inletPins + `<path class="f-void" d="${k.pathOf(inlet, true)}"/>${Ln(grille, { tone: "mid" })}${Ln(k.pathOf(inlet, true), { tone: "lo" })}` });
  let podDetail = "";
  let podInner = "";
  if (side > 0) {
    podInner = Ln(k.pathOf([at([-14, 72, 26]), at([20, 72, 26])]), { tone: "lo" });
    const louvres = [0, 1, 2, 3].map((i) => k.planOutline({ x: -10 + i * 7, y: 48, w: 3.5, d: 14, r: 1.7 }, 46, P, 4)).join("");
    // The side-impact panel below the seam, on four fasteners.
    const podSide = (x, z) => [x, 72.05, z];
    podInner += Ln(panelOn(podSide, -10, 12, 26, 11, 1.6), { tone: "lo" });
    const panelPins = [[-8.4, 13.6], [14.4, 13.6], [-8.4, 21.4], [14.4, 21.4]].map(([x, z]) => at(podSide(x, z)));
    podDetail = `<path class="f-void" d="${louvres}"/>${Ln(louvres, { tone: "lo" })}${Dots([-10, -2, 6, 14].map((x) => at([x, 72, 30])), { size: 0.5, tone: "hi" })}${Dots(panelPins, { size: 0.45, tone: "hi" })}`;
  }
  loft(piece, "red", XF, MID, MID, -14, 20, { name: `${piece}.body`, inner: flank(MID_R, MID_R, -14, 20) + podInner, extra: podDetail });
  // Cooling exits: five gills across the tail's sloping top (z climbs 18 over 34), each a closed slot that
  // shows the dark radiator duct behind it, plus a cover seam where the tail meets the body.
  const tailTop = (x, y) => [x, side * y, 28 + (18 * (x - CAR.podRear)) / 34 + 0.05];
  const gills = [0, 1, 2, 3, 4].map((i) => {
    const x = -42 + i * 5.2;
    const reach = 50 + (16 * (x + 2.2 - CAR.podRear)) / 34 - 2.4;
    return panelOn(tailTop, x, 44.5, 2.4, reach - 44.5, 1.1, 3);
  });
  const gillDuct = gills.join("");
  // The tail's near side is a plane too (y runs out 18 over 34): a cover panel over the exhaust bay.
  const tailSide = (x, z) => [x, side * (54 + (18 * (x - CAR.podRear)) / 34 + 0.05), z];
  const tailPanel = side > 0 ? Ln(panelOn(tailSide, -42, 12.5, 20, 9, 1.4), { tone: "lo" }) : "";
  const tailPins = side > 0 ? Dots([[-40.4, 14.1], [-23.6, 14.1], [-40.4, 19.9], [-23.6, 19.9]].map(([x, z]) => at(tailSide(x, z))), { size: 0.45, tone: "hi" }) : "";
  loft(piece, "red", XF, TAIL, MID, CAR.podRear, -14, { name: `${piece}.taper`, inner: flank(TAIL_R, MID_R, CAR.podRear, -14) + tailPanel, extra: `<path class="f-void" d="${gillDuct}"/>${Ln(gillDuct, { tone: "lo" })}${tailPins}` });
  // The fairing over the side-impact structure, standing ahead of the set-back sidepod mouth: a long box from the
  // mouth almost to the barge boards' front panel, about 500 mm long and 260 mm tall, its top level with the pod's
  // (measured on side photographs of the car against the wheelbase, as in the 3D model; the barge boards run under
  // it). Its outer face carries an access panel on four fasteners.
  const wingSide = (x, z) => [x, side * 65.05, z];
  const wingPanel = side > 0 ? Ln(panelOn(wingSide, 58, 27, 30, 15, 1.6), { tone: "lo" }) : "";
  const wingPins = side > 0 ? Dots([[59.6, 28.6], [86.4, 28.6], [59.6, 40.4], [86.4, 40.4]].map(([x, z]) => at(wingSide(x, z))), { size: 0.45, tone: "hi" }) : "";
  boxAt(piece, "red", [CAR.podFront, side > 0 ? 43 : -65, 22], [100, side > 0 ? 65 : -43, 48], { name: `${piece}.sidewing`, r: 2, steps: 3, bevel: 0.5, inner: wingPanel, extra: wingPins });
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
  // Rim face, flush with the sidewall, ten spokes and a centre-lock nut.
  const spokes = G.spokesOf(F, w + 0.2, 3.6, Rr - 1.2, 10, P);
  const rimRing = G.circleOf(F, w + 0.2, Rr - 1.2, P) + G.circleOf(F, w + 0.2, 6.2, P);
  const valve = Dots([at(G.add3(G.add3(F.o, G.mul3(F.a, w + 0.2)), G.mul3(G.add3(F.u, F.v), (Rr - 3) / Math.SQRT2)))], { size: 0.5, tone: "hi" });
  discAt(piece, "rim", F, w - 0.4, w + 0.2, Rr, { name: `${piece}.rim`, owner: id, extra: side > 0 ? Ln(spokes, { tone: "lo" }) + Ln(rimRing, { tone: "lo" }) + valve : "" });
  discAt(piece, "polish", F, w + 0.2, w + 2.4, 4.2, { name: `${piece}.nut`, extra: side > 0 ? Dots(G.dotsOf(F, w + 2.4, 2.6, 6, P, { all: true }), { size: 0.45, tone: "hi" }) : "" });
  // Carbon brake disc between the hub and the wheel.
  discAt(piece, "brake", F, -3, 0, 13, { name: `${piece}.brake`, extra: Ln(G.arcOf(F, -1.5, 13, P), { tone: "lo" }) });
  return { F, inner, w, tyre };
}

// ---------- suspension corners ----------
// Each corner: wheel, upright inside the rim, two wishbones of two legs each, a pushrod and a track rod.
// Legs are straight rods between ball joints; the inner balls ride with the corner, the brackets stay put.
function corner(piece, { x, yc, width, side, host, wishbones, pushTop, rocker, trackRod, pushDx = 3, pull = false }) {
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
  const pushLow = [x + pushDx, faceY - side * BR, pull ? CAR.tyreR + 5 : CAR.tyreR - 8];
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
    pushTop: [CAR.frontAxle + 1.5, 19.7, CAR.bulkTop - 1.5],
    rocker: null,
    trackRod: { dx: 4, z: CAR.tyreR + 6, x: CAR.frontAxle + 8 },
  });
  corner(side > 0 ? "rearN" : "rearF", {
    x: CAR.rearAxle,
    yc: side * CAR.rearY,
    width: CAR.rearW,
    side,
    host: REAR_HOST,
    wishbones: [
      { dx: -1, z: CAR.tyreR - 10, inner: [[-142, 24], [-170, 25]] },
      { dx: 1, z: CAR.tyreR + 9, inner: [[-143, 36], [-166, 35]] },
    ],
    // Pull rod: from the top of the upright down to a rocker low on the gearbox's side.
    pushTop: [CAR.rearAxle + 1.5, CAR.gearboxHalf + 1.4, 30],
    pushDx: -6,
    pull: CAR.pullRear,
    rocker: [CAR.rearAxle + 1.5, 4, 39.5],
    trackRod: { dx: -4, z: CAR.tyreR - 9, x: -186 },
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
prism("gearbox", "carbon", YF, CRASH, -8, 8, { name: "gearbox.crash" });
boxAt("gearbox", "lamp", [-207.4, -3, 25.5], [-206, 3, 29.5], { name: "gearbox.light", r: 0.4, bevel: 0 });
// Torsion bars and dampers lying on the gearbox top, between the rockers.
for (const y of [-3.5, 3.5]) turned("gearbox", "steel", G.frameOf([-127, y, 41.6], [-1, 0, 0], [0, 1, 0], [0, 0, 1]), [[0, 1.6], [18, 1.6]], { name: "gearbox.damper" });

// ---------- engine: the 062 EVO, simplified outside, plenum off ----------
// A 90° V6 with the turbocharger split in two: the compressor at the front of the engine, against the tub, and
// the turbine at the rear, joined by a shaft through the vee with the MGU-H on it. Drawn with the plenum off so the
// shaft and the MGU-H show. The block's length and every internal size were not published: representative.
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
// Shown with both halves of the turbo together at the rear of the vee (Ferrari did not publish its layout:
// representative): the compressor ahead, the MGU-H on the shaft between, the turbine behind the block.
boxAt("engine", "alu", [-72, -4, 30], [-65, 4, 35], { name: "engine.compressorfoot", r: 0.4, bevel: 0 });
turned("engine", "alu", AX(-64.5), [[0, 6], [0.8, 8.4], [2.5, 9], [5.5, 9], [7, 7.6], [7.5, 5]], { name: "engine.compressor", extra: Dots([at([-64.5, 0, TZ])], { size: 1.4, tone: "lo" }) });
turned("engine", "alu", AX(-72), [[0, 3.6], [0.8, 4.4], [11.2, 4.4], [12, 3.6]], { name: "engine.mguh" });
turned("engine", "steel", AX(-84), [[0, 1.1], [4, 1.1]], { name: "engine.shaft" });
// Behind the block: the bell housing over the clutch, and on it the turbine, fed from both banks.
boxAt("engine", "alu", [CAR.engineRear, -12, 8], [CAR.blockRear, 12, 37], { name: "engine.bellhousing", r: 1, steps: 2, bevel: 0.4 });
turned("engine", "heat5", AX(-88), [[0, 4.8], [0.8, 6.6], [2, 7], [5, 7], [6, 5.6]], { name: "engine.turbine", owner: "engine.turbine" });
// The turbine's inlet housing, where both banks' pipes come in from the sides.
for (const side of [1, -1]) boxAt("engine", "heat5", [-93.5, side > 0 ? 7 : -9.5, TZ - 3.5], [-88.5, side > 0 ? 9.5 : -7, TZ + 3.5], { name: "engine.turbineinlet", r: 0.6, steps: 2, bevel: 0.2 });
// MGU-K: low on the left of the block, geared to the crank at the front.
turned("engine", "alu", G.frameAlong([-50, 24.6, 14], [-1, 0, 0]), [[0, 3.8], [0.8, 4.6], [15, 4.6], [16, 3.8]], { name: "engine.mguk" });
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
const TAIL = G.fillet([[-94, 0, TZ], [-97, 0, TZ], [-103, 0, CAR.tailZ - 1.5], [CAR.tailX, 0, CAR.tailZ]], 3, 12, { P, tube: 3 });
tubeItems("engine", TAIL, 3, { mat: "heat5", name: "engine.tailpipe", caps: [false, true], maxLength: 12, rims: [3.3, 3.4] });
turned("engine", "heat5", G.frameAlong([CAR.tailX, 0, CAR.tailZ], G.unit3(G.sub3([CAR.tailX, 0, CAR.tailZ], [-103, 0, CAR.tailZ - 1.5]))), [[0, 3.6], [3, 3.6]], { name: "engine.tailtip", extra: `<path class="f-void" d="${G.circleOf(G.frameAlong([CAR.tailX - 3, 0, CAR.tailZ], [-1, 0, 0]), 0, 2.6, P, 28)}"/>` });

// ---------- wings ----------
// Front wing: a main plane and three flaps between two endplates, hung from the nose on two pylons.
// As low as the 2009-13 wings, its endplates' feet about 50 mm off the ground.
const FW_MAIN = [
  [CAR.noseTip - 2, 10],
  [CAR.noseTip - 30, 9],
  [CAR.noseTip - 30, 11],
  [CAR.noseTip - 6, 13],
];
// The main plane's top: z climbs 2 over 24 toward the leading edge.
const fwMainTop = (x) => 11 + (2 * (x - (CAR.noseTip - 30))) / 24;
// 2017 rules, kept for 2018: front wing 1,800 mm wide, so its endplates stand in front of the front tyres.
const SPAN_F = CAR.frontSpan;
prism("frontWing", "carbon", YF, FW_MAIN, -SPAN_F, SPAN_F, { name: "frontWing.main" });
// Three flaps outboard of the nose, stepping up toward the endplate, after photographs of the car (the 2017-18
// wings carried more, smaller elements than before; the same elements and colours as the 3D model, aero3d.mjs).
// Each is a thin plate: its leading edge `le` behind the nose tip, its chord and incidence; each leading edge sits
// just clear of the element below it. They run only outboard of the nose (the raised wing would meet its
// underside), each starting a little further out than the one below; the middle is the main plane alone.
const FW_ELS = [
  { name: "frontWing.flap", mat: "red", y0: 26, le: 23, chord: 14, inc: 14, z: 12.4 },
  { name: "frontWing.flap2", mat: "red", y0: 34, le: 33.5, chord: 11, inc: 26 },
  { name: "frontWing.flap3", mat: "red", y0: 42, le: 42.5, chord: 8, inc: 32 },
];
const fwElement = (le, chord, inc, z0) => {
  const [c, sn] = [Math.cos((inc * Math.PI) / 180), Math.sin((inc * Math.PI) / 180)];
  const x0 = CAR.noseTip - le;
  const x1 = x0 - chord * c;
  return [[x0, z0], [x1, z0 + chord * sn], [x1, z0 + chord * sn + 0.9], [x0 - 1.2, z0 + 1.3 + (1.2 * sn) / c]];
};
// The height of a plate's top edge (from its third point to its fourth) at x.
const topOf = (poly, x) => poly[2][1] + ((x - poly[2][0]) * (poly[3][1] - poly[2][1])) / (poly[3][0] - poly[2][0]);
let fwBelow = null;
const FW_POLYS = FW_ELS.map((e) => {
  const poly = fwElement(e.le, e.chord, e.inc, fwBelow ? topOf(fwBelow, CAR.noseTip - e.le) + 0.25 : e.z);
  fwBelow = poly;
  return poly;
});
// The first flap's top carries four hinge brackets; the far endplate's inner face, its fasteners.
const F1 = FW_POLYS[0];
const fFlapTop = (x, y) => [x, y, topOf(F1, x) + 0.05];
FW_ELS.forEach((e, i) => {
  for (const side of [1, -1]) {
    let inner = "";
    let extra = "";
    if (i === 0) {
      const ys = side > 0 ? [30, 72] : [-80, -38];
      const u0 = F1[2][0] + 1.5;
      const w = F1[3][0] - F1[2][0] - 3;
      inner = Ln(ys.map((y) => panelOn(fFlapTop, u0, y, w, 8, 1.4)).join(""), { tone: "lo" });
      extra = Dots(ys.flatMap((y) => [u0 + 1.6, u0 + w - 1.6].map((x) => at(fFlapTop(x, y + 4)))), { size: 0.45, tone: "hi" });
    }
    prism("frontWing", e.mat, YF, FW_POLYS[i], side > 0 ? e.y0 : -SPAN_F, side > 0 ? SPAN_F : -e.y0, { name: e.name, inner, extra });
  }
});
// The near endplate's outer face: the flap adjuster's slot and the fasteners of the wing's mounting brackets.
const fwPlate = (x, z) => [x, SPAN_F + 1.25, z];
const fwSlot = panelOn(fwPlate, CAR.noseTip - 31.2, 11.5, 2.4, 11, 1.1, 3);
const fwPins = Dots([[CAR.noseTip - 4, 10], [CAR.noseTip - 16, 10], [CAR.noseTip - 40, 23], [CAR.noseTip - 46, 23]].map(([x, z]) => at(fwPlate(x, z))), { size: 0.45, tone: "hi" });
// Endplates: thin, tall at the back, the top falling toward the nose (after photographs of the car, as in the 3D
// model).
const FW_PLATE = [[0.5, 6], [50, 6], [50, 28.6], [40, 29], [24, 27.6], [10, 21.5], [0.5, 11]].map(([d, z]) => [CAR.noseTip - d, z]);
// Inside each endplate, a small red turning vane standing on the main plane, and above it at the endplate's front
// the cascade: two short winglets (2017-18, after photographs of the car; banned from 2019).
const FW_VANE = [[CAR.noseTip - 6, fwMainTop(CAR.noseTip - 6)], [CAR.noseTip - 22, fwMainTop(CAR.noseTip - 22)], [CAR.noseTip - 22, 16.5], [CAR.noseTip - 14, 17.5], [CAR.noseTip - 6, 15]];
const FW_CASCADE = [[fwElement(5, 14, 8, 18.6), 22], [fwElement(10, 10, 12, 21.4), 16]];
for (const side of [1, -1]) {
  prism("frontWing", "red", YF, FW_PLATE, side > 0 ? SPAN_F : -SPAN_F - 1.2, side > 0 ? SPAN_F + 1.2 : -SPAN_F, { name: "frontWing.endplate", extra: side > 0 ? `<path class="f-void" d="${fwSlot}"/>${Ln(fwSlot, { tone: "lo" })}${fwPins}` : Dots([45, 38, 31, 24, 17].map((d) => at([CAR.noseTip - d, -SPAN_F + 0.05, 24.4])), { size: 0.45, tone: "hi" }) });
  prism("frontWing", "red", YF, FW_VANE, side > 0 ? SPAN_F - 9 : -SPAN_F + 8.2, side > 0 ? SPAN_F - 8.2 : -SPAN_F + 9, { name: "frontWing.vane" });
  for (const [poly, inset] of FW_CASCADE) prism("frontWing", "carbon", YF, poly, side > 0 ? SPAN_F - inset : -SPAN_F, side > 0 ? SPAN_F : -SPAN_F + inset, { name: "frontWing.cascade" });
  prism("frontWing", "carbon", YF, [[CAR.noseTip - 11, 12 + 0.58], [CAR.noseTip - 23, 11 + 0.58], [CAR.noseTip - 23, noseUnder(CAR.noseTip - 23)], [CAR.noseTip - 11, noseUnder(CAR.noseTip - 11)]], side * 7 - 0.6, side * 7 + 0.6, { name: "frontWing.pylon" });
  // Footplate: a flat plate along the endplate's foot, turned inboard (the 1,800 mm limit is at the endplate's outer face).
  const outer = side > 0 ? SPAN_F + 1.2 : -SPAN_F - 1.2;
  boxAt("frontWing", "carbon2", [CAR.noseTip - 50, side > 0 ? SPAN_F - 3 : -SPAN_F, 6], [CAR.noseTip - 0.5, side > 0 ? SPAN_F : -SPAN_F + 3, 7], { name: "frontWing.footplate", r: 0.6, steps: 2, bevel: 0.2 });
  // Flap adjuster: a thumbwheel on the endplate's outer face at the flap's pivot, and the slot it rides in.
  const AF = G.frameOf([CAR.noseTip - 30, outer, 17], [0, side, 0], [1, 0, 0], [0, 0, 1]);
  discAt("frontWing", "polish", AF, 0, 1.4, 2.2, { name: "frontWing.adjuster", extra: side > 0 ? Dots(G.dotsOf(AF, 1.4, 1.2, 6, P, { all: true }), { size: 0.35, tone: "hi" }) : "" });
}
// Rear wing, 2017 rules: 950 mm wide and 800 mm high, lower and wider than before; no beam wing (banned since 2014). Two elements between tall endplates, on
// two pylons standing on the gearbox either side of the tailpipe (their exact form: representative).
const DZ = CAR.rearWingDrop;
const RW_MAIN = [
  [-204.5, 80.8 + DZ],
  [-228.5, 78.8 + DZ],
  [-228.5, 81.8 + DZ],
  [-208.5, 83.8 + DZ],
];
const RW_FLAP = [
  [-212.5, 85.3 + DZ],
  [-228.5, 89.8 + DZ],
  [-228.5, 92.3 + DZ],
  [-214.5, 87.3 + DZ],
];
// 950 mm over the endplates' outer faces.
const SPAN_R = CAR.rearSpan;
// The main plane's top (z falls 2 over 20) carries the pylon's mounting plate; the flap's (z climbs 5 over 14)
// its two hinge brackets near the endplates.
const mainTop = (x, y) => [x, y, 83.8 + DZ + 0.1 * (x + 208.5) + 0.05];
const flapTop = (x, y) => [x, y, 87.3 + DZ - ((x + 214.5) * 5) / 14 + 0.05];
const pylonPlate = panelOn(mainTop, -225.5, -6, 14, 12, 1.4);
const pylonPins = Dots([[-223.9, -4.4], [-213.1, -4.4], [-223.9, 4.4], [-213.1, 4.4]].map(([x, y]) => at(mainTop(x, y))), { size: 0.45, tone: "hi" });
const hinges = [1, -1].map((s) => panelOn(flapTop, -225.5, s > 0 ? 24 : -32, 9, 8, 1.4)).join("");
const hingePins = Dots([1, -1].flatMap((s) => [-223.5, -218.5].map((x) => at(flapTop(x, s * 28)))), { size: 0.45, tone: "hi" });
// The livery after photographs of the car (as in the 3D model, aero3d.mjs): a red main plane and flap between red endplates.
prism("rearWing", "red", YF, RW_MAIN, -SPAN_R, SPAN_R, { name: "rearWing.main", inner: Ln(pylonPlate, { tone: "lo" }), extra: pylonPins });
prism("rearWing", "red", YF, RW_FLAP, -SPAN_R, SPAN_R, { name: "rearWing.flap", inner: Ln(hinges, { tone: "lo" }), extra: hingePins });
// The endplate's outline: its top highest a third of the way from the rear, falling to the leading edge.
const RW_PLATE = [[-208, 40], [-234.5, 40], [-234.5, CAR.rearWingTop - 1.2], [-224.5, CAR.rearWingTop], [-215, CAR.rearWingTop - 1.7], [-209, CAR.rearWingTop - 6.2], [-208, CAR.rearWingTop - 12.2]];
for (const side of [1, -1]) {
  // Five louvres near the top rear corner (after photographs of the car), each a closed slot open to the dark behind it.
  const rwPlate = (x, z) => [x, SPAN_R + 1.45, z];
  const louvres = [0, 1, 2, 3, 4].map((i) => panelOn(rwPlate, -232, 62 + i * 3.4, 11.5, 1.6, 0.7, 3)).join("");
  const pins = side > 0 ? Dots([-210.5, -218.5, -226.5].map((x) => at([x, SPAN_R + 1.4, 82.8 + DZ])), { size: 0.5, tone: "hi" }) + `<path class="f-void" d="${louvres}"/>` + Ln(louvres, { tone: "lo" }) : "";
  // The far endplate shows its inner face: the bolts that hold both elements.
  const innerBolts = side < 0 ? Dots([[-207.5, 86.3], [-214.5, 86.3], [-221.5, 85], [-216.5, 90.2], [-223.5, 92.4]].map(([x, z]) => at([x, -SPAN_R + 0.05, z + DZ])), { size: 0.5, tone: "hi" }) : "";
  prism("rearWing", "red", YF, RW_PLATE, side > 0 ? SPAN_R : -SPAN_R - 1.4, side > 0 ? SPAN_R + 1.4 : -SPAN_R, { name: "rearWing.endplate", extra: pins + innerBolts });
}
const pylonSide = (x, z) => [x, 5.05, z];
const pylonSlot = panelOn(pylonSide, -204, 56, 4, 8, 2, 4);
for (const side of [1, -1]) prism("rearWing", "carbon", YF, [[-176, 34.944], [-186, 33], [-225, 79.09 + DZ], [-213, 80.09 + DZ]], side > 0 ? 3.8 : -5, side > 0 ? 5 : -3.8, { name: "rearWing.pylon", extra: side > 0 ? `<path class="f-void" d="${pylonSlot}"/>${Ln(pylonSlot, { tone: "lo" })}${Dots([[-191, 45], [-200, 54], [-209, 62]].map(([x, z]) => at(pylonSide(x, z))), { size: 0.45, tone: "hi" })}` : "" });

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
const CSS = readFileSync(join(HERE, "sf71h.css"), "utf8") + matCss;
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
for (let i = 0; i < COVER.length - 1; i++) mesh({ kind: "loft", piece: "cover", mat: "red", name: "cover.engine", F: frameData(XF), A: ccw(sym(COVER[i][1])), B: ccw(sym(COVER[i + 1][1])), s0: COVER[i][0], s1: COVER[i + 1][0] });
const PIECES3D = { ...PIECES, cover: { move: [0, 0, 120] } };
const STAGGER3D = ["cover", ...STAGGER];
const GROUPS3D = { ...GROUPS, bodywork: ["cover", ...GROUPS.bodywork], engine: ["cover", ...GROUPS.engine], chassis: ["cover", ...GROUPS.chassis] };

// The detailed system models, read from their built files and placed in the car.
function detailed() {
  const load = (slug) => JSON.parse(readFileSync(join(OUT, "..", "public", "models", `${slug}.mesh.json`), "utf8")).parts;
  return [
    // Power unit: the compressor's face against the tub's rear bulkhead, its sump plate on the floor. The energy
    // store and control electronics sit inside the tub, out of sight, and the short tailpipe stub is replaced by
    // the full pipe to its mouth under the rear wing.
    ...place(load("ferrari-062evo").filter((part) => !/^(es|tail)\./.test(part.name)), { at: [CAR.tubRear, 0, 8], piece: "engine" }),
    // Gearbox: modelled in the car's own coordinates.
    ...place(load("ferrari-sf71h-gearbox"), { piece: "gearbox" }),
    // Steering wheel in the cockpit, its display turned to face the driver.
    ...place(load("ferrari-sf71h-steering"), { turn: 180, at: [31, 0, 55], piece: "chassis" }),
    // The single tailpipe, from the turbine's outlet over the gearbox to its mouth (it comes out with the gearbox).
    { kind: "tube", piece: "gearbox", mat: "heat4", name: "gearbox.tailpipe3d", points: smoothPath([[-94, 0, 35], [-100, 0, 38], [-120, 0, 46.5], [-150, 0, 49], [CAR.tailX, 0, CAR.tailZ]], 8), r: 3 },
    { kind: "lathe", piece: "gearbox", mat: "heat5", name: "gearbox.tailmouth3d", F: { o: [CAR.tailX, 0, CAR.tailZ], a: [-1, 0, 0.07], u: [0, 1, 0], v: [0.07, 0, 1] }, profile: [[0, 3.2], [3, 3.5]] },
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
    ...MESH.filter((part) => !SCULPTED.test(part.name) && !/^(chassis\.rocker|frontWing\..*|rearWing\..*|chassis\.(floor|floor-rear|plank|diffuser|fence)|engine\..*|gearbox\.(case|crash|light|damper|rocker|deck))$/.test(part.name)).map((part) => (/\.bracket$/.test(part.name) ? { ...part, mat: "carbon2" } : /\.tyre$/.test(part.name) && CAR.slick ? { ...part, slick: true } : part)),
    ...sculpt(CAR).filter((part) => !/^sculpt\.(fw|rw|steering)/.test(part.name)),
    ...frontWing3d(CAR).parts,
    ...rearWing3d(CAR).parts,
    ...sidepodDetails(CAR).parts,
    ...floorDetails(CAR).parts,
  ],
  scale3d: {}, mats: { ...MATS, ...(RIM ? { rimPaint: RIM } : {}), hv: "#f07818" }, pieces: PIECES3D, groups: GROUPS3D, stagger: STAGGER3D, spring: SPRING, car: CAR,
  // Logos as decals in the 3D view (logos.json; the artwork in logos/, served from /models/logos/<slug>/).
  logos: JSON.parse(readFileSync(join(HERE, "logos.json"), "utf8")).placements.map(({ logo, ...p }) => ({ url: `/models/logos/${META.slug}/${logo}.svg`, ...p })) });
writeFileSync(join(OUT, `${META.slug}.mesh.json`), MESH_JSON);
writeFileSync(join(MODELS, `${META.slug}.mesh.json`), MESH_JSON);
console.log(`mesh · ${MESH.length} parts`);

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
    const body = `<figure class="iso-figure sf71h"><div class="iso-plate">${corners}${stage}</div><figcaption class="iso-legend"><span class="f-parts">${parts}</span><span class="iso-keys">${keys}</span><span class="iso-caption">${t(FIG.caption)}</span></figcaption></figure>`;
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
      cutaway: `/${lang}/ferrari-062evo/`,
    };
    return { body, css: CSS, script: kitScript() + LIVE.replace("__DATA__", JSON.stringify(DATA)) };
  },
});
console.log(`${R.items.length} items · ${R.solids.length} solids · ${R.tubes.length} tubes`);
A.auditOrExit(R, P, { frames: STATES.frames, apart: true, crowd: [] });
