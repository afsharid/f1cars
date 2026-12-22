// The 2026 cars' sculpted bodywork for the 3D view: the builders the W17 was made with, driven by each car's own measured
// outlines. body2026(S) takes a car's shape (machines/<slug>/sculpt.mjs) and returns its sculpt(CAR). Nothing here is
// one car's measurement; brakes and the headrest are representative and alike on every car.
// Units 10 mm, x forward, y to the left, z up from the ground; front axle x = 185, rear axle x = -155.

export const XF = { o: [0, 0, 0], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] };
export const YF = { o: [0, 0, 0], a: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] };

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
export const r3 = (v) => Math.round(v * 1000) / 1000;
export const roundPoly = (poly) => poly.map(([u, v]) => [r3(u), r3(v)]);

// A superellipse section centred on y = 0: half-width a, from zb to zt, its own exponent above and below.
// taper (0..1) draws the sides in over the upper part of the top half, so the top is that much narrower than
// the base; below about three quarters of the height the width is untouched.
export function superSection({ a, zb, zt, nTop, nBot, taper = 0, N = 48 }) {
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
export const smooth01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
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
export function spline(ctrl, per) {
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

// The skin's height or half-width where a detail stands on it.
export function skinY(poly, z) {
  let best = 0;
  for (let i = 0; i < poly.length - 1; i++) {
    const [y0, z0] = poly[i];
    const [y1, z1] = poly[i + 1];
    if ((z0 - z) * (z1 - z) <= 0 && z0 !== z1) best = Math.max(best, y0 + ((y1 - y0) * (z - z0)) / (z1 - z0));
  }
  return best;
}
export function skinZ(poly, y) {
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
export const mirrorY = (part) => {
  const f = (p) => [p[0], -p[1], p[2]];
  if (part.kind === "sweep" && part.F.a[0] === 1) return { ...part, stations: part.stations.map((st) => ({ ...st, poly: st.poly.map(([y, z, d]) => (d === undefined ? [-y, z] : [-y, z, d])).reverse(), ...(st.paint ? { paint: [...st.paint].reverse() } : {}) })) };
  if (part.kind === "sweep") return { ...part, F: { o: f(part.F.o), a: f(part.F.a), u: f(part.F.u), v: f(part.F.v) } };
  if (part.kind === "tube") return { ...part, points: part.points.map(f) };
  if (part.kind === "box") return { ...part, min: [part.min[0], -part.max[1], part.min[2]], max: [part.max[0], -part.min[1], part.max[2]] };
  throw new Error(`mirrorY: ${part.kind}`);
};
export const both = (part) => [part, { ...mirrorY(part), piece: part.piece.replace(/N$/, "F"), name: part.name.replace(/N$/, "F").replace(/N\./, "F.") }];

// The drawing's parts that the sculpted surfaces replace in the 3D view.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosefront|nosetip|airbox|headrest|rimpad|keel|board|tcam|tcamstalk|halo.*|bracket|mirror|mirrorpost)|pod[NF]\.(inlet|body|taper)|cover\.engine|(front|rear)[NF]\.(leg|pushrod|trackrod|balljoint|innerball|pushball|rockerball|trackball|rackball|nut|cover|brake|upright|caliper|brakeduct)|gearbox\.(tailpipe|tailtip)[NF])$/;

export function body2026(S) {
  const { tub: TUB, pod: POD, cover: COVER, nTop, nBot, taper, lean } = S;
  const wellW = S.well.w;
  // How the engine cover leaves the seam: the shares of the way to its shoulder, in y and in z (a shoulder or a hollow).
  const [midY, midZ] = S.coverMid ?? [0.45, 0.62];
  const wellD = (x) => (TUB.zt(x) - S.well.floor) * smooth01((x - S.well.x0) / 3) * smooth01((S.well.x1 - x) / 4);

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
  const lift3 = (x, poly) => poly.map(([y, z]) => [r3(y), r3(z), r3(lean(x, y, z))]);

  // Engine cover: the outer skin from seam to seam and the same curve back 9 mm inside it, a shell.
  function coverOutline(x) {
    const ys = POD.ys(x), zs = POD.zs(x);
    const half = spline([[ys, zs], [ys + midY * (COVER.ysh(x) - ys), zs + midZ * (COVER.zsh(x) - zs)], [COVER.ysh(x), COVER.zsh(x)], [(COVER.ysh(x) + COVER.yn(x)) / 2 - 0.6, COVER.zsh(x) + 0.22 * (COVER.zn(x) - COVER.zsh(x))], [COVER.yn(x), COVER.zn(x)], [COVER.yn(x) * 0.86, COVER.zn(x) + 0.72 * (COVER.zt(x) - COVER.zn(x))], [COVER.yn(x) * 0.42, COVER.zt(x) - 0.12 * Math.min(3, COVER.zt(x) - COVER.zn(x))], [0, COVER.zt(x)]], 7);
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

  function sculpt(CAR) {
    const parts = [];
    const M = S.mats;

    // ---- monocoque and nose ----
    // The upper points take the livery's top colour; the rest of the scheme is artwork projected on (logos.json, livery.mjs).
    const xs = [...range(-40, 4, 4), ...range(5, 80, 1), ...range(82.5, 290, 2.5), ...range(291, S.tip - 2.3, 1), ...range(S.tip - 1.9, S.tip, 0.4)];
    parts.push({
      kind: "sweep", piece: "chassis", mat: M.body, name: "sculpt.tubnose", F: XF, caps: [M.body, M.body], interior: "carbon2", paint: M.top,
      stations: xs.map((x) => {
        const { poly, shade } = cockpitSection({ a: TUB.a(x), zb: TUB.zb(x), zt: TUB.zt(x), nTop: nTop(x), nBot: nBot(x), taper: taper(x) }, { w: wellW(x), d: wellD(x) });
        // The section's upper points, the same ones at every station: a line that cannot saw.
        const paint = poly.map((_, i) => (S.top(x, i) ? 1 : 0));
        return { s: r3(x), poly: roundPoly(poly), shade, paint };
      }),
    });
    // Cooling slot for the driver in the nose's top ahead of the halo, and the raised hatch in front of it.
    if (S.hatch) parts.push({ kind: "sweep", piece: "chassis", mat: M.top, name: "sculpt.hatch", F: XF, caps: ["void", M.top], stations: range(S.hatch[0], S.hatch[1], 1.5).map((x) => { const t = smooth01((S.hatch[1] - x) / 14); return { s: r3(x), poly: roundPoly(superSection({ a: 3.2 + 1.8 * t, zb: TUB.zt(x) - 1.2, zt: TUB.zt(x) + 0.05 + 1.7 * t, nTop: 2.6, nBot: 6, N: 28 })) }; }) });
    // The pitot mast and the two telemetry aerials.
    if (S.pitot[2]) parts.push(blade("chassis", M.halo, "sculpt.pitot", [S.pitot[0], 0, S.pitot[1]], [S.pitot[0] + S.pitot[2], 0, S.pitot[1] + 17], 4.6, 0.6), { kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.pitot", points: [[S.pitot[0] + S.pitot[2] - 1, 0, S.pitot[1] + 17], [S.pitot[0] + S.pitot[2] + 9, 0, S.pitot[1] + 15.6]], r: 0.3 });
    else parts.push({ kind: "box", piece: "chassis", mat: "carbon", name: "sculpt.pitot", min: [S.pitot[0], -0.25, S.pitot[1]], max: [S.pitot[0] + 1.2, 0.25, S.pitot[1] + 14.5], r: 0.2 });
    if (!S.pitot[2]) for (const z of [r3(S.pitot[1] + 10.2), r3(S.pitot[1] + 13.6)]) parts.push({ kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.pitot", points: [[r3(S.pitot[0] + 0.8), 0, z], [r3(S.pitot[0] + 3.4), 0, z], [r3(S.pitot[0] + 6.4), 0, z - 0.4]], r: 0.16 });
    for (const x of S.aerials) parts.push({ kind: "tube", piece: "chassis", mat: "black", name: "sculpt.aerial", points: [[x, 4, TUB.zt(x) - 0.5], [x, 4, TUB.zt(x) + 3.5], [x, 4, TUB.zt(x) + (S.aerialH ?? 7)]], r: 0.12 });
    // The two camera housings the rules put on the nose's flanks.
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.nosecam", F: YF, caps: ["carbon", "carbon"], stations: S.nosecam.y.map(([y, k]) => ({ s: y, poly: roundPoly(ccw(rounded4(S.nosecam.x, S.nosecam.z, 17 * k, 4 * k, 1.6 * k))) })) }));

    // ---- halo ----
    const ring = S.ring;
    for (const side of [1, -1]) {
      parts.push({ kind: "tube", piece: "chassis", mat: M.halo, name: "sculpt.halo", points: ring.map(([x, y, z]) => [x, side * y, z]), r: S.haloR ?? 2.35 });
      // The fairing's trailing lip over the tube's top.
      parts.push({ kind: "tube", piece: "chassis", mat: M.halolip, name: "sculpt.halolip", points: ring.slice(5).map(([x, y, z]) => [x - 0.6, side * y * 0.97, z + 1.6]), r: 1.1 });
      parts.push({ kind: "tube", piece: "chassis", mat: "carbon", name: "sculpt.halolip", points: ring.slice(3, 6).map(([x, y, z]) => [x - 0.6, side * y * 0.98, z + 1.7]), r: 0.9 });
    }
    // The centre strut, deep in the side view and thin from the front.
    parts.push({ kind: "shape", piece: "chassis", mat: M.halo, name: "sculpt.halostrut", F: YF, outline: ccw(S.strut), s0: -1.35, s1: 1.35, bevel: 1.0 });

    // ---- mirrors: housings outboard on a flat panel, a stay down to the pod's shoulder ----
    const { x: mx, z: mz, y0: m0, y1: m1, foot: mf, arm: ma } = S.mirror;
    const housing = (y) => mx - (y - m0 - 0.5) * 0.32;
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: M.mirror, name: "sculpt.mirrorN", F: YF, caps: [M.mirror, M.mirror], stations: range(m0, m1, 1.9).map((y) => { const k = y < m0 + 0.5 ? 0.8 : y > m1 - 0.5 ? 0.75 : 1; return { s: r3(y), poly: roundPoly(ccw(rounded4(housing(y) - 3, mz, 9.5 * k, 5.6 * k, 1.5 * k))) }; }) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: M.accent, name: "sculpt.mirrortopN", F: YF, caps: [M.accent, M.accent], stations: range(m0 + 1.5, m1 - 1, 2).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(housing(y) - 3, mz + 2.8, 8, 0.8, 0.35))) })) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: "chrome", name: "sculpt.mirrorglassN", F: YF, caps: ["chrome", "chrome"], stations: range(m0 + 1.5, m1 - 1.5, 2).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(housing(y) - 7.8, mz, 0.4, 4.2, 0.18))) })) }));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: M.halo, name: "sculpt.mirrorarmN", F: YF, caps: [M.halo, M.halo], stations: range(ma.y0, ma.y1, 2).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(ma.x, ma.z + (y - ma.y0) * 0.1, ma.chord, 1.3, 0.55))) })) }));
    parts.push(...both(blade("chassis", "carbon", "sculpt.mirrorstayN", mf[0], mf[1], 1.6, 0.5)));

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
    // The mouth is an upright oval; the box flies clear of the headrest on the hoop's two legs, so daylight
    // shows under it.
    const { a: abA, b: abB, t: abT, front: ax, zc: az } = S.airbox;
    const mouth = (x, k = 1) => superSection({ a: abA(x) * k, zb: az + (abB(x) - az) * k, zt: az + (abT(x) - az) * k, nTop: 2.3, nBot: 2.6, N: 48 }).map(([y, z]) => (S.airbox.wedge ? [y * (1 + (S.airbox.wedge * (z - az)) / (abT(x) - az)), z] : [y, z]));
    const skin = [...range(S.airbox.rear, ax, 2).map((x) => ({ s: r3(x), poly: roundPoly(mouth(x)) })), { s: r3(ax + 0.7), poly: roundPoly(mouth(ax, 0.95)) }];
    const throat = [{ s: r3(ax + 0.3), poly: roundPoly(mouth(ax, 0.89)) }, { s: r3(ax - 8.7), poly: roundPoly(mouth(ax, 0.82)) }];
    // The duct inside the mouth has the airbox's colour or, on some cars, one of its own.
    if (M.throat) {
      parts.push({ kind: "sweep", piece: "chassis", mat: M.airbox, name: "sculpt.airbox", F: XF, caps: [M.airbox, "open"], stations: skin });
      parts.push({ kind: "sweep", piece: "chassis", mat: M.throat, name: "sculpt.throat", F: XF, caps: ["open", "void"], stations: [{ s: r3(ax + 0.68), poly: roundPoly(mouth(ax, 0.95)) }, ...throat] });
    } else parts.push({ kind: "sweep", piece: "chassis", mat: M.airbox, name: "sculpt.airbox", F: XF, caps: [M.airbox, "void"], stations: [...skin, ...throat] });
    parts.push({ kind: "tube", piece: "chassis", mat: M.lip, name: "sculpt.airboxline", points: [...mouth(ax, 0.985), mouth(ax, 0.985)[0]].map(([y, z]) => [r3(ax + 0.3), r3(y), r3(z)]), r: S.airbox.lipR ?? 0.28 });
    // `wedge` narrows the mouth towards its foot. Struts across the mouth, some cars' way of stiffening the roll hoop.
    if (S.airbox.struts) for (const side of [1, -1]) parts.push(blade("chassis", S.airbox.strutMat ?? "carbon", "sculpt.airboxstrut", [ax - 5, side * S.airbox.struts[0], abB(ax) + 0.4], [ax - 5, side * S.airbox.struts[1], abT(ax) - 0.4], 5, S.airbox.struts[2] ?? 0.7));
    parts.push(...both({ kind: "sweep", piece: "chassis", mat: M.airbox, name: "sculpt.hoopleg", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: [M.airbox, M.airbox], stations: S.airbox.legs.map(([z, y]) => ({ s: z, poly: roundPoly(rounded4(ax - 12.7, y, 9, 2.2, 0.9)) })) }));
    // The camera bar on the airbox: 240 mm wide on a short stalk.
    parts.push({ kind: "sweep", piece: "chassis", mat: "carbon", name: "sculpt.tcamstalk", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: ["carbon", "carbon"], stations: S.tcam.stalk.map(([z, c]) => ({ s: z, poly: roundPoly(rounded4(S.tcam.x + 0.5, 0, c, 2.6, 1.2)) })) });
    parts.push({ kind: "sweep", piece: "chassis", mat: M.tcam, name: "sculpt.tcam", F: YF, caps: ["void", "void"], stations: [[-12, 0.9], [-11.4, 1], [11.4, 1], [12, 0.9]].map(([y, k]) => ({ s: y, poly: roundPoly(ccw(rounded4(S.tcam.x, S.tcam.z, 12.5 * k, 3.6 * k, 1.3 * k))) })) });

    // ---- engine cover, a shell from seam to seam, and its fin ----
    const cover = range(COVER.rear, COVER.front, 2);
    parts.push({ kind: "sweep", piece: "cover", mat: M.cover, name: "sculpt.cover", F: XF, caps: [M.cover, M.coverFront ?? M.cover], stations: cover.map((x) => ({ s: r3(x), poly: roundPoly(coverOutline(x).poly) })) });
    if (S.fin) parts.push({ kind: "shape", piece: "cover", mat: M.cover, name: "sculpt.fin", F: YF, outline: ccw([...S.fin.top, ...range(S.fin.foot[0], S.fin.foot[1], 6).map((x) => [x, COVER.zt(x) - 1.2])]), s0: -0.45, s1: 0.45, bevel: 0.2 });

    // ---- sidepods ----
    // The skin runs forward to the lip and turns in: a real mouth 90 mm deep with the radiator behind it.
    const front = podOutline(POD.front);
    const [cy, cz] = S.mouth;
    const shrink = (k, dx) => ({ s: POD.front + dx, poly: front.map(([y, z]) => { const p = [cy + (y - cy) * k[0], cz + (z - cz) * k[1]]; return [r3(p[0]), r3(p[1]), r3(lean(POD.front, y, z))]; }) });
    const podStations = [...range(POD.rear, POD.front, 2).map((x) => ({ s: r3(x), poly: lift3(x, podOutline(x)) })), shrink([0.985, 0.95], 0.7), shrink([0.955, 0.86], 0.6)];
    // The duct behind the lip is its own part, so the livery projected on the skin stays out of the mouth.
    parts.push(...both({ kind: "sweep", piece: "podN", mat: "carbon2", name: "sculpt.ductN", F: XF, caps: ["void", "open"], stations: [shrink([0.88, 0.7], -12), shrink([0.92, 0.76], -1.5), shrink([0.955, 0.86], 0.55)] }));
    parts.push(...both({ kind: "sweep", piece: "podN", mat: M.pod, name: "sculpt.podN", F: XF, caps: [M.pod, "open"], stations: podStations }));
    // Cooling louvres in the pods' shoulders along the seam: banks of gills, each a raised lip open to the rear.
    for (const [x0, n] of S.louvres) for (let i = 0; i < n; i++) {
      const x = x0 - i * 4.4;
      const skin = podOutline(x);
      const y0 = POD.ys(x) + 1.6;
      const pts = range(0, 1, 1 / 6).map((t) => { const y = y0 + 9.5 * t; return [y, skinZ(skin.slice(0, 55), y)]; });
      const lip = (h) => [...pts.map(([y, z]) => [y, z - 0.3]), ...[...pts].reverse().map(([y, z], k) => [y + h * 0.35, z + 0.08 + h * Math.sin((Math.PI * (k + 0.6)) / 7.2) ** 0.5])];
      parts.push(...both({ kind: "sweep", piece: "podN", mat: M.louvre ?? M.pod, name: "sculpt.louvreN", F: XF, caps: ["void", M.louvre ?? M.pod], stations: [{ s: r3(x - 1.8), poly: roundPoly(lip(1.05)) }, { s: r3(x), poly: roundPoly(lip(0.75)) }, { s: r3(x + 1.6), poly: roundPoly(lip(0.05)) }] }));
    }

    parts.push(...suspension(S), ...brakes(CAR));
    if (S.extra) parts.push(...S.extra({ podOutline, coverOutline, lean }));
    return parts;
  }

  return { sculpt, podOutline, coverOutline };
}

// The strut widens into the halo's ring under a pair of fillets, where a car's title mark sits.
export function haloFlare(mat) {
  const fillet = Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * (Math.PI / 2); return [1.4 + 8 * (1 - Math.cos(t)), 9 - 8 * Math.sin(t)]; });
  const outline = [...fillet, [9.4, -1.6], [-9.4, -1.6], ...[...fillet].reverse().map(([y, d]) => [-y, d])].map((p) => p.map(r3));
  return { kind: "shape", piece: "chassis", mat, name: "sculpt.haloflare", F: { o: [82.6, 0, 90.6], a: [0.72, 0, 0.694], u: [0, 1, 0], v: [0.694, 0, -0.72] }, outline, s0: -0.9, s1: 1.7, bevel: 0.5 };
}
// The padding beside the driver's head fills the cockpit's sides, its front faces flat.
export function headPads(top) {
  const [y0, y1, z0, z1] = [12.4, 21.6, 60, top];
  const [cy, cz, r] = [(y0 + y1) / 2, (z0 + z1) / 2, 1.6];
  const at = (k) => { const [w, h] = [((y1 - y0) / 2) * k, ((z1 - z0) / 2) * k]; return [[-1, -1, 180], [1, -1, 270], [1, 1, 0], [-1, 1, 90]].flatMap(([a, b, d]) => [0, 30, 60, 90].map((e) => { const t = ((d + e) * Math.PI) / 180; return [r3(cy + a * (w - r) + r * Math.cos(t)), r3(cz + b * (h - r) + r * Math.sin(t))]; })); };
  return both({ kind: "sweep", piece: "chassis", mat: "pad", name: "sculpt.headpadN", F: XF, caps: ["pad", "pad"], stations: [[12, 0.94], [14, 1], [38, 1], [43, 0.97], [45.6, 0.86]].map(([x, k]) => ({ s: x, poly: at(k) })) });
}

// A rounded rectangle centred on (cu, cv), CCW, 20 points.
export function rounded4(cu, cv, w, h, r) {
  const out = [];
  for (const [sx, sy, a0] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]])
    for (let i = 0; i < 5; i++) {
      const a = ((a0 + i * 22.5) * Math.PI) / 180;
      out.push([cu + sx * (w / 2 - r) + r * Math.cos(a), cv + sy * (h / 2 - r) + r * Math.sin(a)]);
    }
  return out;
}

// ---------- suspension ----------
// The members are broad carbon blades, not rods: [name, outer end, inner end, chord, thickness, tilt], per car.
function suspension(S) {
  const run = (end) => S.members[end].flatMap(([name, p, q, c, t, tilt]) => both(blade(`${end}N`, "carbon", `${end}N.${name}`, p, q, c, t, tilt)));
  return [...run("front"), ...run("rear")];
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
