// Sculpted bodywork for the 3D view only: smooth swept surfaces that follow the MCL38's shapes more closely
// than the drawing's faceted prisms (the slim nose joined to the front wing, the "downwash" sidepods with the deep
// "waterslide" channel along their tops, the anthracite engine cover, the coke-bottle rear), after the photographs in
// the gallery (the 2024 races).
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

// Sidepod section of a 2022 ground-effect car (near side): the floor's top from the tub's wall out to the
// undercut, a vertical inner wall of the undercut up to the body's lower lip, the undercut sweeping out and up to
// the widest point, a rounded shoulder up to the top edge, then the top running back in to the tub. The MCL38's
// "bathtub": the top is scooped into a channel between an outer lip and the engine cover, `tubD` deep between
// `tubIn` and `tubOut`. CCW in (y, z); always N points, so the sweep can join every station to the next.
function podSection2022({ inner, yo, zb, zt, yu, zu, tubD = 0, tubIn, tubOut, N = 48 }) {
  const out = [[inner, zb], [inner + (yu - inner) * 0.5, zb], [yu, zb]];
  // The undercut's inner wall, up to the lower lip.
  for (let i = 1; i <= 3; i++) out.push([yu, zb + (zu - zb) * (i / 3)]);
  // The undercut: a concave sweep out to the widest point, a little below the shoulder.
  const zm = zb + 0.6 * (zt - zb);
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    out.push([yu + (yo - yu) * (1 - (1 - t) ** 2.2), zu + (zm - zu) * t ** 1.5]);
  }
  // The shoulder: a quarter round from the widest point to the top edge.
  const rw = (yo - inner) * 0.22;
  const rh = zt - zm;
  for (let i = 1; i <= 12; i++) {
    const t = (i / 12) * (Math.PI / 2);
    out.push([yo - rw + rw * Math.cos(t) ** (2 / 2.6), zm + rh * Math.sin(t) ** (2 / 2.6)]);
  }
  // The top: the lip, then the channel (collapsed onto the top line where tubD is 0), then in to the tub's wall.
  // The channel's points are spaced as fractions of its width, so the section stays simple however narrow the pod.
  const lipIn = Math.max(inner + 3, tubOut ?? yo - rw - 2);
  const chIn = Math.max(inner + 1, Math.min(tubIn ?? inner + 6, lipIn - 1));
  const w = lipIn - chIn;
  out.push([lipIn + 1.5, zt], [lipIn, zt]);
  const depth = Math.max(0, tubD);
  out.push([lipIn - 0.12 * w, zt - depth * 0.7], [lipIn - 0.25 * w, zt - depth], [(lipIn + chIn) / 2, zt - depth * 1.05], [chIn + 0.25 * w, zt - depth], [chIn + 0.12 * w, zt - depth * 0.6], [chIn, zt - depth * 0.2]);
  out.push([Math.max(inner + 0.5, chIn - 2), zt + 0.3], [inner, zt + 0.8]);
  // The inner wall, down to the floor.
  const wall = N - out.length;
  for (let i = 1; i <= wall; i++) out.push([inner, zt + 0.8 + (zb - zt - 0.8) * (i / (wall + 1))]);
  return out;
}

export function sculpt(CAR) {
  const parts = [];

  // Monocoque and nose as one surface: cockpit section, scuttle, the vertical-sided bulkhead where the front
  // rockers mount, then the nose. After photographs of the car: a long, slim nose falling from the bulkhead to a
  // rounded tip that sits on the front wing's second element (the 2022 rules join the wing to the nose), its
  // underside opening into a small duct at the tip.
  const NL = CAR.noseTip - CAR.noseRoot;
  const a = curve([[CAR.tubRear, 42], [60, 42], [96, 24], [108, 21], [CAR.noseRoot, 20], [CAR.noseRoot + NL * 0.333, 16], [CAR.noseRoot + NL * 0.654, 12.5], [CAR.noseRoot + NL * 0.897, 9.5], [CAR.noseTip, 6.5]]);
  const zb = curve([[CAR.tubRear, 6], [60, 6], [94, 18], [106, 20], [CAR.noseRoot, 20], [CAR.noseRoot + NL * 0.397, 17.5], [CAR.noseRoot + NL * 0.782, 14.5], [CAR.noseTip, 13.2]]);
  const zt = curve([[CAR.tubRear, 64], [60, 64], [98, CAR.bulkTop + 0.5], [CAR.noseRoot, CAR.bulkTop], [CAR.noseRoot + NL * 0.269, 46], [CAR.noseRoot + NL * 0.526, 35], [CAR.noseRoot + NL * 0.782, 26], [CAR.noseRoot + NL * 0.949, 21], [CAR.noseTip, CAR.tipTop]]);
  const nTop = curve([[CAR.tubRear, 7], [60, 7], [110, 3.4], [CAR.noseRoot, 3], [CAR.noseRoot + NL * 0.59, 2.6], [CAR.noseTip, 2.2]]);
  const taper = curve([[CAR.tubRear, 0], [50, 0], [96, 0.3], [CAR.noseRoot, 0.3], [CAR.noseRoot + NL * 0.59, 0.12], [CAR.noseTip, 0.04]]);
  const nBot = curve([[CAR.tubRear, 7], [100, 8], [CAR.noseRoot, 5], [CAR.noseRoot + NL * 0.59, 3.2], [CAR.noseTip, 2.4]]);
  // Cockpit opening, as in the drawing: from the headrest (x -14) to the dash (x 42), 44 wide, narrowing
  // to 28 at the front; its floor (the seat) 26 below the rim, so the seat sits deep between high sides.
  const wellD = (x) => 26 * smooth01((x + 14) / 3) * smooth01((42 - x) / 3);
  const wellW = curve([[-14, 22], [34, 22], [42, 14]]);
  // How far up the section (0 the underside, 1 the top) the anthracite reaches.
  const darkTo = curve([[CAR.tubRear, 0.78], [60, 0.78], [100, 0.6], [160, 0.32], [CAR.noseRoot, 0.15], [CAR.noseTip, 0.15]]);
  const xs = [...range(CAR.tubRear, -16, 6), ...range(-15, 44, 1), ...range(45, 60, 5), ...range(62.5, CAR.noseTip - 12, 2.5).slice(1), ...range(CAR.noseTip - 11, CAR.noseTip, 1)];
  parts.push({
    kind: "sweep",
    piece: "chassis",
    mat: "paintorange",
    name: "sculpt.tubnose",
    F: XF,
    caps: ["paintorange", "paintorange"],
    interior: "carbon2",
    // Livery after photographs of the car (the logos are decals, logos.json; the 2024 Austrian and Japanese Grands
    // Prix): the nose and the tub's top papaya, the tub's flanks anthracite. The line between them runs high along
    // the cockpit (only the rim, which carries on into the papaya halo, is orange; Richard Mille and DP World sit on
    // the anthracite) and falls forward over the bulkhead until only the nose's underside is dark. The line is
    // taken on the undented section (the cockpit well's dip added back), so every station crosses it exactly twice.
    paint: "matteanthracite",
    stations: xs.map((x) => {
      const { poly, shade } = cockpitSection({ a: a(x), zb: zb(x), zt: zt(x), nTop: nTop(x), nBot: nBot(x), taper: taper(x) }, { w: wellW(x), d: wellD(x) });
      const line = zb(x) + darkTo(x) * (zt(x) - zb(x));
      const lifted = new Map(poly.map((p, i) => [p, p[1] + shade[i] * wellD(x)]));
      const banded = paintBands(poly, (p) => lifted.get(p) ?? p[1], [line], ([y, z]) => z < line && !(wellD(x) > 0.01 && Math.abs(y) < wellW(x) && z > (zb(x) + zt(x)) / 2), 4, [shade]);
      return { s: r3(x), poly: roundPoly(banded.poly), shade: banded.carried[0].map(r3), paint: banded.paint };
    }),
  });

  // Airbox over the roll hoop, papaya as on the car, its intake a dark cap facing forward.
  const ab = curve([[-40, 15], [-30, 11.5], [-24, 8.5]]);
  const abTop = curve([[-40, 91], [-32, 94], [-24, 95.5]]);
  parts.push({ kind: "sweep", piece: "chassis", mat: "paintorange", name: "sculpt.airbox", F: XF, caps: ["paintorange", "void"], stations: range(-40, -24, 2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: ab(x), zb: 63.5, zt: abTop(x), nTop: 2.4, nBot: 6 })) })) });

  // Engine cover: wide where it meets the sidepods, a rounded crown over the vee, a narrow spine running back as a
  // low fin, then the coke-bottle rear that ends in an opening around the tailpipe, under the beam wing.
  const X0 = -175;
  const wb = curve([[X0, 8], [-150, 13], [-130, 20], [-114, 27], [-102, 34], [-92, 38], [-40, 42]]);
  const wm = curve([[X0, 7], [-150, 11], [-125, 19], [-102, 26], [-60, 29], [-40, 28]]);
  const zm = curve([[X0, 36], [-150, 40], [-125, 50], [-108, 60], [-98, 66], [-60, 68.5], [-40, 66]]);
  const ft = curve([[X0, 2.2], [-140, 2.6], [-110, 3.2], [-70, 4.5], [-40, 7]]);
  const cz = curve([[X0, 28], [-150, 24], [-130, 16], [-110, 9], [-40, 8]]);
  const ct = curve([[X0, 52], [-150, 60], [-125, 69], [-105, 76], [-80, 82], [-55, 88], [-40, 91]]);
  parts.push({
    kind: "sweep",
    piece: "cover",
    mat: "matteanthracite",
    name: "sculpt.cover",
    F: XF,
    caps: ["void", "void"],
    // Anthracite (bare carbon) over the front, where the Chrome name sits on it; from behind the sidepods to the
    // rear wing the cover turns papaya, the orange sweeping up from the sidepods' flanks over the coke-bottle and the
    // spine (photographs of the car). Whole stations, so the edge is a straight cut across the cover.
    paint: "paintorange",
    stations: range(X0, -40, 2.5).map((x) => {
      const poly = roundPoly(coverSection({ wb: wb(x), zb: cz(x), wm: wm(x), zm: zm(x), ft: ft(x), zt: ct(x) }));
      return { s: r3(x), poly, paint: poly.map(() => (x < -96 ? 1 : 0)) };
    }),
  });
  // Cooling louvres along the cover's lower flanks, behind the cockpit (photographs of the car): six slots a side.
  for (const side of [1, -1]) for (let i = 0; i < 6; i++) {
    const x = -24 - i * 4.2;
    const y0 = wb(x) + ((wm(x) - wb(x)) * (44 - cz(x))) / (zm(x) - cz(x));
    const y1 = wb(x) + ((wm(x) - wb(x)) * (56 - cz(x))) / (zm(x) - cz(x));
    parts.push({ kind: "loft", piece: "cover", mat: "carbon2", name: "sculpt.louvre", F: XF, A: ccw([[side * (y0 - 0.5), 44], [side * (y0 + 0.35), 44], [side * (y1 + 0.35), 56], [side * (y1 - 0.5), 56]]), B: ccw([[side * (y0 - 0.5), 44], [side * (y0 + 0.35), 44], [side * (y1 + 0.35), 56], [side * (y1 - 0.5), 56]]), s0: r3(x - 1.1), s1: r3(x + 1.1) });
  }

  // Sidepods, the MCL38's take on the downwash ramp: a small, high inlet over a deep undercut, wide shoulders, a
  // top that falls rearward to the floor, and along it the deep "waterslide" channel between the outer lip and the
  // engine cover that McLaren brought to the MCL60 at Singapore 2023 and kept for 2024, after photographs of the car.
  const yo = curve([[-100, 50], [-84, 52], [-60, 57], [-36, 64], [-10, 70], [16, 72.5], [36, 72], [CAR.podFront, 70]]);
  const pt = curve([[-100, 14], [-80, 18], [-56, 26], [-30, 37], [-6, 46], [16, 51], [36, 52], [CAR.podFront, 51]]);
  const yu = curve([[-100, 42.5], [-70, 44], [-40, 46.5], [0, 48.5], [30, 49], [CAR.podFront, 49.5]]);
  const zu = curve([[-100, 7], [-70, 9], [-40, 14], [-10, 20], [20, 25], [CAR.podFront, 28]]);
  const tubD = curve([[-100, 0], [-70, 0], [-50, 3], [-30, 6], [-6, 7], [16, 6], [34, 2], [40, 0]]);
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    // Anthracite, as the car's flanks are in the photographs (the OKX name in white on it). The papaya stripe that
    // rises diagonally across them from the inlet to the cover's orange rear is not drawn: a band whose cut lands on
    // a different point from one station to the next twists the sweep.
    const stations = range(-100, CAR.podFront, 2).map((x) => {
      let poly = podSection2022({ inner: 42, yo: yo(x), zb: CAR.floorZ, zt: pt(x), yu: yu(x), zu: zu(x), tubD: tubD(x), tubIn: 50, tubOut: yo(x) - (yo(x) - 42) * 0.22 - 3 });
      if (side < 0) poly = poly.map(([y, z]) => [-y, z]).reverse();
      return { s: r3(x), poly: roundPoly(poly) };
    });
    parts.push({ kind: "sweep", piece, mat: "matteanthracite", name: `sculpt.${piece}`, F: XF, caps: ["matteanthracite", "void"], stations });
  }

  // The wings, floor and tunnels are in aero3d.mjs. No barge boards: the 2022 rules took them away.

  // The driver's seat in the cockpit well (floor at z 38), no driver: a moulded shell with a cushion, a back
  // leaning towards the headrest and a bolster along each side.
  parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [-12.5, -12, 38], max: [13, 12, 41.5], r: 1.8 });
  parts.push({ kind: "shape", piece: "chassis", mat: "pad", name: "sculpt.seat", F: YF, outline: ccw([[-13.8, 38], [-7.5, 38], [-10.5, 59], [-13.8, 61]]), s0: -12.5, s1: 12.5, bevel: 0.9 });
  for (const side of [1, -1]) parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [-13, side > 0 ? 12 : -16.5, 38], max: [11, side > 0 ? 16.5 : -12, 47], r: 2 });
  // Rear-view mirrors on the sidepods' shoulders, on a stay (the 2022 rules put them there; the drawing keeps its boxes).
  parts.push(...mirrors("paintblack", { y: 66, z: 61, rear: 32, front: 43, foot: [37, 66, 50.5] }));
  return parts;
}

// Parts of the drawing that the sculpted surfaces replace in the 3D view.
// The car's 3D view draws its own tailpipe from the power unit's turbine, so the drawing's is left out.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosefront|nosetip|airbox)|pod[NF]\.(inlet|body|taper)|cover\.engine|chassis\.mirror|chassis\.mirrorpost|gearbox\.(tailpipe|tailtip)[NF])$/;
