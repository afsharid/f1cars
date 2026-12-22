// Sculpted bodywork of the W17 for the 3D view: smooth swept surfaces measured on photographs, not adapted from
// another car. How it was measured (sources.md): the team's launch photographs show the car square from the side, from
// above and from the front. They were scaled by the wheelbase (3,400 mm) and corrected for perspective (parts on the
// centre line stand further from the side camera than the wheels do, about 9% smaller); the body's outlines were read
// off that grid every 100-200 mm. The Austrian Grand Prix photographs in the gallery give the race details (the louvres
// in the sidepods' shoulders). Depths the photographs do not show, such as the undercut's inner wall, are estimated.
// Units 10 mm, x forward, y to the left, z up from the ground; front axle x = 185, rear axle x = -155.

const XF = { o: [0, 0, 0], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] };
const YF = { o: [0, 0, 0], a: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] };

// Monotone cubic through control points [x, value]: no overshoot between them.
export function curve(points) {
  const pts = [...points].sort((p, q) => p[0] - q[0]);
  const n = pts.length;
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  const m = pts.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0;
    while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0];
    const t = (x - pts[i][0]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}

export const range = (a, b, step) => {
  const out = [];
  const count = Math.max(1, Math.round(Math.abs(b - a) / step));
  for (let i = 0; i <= count; i++) out.push(a + ((b - a) * i) / count);
  return out;
};
const r3 = (v) => Math.round(v * 1000) / 1000;
const roundPoly = (poly) => poly.map(([u, v]) => [r3(u), r3(v)]);

// A superellipse section centred on y = 0: half-width a, from zb to zt, its own exponent above and below.
// taper (0..1) draws the sides in over the upper part of the top half, so the top is that much narrower than
// the base; below about three quarters of the height the width is untouched.
function superSection({ a, zb, zt, nTop, nBot, taper = 0, N = 48 }) {
  const zc = (zb + zt) / 2;
  const h = (zt - zb) / 2;
  const out = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const n = s >= 0 ? nTop : nBot;
    const q = Math.sign(s) * Math.abs(s) ** (2 / n);
    const narrow = 1 - taper * smooth01((q - 0.45) / 0.55);
    out.push([a * narrow * Math.sign(c) * Math.abs(c) ** (2 / n), zc + h * q]);
  }
  return out;
}

// The cockpit: a well sunk into the tub's top between the headrest and the dash, with steep inner walls.
// Returns the section and, per point, how far it lies inside the well (0 outside, 1 on the floor), which the
// viewer uses to darken the carbon interior.
const smooth01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
function cockpitSection(params, well) {
  const poly = superSection({ ...params, N: 96 });
  if (!well || well.d <= 0) return { poly, shade: poly.map(() => 0) };
  const shade = [];
  const out = poly.map(([y, z]) => {
    const top = z > (params.zb + params.zt) / 2;
    const f = top ? smooth01((well.w - Math.abs(y)) / 2.5) : 0;
    shade.push(r3(f));
    return [y, z - f * well.d];
  });
  return { poly: out, shade };
}

// A thin cambered aerofoil (u = x along the chord, v = z), inverted for downforce: the trailing edge rises.
export function aerofoil({ le, chord, z, thickness = 0.09, incidence = 6, camber = 0.04, N = 32 }) {
  const out = [];
  const inc = (incidence * Math.PI) / 180;
  const half = N / 2;
  const at = (c, upper) => {
    const t = 5 * thickness * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c ** 3 - 0.1036 * c ** 4);
    const yc = -camber * 4 * c * (1 - c);
    const zz = (yc + (upper ? t : -t)) * chord;
    const xx = -c * chord;
    return [le + xx * Math.cos(inc), z + zz - xx * Math.sin(inc)];
  };
  for (let i = 0; i < half; i++) out.push(at((1 - Math.cos((i / half) * Math.PI)) / 2, false));
  for (let i = 0; i < half; i++) out.push(at((1 - Math.cos(((half - i) / half) * Math.PI)) / 2, true));
  return out;
}

// Counter-clockwise in its own plane, as the loft builder expects.
export function ccw(poly) {
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x0, y0] = poly[i];
    const [x1, y1] = poly[(i + 1) % poly.length];
    area += x0 * y1 - x1 * y0;
  }
  return area < 0 ? [...poly].reverse() : poly;
}

// A flat plate (endplate) with a curved top edge: bottom from front to rear, up the rear edge, along `top`
// (sampled from rear to front), down the front edge. Lofted through its thickness along y.
export function plate({ front, rear, zb, top, rearTop, frontTop, steps = 18 }) {
  const out = [[front, zb], [rear, zb], [rear, rearTop]];
  for (let i = 1; i < steps; i++) {
    const x = rear + ((front - rear) * i) / steps;
    out.push([x, top(x)]);
  }
  out.push([front, frontTop]);
  return roundPoly(ccw(out));
}

// ---------- measured outlines ----------
// Catmull-Rom through control points, `per` samples a segment, the ends included.
function spline(ctrl, per) {
  const out = [];
  const P = (i) => ctrl[Math.max(0, Math.min(ctrl.length - 1, i))];
  for (let i = 0; i < ctrl.length - 1; i++)
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
  out.push(ctrl[ctrl.length - 1]);
  return out;
}

// Monocoque and nose, one surface: half-width, underside and top along x.
export const TUB = {
  a: curve([[-40, 31], [0, 32], [45, 32.5], [66, 31], [80, 28.5], [94, 25.5], [106, 24], [130, 22], [156, 20], [186, 17.3], [202, 15.6], [220, 14], [250, 12.3], [280, 10.4], [292, 10], [299, 9.6], [303, 8.6], [305, 6.8], [306.3, 4]]),
  zb: curve([[-40, 6], [58, 6], [70, 12], [82, 22], [95, 29.5], [110, 32], [130, 31], [160, 28.5], [200, 26], [250, 22.5], [285, 18.5], [300, 17.2], [304, 17.8], [306.3, 20]]),
  zt: curve([[-40, 70], [-12, 73], [4, 76.5], [10, 77], [18, 73.5], [30, 68], [42, 66], [62, 65.8], [80, 67.6], [95, 68.4], [106, 67.9], [130, 67], [160, 65.6], [182, 63.4], [210, 57.4], [236, 51], [247, 47.7], [258, 44], [269, 40.7], [280, 37.2], [291, 32.8], [299, 28.8], [303.5, 26], [306.3, 23]]),
};
// The body's outer skin behind the inlets: the shoulder line (widest point), the seam between sidepod and engine cover,
// the foot on the floor.
export const POD = {
  front: 76,
  rear: -152,
  yo: curve([[-152, 23.6], [-140, 25.2], [-130, 27.3], [-120, 30.2], [-110, 33.7], [-100, 37.6], [-90, 41.6], [-80, 46], [-70, 51], [-60, 55.5], [-50, 60.4], [-40, 64.3], [-30, 67], [-20, 69], [-10, 70.4], [0, 71.5], [10, 72.3], [25, 72.8], [45, 72.8], [56, 71.8], [66, 69], [76, 65.5]]),
  zm: curve([[-152, 50], [-110, 49.5], [-80, 48], [-40, 47.5], [0, 48], [38, 49], [50, 51.5], [62, 55], [76, 58]]),
  ys: curve([[-152, 12], [-120, 17], [-100, 22], [-80, 28], [-60, 33.5], [-45, 36.3], [-30, 37.4], [0, 37.2], [14, 35.5], [25, 34], [45, 33], [76, 30]]),
  zs: curve([[-152, 55], [-110, 56.5], [-80, 58], [-45, 60.8], [-20, 62.2], [0, 63], [25, 64], [45, 64.8], [76, 65]]),
  yf: curve([[-152, 21], [-120, 26], [-100, 33], [-80, 40], [-60, 47], [-40, 52], [-20, 55.5], [0, 57.5], [20, 58], [40, 56], [56, 52], [76, 40]]),
  zb: curve([[-152, 45], [-130, 40], [-115, 31], [-100, 19], [-88, 11], [-70, 9.5], [46, 9.5], [54, 17], [62, 29], [70, 38.5], [76, 44]]),
  inner: curve([[-152, 11.5], [-130, 13], [-115, 14.5], [-100, 17.5], [-80, 25.6], [-60, 29.2], [-44, 32.6], [76, 32.7]]),
};
// The engine cover over the seam: its shoulder, the foot of the spine and the spine's top.
export const COVER = {
  front: 8,
  rear: -156,
  ysh: curve([[-156, 7], [-130, 8.5], [-100, 11], [-80, 14.5], [-55, 20], [-25, 25.5], [8, 28.5]]),
  zsh: curve([[-156, 56.2], [-120, 58.2], [-93, 60.4], [-67, 67.4], [-35, 73.4], [8, 78]]),
  yn: curve([[-156, 4.2], [-110, 4], [-80, 5.2], [-50, 8], [-26, 11.5], [-12, 8], [8, 8]]),
  zn: curve([[-156, 57], [-120, 61], [-93, 67], [-67, 76], [-40, 83], [-24, 84], [-14, 80], [8, 79]]),
  zt: curve([[-156, 57.6], [-139, 60.8], [-123, 65], [-101, 73.5], [-79, 83], [-57, 92], [-41, 97.6], [-26, 98.6], [-18, 90], [-10, 81.5], [8, 79.4]]),
};

// The cockpit surface at x: section and well.
const nTop = curve([[-40, 3.2], [40, 4.2], [80, 5], [160, 5.5], [250, 5], [290, 4], [306.3, 2.4]]);
const nBot = curve([[-40, 7], [70, 6], [100, 4], [200, 3.6], [306.3, 2.6]]);
const taper = curve([[-40, 0.12], [60, 0.05], [100, 0.12], [200, 0.1], [306.3, 0.04]]);
const wellW = curve([[6, 22], [40, 22.5], [50, 19], [66, 17.5], [76, 13]]);
const wellD = (x) => (TUB.zt(x) - 38) * smooth01((x - 6) / 3) * smooth01((76 - x) / 4);

// One near-side sidepod section, CCW from the foot: up the undercut, round the shoulder, over the top to the seam, down
// the inner wall. Always the same number of points.
function podOutline(x) {
  const yo = POD.yo(x), zm = POD.zm(x), ys = POD.ys(x), zs = POD.zs(x), yf = POD.yf(x), zb = POD.zb(x), yi = Math.min(POD.inner(x), ys - 0.4);
  const h = zm - zb;
  const skin = spline([[yf, zb], [yf + 0.1 * (yo - yf), zb + 0.12 * h], [yf + 0.62 * (yo - yf), zb + 0.5 * h], [yo, zm], [ys + 0.8 * (yo - ys), zm + 0.6 * (zs - zm)], [ys + 0.42 * (yo - ys), zm + 0.93 * (zs - zm)], [ys, zs]], 9);
  const wall = [];
  for (let i = 0; i <= 5; i++) wall.push([yi, zs - 0.4 + (zb + 0.1 - zs + 0.4) * (i / 5)]);
  return [...skin, ...wall];
}
// The mouth is not square to the car: the lower lip stands ahead of the upper one and the outer end sweeps back.
const lean = (x, y, z) => {
  const w = smooth01((x - 40) / 36);
  return w * (0.58 * Math.max(0, 63 - z) - 11 * (Math.max(0, y - 46) / 20) ** 2);
};
const lift3 = (x, poly) => poly.map(([y, z]) => [r3(y), r3(z), r3(lean(x, y, z))]);

// Engine cover: the outer skin from seam to seam and the same curve back 9 mm inside it, a shell.
function coverOutline(x) {
  const ys = POD.ys(x), zs = POD.zs(x);
  const half = spline([[ys, zs], [ys + 0.45 * (COVER.ysh(x) - ys), zs + 0.62 * (COVER.zsh(x) - zs)], [COVER.ysh(x), COVER.zsh(x)], [(COVER.ysh(x) + COVER.yn(x)) / 2 - 0.6, COVER.zsh(x) + 0.22 * (COVER.zn(x) - COVER.zsh(x))], [COVER.yn(x), COVER.zn(x)], [COVER.yn(x) * 0.86, COVER.zn(x) + 0.72 * (COVER.zt(x) - COVER.zn(x))], [COVER.yn(x) * 0.42, COVER.zt(x) - 0.12 * Math.min(3, COVER.zt(x) - COVER.zn(x))], [0, COVER.zt(x)]], 7);
  const outer = [...half, ...half.slice(0, -1).reverse().map(([y, z]) => [-y, z])];
  const T = 0.9;
  const inner = outer.map((p, i) => {
    const a = outer[Math.max(0, i - 1)];
    const b = outer[Math.min(outer.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const q = [p[0] - ((b[1] - a[1]) / l) * T, p[1] + ((b[0] - a[0]) / l) * T];
    return Math.sign(q[0]) === Math.sign(p[0]) || Math.abs(p[0]) < 0.01 ? q : [0, q[1]];
  });
  return { outer, poly: [...outer, ...inner.reverse()] };
}
// The skin's height or half-width where a detail stands on it.
function skinY(poly, z) {
  let best = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    const [y0, z0] = poly[i];
    const [y1, z1] = poly[i + 1];
    if ((z0 - z) * (z1 - z) <= 0 && z0 !== z1) best = Math.max(best, y0 + ((y1 - y0) * (z - z0)) / (z1 - z0));
  }
  return best;
}
function skinZ(poly, y) {
  let best = -Infinity;
  for (let i = 0; i < poly.length - 1; i++) {
    const [y0, z0] = poly[i];
    const [y1, z1] = poly[i + 1];
    if ((y0 - y) * (y1 - y) <= 0 && y0 !== y1) best = Math.max(best, z0 + ((z1 - z0) * (y - y0)) / (y1 - y0));
  }
  return best;
}

// A blade (suspension member, stay): an ellipse `chord` long along the airflow, swept from p to q.
export function blade(piece, mat, name, p, q, chord, thick, tilt = 0) {
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const d = sub(q, p);
  const L = Math.hypot(...d);
  const a = unit(d);
  const flow = [Math.cos(tilt), 0, Math.sin(tilt)];
  const v = unit(cross(a, flow));
  const u = cross(v, a);
  const ring = (k) => Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; const c = Math.cos(t); return [r3((chord / 2) * k * c), r3((thick / 2) * k * Math.sin(t) * (1 - 0.35 * -Math.min(0, c)))]; });
  return { kind: "sweep", piece, mat, name, F: { o: p, a, u, v }, caps: [mat, mat], stations: [[0, 1.12], [0.06, 1], [0.94, 1], [1, 1.12]].map(([t, k]) => ({ s: r3(L * t), poly: ring(k) })) };
}
// A thin upright wall along x: y(x), z0(x)..z1(x).
export function wall(piece, mat, name, xs, y, z0, z1, t = 0.7, extra = {}) {
  return { kind: "sweep", piece, mat, name, F: XF, caps: [mat, mat], stations: xs.map((x) => ({ s: r3(x), poly: roundPoly([[y(x) - t / 2, z0(x)], [y(x) + t / 2, z0(x)], [y(x, 1) + t / 2, z1(x)], [y(x, 1) - t / 2, z1(x)]]) })), ...extra };
}
const mirrorY = (part) => {
  const f = (p) => [p[0], -p[1], p[2]];
  if (part.kind === "sweep" && part.F.a[0] === 1) return { ...part, stations: part.stations.map((st) => ({ ...st, poly: st.poly.map(([y, z, d]) => (d === undefined ? [-y, z] : [-y, z, d])).reverse(), ...(st.paint ? { paint: [...st.paint].reverse() } : {}) })) };
  if (part.kind === "sweep") return { ...part, F: { o: f(part.F.o), a: f(part.F.a), u: f(part.F.u), v: f(part.F.v) } };
  if (part.kind === "tube") return { ...part, points: part.points.map(f) };
  if (part.kind === "box") return { ...part, min: [part.min[0], -part.max[1], part.min[2]], max: [part.max[0], -part.min[1], part.max[2]] };
  throw new Error(`mirrorY: ${part.kind}`);
};
export const both = (part) => [part, { ...mirrorY(part), piece: part.piece.replace(/N$/, "F"), name: part.name.replace(/N$/, "F").replace(/N\./, "F.") }];

export function sculpt(CAR) {
  const parts = [];

  // ---- monocoque and nose ----
  // Silver over the top of the nose and the tub back to the cockpit's middle, black (carbon) sides; the Petronas line
  // and the silver flank with the AMG name are artwork projected from the side (logos.json, livery/).
  const xs = [...range(-40, 4, 4), ...range(5, 80, 1), ...range(82.5, 290, 2.5), ...range(291, 304, 1), ...range(304.4, 306.3, 0.4)];
  parts.push({
    kind: "sweep", piece: "chassis", mat: "paintblack", name: "sculpt.tubnose", F: XF, caps: ["paintblack", "paintblack"], interior: "carbon2", paint: "paintsilver",
    stations: xs.map((x) => {
      const { poly, shade } = cockpitSection({ a: TUB.a(x), zb: TUB.zb(x), zt: TUB.zt(x), nTop: nTop(x), nBot: nBot(x), taper: taper(x) }, { w: wellW(x), d: wellD(x) });
      // The section's upper points, the same ones at every station: a line that cannot saw.
      const paint = poly.map((_, i) => (x > 78 && x < 304 && i >= 9 && i <= 39 ? 1 : 0));
      return { s: r3(x), poly: roundPoly(poly), shade, paint };
    }),
  });
  // Cooling slot for the driver in the nose's top ahead of the halo, and the raised hatch in front of it.
  parts.push({ kind: "sweep", piece: "chassis", mat: "paintsilver", name: "sculpt.hatch", F: XF, caps: ["void", "paintsilver"], stations: range(141, 159, 1.5).map((x) => { const t = smooth01((159 - x) / 14); return { s: r3(x), poly: roundPoly(superSection({ a: 3.2 + 1.8 * t, zb: TUB.zt(x) - 1.2, zt: TUB.zt(x) + 0.05 + 1.7 * t, nTop: 2.6, nBot: 6, N: 28 })) }; }) });
  // The pitot mast and the two telemetry aerials.
  parts.push({ kind: "box", piece: "chassis", mat: "carbon", name: "sculpt.pitot", min: [174, -0.25, 63], max: [175.2, 0.25, 77.5], r: 0.2 });
  for (const z of [73.2, 76.6]) parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.pitot", points: [[174.8, 0, z], [177.4, 0, z], [180.4, 0, z - 0.4]], r: 0.16 });
  for (const x of [153, 113]) parts.push({ kind: "tube", piece: "chassis", mat: "black", name: "sculpt.aerial", points: [[x, 4, TUB.zt(x) - 0.5], [x, 4, TUB.zt(x) + 3.5], [x, 4, TUB.zt(x) + 7]], r: 0.12 });
  // The two camera housings the rules put on the nose's flanks.
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.nosecam", F: YF, caps: ["carbon", "carbon"], stations: [[13, 1], [24.5, 1], [25.3, 0.8]].map(([y, k]) => ({ s: y, poly: roundPoly(ccw(rounded4(212, 46, 17 * k, 4 * k, 1.6 * k))) })) }));

  // ---- halo ----
  const ring = [[2, 25, 65], [14, 27.6, 71.5], [24, 28.6, 75.2], [36, 28.6, 79.8], [47, 26.8, 83.2], [57, 22, 85.7], [65, 14, 87.1], [69.6, 6, 87.7], [70.4, 0, 87.8]];
  for (const side of [1, -1]) {
    parts.push({ kind: "tube", piece: "chassis", mat: "paintblack", name: "sculpt.halo", points: ring.map(([x, y, z]) => [x, side * y, z]), r: 2.35 });
    // The fairing's trailing lip over the tube's top, teal on its upper face at the front.
    parts.push({ kind: "tube", piece: "chassis", mat: "paintteal", name: "sculpt.halolip", points: ring.slice(5).map(([x, y, z]) => [x - 0.6, side * y * 0.97, z + 1.6]), r: 1.1 });
    parts.push({ kind: "tube", piece: "chassis", mat: "carbon", name: "sculpt.halolip", points: ring.slice(3, 6).map(([x, y, z]) => [x - 0.6, side * y * 0.98, z + 1.7]), r: 0.9 });
  }
  // The centre strut, deep in the side view and thin from the front.
  parts.push({ kind: "shape", piece: "chassis", mat: "paintblack", name: "sculpt.halostrut", F: YF, outline: ccw([[108, 66.8], [104.5, 70.6], [98, 77], [90, 83], [81, 87.8], [73.5, 90.1], [69, 90], [68.4, 86], [73, 84.6], [80, 81.4], [86, 76], [89.5, 71], [91, 66.8]]), s0: -1.35, s1: 1.35, bevel: 1.0 });

  // ---- mirrors: housings outboard on a flat panel, a stay down to the pod's shoulder ----
  const housing = (y) => 81.5 - (y - 49) * 0.32;
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.mirrorN", F: YF, caps: ["carbon", "carbon"], stations: range(48.5, 67.5, 1.9).map((y) => { const k = y < 49 ? 0.8 : y > 67 ? 0.75 : 1; return { s: r3(y), poly: roundPoly(ccw(rounded4(housing(y) - 3, 73, 9.5 * k, 5.6 * k, 1.5 * k))) }; }) }));
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "paintteal", name: "sculpt.mirrortopN", F: YF, caps: ["paintteal", "paintteal"], stations: range(50, 66.5, 2).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(housing(y) - 3, 75.8, 8, 0.8, 0.35))) })) }));
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "chrome", name: "sculpt.mirrorglassN", F: YF, caps: ["chrome", "chrome"], stations: range(50, 66, 2).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(housing(y) - 7.8, 73, 0.4, 4.2, 0.18))) })) }));
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "paintblack", name: "sculpt.mirrorarmN", F: YF, caps: ["paintblack", "paintblack"], stations: range(23, 49, 2).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(82.6, 68.8 + (y - 23) * 0.1, 8.2, 1.3, 0.55))) })) }));
  parts.push(...both(blade("chassis", "carbon", "sculpt.mirrorstayN", [75, 57, 62.4], [77, 58.5, 70.6], 1.6, 0.5)));

  // ---- cockpit: seat, headrest, no driver ----
  parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [14, -12, 38], max: [44, 12, 41.5], r: 1.8 });
  parts.push({ kind: "shape", piece: "chassis", mat: "pad", name: "sculpt.seat", F: YF, outline: ccw([[10, 38], [18, 38], [14.5, 60], [10, 62]]), s0: -12.5, s1: 12.5, bevel: 0.9 });
  parts.push(...both({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [13, 12, 38], max: [40, 16.5, 48], r: 2 }));
  // The six-point harness's shoulder straps.
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "suede", name: "sculpt.belt", F: YF, caps: ["suede", "suede"], stations: [[4, 0], [8.6, 0]].map(([y]) => ({ s: y, poly: roundPoly(ccw([[13, 61], [16.4, 59], [20, 43.4], [38, 42.8], [38, 42.2], [19.4, 42.6], [15.6, 58.6], [13, 60.2]])) })) }));
  // The headrest: a horseshoe that follows the cockpit's rim.
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.headrest", F: XF, caps: ["carbon", "carbon"], stations: range(11, 45, 2).map((x) => { const z = TUB.zt(x); return { s: r3(x), poly: roundPoly(rounded4(20, z - 4, 6, 9.4, 1.4)) }; }) }));
  parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.headrest", min: [6.5, -19, 62], max: [12.5, 19, 76], r: 2.4 });

  // ---- roll hoop and airbox ----
  // The mouth is an upright oval 160 mm wide; the box flies clear of the headrest on the hoop's two legs, so daylight
  // shows under it.
  const abA = curve([[-58, 3], [-46, 8.6], [-34, 11.4], [-24, 11.6], [-8, 9.6], [5.7, 8.2]]);
  const abB = curve([[-58, 88], [-46, 82], [-34, 77.6], [-24, 78], [-12, 81.8], [5.7, 83.6]]);
  const abT = curve([[-58, 95.4], [-46, 97.4], [-34, 98.6], [-20, 99.3], [-4, 99.2], [5.7, 97.8]]);
  const mouth = (x, k = 1) => superSection({ a: abA(x) * k, zb: 90.7 + (abB(x) - 90.7) * k, zt: 90.7 + (abT(x) - 90.7) * k, nTop: 2.3, nBot: 2.6, N: 48 });
  parts.push({ kind: "sweep", piece: "chassis", mat: "paintblack", name: "sculpt.airbox", F: XF, caps: ["paintblack", "void"], stations: [...range(-58, 5.7, 2).map((x) => ({ s: r3(x), poly: roundPoly(mouth(x)) })), { s: 6.4, poly: roundPoly(mouth(5.7, 0.95)) }, { s: 6, poly: roundPoly(mouth(5.7, 0.89)) }, { s: -3, poly: roundPoly(mouth(5.7, 0.82)) }] });
  parts.push({ kind: "tube", piece: "chassis", mat: "paintteal", name: "sculpt.airboxline", points: [...mouth(5.7, 0.985), mouth(5.7, 0.985)[0]].map(([y, z]) => [6, r3(y), r3(z)]), r: 0.28 });
  parts.push(...both({ kind: "sweep", piece: "chassis", mat: "paintblack", name: "sculpt.hoopleg", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: ["paintblack", "paintblack"], stations: [[75, 7], [79, 5.4], [84.5, 5]].map(([z, y]) => ({ s: z, poly: roundPoly(rounded4(-7, y, 9, 2.2, 0.9)) })) }));
  // The camera bar on the airbox: 240 mm wide on a short stalk.
  parts.push({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.tcamstalk", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: ["carbon", "carbon"], stations: [[98, 14], [101, 12], [105.5, 11]].map(([z, c]) => ({ s: z, poly: roundPoly(rounded4(-11, 0, c, 2.6, 1.2)) })) });
  parts.push({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.tcam", F: YF, caps: ["void", "void"], stations: [[-12, 0.9], [-11.4, 1], [11.4, 1], [12, 0.9]].map(([y, k]) => ({ s: y, poly: roundPoly(ccw(rounded4(-12, 106.8, 12.5 * k, 3.6 * k, 1.3 * k))) })) });

  // ---- engine cover, a shell from seam to seam, and its fin ----
  const cover = range(COVER.rear, COVER.front, 2);
  parts.push({ kind: "sweep", piece: "cover", mat: "paintblack", name: "sculpt.cover", F: XF, caps: ["paintblack", "paintblack"], stations: cover.map((x) => ({ s: r3(x), poly: roundPoly(coverOutline(x).poly) })) });
  const finFoot = range(-138, -42, 6).map((x) => [x, COVER.zt(x) - 1.2]);
  parts.push({ kind: "shape", piece: "cover", mat: "paintblack", name: "sculpt.fin", F: YF, outline: ccw([[-41, 98.6], [-58, 96.4], [-78, 93], [-101, 89.2], [-122, 85.8], [-131, 84.2], [-133.4, 80], [-138.6, 68], [-138.6, 60], ...finFoot]), s0: -0.45, s1: 0.45, bevel: 0.2 });

  // ---- sidepods ----
  // The skin runs forward to the lip and turns in: a real mouth 90 mm deep with the radiator behind it.
  const front = podOutline(POD.front);
  const cy = 47, cz = 55;
  const shrink = (k, dx) => ({ s: POD.front + dx, poly: front.map(([y, z]) => { const p = [cy + (y - cy) * k[0], cz + (z - cz) * k[1]]; return [r3(p[0]), r3(p[1]), r3(lean(POD.front, y, z))]; }) });
  const podStations = [...range(POD.rear, POD.front, 2).map((x) => ({ s: r3(x), poly: lift3(x, podOutline(x)) })), shrink([0.985, 0.95], 0.7), shrink([0.955, 0.86], 0.6)];
  // The duct behind the lip is its own part, so the livery projected on the skin stays out of the mouth.
  parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "sculpt.ductN", F: XF, caps: ["void", "open"], stations: [shrink([0.88, 0.7], -12), shrink([0.92, 0.76], -1.5), shrink([0.955, 0.86], 0.55)] }));
  parts.push(...both({ kind: "sweep", piece: "podN", mat: "paintblack", name: "sculpt.podN", F: XF, caps: ["paintblack", "open"], stations: podStations }));
  // The cooling louvres of the summer races, in the pods' shoulders along the seam (gallery photographs, Austria): two
  // banks of gills, each a raised lip open to the rear.
  for (const [x0, n] of [[30, 9], [-34, 6]]) for (let i = 0; i < n; i++) {
    const x = x0 - i * 4.4;
    const skin = podOutline(x);
    const y0 = POD.ys(x) + 1.6;
    const pts = range(0, 1, 1 / 6).map((t) => { const y = y0 + 9.5 * t; return [y, skinZ(skin.slice(0, 55), y)]; });
    const lip = (h) => [...pts.map(([y, z]) => [y, z - 0.3]), ...[...pts].reverse().map(([y, z], k) => [y + h * 0.35, z + 0.08 + h * Math.sin((Math.PI * (k + 0.6)) / 7.2) ** 0.5])];
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "paintblack", name: "sculpt.louvreN", F: XF, caps: ["void", "paintblack"], stations: [{ s: r3(x - 1.8), poly: roundPoly(lip(1.05)) }, { s: r3(x), poly: roundPoly(lip(0.75)) }, { s: r3(x + 1.6), poly: roundPoly(lip(0.05)) }] }));
  }

  parts.push(...suspension(), ...brakes(CAR));
  return parts;
}

// A rounded rectangle centred on (cu, cv), CCW, 20 points.
function rounded4(cu, cv, w, h, r) {
  const out = [];
  for (const [sx, sy, a0] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]])
    for (let i = 0; i < 5; i++) {
      const a = ((a0 + i * 22.5) * Math.PI) / 180;
      out.push([cu + sx * (w / 2 - r) + r * Math.cos(a), cv + sy * (h / 2 - r) + r * Math.sin(a)]);
    }
  return out;
}

// ---------- suspension ----------
// The members as the photographs show them: broad carbon blades, not rods. Front: the upper wishbone's front leg runs
// almost straight across, its rear leg drops back to the tub (anti-dive); the pushrod climbs from the upright's foot to
// the tub; the lower wishbone and the track rod share the line ahead of the axle. Rear: both wishbones' rear legs mount
// lower than the front ones (anti-lift, The Race), a pushrod, the track rod and the drive shaft in its shroud.
function suspension() {
  const f = (name, p, q, c, t, tilt) => both(blade("frontN", "carbon", `frontN.${name}`, p, q, c, t, tilt));
  const r = (name, p, q, c, t, tilt, mat = "carbon") => both(blade("rearN", mat, `rearN.${name}`, p, q, c, t, tilt));
  return [
    ...f("uwbfront", [181, 57, 51], [188, 16.6, 58], 6, 1.5, 0.05),
    ...f("uwbrear", [179, 57, 51], [147, 20, 55], 6.5, 1.5, 0.1),
    ...f("lwbfront", [189, 57.5, 24], [196, 15.4, 30.5], 6.5, 1.5),
    ...f("lwbrear", [184, 57.5, 23.5], [150, 18.6, 31], 6, 1.5),
    ...f("steer", [197, 57, 32], [200, 15, 36.5], 4.6, 1.4),
    ...f("push", [185, 55, 26], [175, 17.6, 56], 3.4, 1.5),
    ...r("uwbfront", [-153, 50, 48.5], [-126, 20, 45.5], 5.4, 1.4, 0.1),
    ...r("uwbrear", [-157, 50, 48.5], [-176, 11, 41.5], 5.4, 1.4, 0.1),
    ...r("lwbfront", [-153, 50, 24], [-124, 13, 24], 5.4, 1.4),
    ...r("lwbrear", [-158, 50, 23.5], [-178, 10, 19], 5.4, 1.4),
    ...r("toe", [-166, 50, 34], [-178, 10, 31], 3.4, 1.2),
    ...r("push", [-152, 49, 27], [-138, 12, 47], 3, 1.4),
    ...r("shaft", [-155, 50, 36], [-155, 13, 36], 8.5, 5.2),
  ];
}

// The carbon brake drums that fill the wheels' inner sides, their middle dished round the upright, with the cooling
// scoop standing at the leading edge (gallery photographs; its section estimated).
function brakes(car) {
  const parts = [];
  for (const [end, x, yc, width] of [["front", car.frontAxle, car.frontY, car.frontW], ["rear", car.rearAxle, car.rearY, car.rearW]])
    for (const [tag, side] of [["N", 1], ["F", -1]]) {
      const inner = yc - width / 2;
      const F = { o: [x, side * inner, car.tyreR], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
      parts.push({ kind: "lathe", piece: `${end}${tag}`, mat: "carbon", name: `${end}${tag}.drum`, F, profile: [[1.5, 23.2], [-0.8, 22.4], [-2.2, 20.6], [-2.6, 18], [-1.6, 15.6], [1.2, 13.8], [2.6, 12.4], [2.8, 0.2]] });
      parts.push({ kind: "lathe", piece: `${end}${tag}`, mat: "carbon2", name: `${end}${tag}.hub`, F, profile: [[2.8, 7.2], [-3.2, 6.2], [-6, 4.6], [-6.4, 0.2]] });
      const z = car.tyreR + 2;
      const mouth = (k) => rounded4(z, (inner - 5.4), 15 * k, 6.4 * k, 2.4 * k).map(([a, b]) => [side * b, a]);
      parts.push({ kind: "sweep", piece: `${end}${tag}`, mat: "carbon", name: `${end}${tag}.scoop`, F: XF, caps: ["carbon", "void"], stations: [[-4, 0.55], [3, 0.8], [9, 0.95], [15, 1], [15.5, 0.95], [15.3, 0.84], [10, 0.72]].map(([d, k]) => ({ s: x + d, poly: ccw(mouth(k)) })) });
    }
  return parts;
}

// The drawing's parts that the sculpted surfaces replace in the 3D view.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosefront|nosetip|airbox|headrest|rimpad|keel|board|tcam|tcamstalk|halo.*|bracket|mirror|mirrorpost)|pod[NF]\.(inlet|body|taper)|cover\.engine|(front|rear)[NF]\.(leg|pushrod|trackrod|balljoint|innerball|pushball|rockerball|trackball|rackball|nut|cover|brake|upright|caliper|brakeduct)|gearbox\.(tailpipe|tailtip)[NF])$/;
