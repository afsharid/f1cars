// Sculpted bodywork for the 3D view only: smooth swept surfaces that follow the SF16-H's shapes more closely than the
// drawing's faceted prisms (the short, blunt nose, undercut sidepods, the narrow coke-bottle rear),
// after the photographs in the gallery (2016 races).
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

export function sculpt(CAR) {
  const parts = [];

  // Monocoque and nose as one surface: cockpit section, scuttle, the vertical-sided bulkhead where the front
  // rockers mount, then the nose. After photographs of the car: under the 2014 rules it falls steeply from the
  // bulkhead (at most 525 mm above the reference plane) to a wide, low, rounded tip (at most 185 mm), just above
  // the front wing.
  // The SF16-H's nose is short and blunt (photographs of the car): it narrows only gently from the bulkhead and ends
  // in a rounded tip some 150 mm wide, well behind the front wing's leading edge.
  const L = CAR.noseTip - CAR.noseRoot;
  const a = curve([[CAR.tubRear, 42], [60, 42], [96, 24], [108, 21], [CAR.noseRoot, 21], [CAR.noseRoot + 0.3 * L, 17.5], [CAR.noseRoot + 0.6 * L, 13], [CAR.noseRoot + 0.85 * L, 9.5], [CAR.noseTip - 3, 8.2], [CAR.noseTip, 6.5]]);
  const zb = curve([[CAR.tubRear, 6], [60, 6], [94, 18], [106, 20], [CAR.noseRoot, 20], [CAR.noseRoot + 0.4 * L, 17], [CAR.noseRoot + 0.75 * L, 15], [CAR.noseTip, 14.6]]);
  const zt = curve([[CAR.tubRear, 64], [60, 64], [98, CAR.bulkTop + 0.5], [CAR.noseRoot, CAR.bulkTop], [CAR.noseRoot + 0.25 * L, 47], [CAR.noseRoot + 0.5 * L, 37], [CAR.noseRoot + 0.75 * L, 28], [CAR.noseRoot + 0.92 * L, 24], [CAR.noseTip, CAR.tipTop - 0.5]]);
  const nTop = curve([[CAR.tubRear, 7], [60, 7], [110, 3.4], [CAR.noseRoot, 3.2], [CAR.noseRoot + 0.6 * L, 2.8], [CAR.noseTip, 2.6]]);
  const taper = curve([[CAR.tubRear, 0], [50, 0], [96, 0.3], [CAR.noseRoot, 0.3], [CAR.noseRoot + 0.6 * L, 0.15], [CAR.noseTip, 0.05]]);
  const nBot = curve([[CAR.tubRear, 7], [100, 8], [CAR.noseRoot, 6], [CAR.noseRoot + 0.6 * L, 4], [CAR.noseTip, 3]]);
  // (The Martini stripes of the FW36 are not used here.)
  const pin = curve([[-14, 0.5], [60, 0.45], [140, 0.3], [CAR.noseRoot + 40, 0.1], [CAR.noseTip - 4, -0.1]]);
  // Cockpit opening, as in the drawing: from the headrest (x -14) to the dash (x 42), 44 wide, narrowing
  // to 28 at the front; its floor (the seat) 26 below the rim, so the seat sits deep between high sides.
  const wellD = (x) => 26 * smooth01((x + 14) / 3) * smooth01((42 - x) / 3);
  const wellW = curve([[-14, 22], [34, 22], [42, 14]]);
  const xs = [...range(CAR.tubRear, -16, 6), ...range(-15, 44, 1), ...range(45, 60, 5), ...range(62.5, CAR.noseTip - 12, 2.5).slice(1), ...range(CAR.noseTip - 11, CAR.noseTip, 1)];
  const edges = { N0: [], N1: [], N2: [], F0: [], F1: [], F2: [] };
  parts.push({
    kind: "sweep",
    piece: "chassis",
    mat: "paintred",
    name: "sculpt.tubnose",
    F: XF,
    caps: ["paintred", "paintred"],
    interior: "carbon2",
    // Livery after photographs of the car (the logos are decals, logos.json): Ferrari red, black below a line low on
    // the flanks.
    paint: "paintblack",
    stations: xs.map((x) => {
      const { poly, shade } = cockpitSection({ a: a(x), zb: zb(x), zt: zt(x), nTop: nTop(x), nBot: nBot(x), taper: taper(x) }, { w: wellW(x), d: wellD(x) });
      const zc = (zb(x) + zt(x)) / 2;
      const h = (zt(x) - zb(x)) / 2;
      if (x >= -14 && x <= CAR.noseTip - 4) for (const [tag, sign] of [["N", 1], ["F", -1]]) for (const [k, dz] of [[0, 0], [1, -2.5], [2, -5]]) {
        const z = zc + pin(x) * h + dz * Math.min(1, h / 12);
        const y = sideAt(poly, z, sign);
        if (y !== null) edges[tag + k].push([r3(x), r3(y + sign * 0.15), r3(z)]);
      }
      const line = zc - 0.55 * h;
      const banded = paintBands(poly, ([, z]) => z, [line], ([, z]) => z < line, 4, [shade]);
      return { s: r3(x), poly: roundPoly(banded.poly), shade: banded.carried[0].map(r3), paint: banded.paint };
    }),
  });

  // Airbox over the roll hoop, white (with the Italian colours, as on the car), its intake a dark cap facing forward.
  const ab = curve([[-40, 16], [-30, 12], [-24, 9]]);
  const abTop = curve([[-40, 91], [-32, 94], [-24, 95.5]]);
  parts.push({ kind: "sweep", piece: "chassis", mat: "paintwhite", name: "sculpt.airbox", F: XF, caps: ["paintwhite", "void"], stations: range(-40, -24, 2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: ab(x), zb: 63.5, zt: abTop(x), nTop: 2.4, nBot: 6 })) })) });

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
    mat: "paintred",
    name: "sculpt.cover",
    F: XF,
    caps: ["void", "void"],
    // White over the crest from the airbox back to about 700 mm ahead of the rear axle, its lower edge rising to a
    // point at the rear; red behind (after the side photograph of the car, the 2016 British Grand Prix).
    paint: "paintwhite",
    stations: range(X0, -40, 2.5).map((x) => {
      const poly = coverSection({ wb: wb(x), zb: cz(x), wm: wm(x), zm: zm(x), ft: ft(x), zt: ct(x) });
      const t = Math.min(1, Math.max(0, (-40 - x) / 50));
      const level = zm(x) - 4 + (ct(x) - 2 - (zm(x) - 4)) * t ** 1.4;
      const banded = paintBands(poly, ([, z]) => z, [level], ([, z]) => x > -90 && z > level, 8);
      return { s: r3(x), poly: roundPoly(banded.poly), paint: banded.paint };
    }),
  });

  // Sidepods: low and tightly undercut, a dark radiator mouth at the front, a steep coke-bottle taper behind.
  const yo = curve([[-100, 42.5], [-84, 46], [-56, 55], [-30, 63], [-10, 68], [16, 70], [36, 68], [CAR.podFront, 63.5]]);
  // The tops stand high at the inlet, nearly level with the cockpit's rim (about 530 mm on the photographs, against
  // the 660 mm wheels), then fall steeply over the rear half to the low coke-bottle tail.
  const pt = curve([[-100, 22], [-80, 28], [-50, 36], [-20, 45], [10, 51], [36, 53], [CAR.podFront, 52]]);
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    const stations = range(-100, CAR.podFront, 2).map((x) => {
      let poly = podSection({ inner: 42, yo: yo(x), zb: CAR.floorZ, zt: pt(x) });
      // Red, black low along the undercut (as in photographs of the car).
      const level = CAR.floorZ + 0.3 * (pt(x) - CAR.floorZ);
      const banded = paintBands(poly, ([, z]) => z, [level], ([y, z]) => y > 43 && z < level, 4);
      poly = banded.poly;
      let paint = banded.paint;
      if (side < 0) (poly = poly.map(([y, z]) => [-y, z]).reverse()), (paint = paint.reverse());
      return { s: r3(x), poly: roundPoly(poly), paint };
    });
    parts.push({ kind: "sweep", piece, mat: "paintred", name: `sculpt.${piece}`, F: XF, caps: ["paintred", "void"], paint: "paintblack", stations });
  }

  // The wings are in aero3d.mjs.

  // Barge boards: after the photographs, a tall vertical vane standing just ahead of each sidepod's mouth, nearly as
  // high as the pod's top at its rear edge, falling lower toward the front wheels.
  const bbY = curve([[56, 64], [66, 62.5], [76, 61], [88, 59]]);
  const bbH = curve([[56, 47], [62, 48], [70, 45], [76, 34], [82, 22], [88, 16]]);
  const bbX = range(56, 88, 2);
  for (const side of [1, -1]) {
    const section = (x, z0, z1) => roundPoly(ccw([[side * bbY(x) - 0.45, z0], [side * bbY(x) + 0.45, z0], [side * bbY(x) + 0.45, z1], [side * bbY(x) - 0.45, z1]]));
    for (let i = 0; i < bbX.length - 1; i++) {
      const [x0, x1] = [bbX[i], bbX[i + 1]];
      const z = (x) => bbH(x);
      parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "sculpt.bargeboard", F: XF, A: section(x0, CAR.floorZ, z(x0)), B: section(x1, CAR.floorZ, z(x1)), s0: r3(x0), s1: r3(x1) });
    }
  }

  // The driver's seat in the cockpit well (floor at z 38), no driver: a moulded shell with a cushion, a back
  // leaning towards the headrest and a bolster along each side.
  parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [-12.5, -12, 38], max: [13, 12, 41.5], r: 1.8 });
  parts.push({ kind: "shape", piece: "chassis", mat: "pad", name: "sculpt.seat", F: YF, outline: ccw([[-13.8, 38], [-7.5, 38], [-10.5, 59], [-13.8, 61]]), s0: -12.5, s1: 12.5, bevel: 0.9 });
  for (const side of [1, -1]) parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [-13, side > 0 ? 12 : -16.5, 38], max: [11, side > 0 ? 16.5 : -12, 47], r: 2 });
  // Rear-view mirrors: mounted out on the sidepods' tops just behind the inlets, on short stalks, as in the
  // photographs of the car (the drawing's boxes stand there too).
  parts.push(...mirrors("paintred", { y: 53, z: 61.5, foot: [39, 53, pt(39) - 0.5] }));
  return parts;
}

// Parts of the drawing that the sculpted surfaces replace in the 3D view.
// The car's 3D view draws its own tailpipe from the power unit's turbine, so the drawing's is left out.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosefront|nosetip|airbox)|pod[NF]\.(inlet|body|taper)|cover\.engine|chassis\.bargeboard|chassis\.mirror|chassis\.mirrorpost|engine\.(tailpipe|tailtip)[NF])$/;
