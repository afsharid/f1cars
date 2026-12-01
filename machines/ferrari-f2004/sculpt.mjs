// Sculpted bodywork for the 3D view only: smooth swept surfaces that follow the F2004's shapes more closely
// than the drawing's faceted prisms (raised curved nose, undercut coke-bottle sidepods, engine cover, spoon
// front wing). Same world units (10 mm) and key heights as the drawing, so brackets, rockers and pylons still
// meet the surfaces. Each sweep is a list of stations; every station is a closed polygon of N points.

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

// The top of a closed (y, z) section at y: its highest crossing there.
function topAt(poly, y) {
  let best = -Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [u0, v0] = poly[i];
    const [u1, v1] = poly[(i + 1) % poly.length];
    if (u0 !== u1 && (u0 - y) * (u1 - y) <= 0) best = Math.max(best, v0 + ((v1 - v0) * (y - u0)) / (u1 - u0));
  }
  return best;
}

// Periscope exhaust outlets: on the 2004-06 cars each bank's tailpipe turns up through the bodywork ahead of the
// rear wheels and ends in a low cowl on its shoulder, open to the rear. `top(x, y)` is the bodywork's top
// surface; the cowl grows out of it from x0 (front) to its dark mouth at x1, half-width w, h tall at the mouth.
function exhaustCowls(top, mat, { x0, x1, y = 24, w = 3.4, h = 2.8 }) {
  const parts = [];
  for (const side of [1, -1]) {
    const yc = side * y;
    const stations = range(x1, x0, 1).map((x) => {
      const t = Math.sqrt((x0 - x) / (x0 - x1));
      const base = Math.min(...[top(x, yc - w), top(x, yc), top(x, yc + w)].filter(Number.isFinite)) - 1.5;
      const poly = superSection({ a: w * (0.55 + 0.45 * t), zb: base, zt: top(x, yc) + 0.2 + h * t, nTop: 2.6, nBot: 6, N: 32 });
      return { s: r3(x), poly: roundPoly(poly.map(([u, v]) => [u + yc, v])) };
    });
    parts.push({ kind: "sweep", piece: "cover", mat, name: "sculpt.exhaust", F: XF, caps: ["void", mat], stations });
  }
  return parts;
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
  // wishbones and rockers mount, then the nose drooping and narrowing to a rounded tip.
  const a = curve([[CAR.tubRear, 42], [60, 42], [96, 24], [108, 21], [CAR.noseRoot, 21], [200, 14.5], [232, 9], [241, 6], [CAR.noseTip, 1.2]]);
  const zb = curve([[CAR.tubRear, 6], [60, 6], [94, 18], [106, 20], [236, 20], [242, 22], [CAR.noseTip, 25.5]]);
  const zt = curve([[CAR.tubRear, 64], [60, 64], [98, 58], [CAR.noseRoot, 58], [195, 49], [228, 37], [240, 33], [CAR.noseTip, 27]]);
  // After photographs of the car: the nose's sides lean in towards a rounded top, where the cockpit's stay upright.
  const nTop = curve([[CAR.tubRear, 7], [60, 7], [110, 3.4], [CAR.noseRoot, 3.2], [230, 2.8], [CAR.noseTip, 2.4]]);
  const taper = curve([[CAR.tubRear, 0], [50, 0], [96, 0.3], [CAR.noseRoot, 0.34], [230, 0.3], [CAR.noseTip, 0.15]]);
  const nBot = curve([[CAR.tubRear, 7], [100, 8], [CAR.noseRoot, 8], [235, 4], [CAR.noseTip, 2.4]]);
  // Cockpit opening, as in the drawing: from the headrest (x -14) to the dash (x 42), 44 wide, narrowing
  // to 28 at the front; its floor (the seat) 26 below the rim, so the seat sits deep between high sides.
  const wellD = (x) => 26 * smooth01((x + 14) / 3) * smooth01((42 - x) / 3);
  const wellW = curve([[-14, 22], [34, 22], [42, 14]]);
  const xs = [...range(CAR.tubRear, -16, 6), ...range(-15, 44, 1), ...range(45, 60, 5), ...range(62.5, 230, 2.5).slice(1), ...range(231, CAR.noseTip, 1)];
  parts.push({
    kind: "sweep",
    piece: "chassis",
    mat: "red",
    name: "sculpt.tubnose",
    F: XF,
    caps: ["red", "red"],
    interior: "carbon2",
    stations: xs.map((x) => {
      const { poly, shade } = cockpitSection({ a: a(x), zb: zb(x), zt: zt(x), nTop: nTop(x), nBot: nBot(x), taper: taper(x) }, { w: wellW(x), d: wellD(x) });
      return { s: r3(x), poly: roundPoly(poly), shade };
    }),
  });
  // Steering wheel at the front of the cockpit, facing the driver.
  parts.push({ kind: "box", piece: "chassis", mat: "carbon", name: "sculpt.steering", min: [29.5, -8, 51.5], max: [31.2, 8, 59.5], r: 1.4 });

  // Airbox over the roll hoop, its intake a dark cap facing forward.
  const ab = curve([[-40, 16], [-30, 12], [-24, 9]]);
  const abTop = curve([[-40, 91], [-32, 94], [-24, 95.5]]);
  parts.push({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.airbox", F: XF, caps: ["red", "void"], stations: range(-40, -24, 2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: ab(x), zb: 63.5, zt: abTop(x), nTop: 2.4, nBot: 6 })) })) });

  // Engine cover: wide and low where it meets the sidepods, a rounded crown over the vee, coke-bottle waist.
  // Lower body over the banks (narrowed engine: half-width about 28), shoulder near the sidepod tops, then
  // the crest: about 18 cm wide, its spine falling from the airbox to the rear wing.
  const wb = curve([[-190, 10], [-160, 19], [-136, 25], [-118, 31], [-104, 40], [-95, 42], [-40, 42]]);
  const wm = curve([[-190, 9], [-160, 16], [-130, 26], [-104, 31], [-60, 31], [-40, 28]]);
  // The shoulder sits high enough over the engine to cover its airbox (about 68 above the plinth).
  const zm = curve([[-190, 30], [-160, 38], [-130, 52], [-110, 64], [-100, 69], [-60, 69.5], [-40, 66]]);
  const ft = curve([[-190, 5], [-150, 7.5], [-100, 9], [-50, 9.5], [-40, 9.5]]);
  const cz = curve([[-190, 22], [-170, 20], [-140, 14], [-110, 8], [-40, 8]]);
  const ct = curve([[-190, 44], [-160, 54], [-130, 64], [-110, 72], [-100, 76], [-70, 82], [-50, 88], [-40, 91]]);
  parts.push({
    kind: "sweep",
    piece: "cover",
    mat: "red",
    name: "sculpt.cover",
    F: XF,
    caps: ["red", "red"],
    // Livery after photographs of the car: the crest behind the airbox is white (the logos are decals, logos.json).
    paint: "white",
    stations: range(-190, -40, 2.5).map((x) => {
      const poly = coverSection({ wb: wb(x), zb: cz(x), wm: wm(x), zm: zm(x), ft: ft(x), zt: ct(x) });
      const line = zm(x) + 0.2 * (ct(x) - zm(x));
      const banded = paintBands(poly, ([, z]) => z, [line], ([, z]) => x > -112 && x < -46 && z > line, 4);
      return { s: r3(x), poly: roundPoly(banded.poly), paint: banded.paint };
    }),
  });

  // The exhaust cowls, after photographs of the car, each mouth over its engine model's tailpipe (the drawing's
  // tailpipes are left out of the 3D view).
  const coverTop = (x, y) => topAt(coverSection({ wb: wb(x), zb: cz(x), wm: wm(x), zm: zm(x), ft: ft(x), zt: ct(x) }), y);
  parts.push(...exhaustCowls(coverTop, "red", { x0: -106, x1: -121, y: 22 }));

  // Sidepods: undercut, a dark radiator mouth at the front, coke-bottle taper at the back.
  // After photographs of the car: a tall, full front behind the inlet, then the top falls away steeply from
  // the cockpit's rear and the sides draw in hard (the coke bottle) well ahead of the rear wheels.
  const yo = curve([[-104, 43.6], [-84, 46], [-60, 52.5], [-36, 62], [-14, 69], [10, 72], [36, 70], [CAR.podFront, 64]]);
  const pt = curve([[-104, 13], [-90, 18.5], [-70, 28], [-50, 37], [-30, 43], [-10, 46.8], [10, 48], [36, 47.6], [CAR.podFront, 46]]);
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    const stations = range(-104, CAR.podFront, 2).map((x) => {
      let poly = podSection({ inner: 42, yo: yo(x), zb: CAR.floorZ, zt: pt(x) });
      // A white band along the undercut, at the front of the pod, as in photographs of the car.
      const band = CAR.floorZ + 0.32 * (pt(x) - CAR.floorZ);
      const banded = paintBands(poly, ([, z]) => z, [band], ([y, z]) => x > -24 && y > 43 && z < band, 4);
      poly = banded.poly;
      let paint = banded.paint;
      if (side < 0) (poly = poly.map(([y, z]) => [-y, z]).reverse()), (paint = paint.reverse());
      return { s: r3(x), poly: roundPoly(poly), paint };
    });
    parts.push({ kind: "sweep", piece, mat: "red", name: `sculpt.${piece}`, F: XF, caps: ["red", "void"], paint: "white", stations });
  }

  // Front wing: a spoon-shaped main plane (low in the middle, rising to the endplates) and a flap above it.
  const span = 86;
  const ys = range(-span, span, 2);
  const spoon = (y, lift) => {
    const t = Math.min(1, Math.max(0, (Math.abs(y) - 12) / (span - 12)));
    return lift * (t * t * (3 - 2 * t));
  };
  parts.push({
    kind: "sweep",
    piece: "frontWing",
    mat: "carbon",
    name: "sculpt.fwmain",
    F: YF,
    caps: ["carbon", "carbon"],
    stations: ys.map((y) => ({ s: r3(y), poly: roundPoly(aerofoil({ le: CAR.noseTip - 1, chord: 29 - 3 * spoon(y, 1), z: 9.6 + spoon(y, 3.6), thickness: 0.085, incidence: 4 + spoon(y, 5) })) })),
  });
  parts.push({
    kind: "sweep",
    piece: "frontWing",
    mat: "red",
    name: "sculpt.fwflap",
    F: YF,
    caps: ["red", "red"],
    stations: ys.map((y) => ({ s: r3(y), poly: roundPoly(aerofoil({ le: CAR.noseTip - 25, chord: 19, z: 14.6 + spoon(y, 3.6), thickness: 0.07, incidence: 16 + spoon(y, 6) })) })),
  });
  // Front wing endplates, after photographs: thin, tall at the back, a curved top falling to the nose.
  const fwTop = curve([[CAR.noseTip - 51, 24], [CAR.noseTip - 40, 27.5], [CAR.noseTip - 24, 26], [CAR.noseTip - 10, 21], [CAR.noseTip - 1, 15]]);
  const fwPlate = plate({ front: CAR.noseTip - 0.5, rear: CAR.noseTip - 52, zb: 4.5, top: fwTop, rearTop: 22, frontTop: 12 });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? span : -span - 1.2;
    parts.push({ kind: "loft", piece: "frontWing", mat: "red", name: "sculpt.fwendplate", F: YF, A: fwPlate, B: fwPlate, s0, s1: s0 + 1.2 });
    // A second, steeper flap on the outer part of the wing.
    const ys2 = range(side * 20, side * span, 2);
    parts.push({
      kind: "sweep",
      piece: "frontWing",
      mat: "red",
      name: "sculpt.fwflap2",
      F: YF,
      caps: ["red", "red"],
      stations: (side > 0 ? ys2 : ys2.reverse()).map((y) => ({ s: r3(y), poly: roundPoly(aerofoil({ le: CAR.noseTip - 39, chord: 12, z: 20.5 + spoon(y, 3.6), thickness: 0.07, incidence: 28 + spoon(y, 6) })) })),
    });
  }

  // Rear wing: aerofoil main plane and a steep flap between big endplates, a beam wing low down.
  const rspan = 50;
  const yr = range(-rspan, rspan, 2.5);
  const element = (name, le, chord, z, incidence, mat) =>
    parts.push({ kind: "sweep", piece: "rearWing", mat, name, F: YF, caps: [mat, mat], stations: yr.map((y) => ({ s: r3(y), poly: roundPoly(aerofoil({ le, chord, z, thickness: 0.1, incidence, camber: 0.05 })) })) });
  element("sculpt.rwmain", -185, 22, 79, 8, "red");
  element("sculpt.rwflap", -199, 15, 87.5, 34, "red");
  element("sculpt.rwbeam", -196.5, 11, 41.5, 4, "carbon");
  const rwTop = curve([[-216, 97], [-206, 99], [-196, 96.5], [-188, 91]]);
  const rwPlate = plate({ front: -184, rear: -216, zb: 38, top: rwTop, rearTop: 97, frontTop: 84 });
  for (const side of [1, -1]) {
    const s0 = side > 0 ? rspan : -rspan - 1.4;
    parts.push({ kind: "loft", piece: "rearWing", mat: "red", name: "sculpt.rwendplate", F: YF, A: rwPlate, B: rwPlate, s0, s1: s0 + 1.4 });
  }

  // Barge boards: tall thin plates behind the front wheels, low at the front and rising toward the sidepod
  // mouth, turning outward as they go back. A chain of short lofts so each panel stays crisp.
  const bbY = curve([[54, 62], [70, 59], [86, 56], [100, 54]]);
  // After photographs of the car: the top edge swoops down from the sidepod to the front in a concave curve,
  // and a horizontal slot splits the middle of the board into a lower plate and an upper vane.
  const bbH = curve([[54, 31], [60, 31.5], [68, 29], [78, 24], [88, 18.5], [100, 12]]);
  const bbX = range(54, 100, 2);
  const slot = (x) => x > 61 && x < 85;
  for (const side of [1, -1]) {
    const section = (x, z0, z1) => roundPoly(ccw([[side * bbY(x) - 0.45, z0], [side * bbY(x) + 0.45, z0], [side * bbY(x) + 0.45, z1], [side * bbY(x) - 0.45, z1]]));
    const plate = (x0, x1, f0, f1) => {
      const z = (x, f) => CAR.floorZ + (bbH(x) - CAR.floorZ) * f;
      parts.push({ kind: "loft", piece: "chassis", mat: "carbon", name: "sculpt.bargeboard", F: XF, A: section(x0, z(x0, f0), z(x0, f1)), B: section(x1, z(x1, f0), z(x1, f1)), s0: r3(x0), s1: r3(x1) });
    };
    for (let i = 0; i < bbX.length - 1; i++) {
      const [x0, x1] = [bbX[i], bbX[i + 1]];
      if (slot((x0 + x1) / 2)) (plate(x0, x1, 0, 0.52), plate(x0, x1, 0.64, 1));
      else plate(x0, x1, 0, 1);
    }
  }

  // The driver's seat in the cockpit well (floor at z 38), no driver: a moulded shell with a cushion, a back
  // leaning towards the headrest and a bolster along each side.
  parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [-12.5, -12, 38], max: [13, 12, 41.5], r: 1.8 });
  parts.push({ kind: "shape", piece: "chassis", mat: "pad", name: "sculpt.seat", F: YF, outline: ccw([[-13.8, 38], [-7.5, 38], [-10.5, 59], [-13.8, 61]]), s0: -12.5, s1: 12.5, bevel: 0.9 });
  for (const side of [1, -1]) parts.push({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [-13, side > 0 ? 12 : -16.5, 38], max: [11, side > 0 ? 16.5 : -12, 47], r: 2 });
  // Rear-view mirrors: aero housings on curved stalks (the drawing keeps its boxes).
  parts.push(...mirrors("red"));
  return parts;
}

// Parts of the drawing that the sculpted surfaces replace in the 3D view.
// The periscope tailpipes leave through the bodywork on the real car, so the 3D view leaves them out.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosetip|airbox)|pod[NF]\.(inlet|body|taper)|cover\.engine|frontWing\.(main|flap|endplate)|rearWing\.(main|flap|beam|endplate)|chassis\.bargeboard|chassis\.mirror|chassis\.mirrorpost|engine\.(tailpipe|tailtip)[NF])$/;
