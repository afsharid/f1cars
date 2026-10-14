// The engine's numbers and the transverse section at x = CUT.
// One world unit is 2 mm. x runs along the crank (front at +x), y across, z up.
// Shared by build.mjs (static art, first frame) and the page (every frame).

export const E = {
  CUT: 110,
  THROW: 9.9375, // half of the 39.75 mm stroke
  ROD: 51, // 102 mm centre to centre (assumed)
  BORE_R: 24.5, // 98 mm bore
  PIN_UP: 8, // pin centre to crown
  PIN_DOWN: 10, // pin centre to skirt edge
  DECK: 69.5,
  HEAD_TOP: 122,
  COVER_TOP: 148,
  PITCH: 53,
  STAGGER: 4.5,
  ALPHA: (10 * Math.PI) / 180,
  SEAT: 71.6,
  SEAT_T: 11,
  STEM: 40,
  BUCKET: 7,
  CAM_BASE: 8,
  CAM_LIFT: 8,
  CAM_HALF: (75 * Math.PI) / 180,
  IN_CENTRE: 470,
  EX_CENTRE: 250,
  FIRE_R: 45, // crank angle (deg) at which the near bank's cylinder 1 fires
  FIRE_L: 315,
};

export const S2 = Math.SQRT1_2;
// Bank coordinates (s along the cylinder axis from the crank, t across, + outboard) to (y, z).
// bank: +1 for the near (right) bank, -1 for the far (left) bank.
export const B = (bank, s, t) => [bank * S2 * (s + t), S2 * (s - t)];
export const bankPoly = (bank, list) => list.map(([s, t]) => B(bank, s, t));
export const cylX = (index, bank) => 106 - E.PITCH * index + (bank > 0 ? -E.STAGGER : E.STAGGER);

// Valve-local coordinates: a along the stem from the seat, w across it.
export function valveFrame(kind) {
  const sign = kind === "in" ? -1 : 1;
  const d = [Math.cos(E.ALPHA), sign * Math.sin(E.ALPHA)];
  const n = [-sign * Math.sin(E.ALPHA), Math.cos(E.ALPHA)];
  const o = [E.SEAT, sign * E.SEAT_T];
  return { d, n, o, at: (a, w) => [o[0] + d[0] * a + n[0] * w, o[1] + d[1] * a + n[1] * w] };
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const wrap = (deg, span = 720) => ((deg % span) + span) % span;
const signedWrap = (deg) => wrap(deg + 360) - 360;

// Cam lobe radius at angle psi from the nose.
const lobeR = (psi) => {
  const x = Math.abs(psi) / E.CAM_HALF;
  if (x >= 1) return E.CAM_BASE;
  return E.CAM_BASE + E.CAM_LIFT * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * x), 1.35);
};
const LOBE_N = 96;
// Lift on a flat bucket: the lobe's support in the bucket's direction, less the base circle.
export function valveLift(cycleDeg, centre) {
  const turn = (signedWrap(cycleDeg - centre) / 2) * (Math.PI / 180);
  let best = 0;
  for (let i = 0; i < LOBE_N; i++) {
    const psi = -Math.PI + (i / LOBE_N) * 2 * Math.PI;
    best = Math.max(best, lobeR(psi) * Math.cos(psi + turn));
  }
  return Math.max(0, best - E.CAM_BASE);
}

export function pinAt(theta) {
  return [E.THROW * Math.sin(theta), E.THROW * Math.cos(theta)];
}
export function pinS(theta, bank) {
  const phi = theta - (bank > 0 ? 1 : -1) * (Math.PI / 4);
  const r = E.THROW;
  return r * Math.cos(phi) + Math.sqrt(E.ROD * E.ROD - r * r * Math.sin(phi) ** 2);
}
export const cycleOf = (thetaDeg, bank) => wrap(thetaDeg - (bank > 0 ? E.FIRE_R : E.FIRE_L));

export function strokeOf(cycle) {
  if (cycle < 180) return "power";
  if (cycle < 360) return "exhaust";
  if (cycle < 540) return "intake";
  return "compression";
}

// Combustion light: a smooth rise just before TDC, an exponential fall through the power stroke.
export function burnOf(cycle) {
  const c = signedWrap(cycle);
  if (c < -12 || c > 140) return 0;
  return smooth(-12, 4, c) * Math.exp(-Math.max(0, c - 4) / 38);
}

// Static section polygons in (y, z), all at x = CUT.
export function sectionShapes() {
  const castings = [];
  const voids = [];
  const parts = [];
  const sump = [[-33, -36], [33, -36], [36, -27], [-36, -27]];
  castings.push({ mat: "alu2", poly: sump });
  voids.push({ mat: "oil", poly: [[-29.5, -33.6], [29.5, -33.6], [32, -29.2], [-32, -29.2]] });
  const CASE = [[0, 19.8], [33.2, -13.4], [33.2, -27], [-33.2, -27], [-33.2, -13.4]];
  castings.push({ mat: "alu2", poly: CASE });
  for (const bank of [1, -1]) {
    castings.push({ mat: "alu", poly: blockPoly(bank) });
    castings.push({ mat: "alu", poly: bankPoly(bank, [[E.DECK, -42], [E.DECK, 42], [116, 42], [E.HEAD_TOP, 37], [E.HEAD_TOP, -37], [116, -42]]) });
    castings.push({ mat: "mag", poly: bankPoly(bank, [[E.HEAD_TOP, -40], [E.HEAD_TOP, 40], [140, 40], [146, 35], [E.COVER_TOP, 28], [E.COVER_TOP, -28], [146, -35], [140, -40]]) });
    castings.push({ mat: "alu", poly: throttlePoly(bank) });
  }
  // Crank cavity and bores, one connected hollow.
  const cavity = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    cavity.push([27 * Math.sin(a), 27 * Math.cos(a)]);
  }
  voids.push({ mat: "void", poly: cavity, deep: true });
  for (const bank of [1, -1]) {
    voids.push({ mat: "void", poly: bankPoly(bank, [[16, -24.5], [E.DECK + 0.6, -24.5], [E.DECK + 0.6, 24.5], [16, 24.5]]), deep: true });
    // Pent roof combustion chamber.
    voids.push({ mat: "void", poly: bankPoly(bank, [[E.DECK, -24.5], [72.4, -3], [73.2, 0], [72.4, 3], [E.DECK, 24.5]]), deep: true });
    // Ports: intake to the vee, exhaust outboard.
    voids.push({ mat: "void", poly: bankPoly(bank, [[71.2, -4], [76, -5.5], [86, -14], [97, -27], [110, -42.2], [94, -42.2], [86, -32], [78, -21], [71.2, -18.5]]), port: "in" });
    voids.push({ mat: "void", poly: bankPoly(bank, [[71.2, 4], [76, 5.5], [84, 14], [92, 26], [100, 42.2], [84, 42.2], [79, 31], [75, 21], [71.2, 18.5]]), port: "ex" });
    // Cam tunnel under the cover, and the cover's hollow.
    voids.push({ mat: "void", poly: bankPoly(bank, [[108, -37.5], [E.HEAD_TOP + 0.4, -37.5], [E.HEAD_TOP + 0.4, 37.5], [108, 37.5]]) });
    voids.push({ mat: "void", poly: bankPoly(bank, [[E.HEAD_TOP - 0.4, -37.5], [139, -37.5], [144, -33], [145.6, -26], [145.6, 26], [144, 33], [139, 37.5], [E.HEAD_TOP - 0.4, 37.5]]) });
    // Water jackets round the liner and over the roof.
    for (const side of [1, -1]) {
      voids.push({ mat: "water", poly: bankPoly(bank, [[38, side * 28.5], [67, side * 28.5], [67, side * 31], [38, side * 31]].map(([s, t]) => [s, t])) });
    }
    voids.push({ mat: "water", poly: bankPoly(bank, [[78, -2], [84, -6], [96, -4], [100, 0], [96, 4], [84, 6], [78, 2]]) });
    voids.push({ mat: "water", poly: bankPoly(bank, [[74, 31], [80, 36], [84, 39.6], [74, 39.6]]) });
    voids.push({ mat: "water", poly: bankPoly(bank, [[74, -32.5], [82, -38], [86, -39.6], [74, -39.6]]) });
    // Throttle passage, straight down from the trumpet seat to the port.
    const [y0, y1] = [30.5, 47.5];
    const face = (y) => y + 59.4; // the head's inner face, y - z = -59.4
    voids.push({ mat: "void", poly: [[y0, face(y0) - 1], [y1, face(y1) - 1], [y1, 110.6], [y0, 110.6]].map(([y, z]) => [bank * y, z]), port: "throttle" });
    // Plug well: through the head and the cover.
    voids.push({ mat: "void", poly: bankPoly(bank, [[72.6, -4.6], [E.COVER_TOP + 0.4, -4.6], [E.COVER_TOP + 0.4, 4.6], [72.6, 4.6]]) });
    // Valve guides (bronze), stem slots and the pneumatic-spring bores.
    for (const kind of ["in", "ex"]) {
      const V = valveFrame(kind);
      const rect = (a0, a1, w0, w1) => [V.at(a0, w0), V.at(a1, w0), V.at(a1, w1), V.at(a0, w1)].map(([s, t]) => B(bank, s, t));
      parts.push({ mat: "bronze", poly: rect(14, 33, -3.8, 3.8), z: 0 });
      parts.push({ mat: "seat", poly: rect(-0.2, 1.6, (kind === "in" ? 10.4 : 8.6), (kind === "in" ? 12.4 : 10.6)), z: 1 });
      parts.push({ mat: "seat", poly: rect(-0.2, 1.6, -(kind === "in" ? 12.4 : 10.6), -(kind === "in" ? 10.4 : 8.6)), z: 1 });
      voids.push({ mat: "void", poly: rect(1, 40.5, -1.95, 1.95) });
      voids.push({ mat: "gas", poly: rect(33, 49.5, -7.6, 7.6) });
    }
    // Plug-tube walls and the plug itself.
    parts.push({ mat: "cut", poly: bankPoly(bank, [[104, -6.6], [E.COVER_TOP, -6.6], [E.COVER_TOP, -4.6], [104, -4.6]]), z: 2 });
    parts.push({ mat: "cut", poly: bankPoly(bank, [[104, 4.6], [E.COVER_TOP, 4.6], [E.COVER_TOP, 6.6], [104, 6.6]]), z: 2 });
    parts.push({ mat: "steelcut", poly: bankPoly(bank, [[73.4, -3.4], [84, -3.4], [84, -4.4], [88, -4.4], [88, 4.4], [84, 4.4], [84, 3.4], [73.4, 3.4]]), z: 3 });
    parts.push({ mat: "ceramic", poly: bankPoly(bank, [[88, -2.8], [100, -2.8], [101.5, -2], [101.5, 2], [100, 2.8], [88, 2.8]]), z: 3 });
    parts.push({ mat: "rubbercut", poly: bankPoly(bank, [[101.5, -3.8], [E.COVER_TOP + 0.4, -3.8], [E.COVER_TOP + 0.4, 3.8], [101.5, 3.8]]), z: 3 });
    parts.push({ mat: "steelcut", poly: bankPoly(bank, [[72.6, -0.5], [73.6, -0.5], [73.6, 0.5], [72.6, 0.5]]), z: 4 });
  }
  return { castings, voids, parts };
}

export function blockPoly(bank) {
  return [[0, 19.8], [33.2, -13.4], [72.5, 25.8], [25.8, 72.5], [0, 46.7]].map(([y, z]) => [bank * y, z]);
}
export function throttlePoly(bank) {
  return [[35.4, 94.0], [50.9, 110.3], [27, 110.3], [24, 99]].map(([y, z]) => [bank * y, z]);
}

// ---- Moving parts, drawn in the section plane and behind it ----
export function makeSection(k, G, P) {
  const XF = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const at3 = (x, y, z) => k.iso([x, y, z], P);
  const fp = ([y, z]) => at3(E.CUT, y, z);
  const d2 = (points, closed = true) => k.pathOf(points.map(fp), closed);
  const poly = (points, mat, { line = true, cls = "" } = {}) => `<path class="sx-${mat}${cls ? " " + cls : ""}${line ? " sx-edge" : ""}" d="${d2(points)}"/>`;
  const circle = (c, r, n = 28) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos((i / n) * 2 * Math.PI), c[1] + r * Math.sin((i / n) * 2 * Math.PI)]);
  const add = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f];
  const unit = (v) => {
    const l = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / l, v[1] / l];
  };
  const solid = (paths, mat, style = {}) => k.solidSvg(paths, { tone: "hi", ...style, className: `m-${mat}` });

  // A rod: big end at the pin, small end at the gudgeon pin, as a prism along x.
  function rodPaths(pin, small, x0, x1) {
    const u = unit([small[0] - pin[0], small[1] - pin[1]]);
    const len = Math.hypot(small[0] - pin[0], small[1] - pin[1]);
    const F = G.frameOf([x0, pin[0], pin[1]], [1, 0, 0], [0, u[0], u[1]], [0, -u[1], u[0]]);
    const shape = G.stadium(12.4, 6.6, len, 28);
    return { F, shape, len, paths: G.prismOf(F, shape, 0, x1 - x0, P) };
  }
  function rodOutline(pin, small) {
    const u = unit([small[0] - pin[0], small[1] - pin[1]]);
    const n = [-u[1], u[0]];
    const len = Math.hypot(small[0] - pin[0], small[1] - pin[1]);
    return G.stadium(12.4, 6.6, len, 28).map(([a, b]) => [pin[0] + u[0] * a + n[0] * b, pin[1] + u[1] * a + n[1] * b]);
  }
  function rodGroove(pin, small) {
    const u = unit([small[0] - pin[0], small[1] - pin[1]]);
    const n = [-u[1], u[0]];
    const len = Math.hypot(small[0] - pin[0], small[1] - pin[1]);
    const P2 = (a, b) => [pin[0] + u[0] * a + n[0] * b, pin[1] + u[1] * a + n[1] * b];
    return [P2(15, -3.6), P2(len - 9.5, -2.2), P2(len - 9.5, 2.2), P2(15, 3.6)];
  }

  function webPolygon(theta) {
    const pin = pinAt(theta);
    const pts = [...circle([0, 0], 12.6, 24), ...circle(pin, 11.2, 20)];
    const opp = theta + Math.PI;
    for (let i = 0; i <= 16; i++) {
      const a = opp - 1.05 + (2.1 * i) / 16;
      pts.push([24 * Math.sin(a), 24 * Math.cos(a)]);
    }
    return G.hullOf(pts);
  }

  function piston(bank, sPin, xCyl, theta) {
    const dx = E.CUT - xCyl;
    const hw = Math.sqrt(E.BORE_R ** 2 - dx * dx);
    const top = sPin + E.PIN_UP;
    const bot = sPin - E.PIN_DOWN;
    const crownLow = sPin + 4.4;
    const wall = 2.6;
    const P2 = (s, t) => B(bank, s, t);
    const back = poly([P2(bot, -hw + wall), P2(crownLow, -hw + wall), P2(crownLow, hw - wall), P2(bot, hw - wall)], "pistonback", { line: false });
    const mats = [];
    mats.push(poly([P2(crownLow, -hw), P2(top, -hw), P2(top, hw), P2(crownLow, hw)], "pistoncut"));
    for (const side of [-1, 1]) mats.push(poly([P2(bot + 2, side * hw), P2(crownLow, side * hw), P2(crownLow, side * (hw - wall)), P2(bot, side * (hw - wall))], "pistoncut"));
    mats.push(poly([P2(sPin, -7.4), P2(crownLow + 0.2, -7.4), P2(crownLow + 0.2, 7.4), P2(sPin, 7.4)], "pistoncut", { line: false }));
    mats.push(poly(circle(P2(sPin, 0), 7.4, 28), "pistoncut"));
    // ring grooves
    for (const s of [top - 1.6, top - 3.6]) for (const side of [-1, 1]) mats.push(poly([P2(s - 0.55, side * hw), P2(s + 0.55, side * hw), P2(s + 0.55, side * (hw - 1.8)), P2(s - 0.55, side * (hw - 1.8))], "void", { line: false }));
    for (const s of [top - 1.6, top - 3.6]) for (const side of [-1, 1]) mats.push(poly([P2(s - 0.42, side * hw), P2(s + 0.42, side * hw), P2(s + 0.42, side * (hw - 1.4)), P2(s - 0.42, side * (hw - 1.4))], "ring", { line: false }));
    const pinC = P2(sPin, 0);
    mats.push(poly(circle(pinC, 4.6, 24), "steelcut"));
    mats.push(poly(circle(pinC, 2.1, 16), "void", { line: false }));
    return { back, mats: mats.join(""), crown: [P2(top, -hw), P2(top, hw)], top, hw };
  }

  function valve(bank, kind, lift) {
    const V = valveFrame(kind);
    const R = kind === "in" ? 10.2 : 8.4;
    const side = [];
    for (let i = 0; i <= 10; i++) {
      const a = 1 + 5.5 * (i / 10);
      side.push([a, 1.75 + (R - 1.75) * Math.pow(1 - i / 10, 2.4)]);
    }
    const local = [[0, -R + 0.6], [0.4, -R], ...side.map(([a, w]) => [a, -w]), [E.STEM, -1.75], [E.STEM, 1.75], ...side.reverse().map(([a, w]) => [a, w]), [0.4, R], [0, R - 0.6]];
    const toYZ = ([a, w]) => {
      const [s, t] = V.at(a - lift, w);
      return B(bank, s, t);
    };
    const body = poly(local.map(toYZ), kind === "in" ? "valvein" : "valveex");
    const bucket = poly([[E.STEM, -7.2], [E.STEM + E.BUCKET, -7.2], [E.STEM + E.BUCKET, 7.2], [E.STEM, 7.2]].map(toYZ), "steelcut");
    const collet = poly([[E.STEM - 3.4, -3.4], [E.STEM, -4.6], [E.STEM, 4.6], [E.STEM - 3.4, 3.4]].map(toYZ), "ticut");
    return body + collet + bucket;
  }

  function cam(bank, kind, cycle) {
    const V = valveFrame(kind);
    const centreBank = V.at(E.STEM + E.BUCKET + E.CAM_BASE, 0);
    const c = B(bank, centreBank[0], centreBank[1]);
    const down = B(bank, ...V.at(0, 0));
    const toward = unit([down[0] - c[0], down[1] - c[1]]);
    const base = Math.atan2(toward[1], toward[0]);
    const centre = kind === "in" ? E.IN_CENTRE : E.EX_CENTRE;
    const turn = -(signedWrap(cycle - centre) / 2) * (Math.PI / 180);
    const pts = [];
    for (let i = 0; i < 72; i++) {
      const psi = -Math.PI + (i / 72) * 2 * Math.PI;
      const r = lobeR(psi);
      const a = base + psi + turn;
      pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
    }
    const mark = 4.2;
    const tip = [c[0] + mark * Math.cos(base + turn + Math.PI), c[1] + mark * Math.sin(base + turn + Math.PI)];
    return poly(pts, "steelcut") + poly(circle(c, 3.4, 18), "void", { line: false }) + `<path class="sx-mark" d="${d2([c, tip], false)}"/>`;
  }

  function butterfly(bank, open) {
    const c = [bank * 39, 103];
    const beta = (1 - open) * (Math.PI / 2) * 0.92 + 0.06;
    const dir = [Math.sin(beta) * bank, Math.cos(beta)];
    const n = [-dir[1], dir[0]];
    const half = 8.2;
    const pts = [add(add(c, n, half), dir, 0.55), add(add(c, n, half), dir, -0.55), add(add(c, n, -half), dir, -0.55), add(add(c, n, -half), dir, 0.55)];
    return poly(pts, "steelcut") + poly(circle(c, 1.5, 14), "ticut");
  }

  // Everything that moves, for crank angle theta (radians) and throttle 0..1.
  function frame(theta, throttle = 0.3) {
    const deg = (theta * 180) / Math.PI;
    const pin = pinAt(theta);
    const out = [];
    const banks = [1, -1].map((bank) => {
      const xCyl = cylX(0, bank);
      const sPin = pinS(theta, bank);
      const yzPin = B(bank, sPin, 0);
      const cycle = cycleOf(deg, bank);
      return { bank, xCyl, sPin, yzPin, cycle, p: piston(bank, sPin, xCyl, theta) };
    });
    for (const b of banks) out.push(b.p.back);
    // Burn: the gas between the roof and the crown.
    for (const b of banks) {
      const burn = burnOf(b.cycle);
      if (burn > 0.004) {
        const gas = [b.p.crown[0], b.p.crown[1], B(b.bank, E.DECK, E.BORE_R), B(b.bank, 72.4, 3), B(b.bank, 73.2, 0), B(b.bank, 72.4, -3), B(b.bank, E.DECK, -E.BORE_R)];
        out.push(`<path class="sx-burn" style="opacity:${burn.toFixed(3)}" d="${d2(gas)}"/>`);
      }
    }
    // Rear web and counterweight, behind the section.
    const WF = XF;
    out.push(solid(G.prismOf(WF, webPolygon(theta), 92.5, 97, P), "steel"));
    // Near-bank rod: whole, behind the plane.
    const near = banks[0];
    const rod = rodPaths(pin, near.yzPin, 97.3, 105.7);
    const groove = rodGroove(pin, near.yzPin).map(([y, z]) => at3(105.7, y, z));
    const bolts = [[-14.4, 9], [14.4, 9]].map(([n, a]) => {
      const u = unit([near.yzPin[0] - pin[0], near.yzPin[1] - pin[1]]);
      const nn = [-u[1], u[0]];
      return at3(105.7, pin[0] + nn[0] * n * 0.62 + u[0] * 1, pin[1] + nn[1] * n * 0.62 + u[1] * 1);
    });
    out.push(solid(rod.paths, "ti", { inner: k.lineSvg(k.pathOf(groove, true), { tone: "mid" }) }) + k.dotsSvg(bolts, { size: 0.9, tone: "hi" }));
    // Far-bank rod: cut by the plane.
    const far = banks[1];
    const farRod = rodPaths(pin, far.yzPin, 106.3, E.CUT);
    out.push(solid(farRod.paths, "ti"));
    out.push(poly(rodOutline(pin, far.yzPin), "ticut"));
    out.push(poly(circle(pin, 10.9, 32), "bronze"));
    out.push(poly(circle(pin, 10, 32), "steelcut"));
    const oil = [pin[0] * 0.45, pin[1] * 0.45];
    out.push(poly(circle(oil, 1.3, 12), "void", { line: false }));
    out.push(`<path class="sx-mark" d="${d2([[0, 0], oil], false)}"/>`);
    for (const b of banks) out.push(b.p.mats);
    for (const b of banks) {
      for (const kind of ["in", "ex"]) {
        const lift = valveLift(b.cycle, kind === "in" ? E.IN_CENTRE : E.EX_CENTRE);
        out.push(valve(b.bank, kind, lift));
        out.push(cam(b.bank, kind, b.cycle));
      }
      out.push(butterfly(b.bank, throttle));
    }
    return out.join("");
  }

  return { frame, fp, d2, poly, circle };
}
