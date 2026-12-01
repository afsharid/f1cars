// Sculpted bodywork for the 3D view only: smooth swept surfaces that follow the SF71H's shapes more closely
// than the drawing's faceted prisms (the nose falling steeply to its low tip, high, set-back sidepod mouths behind the
// side-impact fairing and the barge boards, the narrow coke-bottle rear), after the photographs in the gallery
// (the 2018 tests and races, and the car at the Museo Ferrari).
// Same world units (10 mm) and key heights as the drawing, so brackets, rockers and pylons still meet the
// surfaces. Each sweep is a list of stations; every station is a closed polygon of N points.

import { paintBands } from "../../scripts/lib/livery.mjs";
import { mirrors } from "../../scripts/lib/mirrors.mjs";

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

// Engine cover section, after photographs of the car: a wide lower body over the V10's banks up to a
// shoulder, then a narrow blade-like crest rising to the spine. CCW from the bottom right.
function coverSection({ wb, zb, wm, zm, ft, zt, N = 56 }) {
  const out = [];
  const wall = 8;
  const shoulder = 10;
  const crest = N - 2 * (wall + shoulder);
  for (let i = 0; i < wall; i++) {
    const t = i / wall;
    out.push([wb + (wm - wb) * t, zb + (zm - zb) * t]);
  }
  // Shoulder: rounds in from the lower body to the crest's foot.
  const zf = zm + Math.min(6, (zt - zm) * 0.3);
  for (let i = 0; i < shoulder; i++) {
    const t = (i / shoulder) * (Math.PI / 2);
    out.push([ft + (wm - ft) * Math.cos(t), zm + (zf - zm) * Math.sin(t)]);
  }
  for (let i = 0; i < crest; i++) {
    const t = (i / (crest - 1)) * Math.PI;
    const c = Math.cos(t);
    const s = Math.sin(t);
    out.push([ft * Math.sign(c) * Math.abs(c) ** (2 / 3), zf + (zt - zf) * s ** (2 / 6)]);
  }
  for (let i = 0; i < shoulder; i++) {
    const t = Math.PI / 2 - (i / shoulder) * (Math.PI / 2);
    out.push([-(ft + (wm - ft) * Math.cos(t)), zm + (zf - zm) * Math.sin(t)]);
  }
  for (let i = 0; i < wall; i++) {
    const t = i / wall;
    out.push([-(wm + (wb - wm) * t), zm + (zb - zm) * t]);
  }
  return out;
}

// Sidepod section (near side): flat inner wall, an undercut sweeping out from the floor to the widest point,
// a rounded top-outer shoulder, a flat top back to the inner wall. CCW in (y, z).
function podSection({ inner, yo, zb, zt, N = 48 }) {
  const yu = inner + 0.5 * (yo - inner);
  const zm = zb + 0.55 * (zt - zb);
  const out = [[inner, zb]];
  const under = 10;
  const shoulder = 22;
  const top = 6;
  for (let i = 0; i < under; i++) {
    const t = i / under;
    out.push([yu + (yo - yu) * (1 - (1 - t) ** 2), zb + (zm - zb) * t ** 1.6]);
  }
  const rw = (yo - inner) * 0.55;
  const rh = zt - zm;
  for (let i = 0; i <= shoulder; i++) {
    const t = (i / shoulder) * (Math.PI / 2);
    out.push([yo - rw + rw * Math.cos(t) ** (2 / 2.4), zm + rh * Math.sin(t) ** (2 / 2.4)]);
  }
  const topStart = out[out.length - 1][0];
  for (let i = 1; i <= top; i++) out.push([topStart + (inner - topStart) * (i / top), zt]);
  const wall = N - out.length;
  for (let i = 1; i <= wall; i++) out.push([inner, zt + (zb - zt) * (i / (wall + 1))]);
  return out;
}

// Where a closed section crosses height z on one side (sign 1: y > 0): the outermost crossing, or null.
function sideAt(poly, z, sign) {
  let best = null;
  for (let i = 0; i < poly.length; i++) {
    const [y0, z0] = poly[i];
    const [y1, z1] = poly[(i + 1) % poly.length];
    if ((z0 - z) * (z1 - z) > 0 || z0 === z1) continue;
    const y = y0 + ((y1 - y0) * (z - z0)) / (z1 - z0);
    if (sign * y > 0 && (best === null || sign * y > sign * best)) best = y;
  }
  return best;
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

// A thin flat plate standing on the floor at an angle to the car's axis: `outline` in (u, z), u measured along
// the plate forward from (x, y), the plate turned `deg` degrees (positive: its front toward the car's centre on
// the near side), mirrored for the far side; `holes` are slots cut through it.
function vanePlate({ name, mat = "carbon", side, x, y, deg, outline, holes = [], t = 0.5 }) {
  const a = (-side * deg * Math.PI) / 180;
  const F = { o: [x, side * y, 0], a: [-Math.sin(a), Math.cos(a), 0], u: [Math.cos(a), Math.sin(a), 0], v: [0, 0, 1] };
  return { kind: "shape", piece: "chassis", mat, name, F, outline: roundPoly(ccw(outline)), holes: holes.map((h) => roundPoly(ccw(h).reverse())), s0: -t / 2, s1: t / 2, bevel: 0.12 };
}
// The outline of a plate from u = 0 (rear) to `len` (front), its foot on the floor at `zb`, its top following
// `top` (points [u, z]); `teeth` cuts open-bottomed slots into its lower edge, from u0 to u1 every `pitch`.
function plateOutline(len, zb, top, teeth = null) {
  const out = [[0, zb]];
  if (teeth) for (let u = teeth.u0; u + teeth.w <= teeth.u1; u += teeth.pitch) out.push([u, zb], [u, zb + teeth.h], [u + teeth.w, zb + teeth.h], [u + teeth.w, zb]);
  out.push([len, zb]);
  const tf = curve(top);
  for (const u of range(len, 0, 1.5)) out.push([u, tf(u)]);
  return out;
}
// A slanted slot through a plate: a thin parallelogram from (u0, z0) to (u1, z1), `w` high.
const slotHole = (u0, z0, u1, z1, w) => [[u0, z0], [u1, z1], [u1, z1 + w], [u0, z0 + w]];

// The 2017-21 barge boards, as thin plates (the drawing's own board is a single prism). The main board behind
// the front wheel: a plate from x 114 to x 52 on the floor, toed out toward the sidepod, its lower edge a row of
// fingers and its face cut by three slanted slots. Ahead of it, on the floor's leading edge, three upright turning
// vanes in a staggered row, each turned outward to carry the front tyre's wake away from the floor. Outboard, the
// low outer board along the floor's edge, slotted. Positions and sizes after photographs of the 2017-21 cars.
function bargeBoards(CAR, { mainTop, mat = "carbon", extra = [] }) {
  const out = [];
  const zb = CAR.floorZ;
  const [xr, yr, xf, yf] = [52, 62.5, 114, 57.5];
  const len = Math.hypot(xf - xr, yf - yr);
  const deg = (Math.atan2(yr - yf, xf - xr) * 180) / Math.PI;
  const main = plateOutline(len, zb, mainTop, { u0: 8, u1: 52, pitch: 4, w: 1.3, h: 4.5 });
  const slots = [0, 1, 2].map((i) => slotHole(16 + i * 2, 15 + i * 5, 40 + i * 2, 13 + i * 5, 1.3));
  for (const side of [1, -1]) {
    out.push(vanePlate({ name: "sculpt.bargeboard", mat, side, x: xr, y: yr, deg, outline: main, holes: slots }));
    // The car's own further panels (each described where it is passed in).
    for (const e of extra) out.push(vanePlate({ name: "sculpt.bargeboard", side, deg, ...e, outline: plateOutline(e.len, e.zb, e.top, e.teeth) }));
    // Three turning vanes ahead of the board, each a little lower and further out than the one before.
    for (const [x, y, h] of [[104, 63.5, 16], [100, 67, 14], [96, 70.5, 12]]) {
      const top = [[0, zb + h * 0.9], [2, zb + h], [5, zb + h * 0.97], [16, zb + h * 0.22]];
      out.push(vanePlate({ name: "sculpt.bargevane", mat, side, x, y, deg: 12, outline: plateOutline(16, zb, top), t: 0.35 }));
    }
    // The low outer board along the floor's edge, its face cut by a row of slanted slots.
    const outer = plateOutline(48, zb, [[0, zb + 5.5], [20, zb + 7.5], [40, zb + 7], [46, zb + 4], [48, zb + 2.5]]);
    const louvres = range(4, 36, 4.5).map((u) => slotHole(u, zb + 1.6, u + 2.6, zb + 1.6, 3.6).map(([uu, z], i) => [uu + (i >= 2 ? 1.2 : 0), z]));
    out.push(vanePlate({ name: "sculpt.bargeouter", mat, side, x: 56, y: 73, deg: -2, outline: outer, holes: louvres, t: 0.4 }));
  }
  return out;
}

export function sculpt(CAR) {
  const parts = [];

  // Monocoque and nose as one surface: cockpit section, scuttle, the vertical-sided bulkhead where the front
  // rockers mount, then the nose. After photographs of the car: under the 2014 rules it falls steeply from the
  // bulkhead (at most 525 mm above the reference plane) to a wide, low, rounded tip (at most 185 mm), just above
  // the front wing.
  // The nose's stations are set as fractions of its length (from the bulkhead to the tip).
  const NL = CAR.noseTip - CAR.noseRoot;
  const a = curve([[CAR.tubRear, 42], [60, 42], [96, 24], [108, 21], [CAR.noseRoot, 21], [CAR.noseRoot + NL * 0.333, 18.5], [CAR.noseRoot + NL * 0.654, 15.5], [CAR.noseRoot + NL * 0.897, 13], [CAR.noseTip, 10]]);
  const zb = curve([[CAR.tubRear, 6], [60, 6], [94, 18], [106, 20], [CAR.noseRoot, 20], [CAR.noseRoot + NL * 0.397, 17.5], [CAR.noseRoot + NL * 0.782, 15], [CAR.noseTip, 14.5]]);
  const zt = curve([[CAR.tubRear, 64], [60, 64], [98, CAR.bulkTop + 0.5], [CAR.noseRoot, CAR.bulkTop], [CAR.noseRoot + NL * 0.269, 48], [CAR.noseRoot + NL * 0.526, 38], [CAR.noseRoot + NL * 0.782, 28.5], [CAR.noseRoot + NL * 0.949, 24], [CAR.noseTip, CAR.tipTop]]);
  const nTop = curve([[CAR.tubRear, 7], [60, 7], [110, 3.4], [CAR.noseRoot, 3.2], [CAR.noseRoot + NL * 0.590, 2.8], [CAR.noseTip, 2.6]]);
  const taper = curve([[CAR.tubRear, 0], [50, 0], [96, 0.3], [CAR.noseRoot, 0.3], [CAR.noseRoot + NL * 0.590, 0.15], [CAR.noseTip, 0.05]]);
  const nBot = curve([[CAR.tubRear, 7], [100, 8], [CAR.noseRoot, 6], [CAR.noseRoot + NL * 0.590, 4], [CAR.noseTip, 3]]);
  // The line along each upper flank that the W08's teal stripe followed (unused on the all-red SF71H).
  const pin = curve([[-14, 0.45], [60, 0.4], [140, 0.25], [CAR.noseRoot + NL * 0.333, 0.1], [CAR.noseRoot + NL * 0.846, 0]]);
  // Cockpit opening, as in the drawing: from the headrest (x -14) to the dash (x 42), 44 wide, narrowing
  // to 28 at the front; its floor (the seat) 26 below the rim, so the seat sits deep between high sides.
  const wellD = (x) => 26 * smooth01((x + 14) / 3) * smooth01((42 - x) / 3);
  const wellW = curve([[-14, 22], [34, 22], [42, 14]]);
  const xs = [...range(CAR.tubRear, -16, 6), ...range(-15, 44, 1), ...range(45, 60, 5), ...range(62.5, CAR.noseTip - 12, 2.5).slice(1), ...range(CAR.noseTip - 11, CAR.noseTip, 1)];
  const edges = { N: [], F: [] };
  parts.push({
    kind: "sweep",
    piece: "chassis",
    mat: "red",
    name: "sculpt.tubnose",
    F: XF,
    caps: ["red", "red"],
    interior: "carbon2",
    // Livery after photographs of the car (the logos are decals, logos.json): red, black below a line low on
    // the flanks.
    paint: "paintblack",
    stations: xs.map((x) => {
      const { poly, shade } = cockpitSection({ a: a(x), zb: zb(x), zt: zt(x), nTop: nTop(x), nBot: nBot(x), taper: taper(x) }, { w: wellW(x), d: wellD(x) });
      const zc = (zb(x) + zt(x)) / 2;
      const h = (zt(x) - zb(x)) / 2;
      if (x >= -14 && x <= CAR.noseRoot + NL * 0.846) for (const [tag, sign] of [["N", 1], ["F", -1]]) {
        const y = sideAt(poly, zc + pin(x) * h, sign);
        if (y !== null) edges[tag].push([r3(x), r3(y + sign * 0.15), r3(zc + pin(x) * h)]);
      }
      const line = zc - 0.55 * h;
      const banded = paintBands(poly, ([, z]) => z, [line], ([, z]) => z < line, 4, [shade]);
      return { s: r3(x), poly: roundPoly(banded.poly), shade: banded.carried[0].map(r3), paint: banded.paint };
    }),
  });

  // Airbox over the roll hoop, red, its intake a dark cap facing forward.
  const ab = curve([[-40, 16], [-30, 12], [-24, 9]]);
  const abTop = curve([[-40, 91], [-32, 94], [-24, 95.5]]);
  parts.push({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.airbox", F: XF, caps: ["red", "void"], stations: range(-40, -24, 2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: ab(x), zb: 63.5, zt: abTop(x), nTop: 2.4, nBot: 6 })) })) });

  // Engine cover: wide where it meets the sidepods, a rounded crown over the vee, then a narrow coke-bottle rear
  // that ends in an opening around the tailpipe, under the rear wing.
  const X0 = -172;
  const wb = curve([[X0, 10], [-150, 15], [-130, 21], [-114, 28], [-102, 36], [-92, 40], [-40, 42]]);
  const wm = curve([[X0, 9], [-150, 13], [-125, 21], [-102, 28], [-60, 30], [-40, 28]]);
  const zm = curve([[X0, 38], [-150, 42], [-125, 52], [-108, 62], [-98, 68], [-60, 69.5], [-40, 66]]);
  const ft = curve([[X0, 4.5], [-140, 5], [-110, 6.5], [-70, 9], [-40, 9.5]]);
  const cz = curve([[X0, 26], [-150, 22], [-130, 15], [-110, 8], [-40, 8]]);
  const ct = curve([[X0, 58], [-150, 64], [-125, 71], [-105, 77], [-80, 82], [-55, 88], [-40, 91]]);
  parts.push({
    kind: "sweep",
    piece: "cover",
    mat: "red",
    name: "sculpt.cover",
    F: XF,
    caps: ["void", "void"],
    // A white stripe along the crest behind the airbox, as in photographs of the car (the tricolour edge is left out).
    paint: "paintwhite",
    stations: range(X0, -40, 2.5).map((x) => {
      const poly = coverSection({ wb: wb(x), zb: cz(x), wm: wm(x), zm: zm(x), ft: ft(x), zt: ct(x) });
      const level = ct(x) - 4;
      const banded = paintBands(poly, ([, z]) => z, [level], ([, z]) => x < -76 && z > level, 8);
      return { s: r3(x), poly: roundPoly(banded.poly), paint: banded.paint };
    }),
  });

  // Sidepods: low and tightly undercut, a dark radiator mouth at the front, a steep coke-bottle taper behind.
  // After photographs of the car: high at the front beside the cockpit, falling steeply toward the gearbox.
  const yo = curve([[-100, 42.5], [-84, 45.5], [-56, 53], [-30, 60], [-10, 65], [16, 67.5], [36, 66], [CAR.podFront, 62]]);
  const pt = curve([[-100, 20], [-80, 28], [-50, 40], [-14, 51], [10, 55], [36, 56], [CAR.podFront, 54]]);
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    const stations = range(-100, CAR.podFront, 2).map((x) => {
      let poly = podSection({ inner: 42, yo: yo(x), zb: CAR.floorZ, zt: pt(x) });
      // Red, with a black band low along the floor (as in photographs of the car).
      const level = CAR.floorZ + 11;
      const banded = paintBands(poly, ([, z]) => z, [level], ([y, z]) => y > 43 && z < level, 4);
      poly = banded.poly;
      let paint = banded.paint;
      if (side < 0) (poly = poly.map(([y, z]) => [-y, z]).reverse()), (paint = paint.reverse());
      return { s: r3(x), poly: roundPoly(poly), paint };
    });
    parts.push({ kind: "sweep", piece, mat: "red", name: `sculpt.${piece}`, F: XF, caps: ["red", "void"], paint: "paintblack", stations });
  }

  // The wings are in aero3d.mjs.

  // Barge boards, freed by the 2017 rules (their leading edge brought forward): after photographs of the car, a
  // low slotted main board behind each front wheel, under the side-impact fairing, its lower edge cut into fingers;
  // three upright vanes on the floor ahead of it, and a slotted outer board low down along the floor's edge.
  // Ahead of them, right behind the front
  // wheel, the SF71H's tall red panel with its vertical slots, standing on a black slotted plate (gallery photos 0
  // and 1: red above, carbon below).
  const redFront = { mat: "red", x: 118, y: 57.2, deg: 3, len: 44, zb: 17, top: [[0, 42], [14, 46.5], [30, 47], [40, 44], [44, 39]], holes: [[[12, 21], [13.4, 21], [13.4, 40], [12, 40]], [[24, 21], [25.4, 21], [25.4, 41], [24, 41]]] };
  const blackFront = { mat: "carbon", x: 117, y: 57.4, deg: 3, len: 42, zb: CAR.floorZ, top: [[0, 18], [42, 18]], teeth: { u0: 4, u1: 40, pitch: 4, w: 1.2, h: 5 }, t: 0.4 };
  parts.push(...bargeBoards(CAR, { mainTop: [[0, 21], [10, 21.5], [30, 21], [46, 19.5], [56, 17], [62, 16]], extra: [redFront, blackFront] }));
  for (const side of [1, -1]) {
    // The fairing over the side-impact structure, standing ahead of the set-back sidepod mouth: a long box from the
    // mouth almost to the barge boards' front panel, about 500 mm long and 270 mm tall, its top level with the
    // pod's (measured on the side photographs in the gallery, 0 and 1, against the wheelbase; the barge boards run
    // under it).
    parts.push({ kind: "box", piece: side > 0 ? "podN" : "podF", mat: "red", name: "sculpt.sidewing", min: [47, side > 0 ? 40 : -65, 21], max: [100, side > 0 ? 65 : -40, 48], r: 2 });
  }

  // No shark fin or T-wing: the 2018 rules banned both.

  // The driver's seat in the cockpit well (floor at z 38), no driver: a moulded shell with a cushion, a back
  // leaning towards the headrest and a bolster along each side.
  parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [-12.5, -12, 38], max: [13, 12, 41.5], r: 1.8 });
  parts.push({ kind: "shape", piece: "chassis", mat: "pad", name: "sculpt.seat", F: YF, outline: ccw([[-13.8, 38], [-7.5, 38], [-10.5, 59], [-13.8, 61]]), s0: -12.5, s1: 12.5, bevel: 0.9 });
  for (const side of [1, -1]) parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [-13, side > 0 ? 12 : -16.5, 38], max: [11, side > 0 ? 16.5 : -12, 47], r: 2 });
  // Rear-view mirrors: aero housings on curved stalks (the drawing keeps its boxes).
  parts.push(...mirrors("red"));
  return parts;
}

// Parts of the drawing that the sculpted surfaces replace in the 3D view (the drawing's barge boards and its side-impact fairings included).
// The car's 3D view draws its own tailpipe from the power unit's turbine, so the drawing's is left out.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosefront|nosetip|airbox)|pod[NF]\.(inlet|body|taper|sidewing)|cover\.engine|chassis\.(bargeboard|bargevane|bargeouter|bargepanel)|chassis\.mirror|chassis\.mirrorpost|engine\.(tailpipe|tailtip)[NF])$/;
