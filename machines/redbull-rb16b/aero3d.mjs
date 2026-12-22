// The RB16B's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within the
// rules of 2021: a front wing 2,000 mm wide with at most five elements and plain endplates (since 2019), its middle 500 mm
// neutral; a rear wing 1,050 mm wide between its endplates' outer faces (since 2019) on one pylon that comes over the
// exhaust and hooks onto the main plane from above, whose flap the driver may open (the drag reduction system); a floor
// 1,600 mm wide cut away diagonally ahead of the rear wheels (2021), and a diffuser that starts 175 mm ahead of the rear
// axle. The wings' sections, the floor's underside, the diffuser's inner channels and the inside of the DRS actuator were
// never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing's edge at x = 334, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, both, ccw, pair, r3, roundPoly, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

const BLUE = "matteblue", RED = "mattered", BLACK = "black", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

// ---------- front wing ----------
// A main plane right across, swept back to its ends; outside the neutral middle four slotted flaps over it, all rolled
// down to the main plane at their inner ends; outboard of the adjuster (y = 77) the flaps step up again.
const FRONT = {
  span: 97, inner: 27, step: 77,
  lead: curve([[0, 334], [14, 333.8], [25, 333], [30, 331], [36, 329.8], [45, 330.2], [52, 329.8], [58, 327], [65, 323], [72, 319], [80, 315], [90, 311.6], [97, 310]]), zl: curve([[0, 7.4], [26, 7.4], [32, 9.6], [40, 9.2], [50, 8.6], [60, 9.6], [70, 11.8], [80, 12.8], [90, 12.8], [97, 12.2]]),
  rear: 316, zr: 9.6,
  trail: curve([[27, 300], [28.6, 292], [31, 284], [35, 276.6], [42, 272], [50, 271], [60, 274], [70, 276.6], [76.8, 277]]), zt: curve([[27, 11.4], [28.4, 15.6], [30, 19.4], [33, 23], [38, 25.8], [45, 26.6], [55, 25.2], [65, 22.8], [72, 21.6], [76.8, 21.6]]),
  trail2: curve([[77, 275.6], [85, 273.4], [97, 270.6]]), zt2: curve([[77, 24.4], [84, 27.2], [91, 27.8], [97, 26.6]]),
  // Where each element ends along the chord, and how far up its rear edge stands.
  cuts: [[0, 0], [0.13, 0.12], [0.3, 0.24], [0.53, 0.42], [0.73, 0.67], [1, 1]],
};
export const cut = (i, y, out = y > FRONT.step) => { const [t, f] = FRONT.cuts[i], { lead, zl } = FRONT, trail = out ? FRONT.trail2 : FRONT.trail, zt = out ? FRONT.zt2 : FRONT.zt; return [lead(y) + (trail(y) - lead(y)) * t, zl(y) + (zt(y) - zl(y)) * f + (i ? 0.45 : 0)]; };
export function frontWing(CAR, M = model()) {
  const v = Math.abs, { inner, step, span, lead, zl, rear, zr } = FRONT;
  wing(M, "frontWing", BLUE, "frontWing.main", -inner, inner, 1.5, (y) => between([lead(v(y)), zl(v(y))], [rear, zr], 0.11, 0.01), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.lip", label: "fwmain", points: range(-span, span, 3).map((y) => [r3(lead(v(y)) - 0.2), r3(y), r3(zl(v(y)) - 0.5)]), r: 0.5 });
  for (const s of [1, -1]) {
    const at = (i, out) => (y) => { const [x0, z0] = cut(i, v(y), out), [x1, z1] = cut(i + 1, v(y), out); return between([x0 - (i ? 0.7 : 0), z0 + (i ? 0.6 : 0)], [x1, z1], i > 1 ? 0.08 : 0.07, 0.07); };
    for (const i of [0, 1, 2, 3, 4]) {
      const label = i ? (i > 2 ? "fwflap2" : "fwflap") : "fwmain", name = i ? `frontWing.flap${i > 1 ? i : ""}` : "frontWing.main";
      const from = inner + [0, 0.6, 1.2, 1.8, 2.4][i];
      if (i < 3) wing(M, "frontWing", BLUE, name, s * from, s * span, 1.2, at(i, false), label, "carbon");
      else { wing(M, "frontWing", BLUE, name, s * from, s * (step - 0.2), 1.2, at(i, false), label, "carbon"); wing(M, "frontWing", BLUE, `${name}out`, s * (step + 0.2), s * span, 1, at(i, true), label, "carbon"); }
    }
    // Each slot shows as a dark line; short bright brackets bridge it.
    for (const i of [1, 2, 3, 4]) for (const [y0, y1] of i < 3 ? [[inner + 1 + i, span]] : [[inner + 1 + i, step - 0.6], [step + 0.6, span]]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "void", name: "frontWing.slot", label: i > 2 ? "fwflap2" : "fwflap", points: range(y0, y1, 1.8).map((y) => { const [x, z] = cut(i, y); return [r3(x + 0.1), r3(s * y), r3(z + 0.15)]; }), r: 0.4 });
    for (const [y0, y1] of [[32, step - 0.6], [step + 0.6, span]]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", label: "gurney", points: range(y0, y1, 2.2).map((y) => { const [x, z] = cut(5, y); return [r3(x), r3(s * y), r3(z + 0.4)]; }), r: 0.26 });
    for (const [i, y] of [[1, 38], [1, 52], [1, 66], [2, 44], [2, 60], [2, 86], [3, 42], [3, 58], [3, 70], [4, 46], [4, 62], [4, 88]]) { const [x, z] = cut(i, y); M.shape("frontWing", "alu", YF, ccw([[x + 1.8, z - 0.2], [x - 2, z + 1], [x - 2.2, z + 1.8], [x + 1.6, z + 0.6]]), s * y - 0.14, s * y + 0.14, { name: "frontWing.bracket", label: "adjuster" }); }
    // The adjuster stands in the step between the flaps' two parts: a thin arm with a screw at its rear end.
    { const p = [2, 3, 4, 5].map((i) => cut(i, step + 0.1)); M.tube("frontWing", "alu", [[p[0][0] + 3, s * step, p[0][1] + 0.4], [p[1][0], s * step, p[1][1] + 1.4], [p[2][0], s * step, p[2][1] + 1.6], [p[3][0] + 2, s * step, p[3][1] + 1.2]], 0.42, { name: "frontWing.adjuster", label: "adjuster" }); const [x, z] = p[2]; M.lathe("frontWing", "alu", { o: [x - 0.6, s * step, z + 1.8], a: [0.3, 0, 0.954], u: [0, 1, 0], v: [-0.954, 0, 0.3] }, [[-0.4, 1.1], [0.4, 1.1], [0.5, 0.7], [0.2, 0.01]], { name: "frontWing.adjuster", label: "adjuster" }); }
    // The screwed hatch on the neutral middle.
    for (const [x, y] of [[327, 5], [327, 12], [321, 13], [318, 13], [318, 7], [318, 1.4]]) M.bolt("frontWing", [x, s * y, 10.6 - 0.05 * (x - 320)], [0, 0, 1], 0.36, 0.12);
    // Two strakes under each side of the main plane.
    for (const y of [52, 74]) M.shape("frontWing", "carbon2", YF, ccw([[FRONT.lead(y) - 5, FRONT.zl(y) - 0.4], [FRONT.lead(y) - 34, FRONT.zl(y) + 2.4], [FRONT.lead(y) - 40, 5.4], [FRONT.lead(y) - 14, 5.2]]), s * y - 0.25, s * y + 0.25, { bevel: 0.08, name: "frontWing.strake", label: "vane" });
  }
  // Endplate: one plain upright board, its upper front corner clipped, and a foot that curls outward.
  const plan = curve([[256, 98.6], [280, 98.2], [300, 97.6], [318, 97]]);
  const topZ = curve([[256.8, 27.6], [275, 28.4], [300, 28.6], [313, 28], [315.6, 27.4], [317, 25.6]]);
  const plate = (mat, name, from, to, z0, z1, off, label = "endplate", t = 0.75) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label, F: XF, caps: [mat, mat], stations: range(from, to, 1.01).map((x) => { const y = plan(x) + off, a = z0(x), b = z1(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y, a + (b - a) * q]), t)) }; }) }));
  plate(BLUE, "frontWing.endplate", 257, 317.6, () => 8.6, topZ, 0);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.footplate", label: "footplate", F: XF, caps: ["carbon2", "carbon2"], stations: range(256, 317, 1.4).map((x) => { const y = plan(x), k = Math.sin((Math.PI * (x - 256)) / 61) ** 0.6; return { s: r3(x), poly: roundPoly(sheet([[y - 3.4, 5.8], [y - 1.2, 5.6 + 0.3 * k], [y + 0.5, 6.6 + 0.9 * k], [y + 1.1, 8.6 + 0.6 * k]], 0.7)) }; }) }));
  for (const [x, z] of [[312, 25], [312, 11], [262, 25], [262, 11], [288, 10.6]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.4), z], [0, s, 0], 0.32, 0.15);
  return M;
}

// ---------- rear wing ----------
// Spoon-shaped: the main plane's leading edge sinks toward the middle, and the flap's trailing edge dips over the actuator.
const spoon = (y) => 1 - smooth01((y - 8) / 34);
const REAR = {
  y: 51.8,
  mats: { wing: BLUE, plate: BLUE, inner: "carbon2", under: BLACK },
  elements: [
    [(y) => [-168.6 + 0.8 * spoon(y), 92.4 - 2.6 * spoon(y)], (y) => [-195.4, 97.4 - 0.8 * spoon(y)], 0.1],
    [(y) => [-194.2, 98.4 - 0.8 * spoon(y)], (y) => [-207.4, 107.6 - 1.4 * (1 - smooth01(y / 5))], 0.1],
  ],
  separators: [], separator: [[-190, 98], [-194, 100], [-196, 102.4], [-195, 103], [-191, 100]],
  plate: [[-170.5, 82], [-170.5, 103], [-200, 103.6], [-226, 96], [-206, 70], [-190, 70]],
  bolts: [],
};
// The outer plate's front and rear edges by height; ahead of the rear wheel its lower front turns in toward the lower plate.
const EDGE = {
  front: curve([[67.6, -159], [72, -160.8], [80, -164], [91, -168], [98, -169.8], [101, -171], [103, -173.4], [103.6, -176]]),
  rear: curve([[67.6, -219.4], [80, -223.6], [91.5, -227.6], [96, -229.4]]),
};
const FOLD = { top: 84, y0: 43.6 };
const plateY = (x, z) => { const k = smooth01((FOLD.top - z) / 15) * smooth01((x + 188) / 14); return REAR.y + 0.2 - (REAR.y - FOLD.y0) * k; };
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  const Y0 = REAR.y;
  for (const p of M.parts) if (/^rearWing\.flap$/.test(p.name)) { delete p.paint; for (const s of p.stations) delete s.paint; }
  M.parts = M.parts.filter((p) => !/^rearWing\.endplate(in)?$/.test(p.name));
  // Its upper edge: level over the wing, then a curved cut down to the pointed rear tip.
  const topEdge = curve([[-229.4, 96.2], [-212.4, 95.8], [-211.4, 96.4], [-208.6, 99.6], [-204.6, 102.6], [-200, 103.7], [-176, 103.6], [-172.6, 102.8], [-170, 98.6]]);
  const skin = (name, mat, off) => M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat, name, label: "rwendplate", F: XF, caps: [mat, mat], stations: range(-229, -159.6, 0.9).map((x) => {
    let z0 = 67.6; while (z0 < 96 && EDGE.rear(z0) > x) z0 += 0.2; while (z0 < 103 && EDGE.front(z0) < x) z0 += 0.2;
    let z1 = x > -170 ? 67.8 : topEdge(x); if (x > -170) while (z1 < 98.6 && EDGE.front(z1) > x) z1 += 0.2;
    if (x > -170) { z0 = 67.6; } z1 = Math.max(z0 + 0.3, z1);
    return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.05).map((q) => { const z = z0 + (z1 - z0) * q; return [plateY(x, z) + off, z]; }), 0.6)) };
  }) }));
  skin("rearWing.endplate", BLUE, 0.6);
  skin("rearWing.endplatein", BLUE, 0);
  // The lower plate stands further in, black, joined to the outer one by a fold; its foot rises to the rear in small steps.
  const low = curve([[-216.8, 55], [-212, 53.4], [-205, 50], [-202, 46.4], [-196, 43.6], [-188, 39.4], [-180, 37], [-160, 36]]);
  const lowRear = curve([[36, -186], [40, -189], [46, -201.6], [50, -205], [55, -216.6], [62, -217.6], [68, -218.6], [76, -219]]);
  M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat: BLACK, name: "rearWing.lowerplate", label: "rwendplate", F: XF, caps: [BLACK, BLACK], stations: range(-216.4, -160, 1).map((x) => { const step = Math.floor((x + 217) / 2.2) * 2.2 - 217, z0 = x < -203 ? low(x) : low(step + 1.1), z1 = 80; return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.05).map((q) => { const z = z0 + (z1 - z0) * q; return [Y0 - 0.55 - (Y0 - FOLD.y0) * smooth01((FOLD.top - z) / 15), z]; }), 0.6)) }; }) }));
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const x = -166 - 8.2 * i - (i > 1 ? 4 : 0); M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slit", label: "rwendplate", points: range(0, 1, 0.125).map((t) => { const z = 68 + 8.4 * t, q = x + 1.5 - 4.6 * t ** 2.4; return [r3(q), r3(s * (plateY(q, z) + 0.92)), r3(z)]; }), r: 0.55 }); }
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slot", label: "rwflap", points: range(-Y0 + 0.4, Y0 - 0.4, 6).map((y) => [-194.8, r3(y), r3(97.9 - 0.8 * spoon(Math.abs(y)))]), r: 0.45 });
  // DRS: the actuator sits in a slim pod on the pylon's end over the main plane and pulls the flap open about its rear edge.
  const drs = (x) => { const t = (x + 200) / 26; return 1.9 * Math.sin(Math.PI * Math.min(0.94, Math.max(0.06, t))) ** 0.5 + 0.2; };
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon2", name: "rearWing.drs", label: "drs", F: XF, caps: ["carbon2", "carbon2"], stations: range(-200, -174, 1.05).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: drs(x), zb: 104.6 - drs(x) * 0.9, zt: 104.8 + drs(x) * 0.8, nTop: 2.4, nBot: 2.4, N: 32 })) })) });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "steel", name: "rearWing.drsrod", label: "drs", points: [[-198, 0, 104.8], [-203, 0, 105.4], [-206, 0, 105.6]], r: 0.5 });
  for (const s of [1, -1]) M.cyl("rearWing", "alu", { o: [-205.4, s * (Y0 - 0.2), 105.6], a: [0, -s, 0], u: [1, 0, 0], v: [0, 0, 1] }, 0, 1.2, 0.9, { name: "rearWing.drspivot", label: "drs" });
  // One pylon: from the collar round the exhaust it climbs ahead of the main plane and hooks over onto its top.
  const hook = [[62, -152, 11, 1.7], [70, -154, 12, 1.7], [78, -158.4, 12, 1.5], [86, -160.6, 11, 1.3], [94, -161.4, 10.4, 1.15], [99, -163, 10.4, 1.05]];
  const by = (i) => curve(hook.map((h) => [h[0], h[i]]));
  const [hx, hc, hw] = [by(1), by(2), by(3)];
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon2", name: "rearWing.pylon", label: "rwpylon", F: ZF, caps: ["carbon2", "carbon2"], stations: range(62, 99, 1.2).map((z) => ({ s: r3(z), poly: roundPoly(superSection({ a: hc(z) / 2, zb: -hw(z), zt: hw(z), nTop: 2.4, nBot: 2.4, N: 36 }).map(([u, q]) => [u + hx(z), q])) })) });
  M.parts.push({ kind: "shape", piece: "rearWing", mat: "carbon2", name: "rearWing.pylonhook", label: "rwpylon", F: YF, outline: ccw([...range(0, 1, 0.1).map((t) => { const a = Math.PI * (1 - 0.52 * t); return [r3(-170 - 12.2 * Math.cos(a)), r3(98 + 7.6 * Math.sin(a))]; }), [-176, 105.8], [-196, 105.4], [-196, 97.4], [-190, 96.4], [-188.6, 101], [-176, 101.4], ...range(0, 1, 0.2).map((t) => { const a = Math.PI * (0.5 + 0.5 * t); return [r3(-172 - 4.2 * Math.cos(a)), r3(97.8 + 3.6 * Math.sin(a))]; })].map(([x, z]) => [x, z])), s0: -1.05, s1: 1.05, bevel: 0.4 });
  // The pylon parts below round the tailpipe, which passes through it.
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon2", name: "rearWing.pyloncollar", label: "rwpylon", F: XF, caps: ["carbon2", "carbon2"], stations: range(-166, -149, 1).map((x) => { const t = (x + 166) / 17, a = 6.6 + 1 * t; return { s: r3(x), poly: roundPoly(superSection({ a, zb: 69 - a, zt: 69 + a + 0.6, nTop: 2.2, nBot: 2.2, N: 44 })) }; }) });
  for (const s of [1, -1]) M.shape("rearWing", "carbon2", YF, ccw([[-150, 66], [-162, 66], [-178, 47], [-168, 45]]), s * 5.4 - 0.4, s * 5.4 + 0.4, { bevel: 0.15, name: "rearWing.pylonleg", label: "rwpylon" });
  return M;
}

// ---------- floor and diffuser ----------
const FLOOR = {
  plank: 184,
  // 2021: the edge runs in a straight diagonal from 1,600 mm wide by the pods to the inner face of the rear tyres.
  step: [[116, 0], [115, 40], [110, 60], [102, 74], [90, 80], [70, 80], [48, 80], [22, 80], [4, 79.4], [-12, 77.4], [-22, 74], [-60, 66.8], [-100, 59.4], [-116, 56.4], [-126, 54], [-134, 52], [-155, 51.6], [-155, 0]],
  ref: [[184, 0], [183, 9], [178, 13], [166, 14], [110, 22], [30, 25], [-60, 24], [-120, 18], [-137, 15.4], [-137, 0]],
  refY: curve([[184, 10], [166, 14], [110, 22], [30, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top].
  channels: [[-16, 16, -134, -190, 21.5], [16.4, 52, -138, -190, 21.5]],
  fences: [[16.4, -134, -188, 13, 22], [28, -139, -188, 15, 21.8], [40, -139, -188, 15, 21.8], [51.6, -138, -192, 10, 25]],
};
export function floorDetails(CAR, M = model()) {
  floor2004(CAR, FLOOR, M);
  for (const s of [1, -1]) {
    // The Gurney along the exit and the two small upturned wings over its outer ends.
    M.box("chassis", "carbon2", [-190.6, Math.min(s * 17, s * 52), 21.8], [-190.1, Math.max(s * 17, s * 52), 23.6], { r: 0.05, name: "chassis.gurney", label: "diffuser" });
    for (const [x, z] of [[-178, 24], [-183, 26.6]]) M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "chassis.diffwing", label: "diffuser", F: YF, caps: ["carbon2", "carbon2"], stations: range(38, 54, 2).map((y) => (s > 0 ? y : -y)).sort((p, q) => p - q).map((y) => ({ s: y, poly: roundPoly(ccw(sheet([[x, z], [x - 3, z + 0.8], [x - 6, z + 2.6]], 0.55))) })) });
    // The edge's furniture: small fins behind the panel, a raised strip with slots, and the winglets at the diagonal's start.
    for (let i = 0; i < 6; i++) { const x = 46 - 8.4 * i; M.shape("chassis", "carbon2", YF, ccw([[x + 2.4, 10.2], [x - 3, 10.2], [x - 3.4, 13.6], [x - 0.6, 13.8]]), s * (76.6 - 0.2 * i) - 0.25, s * (76.6 - 0.2 * i) + 0.25, { bevel: 0.08, name: "chassis.floorfin", label: "floor" }); }
    M.parts.push({ kind: "sweep", piece: "chassis", mat: "carbon2", name: "chassis.floorwing", label: "floor", F: XF, caps: ["carbon2", "carbon2"], stations: range(-24, -2, 1.1).map((x) => ({ s: r3(x), poly: roundPoly(sheet([[s * 66, 14.6], [s * 70, 15.2], [s * 73.6, 14.4]], 0.55)) })) });
    for (const x of [-3.4, -22]) M.shape("chassis", "carbon2", YF, ccw([[x + 1.4, 10.2], [x - 1.4, 10.2], [x - 1, 14.6], [x + 1, 14.6]]), s * 70 - 0.25, s * 70 + 0.25, { bevel: 0.08, name: "chassis.floorfin", label: "floor" });
    for (let i = 0; i < 4; i++) { const x = -92 - 7 * i, y = 52 - 1.6 * i; M.shape("chassis", "carbon2", YF, ccw([[x + 4, 10.2], [x - 4, 10.2], [x - 5, 15.6], [x - 1, 15.8]]), s * y - 0.25, s * y + 0.25, { bevel: 0.08, name: "chassis.floorfin", label: "floor" }); }
  }
  return M;
}

// The sidepods' own page: the pods with their radiators and feet, the shelves and panels ahead of them, and the bargeboards.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge|turningvane|boomerang|flankboard/.test(name) ? "bargeboard" : /vane|foot|arch|panel|shelf/.test(name) && !/podfoot/.test(name) ? "winglet" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|turningvane|boomerang|flankboard|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
