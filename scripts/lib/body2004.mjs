// The 2004-08 cars' sculpted bodywork for the 3D view (narrow-track cars on grooved tyres: a raised nose, an airbox over
// the roll hoop, sidepods whose shoulders run out into shelves and horns ahead of the rear wheels, barge boards).
// body2004(S) takes a car's measured shape (machines/<slug>/sculpt.mjs) and returns its sculpt(CAR). Nothing here is one
// car's measurement; the seat and the headrest's padding are representative and alike on every car.
// Units 10 mm, x forward, y to the left, z up from the ground; front axle x = 150, rear axle about x = -155.
import { XF, YF, aerofoil, blade, both, ccw, curve, r3, range, roundPoly, rounded4, skinZ, smooth01, spline, superSection, wall } from "./body2026.mjs";

export { XF, YF, aerofoil, blade, both, ccw, curve, r3, range, roundPoly, rounded4, smooth01, spline, superSection, wall };

// A closed sheet that follows `line` (a list of [y, z]) with thickness t, always the same number of points.
export const sheet = (line, t = 0.7) => {
  const n = line.map((_, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  return ccw([...line.map(([y, z], i) => [y + n[i][0] * t * 0.5, z + n[i][1] * t * 0.5]), ...line.map(([y, z], i) => [y - n[i][0] * t * 0.5, z - n[i][1] * t * 0.5]).reverse()]);
};
// A flat plate in the (x, z) plane at y, `t` thick, with rounded edges.
export const board = (piece, mat, name, outline, y, t = 0.8, extra = {}) => ({ kind: "shape", piece, mat, name, F: YF, outline: ccw(outline).map((p) => p.map(r3)), s0: r3(y - t / 2), s1: r3(y + t / 2), bevel: Math.min(0.25, t / 3), ...extra });
export const mirrorBoard = (part) => ({ ...part, piece: part.piece.replace(/N$/, "F"), name: part.name.replace(/N$/, "F").replace(/N\./, "F."), s0: -part.s1, s1: -part.s0 });
export const pair = (part) => (part.kind === "shape" ? [part, mirrorBoard(part)] : both(part));

// `n` points at even steps along a polyline.
const resample = (line, n) => {
  const run = [0];
  for (let i = 1; i < line.length; i++) run.push(run[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return Array.from({ length: n }, (_, k) => { const t = (k / (n - 1)) * run.at(-1); let i = 1; while (i < run.length - 1 && run[i] < t) i++; const u = (t - run[i - 1]) / (run[i] - run[i - 1] || 1); return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * u, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * u]; });
};

// The drawing's parts that the sculpted surfaces replace in the 3D view.
export const SCULPTED = /^(chassis\.(tub|scuttle|bulkhead|nose|nosefront|nosetip|airbox|bargeboard|headrest|rimpad|tcam|tcamstalk|mirror|mirrorpost|bracket|rocker)|pod[NF]\.(inlet|body|taper|flipup)|cover\.engine|(front|rear)[NF]\.(leg|pushrod|trackrod|balljoint|innerball|pushball|rockerball|trackball|rackball|brakeduct)|gearbox\.(bracket|case|crash|light|damper|rocker)|engine\..*|(front|rear)Wing\..*|chassis\.(floor|floor-rear|plank|diffuser|fence))$/;

export function body2004(S) {
  const { tub: TUB, pod: POD, cover: COVER } = S;
  const M = S.mats;
  // How far ahead of the 2004-09 cars' place this car's cockpit sits, and a second colour on the tub (S.tubPaint: mat,
  // at(x, y, z), fine: the stretch where its edge runs).
  const CK = S.cockpit ?? 0, TP = S.tubPaint;
  const wellD = (x) => (TUB.zt(x) - S.well.floor) * smooth01((x - S.well.x0) / 3) * smooth01((S.well.x1 - x) / 5);

  // One near-side sidepod section, CCW from the foot: up the flank to the shoulder's edge, over the top to the seam, down
  // the inner wall. Behind the inlet the edge leaves the flank and becomes a shelf (yo well outside yu).
  const podOutline = (x) => rolled(x, podSkin(x));
  function podSkin(x) {
    const yf = POD.yf(x), ym = POD.ym(x), yu = POD.yu(x), yo = POD.yo(x), ze = POD.ze(x), ys = POD.ys(x), zs = POD.zs(x), zb = POD.zb(x), zm = POD.zm(x);
    const e = smooth01((yo - yu) / 3); // 0: one round flank; 1: a sharp shelf
    const my = ys + POD.my(x) * (yo - ys), top = [[my, zm], POD.dip ? POD.dip(x) : [ys + 0.42 * POD.my(x) * (yo - ys), zm + POD.mz(x) * (zs - zm)], [ys, zs]]; // dip: a point of its own in a top scooped out between shoulder and seam
    const over = spline([[yo, ze + 0.1], ...top], 8);
    // The shelf's underside follows its top; the flank ends below it.
    const under = (y) => Math.min(ze, skinZ(over, Math.min(y, yo - 0.05))) - 1.2 * e;
    const flank = spline([[yf, zb], [ym, zb + 0.42 * (under(yu) - zb)], [yu, under(yu)]], 9);
    const lip = [0.2, 0.4, 0.6, 0.8, 1].map((t) => [yu + t * (yo - yu), t === 1 ? ze - 0.45 * e : under(yu + t * (yo - yu))]);
    let skin = [...flank, ...lip, ...over];
    if (e < 1) {
      // Ahead of the shelf the flank rolls over into the top without an edge.
      const whole = spline([[yf, zb], [ym, zb + 0.42 * (ze - zb)], [yo, ze], [yo - 0.22 * (yo - my), ze + 0.72 * (zm - ze)], ...top], 12);
      const round = [...resample(whole.slice(0, 25), 24), ...resample(whole.slice(24), skin.length - 24)];
      skin = skin.map(([y, z], i) => [round[i][0] + (y - round[i][0]) * e, round[i][1] + (z - round[i][1]) * e]);
    }
    const yi = Math.min(POD.inner(x), ys - 0.4);
    const inner = [];
    for (let i = 0; i <= 5; i++) inner.push([yi, zs - 0.4 + (zb + 0.1 - zs + 0.4) * (i / 5)]);
    return [...skin, ...inner];
  }
  // The inlet's edge in the same number of points as a section: along the ray from its middle through each point.
  function mouthRing(section, k) {
    const { y0, y1, z0, z1, n = 5, slant = 0, wedge = 0 } = S.mouth; // wedge: how far its lower lip climbs toward the outer end
    const [cy, cz] = [(y0 + y1) / 2, (z0 + z1) / 2], [hw, hh] = [((y1 - y0) / 2) * k, ((z1 - z0) / 2) * k];
    return section.map(([y, z]) => {
      const dy = y - cy, dz = z - cz;
      const s = 1 / (Math.abs(dy / hw) ** n + Math.abs(dz / hh) ** n) ** (1 / n);
      const lift = 1 - wedge * smooth01((cy + dy * s - y0) / (y1 - y0));
      return [cy + dy * s + slant * dz * s * smooth01((dy * s) / hw), wedge ? z1 - (z1 - cz - dz * s) * lift : cz + dz * s];
    });
  }
  // Over the pod's last stretch its outer side rolls round towards the inlet (POD.roll: length, share of the way in, the
  // same for heights); the seam and the inner wall stay where they are.
  function rolled(x, skin) {
    const { length, share, rise = 0.4 } = POD.roll ?? {};
    const s = length ? Math.min(1, (x - POD.front + length) / length) : 0;
    if (s <= 0) return skin;
    const k = share * (1 - Math.sqrt(1 - s * s)), ring = mouthRing(skin, 1.12);
    return skin.map(([y, z], i) => { const w = k * smooth01((y - S.mouth.y0) / (S.mouth.y1 - S.mouth.y0)); return [y + (ring[i][0] - y) * w, z + (ring[i][1] - z) * w * rise * smooth01((z - skin[0][1]) / 12)]; }); // its foot stays on the floor
  }
  const podTop = (x, y) => skinZ(podOutline(x).slice(23, 49), y);

  // Engine cover: the outer skin from seam to seam over the shoulders, the waist and the crest, and the same curve back
  // inside it, a shell.
  function coverOutline(x) {
    const ys = COVER.ys ? COVER.ys(x) : POD.ys(x), zs = COVER.zs ? COVER.zs(x) : POD.zs(x);
    const { ysh, zsh, yn, zn, yt, zt } = COVER;
    const low = spline([[ys, zs], [(ys + ysh(x)) / 2 + 0.6, zs + 0.62 * (zsh(x) - zs)], [ysh(x), zsh(x)], [yn(x) + 0.35 * (ysh(x) - yn(x)), zsh(x) + 0.4 * (zn(x) - zsh(x))], [yn(x), zn(x)]], 7);
    const r = Math.min(yt(x), 0.3 * (zt(x) - zn(x)) + 0.3);
    const crest = [...range(0, 1, 1 / 6).slice(1).map((t) => [yn(x) + (yt(x) - yn(x)) * t, zn(x) + (zt(x) - r - zn(x)) * t]), ...range(0, 1, 1 / 6).slice(1).map((t) => { const a = (t * Math.PI) / 2; return [yt(x) * Math.cos(a), zt(x) - r + r * Math.sin(a)]; })];
    const half = [...low, ...crest];
    const outer = [...half, ...half.slice(0, -1).reverse().map(([y, z]) => [-y, z])];
    const T = 0.8;
    const inner = outer.map((p, i) => {
      const a = outer[Math.max(0, i - 1)], b = outer[Math.min(outer.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const q = [p[0] - ((b[1] - a[1]) / l) * T, p[1] + ((b[0] - a[0]) / l) * T];
      return Math.sign(q[0]) === Math.sign(p[0]) || Math.abs(p[0]) < 0.01 ? q : [0, q[1]];
    });
    return { outer, poly: [...outer, ...inner.reverse()] };
  }
  const coverTop = (x, y) => skinZ(coverOutline(x).outer, y);

  // The tub's section with the cockpit sunk into its top: the skin outside the opening's edge at even steps, then the
  // edge, an upright wall and the floor, so the wall's top is one clean line from station to station.
  function tubSection(x) {
    let fine = superSection({ a: TUB.a(x), zb: TUB.zb(x), zt: TUB.zt(x), nTop: S.nTop(x), nBot: S.nBot(x), taper: S.taper(x), N: 360 });
    // Ridges along the top's edges (2010-13): S.crest(x, |y|) is how much higher the skin stands there.
    if (S.crest) fine = fine.map(([y, z]) => [y, z > (TUB.zb(x) + TUB.zt(x)) / 2 ? z + S.crest(x, Math.abs(y)) : z]);
    const w = Math.min(S.well.w(x), TUB.a(x) * 0.6);
    const top = fine.slice(0, 181);
    const topZ = (y) => skinZ(top, y);
    const outside = [[-w, topZ(-w)], ...fine.filter(([y, z], i) => !(i < 181 && Math.abs(y) <= w && z > (TUB.zb(x) + TUB.zt(x)) / 2))];
    // From the left edge down round the underside and up to the right one.
    const cut = outside.slice(1).findIndex(([y], i, l) => i > 0 && y < 0 && l[i - 1][0] > 0) + 1;
    const arc = [outside[0], ...outside.slice(1 + cut - 1), ...outside.slice(1, cut), [w, topZ(w)]];
    const run = [0];
    for (let i = 1; i < arc.length; i++) run.push(run[i - 1] + Math.hypot(arc[i][0] - arc[i - 1][0], arc[i][1] - arc[i - 1][1]));
    const N = 92;
    const skin = Array.from({ length: N + 1 }, (_, k) => { const t = (k / N) * run.at(-1); let i = 1; while (i < run.length - 1 && run[i] < t) i++; const u = (t - run[i - 1]) / (run[i] - run[i - 1] || 1); return [arc[i - 1][0] + (arc[i][0] - arc[i - 1][0]) * u, arc[i - 1][1] + (arc[i][1] - arc[i - 1][1]) * u]; });
    const D = wellD(x);
    const wallIn = [[0.12, 0.03], [0.5, 0.4], [0.9, 0.9], [1.6, 1]];
    const k = Math.min(1, w / 4);
    const half = [...wallIn.map(([d, h]) => [w - d * k, h]), ...range(0, 1, 1 / 6).slice(1).map((t) => [(w - 1.6 * k) * (1 - t), 1])];
    const inner = [...half, ...half.slice(0, -1).reverse().map(([y, h]) => [-y, h])].map(([y, h]) => [y, topZ(y) - h * D]);
    return { poly: roundPoly([...skin, ...inner]), shade: [...skin.map(() => 0), ...inner.map(() => (D > 0.4 ? 1 : 0))] };
  }

  function sculpt(CAR) {
    const parts = [];
    const add = (...p) => parts.push(...p);

    // ---- monocoque and nose, one surface ----
    let xs = [...range(CAR.tubRear, CK - 14, 4), ...range(CK - 13, CK + 62, 1), ...range(CK + 64, S.tip - 14, 2.5), ...range(S.tip - 13, S.tip - 2, 1), ...range(S.tip - 1.6, S.tip, 0.4)];
    if (TP) xs = [...xs.filter((x) => x < TP.fine[0] - 0.2), ...range(TP.fine[0], TP.fine[1], 0.15), ...xs.filter((x) => x > TP.fine[1] + 0.2)];
    add({
      kind: "sweep", piece: "chassis", mat: M.body, name: "sculpt.tubnose", F: XF, caps: [M.body, M.body], interior: "carbon2", ...(TP ? { paint: TP.mat } : {}),
      stations: xs.map((x) => { const section = tubSection(x); return { s: r3(x), ...section, ...(TP ? { paint: section.poly.map(([y, z]) => (TP.at(x, y, z) ? 1 : 0)) } : {}) }; }),
    });
    // The keel that carries the lower front wishbones.
    if (S.keel) add({ kind: "sweep", piece: "chassis", mat: M.keel ?? M.body, name: "sculpt.keel", F: XF, caps: [M.keel ?? M.body, M.keel ?? M.body], stations: range(S.keel.x[0], S.keel.x[1], 2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: S.keel.a(x), zb: S.keel.z(x), zt: TUB.zb(x) + 3, nTop: 6, nBot: 2.6, N: 28 })) })) });
    // Pitot mast and telemetry aerials on the nose.
    const [px, ph] = S.pitot;
    add(blade("chassis", M.mast ?? M.body, "sculpt.pitot", [px, 0, TUB.zt(px) - 0.6], [px - 0.8, 0, TUB.zt(px) + ph], 2.6, 0.5), { kind: "tube", piece: "chassis", mat: "steel", name: "sculpt.pitot", points: [[px - 1.4, 0, TUB.zt(px) + ph], [px + 5, 0, TUB.zt(px) + ph + 0.4]], r: 0.22 });
    for (const [x, h] of S.aerials) add({ kind: "tube", piece: "chassis", mat: "black", name: "sculpt.aerial", points: [[x, 0, TUB.zt(x) - 0.5], [x, 0, TUB.zt(x) + h / 2], [x, 0, TUB.zt(x) + h]], r: 0.14 });

    // ---- cockpit: windscreen lip, seat, belts, headrest ----
    if (S.screen) add({ kind: "sweep", piece: "chassis", mat: M.body, name: "sculpt.screen", F: XF, caps: [M.body, M.body], stations: range(S.screen[0], S.screen[1], 1).map((x) => { const t = (S.screen[1] - x) / (S.screen[1] - S.screen[0]); return { s: r3(x), poly: roundPoly(superSection({ a: 4 + 7 * t, zb: TUB.zt(x) - 1.6, zt: TUB.zt(x) + 0.1 + S.screen[2] * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5), nTop: 2.6, nBot: 6, N: 32 })) }; }) });
    const f = S.well.floor;
    add({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [CK - 6, -11, f], max: [CK + 24, 11, f + 3], r: 1.4 });
    add({ kind: "shape", piece: "chassis", mat: "pad", name: "sculpt.seat", F: YF, outline: ccw([[-9, f], [-1, f], [-4.5, f + 20], [-9, f + 23]].map(([x, z]) => [x + CK, z])), s0: -12, s1: 12, bevel: 0.9 });
    add(...both({ kind: "box", piece: "chassis", mat: "pad", name: "sculpt.seat", min: [CK - 6, 11, f], max: [CK + 20, 15, f + 9], r: 1.8 }));
    add(...both({ kind: "sweep", piece: "chassis", mat: M.belt ?? "suede", name: "sculpt.belt", F: YF, caps: [M.belt ?? "suede", M.belt ?? "suede"], stations: [3.4, 8].map((y) => ({ s: y, poly: roundPoly(ccw([[-5.6, f + 21], [-2.4, f + 19.4], [1.2, f + 4.4], [18, f + 3.8], [18, f + 3.2], [0.6, f + 3.6], [-3, f + 18.8], [-5.6, f + 20.2]].map(([x, z]) => [x + CK, z]))) })) }));
    // The removable headrest lines the opening's rear in a horseshoe.
    add(...both({ kind: "sweep", piece: "chassis", mat: M.pad ?? "pad", name: "sculpt.headrest", F: XF, caps: [M.pad ?? "pad", M.pad ?? "pad"], stations: range(S.well.x0 + 1.5, S.well.x0 + 28, 2).map((x) => { const y = S.well.w(x); return { s: r3(x), poly: roundPoly(rounded4(y - 2.6, TUB.zt(x) - 3.6, 4.4, 7.6, 1.5)) }; }) }));
    add({ kind: "box", piece: "chassis", mat: M.pad ?? "pad", name: "sculpt.headrest", min: [S.well.x0 + 0.6, -S.well.w(S.well.x0 + 2) + 2, TUB.zt(S.well.x0) - 8], max: [S.well.x0 + 5, S.well.w(S.well.x0 + 2) - 2, TUB.zt(S.well.x0) + 5], r: 2 });

    // ---- roll structure and airbox ----
    // The block behind the driver's head, the neck above it, and the box with its mouth: open 180 mm deep.
    if (S.hoop) add({ kind: "sweep", piece: "chassis", mat: M.hoop ?? M.airbox, name: "sculpt.hoop", F: XF, caps: [M.hoop ?? M.airbox, M.hoop ?? M.airbox], stations: S.hoop.map(([x, a, zb, zt, n]) => ({ s: x, poly: roundPoly(superSection({ a, zb, zt, nTop: n ?? 2.6, nBot: 6, N: 40 })) })) });
    const A = S.airbox;
    const egg = (x, k = 1, w = 1) => superSection({ a: A.a(x) * k * w, zb: A.zc + (A.zb(x) - A.zc) * k, zt: A.zc + (A.zt(x) - A.zc) * k, nTop: A.n?.[0] ?? 2.2, nBot: A.n?.[1] ?? 2.4, N: 56 }).map(([y, z]) => [y * (1 + ((A.wedge ?? 0) * (z - A.zc)) / (A.zt(x) - A.zc)), z]);
    add({ kind: "sweep", piece: "chassis", mat: M.airbox, name: "sculpt.airbox", F: XF, caps: [M.airbox, "open"], stations: [...range(A.rear, A.front, 1.5).map((x) => ({ s: r3(x), poly: roundPoly(egg(x)) })), { s: r3(A.front + 0.7), poly: roundPoly(egg(A.front, 0.95)) }, { s: r3(A.front + 0.6), poly: roundPoly(egg(A.front, A.lip ?? 0.88, A.lipW)) }] });
    add({ kind: "sweep", piece: "chassis", mat: "black", name: "sculpt.throat", F: XF, caps: ["void", "open"], stations: [{ s: r3(A.front - 14), poly: roundPoly(egg(A.front, (A.lip ?? 0.88) * 0.86, A.lipW)) }, { s: r3(A.front + 0.6), poly: roundPoly(egg(A.front, A.lip ?? 0.88, A.lipW)) }] });
    // The neck, in the airbox's colour or in two from A.split upwards.
    const neck = (mat, rows) => add({ kind: "sweep", piece: "chassis", mat, name: "sculpt.neck", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: [mat, mat], stations: rows.map(([z, x0, x1, w]) => ({ s: z, poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: A.neckN ?? 2.8, nBot: A.neckN ?? 2.8, N: 40 }).map(([u, v]) => [u + (x0 + x1) / 2, v])) })) });
    if (A.neck) for (const [mat, rows] of A.split ? [[M.hoop ?? M.airbox, A.neck.filter(([z]) => z <= A.split)], [M.airbox, A.neck.filter(([z]) => z >= A.split)]] : [[M.airbox, A.neck]]) neck(mat, rows);
    // The camera housing on the airbox and the blades beside it.
    if (S.tcam) {
      const { x, z, half, chord = 9, mat = "carbon", foot } = S.tcam;
      add({ kind: "sweep", piece: "chassis", mat: M.tcamfoot ?? "black", name: "sculpt.tcamstalk", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: ["black", "black"], stations: [[foot, 12], [foot + 1.2, 9.5], [z, 6]].map(([h, c]) => ({ s: h, poly: roundPoly(rounded4(x, 0, c, 2.6, 1.2)) })) });
      add({ kind: "sweep", piece: "chassis", mat, name: "sculpt.tcam", F: YF, caps: ["void", "void"], stations: [[-half, 0.88], [-half + 0.7, 1], [half - 0.7, 1], [half, 0.88]].map(([y, k]) => ({ s: y, poly: roundPoly(ccw(rounded4(x, z, chord * k, 3 * k, 1.3 * k))) })) });
    }

    // ---- mirrors ----
    if (S.mirror) {
      const { x, y0, y1, z, h = 5.4, d = 8, sweep = 0.25, stay } = S.mirror;
      const cx = (y) => x - (y - y0) * sweep;
      add(...both({ kind: "sweep", piece: "chassis", mat: M.mirror ?? M.body, name: "sculpt.mirrorN", F: YF, caps: [M.mirror ?? M.body, M.mirror ?? M.body], stations: range(y0, y1, 1.2).map((y, i, l) => { const e = Math.min(i, l.length - 1 - i); const k = e === 0 ? 0.72 : e === 1 ? 0.92 : 1; return { s: r3(y), poly: roundPoly(ccw(superSection({ a: (d / 2) * k, zb: -h * 0.5 * k, zt: h * 0.5 * k, nTop: 2.6, nBot: 3, N: 28 }).map(([u, v]) => [cx(y) + (u < 0 ? u * 0.55 : u), z + v]))) }; }) }));
      add(...both({ kind: "sweep", piece: "chassis", mat: "chrome", name: "sculpt.mirrorglassN", F: YF, caps: ["chrome", "chrome"], stations: range(y0 + 1.2, y1 - 1.2, 2).map((y) => ({ s: r3(y), poly: roundPoly(ccw(rounded4(cx(y) - d * 0.275 - 0.1, z, 0.5, h * 0.74, 0.2))) })) }));
      for (const [p, q, c, t] of stay) add(...both(blade("chassis", M.stay ?? M.mirror ?? M.body, "sculpt.mirrorstayN", p, q, c, t)));
    }

    // ---- engine cover, a shell from seam to seam ----
    add({ kind: "sweep", piece: "cover", mat: M.cover ?? M.body, name: "sculpt.cover", F: XF, caps: [M.cover ?? M.body, M.cover ?? M.body], stations: range(COVER.rear, COVER.front, 1.5).map((x) => ({ s: r3(x), poly: roundPoly(coverOutline(x).poly) })) });

    // ---- sidepods ----
    // The skin runs forward to the inlet's rounded lip and turns in: a real mouth, its duct running back past the radiator.
    const front = podOutline(POD.front);
    const mouth = (k) => mouthRing(front, k);
    const mix = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
    const lean = (x, poly) => poly.map(([y, z]) => [r3(y), r3(z), r3(POD.lean ? POD.lean(x, y, z) : 0)]);
    const M0 = mouth(1);
    const depth = S.mouth.depth ?? 2.4;
    const podStations = [...range(POD.rear, POD.front, 1.5).map((x) => ({ s: r3(x), poly: lean(x, podOutline(x)) })), ...[[0.3, 0.55], [0.62, 0.86], [0.88, 1], [1, 0.8]].map(([t, d]) => ({ s: r3(POD.front + depth * d), poly: lean(POD.front, mix(front, M0, t)) }))];
    add(...both({ kind: "sweep", piece: "podN", mat: M.pod ?? M.body, name: "sculpt.podN", F: XF, caps: [M.pod ?? M.body, "open"], stations: podStations }));
    add(...both({ kind: "sweep", piece: "podN", mat: M.duct ?? "carbon2", name: "sculpt.ductN", F: XF, caps: ["void", "open"], stations: (S.mouth.duct ?? [[-46, 0.94], [-30, 1], [-6, 0.96], [0, 1]]).map(([d, k]) => ({ s: r3(POD.front + depth * 0.8 + d), poly: lean(POD.front, mouth(k)) })) }));
    // Gills in the pod's shoulder: a dark slit under a raised lip, following the skin.
    for (const { x, from: g0, to: g1, slant = 0, h = 0.8, w = 2.2 } of S.gills ?? []) {
      const line = range(g0, g1, (g1 - g0) / 9);
      const at = (t, dx) => { const q = x + slant * (t - g0) + dx; const o = podOutline(q); const i = 14 + t * 30; const j = Math.min(o.length - 2, Math.floor(i)); const u = i - j; return [q, o[j][0] + (o[j + 1][0] - o[j][0]) * u, o[j][1] + (o[j + 1][1] - o[j][1]) * u]; };
      const nrm = (t, dx) => { const a = at(Math.max(0, t - 0.03), dx), b = at(t + 0.03, dx); const l = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1; return [(b[2] - a[2]) / l, -(b[1] - a[1]) / l]; };
      const tube = (mat, name, dx, up, rr) => add(...both({ kind: "tube", piece: "podN", mat, name, points: line.map((t) => { const p = at(t, dx), n = nrm(t, dx); const k = Math.max(0, Math.sin((Math.PI * (t - g0)) / (g1 - g0))) ** 0.5; return [p[0], p[1] + n[0] * up * k, p[2] + n[1] * up * k].map(r3); }), r: rr }));
      tube(M.pod ?? M.body, "sculpt.gillN", 0, h * 0.35, 0.55);
      tube("void", "sculpt.gillslitN", -w * 0.45, 0.02, 0.5);
    }

    // ---- barge boards ----
    for (const b of S.boards ?? []) add(...both({ kind: "sweep", piece: "chassis", mat: b.mat, name: b.name ?? "sculpt.bargeboardN", F: XF, caps: [b.mat, b.mat], label: b.label, stations: range(b.x[0], b.x[1], 1).map((x) => { const [a, c] = [b.z0(x), b.z1(x)]; const n = 6; return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 1 / n).map((t) => [b.y(x, t), a + (c - a) * t]), b.t ?? 0.7)) }; }) }));

    // ---- suspension: carbon blades ----
    for (const end of ["front", "rear"]) for (const [name, p, q, c, t, tilt, mat] of S.members[end]) add(...both(blade(`${end}N`, mat ?? "carbon", `${end}N.${name}`, p, q, c, t, tilt)));
    // Brake ducts: a drum on the wheel's inner side with its scoop at the leading edge.
    for (const [end, x, yc, width] of [["front", CAR.frontAxle, CAR.frontY, CAR.frontW], ["rear", CAR.rearAxle, CAR.rearY, CAR.rearW]])
      for (const [tag, side] of [["N", 1], ["F", -1]]) {
        const inner = yc - width / 2;
        const F = { o: [x, side * inner, CAR.tyreR], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
        add({ kind: "lathe", piece: `${end}${tag}`, mat: "carbon", name: `${end}${tag}.drum`, F, profile: [[3, 15.4], [0.4, 15], [-0.6, 13.6], [-0.8, 9], [0.4, 7.4], [0.6, 0.2]] });
        const zc = CAR.tyreR + 3;
        const m = (k) => rounded4(zc, inner - 3.6, 12 * k, 5.4 * k, 1.9 * k).map(([a, b]) => [side * b, a]);
        add({ kind: "sweep", piece: `${end}${tag}`, mat: "carbon", name: `${end}${tag}.scoop`, F: XF, caps: ["carbon", "void"], stations: [[-3, 0.5], [4, 0.8], [10, 0.96], [16, 1], [16.4, 0.95], [16.2, 0.84], [10, 0.72]].map(([d, k]) => ({ s: x + d, poly: roundPoly(ccw(m(k))) })) });
      }
    if (S.extra) add(...S.extra({ CAR, podOutline, podTop, coverOutline, coverTop }));
    return parts;
  }
  return { sculpt, podOutline, coverOutline, podTop, coverTop };
}
