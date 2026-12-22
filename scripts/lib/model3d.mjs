// Building blocks for detailed 3D models of single systems (engine, gearbox, steering wheel), in the same
// part format the car's 3D view reads (src/scripts/car3d.ts): world units of 10 mm, z up.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const r3 = (v) => (Array.isArray(v) ? v.map(r3) : typeof v === "number" ? Math.round(v * 1000) / 1000 : v);

// ---------- vectors and frames ----------
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => mul(a, 1 / (len(a) || 1));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const X = [1, 0, 0];
export const Y = [0, 1, 0];
export const Z = [0, 0, 1];
// A frame: origin o, axis a, and two radial directions u, v (u × v = a).
export const frame = (o, a, u, v) => ({ o, a: unit(a), u: unit(u), v: unit(v) });
export function frameAlong(o, a) {
  const axis = unit(a);
  const helper = Math.abs(axis[2]) > 0.9 ? X : Z;
  const u = unit(cross(helper, axis));
  return { o, a: axis, u, v: cross(axis, u) };
}

// ---------- outlines ----------
// Round every corner of a closed outline with an arc of radius r (clamped to the edges), `steps` points each.
export function rounded(points, r, steps = 5) {
  const n = points.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const a = points[(i - 1 + n) % n];
    const b = points[(i + 1) % n];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const db = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const rr = Math.min(r, da * 0.45, db * 0.45);
    const pa = [p[0] + ((a[0] - p[0]) / da) * rr, p[1] + ((a[1] - p[1]) / da) * rr];
    const pb = [p[0] + ((b[0] - p[0]) / db) * rr, p[1] + ((b[1] - p[1]) / db) * rr];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      out.push([(1 - t) ** 2 * pa[0] + 2 * (1 - t) * t * p[0] + t * t * pb[0], (1 - t) ** 2 * pa[1] + 2 * (1 - t) * t * p[1] + t * t * pb[1]]);
    }
  }
  return out;
}
export const circle = (cx, cy, r, n = 32) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)]);
export const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const slot = (cx, cy, w, h) => rounded(rect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), Math.min(w, h) / 2, 6);

// ---------- a model under construction ----------
export function model() {
  const parts = [];
  // Every helper takes { label } too: a control's id, so the page can say what it does.
  const tag = (part, options) => (options?.label ? { ...part, label: options.label } : part);
  const M = {
    parts,
    // Extruded outline (u, v in the frame) from s0 to s1 along its axis.
    shape: (piece, mat, F, outline, s0, s1, { holes, bevel = 0, name = `${piece}.shape`, label } = {}) => parts.push(tag({ kind: "shape", piece, mat, name, F, outline, holes, s0, s1, bevel }, { label })),
    // Solid of revolution, closed to the axis: profile [s, r].
    lathe: (piece, mat, F, profile, { name = `${piece}.lathe`, label } = {}) => parts.push(tag({ kind: "lathe", piece, mat, name, F, profile }, { label })),
    // Open or ring lathe through [r, s] points as given.
    ring: (piece, mat, F, points, { name = `${piece}.ring`, segments } = {}) => parts.push({ kind: "ring", piece, mat, name, F, points, segments }),
    torus: (piece, mat, F, s, R, r, { name = `${piece}.torus` } = {}) => parts.push({ kind: "torus", piece, mat, name, F, s, R, r }),
    gear: (piece, mat, F, s0, s1, r, teeth, { name = `${piece}.gear`, label, depth, bore } = {}) => parts.push(tag({ kind: "gear", piece, mat, name, F, s0, s1, r, teeth, depth, bore }, { label })),
    box: (piece, mat, min, max, { r = 0.3, name = `${piece}.box`, label } = {}) => parts.push(tag({ kind: "box", piece, mat, name, min, max, r }, { label })),
    ball: (piece, mat, c, r, { name = `${piece}.ball` } = {}) => parts.push({ kind: "ball", piece, mat, name, c, r }),
    tube: (piece, mat, points, r, { name = `${piece}.tube`, mats = null } = {}) => parts.push({ kind: "tube", piece, mat, name, points, r, mats }),
    sweep: (piece, mat, F, stations, { caps = [mat, mat], name = `${piece}.sweep` } = {}) => parts.push({ kind: "sweep", piece, mat, name, F, stations, caps }),
    // A cylinder along a frame's axis: s0..s1, radius r.
    cyl: (piece, mat, F, s0, s1, r, options) => M.lathe(piece, mat, F, [[s0, r], [s1, r]], options),
    // A hex bolt head on a face: centre c, axis a (out of the face), across-flats d, height h.
    bolt: (piece, c, a, d = 0.9, h = 0.5, mat = "steel") => {
      const F = frameAlong(c, a);
      M.shape(piece, mat, F, rounded(circle(0, 0, d / Math.sqrt(3), 6), d * 0.06, 2), 0, h, { bevel: h * 0.15, name: `${piece}.bolt` });
    },
  };
  return M;
}

// Catmull-Rom smoothing of a polyline into a dense curve (for pipes and hoses).
export function smoothPath(points, perSegment = 8) {
  const out = [];
  const P = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) {
    for (let k = 0; k < perSegment; k++) {
      const t = k / perSegment;
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

// Write a model for the site: public/models/<slug>.mesh.json, read by the 3D view.
export function writeModel(slug, { parts, mats = {}, pieces, groups, stagger, spring = { stagger: 0.04, stiffness: 64, damping: 14.2, substeps: 4 }, stage = { auto: true }, logos }) {
  const dir = join(ROOT, "public", "models");
  mkdirSync(dir, { recursive: true });
  const json = JSON.stringify({ unit: "10 mm", parts: r3(parts), mats, pieces, groups, stagger, spring, stage, car: {}, ...(logos ? { logos } : {}) });
  writeFileSync(join(dir, `${slug}.mesh.json`), json);
  console.log(`model ${slug} · ${parts.length} parts · ${(json.length / 1024).toFixed(0)} KB`);
}
