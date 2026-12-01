// Sculpted bodywork for the 3D view only: smooth swept surfaces that follow the MP4-27's shapes more closely
// than the drawing's faceted prisms (the nose falling in one smooth line with no step, low sidepods without the
// 2011 car's U shape, a tight rear), after the photographs in the gallery (the 2012 Malaysian and Canadian Grands
// Prix). Same world units (10 mm) and key heights as the drawing, so brackets, rockers and pylons still meet the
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
  // rockers mount, then the nose. After photographs of the car: it falls in one smooth line from the bulkhead to
  // its tip, with no step: McLaren lowered the whole chassis instead (it.wikipedia).
  const a = curve([[CAR.tubRear, 42], [60, 42], [96, 24], [108, 21], [CAR.noseRoot, 20.5], [230, 16.5], [260, 13], [282, 10], [294, 7.5], [CAR.noseTip, 4.5]]);
  const zb = curve([[CAR.tubRear, 6], [60, 6], [94, 18], [106, 20], [CAR.noseRoot, 20.5], [230, 28], [260, 34], [285, 37.5], [CAR.noseTip, 39]]);
  const zt = curve([[CAR.tubRear, 64], [60, 64], [98, 58.5], [CAR.noseRoot, 57.5], [230, 55], [260, 52.5], [285, 50.5], [CAR.noseTip, 48.5]]);
  const nTop = curve([[CAR.tubRear, 7], [60, 7], [110, 3.4], [CAR.noseRoot, 3.2], [260, 2.8], [CAR.noseTip, 2.4]]);
  const taper = curve([[CAR.tubRear, 0], [50, 0], [96, 0.3], [CAR.noseRoot, 0.3], [260, 0.2], [CAR.noseTip, 0.1]]);
  const nBot = curve([[CAR.tubRear, 7], [100, 8], [CAR.noseRoot, 6], [240, 3], [CAR.noseTip, 2.4]]);
  // Vodafone's red along each upper edge of the nose, from the tip back past the cockpit, as in photographs.
  const pin = curve([[-14, 0.7], [60, 0.72], [140, 0.78], [220, 0.8], [CAR.noseTip, 0.75]]);
  // Cockpit opening, as in the drawing: from the headrest (x -14) to the dash (x 42), 44 wide, narrowing
  // to 28 at the front; its floor (the seat) 26 below the rim, so the seat sits deep between high sides.
  const wellD = (x) => 26 * smooth01((x + 14) / 3) * smooth01((42 - x) / 3);
  const wellW = curve([[-14, 22], [34, 22], [42, 14]]);
  const xs = [...range(CAR.tubRear, -16, 6), ...range(-15, 44, 1), ...range(45, 60, 5), ...range(62.5, 265, 2.5).slice(1), ...range(266, CAR.noseTip, 1)];
  const edges = { N: [], F: [] };
  parts.push({
    kind: "sweep",
    piece: "chassis",
    mat: "metalsilver",
    name: "sculpt.tubnose",
    F: XF,
    caps: ["metalsilver", "metalsilver"],
    interior: "carbon2",
    // Livery after photographs of the car (the logos are decals, logos.json): chrome silver, the red stripes
    // are laid on below.
    paint: "paintred",
    stations: xs.map((x) => {
      const { poly, shade } = cockpitSection({ a: a(x), zb: zb(x), zt: zt(x), nTop: nTop(x), nBot: nBot(x), taper: taper(x) }, { w: wellW(x), d: wellD(x) });
      const zc = (zb(x) + zt(x)) / 2;
      const h = (zt(x) - zb(x)) / 2;
      if (x >= -14 && x <= CAR.noseTip - 1) for (const [tag, sign] of [["N", 1], ["F", -1]]) {
        const y = sideAt(poly, zc + pin(x) * h, sign);
        if (y !== null) edges[tag].push([r3(x), r3(y + sign * 0.12), r3(zc + pin(x) * h)]);
      }
      return { s: r3(x), poly: roundPoly(poly), shade: shade.map(r3), paint: poly.map(() => 0) };
    }),
  });
  for (const tag of ["N", "F"]) parts.push({ kind: "tube", piece: "chassis", mat: "paintred", name: "sculpt.stripe", mats: null, points: edges[tag].filter((_, i) => i % 2 === 0), r: 0.9 });

  // Airbox over the roll hoop, silver, its intake a dark cap facing forward.
  const ab = curve([[-40, 16], [-30, 12], [-24, 9]]);
  const abTop = curve([[-40, 91], [-32, 94], [-24, 95.5]]);
  parts.push({ kind: "sweep", piece: "chassis", mat: "metalsilver", name: "sculpt.airbox", F: XF, caps: ["metalsilver", "void"], stations: range(-40, -24, 2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: ab(x), zb: 63.5, zt: abTop(x), nTop: 2.4, nBot: 6 })) })) });

  // Engine cover: wide where it meets the sidepods, a rounded crown over the vee, then a narrow rear (it.wikipedia:
  // the rear was made as narrow as possible); its spine runs high to the rear wing.
  const wb = curve([[-190, 8], [-160, 14], [-136, 20], [-118, 27], [-104, 36], [-95, 40], [-40, 42]]);
  const wm = curve([[-190, 7], [-160, 12], [-130, 20], [-104, 28], [-60, 30], [-40, 28]]);
  const zm = curve([[-190, 28], [-160, 34], [-130, 48], [-110, 62], [-100, 68], [-60, 69.5], [-40, 66]]);
  const ft = curve([[-190, 2.2], [-150, 3.5], [-110, 6], [-70, 9], [-40, 9.5]]);
  const cz = curve([[-190, 22], [-170, 20], [-140, 14], [-110, 8], [-40, 8]]);
  // The spine stays high to the rear wing, a long fin-like crest (after photographs of the car).
  const ct = curve([[-190, 50], [-160, 62], [-130, 71], [-110, 76], [-100, 79], [-70, 84], [-50, 89], [-40, 91]]);
  parts.push({
    kind: "sweep",
    piece: "cover",
    mat: "metalsilver",
    name: "sculpt.cover",
    F: XF,
    caps: ["metalsilver", "void"],
    stations: range(-190, -40, 2.5).map((x) => ({ s: r3(x), poly: roundPoly(coverSection({ wb: wb(x), zb: cz(x), wm: wm(x), zm: zm(x), ft: ft(x), zt: ct(x) })) })),
  });

  // Sidepods: low, without the 2011 car's U shape, a dark radiator mouth at the front, a steep taper behind; the
  // red Vodafone field over the middle of each side, as in photographs of the car.
  const yo = curve([[-100, 42.5], [-84, 46], [-56, 55], [-30, 63], [-10, 68], [16, 70], [36, 68], [CAR.podFront, 63.5]]);
  // The tops stand high at the inlet, nearly level with the cockpit's rim (about 530 mm, measured on the side
  // photographs against the 660 mm wheels), then fall steeply over the rear half to the low coke-bottle tail.
  const pt = curve([[-100, 22], [-80, 28], [-50, 36], [-20, 45], [10, 51], [36, 53], [CAR.podFront, 52]]);
  // The red field's top edge: just under the shoulder at the inlet, falling to a point low down about level with
  // the rear of the engine cover's hump (x -80), as in the side photographs.
  const redTop = curve([[-82, 8.5], [-70, 13], [-50, 21], [-20, 33], [10, 43], [30, 46], [44, 45]]);
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    const stations = range(-100, CAR.podFront, 2).map((x) => {
      let poly = podSection({ inner: 42, yo: yo(x), zb: CAR.floorZ, zt: pt(x) });
      // The red field: from just behind the inlet back toward the rear wheel, tapering to a point (photographs).
      const top = redTop(x);
      const banded = paintBands(poly, ([, z]) => z, [8, top], ([y, z]) => x > -82 && x < 44 && y > 43 && z > 8 && z < top, 8);
      poly = banded.poly;
      let paint = banded.paint;
      if (side < 0) (poly = poly.map(([y, z]) => [-y, z]).reverse()), (paint = paint.reverse());
      return { s: r3(x), poly: roundPoly(poly), paint };
    });
    parts.push({ kind: "sweep", piece, mat: "metalsilver", name: `sculpt.${piece}`, F: XF, caps: ["metalsilver", "void"], paint: "paintred", stations });
  }

  // The wings are in aero3d.mjs.

  // Barge boards: carbon plates behind the front wheels, low at the front and rising toward the sidepod mouth.
  // After the photographs: a tall vertical vane standing just ahead of each sidepod's mouth, nearly as high as
  // the pod's top at its rear edge, falling lower toward the front wheels.
  const bbY = curve([[56, 64], [66, 62.5], [76, 61], [88, 59]]);
  const bbH = curve([[56, 46], [62, 47], [70, 44], [76, 34], [82, 22], [88, 16]]);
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
  // Rear-view mirrors: aero housings on curved stalks (the drawing keeps its boxes).
  parts.push(...mirrors("metalsilver"));
  return parts;
}

// Parts of the drawing that the sculpted surfaces replace in the 3D view.
// The detailed engine model brings its own low tailpipes, so the 3D view leaves the drawing's out.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosetip|airbox)|pod[NF]\.(inlet|body|taper)|cover\.engine|chassis\.bargeboard|chassis\.mirror|chassis\.mirrorpost|engine\.(tailpipe|tailtip)[NF])$/;
