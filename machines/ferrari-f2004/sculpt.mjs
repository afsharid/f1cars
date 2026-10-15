// Sculpted bodywork for the 3D view only: smooth swept surfaces that follow the F2004's shapes more closely
// than the drawing's faceted prisms (raised curved nose, undercut coke-bottle sidepods, engine cover, spoon
// front wing). Same world units (10 mm) and key heights as the drawing, so brackets, rockers and pylons still
// meet the surfaces. Each sweep is a list of stations; every station is a closed polygon of N points.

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

const range = (a, b, step) => {
  const out = [];
  const count = Math.max(1, Math.round(Math.abs(b - a) / step));
  for (let i = 0; i <= count; i++) out.push(a + ((b - a) * i) / count);
  return out;
};
const r3 = (v) => Math.round(v * 1000) / 1000;
const roundPoly = (poly) => poly.map(([u, v]) => [r3(u), r3(v)]);

// A superellipse section centred on y = 0: half-width a, from zb to zt, its own exponent above and below.
function superSection({ a, zb, zt, nTop, nBot, N = 48 }) {
  const zc = (zb + zt) / 2;
  const h = (zt - zb) / 2;
  const out = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const n = s >= 0 ? nTop : nBot;
    out.push([a * Math.sign(c) * Math.abs(c) ** (2 / n), zc + h * Math.sign(s) * Math.abs(s) ** (2 / n)]);
  }
  return out;
}

// Engine cover section: straight sides from the floor to a shoulder, then a rounded crown. CCW from bottom right.
function coverSection({ wb, zb, ws, zs, zt, N = 48 }) {
  const side = 8;
  const crown = N - 2 * side;
  const out = [];
  for (let i = 0; i < side; i++) {
    const t = i / side;
    out.push([wb + (ws - wb) * t, zb + (zs - zb) * t]);
  }
  for (let i = 0; i < crown; i++) {
    const t = (i / (crown - 1)) * Math.PI;
    const c = Math.cos(t);
    const s = Math.sin(t);
    out.push([ws * Math.sign(c) * Math.abs(c) ** (2 / 2.6), zs + (zt - zs) * s ** (2 / 2.2)]);
  }
  for (let i = 0; i < side; i++) {
    const t = i / side;
    out.push([-ws - (wb - ws) * t, zs + (zb - zs) * t]);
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

// A thin cambered aerofoil (u = x along the chord, v = z), inverted for downforce: the trailing edge rises.
function aerofoil({ le, chord, z, thickness = 0.09, incidence = 6, camber = 0.04, N = 32 }) {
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

export function sculpt(CAR) {
  const parts = [];

  // Monocoque and nose as one surface: cockpit section, scuttle, the vertical-sided bulkhead where the front
  // wishbones and rockers mount, then the nose drooping and narrowing to a rounded tip.
  const a = curve([[CAR.tubRear, 42], [60, 42], [96, 24], [108, 21], [CAR.noseRoot, 21], [200, 14.5], [232, 9], [241, 6], [CAR.noseTip, 1.2]]);
  const zb = curve([[CAR.tubRear, 6], [60, 6], [94, 18], [106, 20], [236, 20], [242, 22], [CAR.noseTip, 25.5]]);
  const zt = curve([[CAR.tubRear, 64], [60, 64], [98, 58], [CAR.noseRoot, 58], [195, 49], [228, 37], [240, 33], [CAR.noseTip, 27]]);
  const nTop = curve([[CAR.tubRear, 7], [60, 7], [110, 5], [CAR.noseRoot, 5], [230, 3], [CAR.noseTip, 2.4]]);
  const nBot = curve([[CAR.tubRear, 7], [100, 8], [CAR.noseRoot, 8], [235, 4], [CAR.noseTip, 2.4]]);
  const xs = [...range(CAR.tubRear, 60, 10), ...range(62.5, 230, 2.5).slice(1), ...range(231, CAR.noseTip, 1)];
  parts.push({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.tubnose", F: XF, caps: ["red", "red"], stations: xs.map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: a(x), zb: zb(x), zt: zt(x), nTop: nTop(x), nBot: nBot(x) })) })) });

  // Airbox over the roll hoop, its intake a dark cap facing forward.
  const ab = curve([[-40, 16], [-30, 12], [-24, 9]]);
  const abTop = curve([[-40, 91], [-32, 94], [-24, 95.5]]);
  parts.push({ kind: "sweep", piece: "chassis", mat: "red", name: "sculpt.airbox", F: XF, caps: ["red", "void"], stations: range(-40, -24, 2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: ab(x), zb: 63.5, zt: abTop(x), nTop: 2.4, nBot: 6 })) })) });

  // Engine cover: wide and low where it meets the sidepods, a rounded crown over the vee, coke-bottle waist.
  const wb = curve([[-190, 10], [-160, 24], [-135, 40], [-118, 44], [-95, 42], [-40, 42]]);
  const ws = curve([[-190, 7.5], [-150, 21], [-124, 38], [-104, 42], [-62, 42], [-40, 34]]);
  const cz = curve([[-190, 22], [-170, 20], [-140, 14], [-110, 8], [-40, 8]]);
  const ct = curve([[-190, 41], [-160, 48], [-132, 55], [-110, 63], [-80, 72], [-56, 84], [-40, 91]]);
  parts.push({
    kind: "sweep",
    piece: "cover",
    mat: "red",
    name: "sculpt.cover",
    F: XF,
    caps: ["red", "red"],
    stations: range(-190, -40, 2.5).map((x) => ({ s: r3(x), poly: roundPoly(coverSection({ wb: wb(x), zb: cz(x), ws: ws(x), zs: cz(x) + 0.52 * (ct(x) - cz(x)), zt: ct(x) })) })),
  });

  // Sidepods: undercut, a dark radiator mouth at the front, coke-bottle taper at the back.
  const yo = curve([[-64, 45], [-50, 52], [-30, 64], [-10, 71], [16, 72], [36, 69.5], [CAR.podFront, 63]]);
  const pt = curve([[-64, 24], [-36, 36], [-14, 44.5], [10, 46.5], [36, 45], [CAR.podFront, 41]]);
  for (const side of [1, -1]) {
    const piece = side > 0 ? "podN" : "podF";
    const stations = range(-64, CAR.podFront, 2).map((x) => {
      let poly = podSection({ inner: 42, yo: yo(x), zb: CAR.floorZ, zt: pt(x) });
      if (side < 0) poly = poly.map(([y, z]) => [-y, z]).reverse();
      return { s: r3(x), poly: roundPoly(poly) };
    });
    parts.push({ kind: "sweep", piece, mat: "red", name: `sculpt.${piece}`, F: XF, caps: ["red", "void"], stations });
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
  return parts;
}

// Parts of the drawing that the sculpted surfaces replace in the 3D view.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosetip|airbox)|pod[NF]\.(inlet|body|taper)|cover\.engine|frontWing\.(main|flap))$/;
