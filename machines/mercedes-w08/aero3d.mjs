// The W08 EQ Power+'s wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within
// the rules of 2017: a swept front wing 1,800 mm wide, its middle 500 mm neutral; a rear wing 950 mm wide and lower than
// before, on one central pylon, whose flap the driver may open (the drag reduction system); a floor 1,600 mm wide and a
// diffuser that starts 175 mm ahead of the rear axle and rises 175 mm. The wings' sections, the floor's underside, the
// diffuser's inner channels and the inside of the DRS actuator were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing's edge at x = 337.5, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, both, ccw, pair, r3, roundPoly, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

const SILVER = "silver", TEAL = "paintteal", BLACK = "paintblack", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

// ---------- front wing ----------
// A main plane right across, swept back to its ends; outside the neutral middle three slotted flaps over it, all rolled
// down to the main plane at their inner ends. Outboard of y = 67 everything is bare carbon and arches over the wheel's front.
const FRONT = {
  span: 83.4, inner: 25.5, bare: 67,
  lead: curve([[0, 337.5], [4, 337.4], [9.5, 335.6], [25, 333], [41, 330], [55, 326.8], [65, 324.8], [84, 324.2]]), zl: curve([[0, 10], [25, 10], [50, 9.6], [66, 9.4], [74, 12.4], [80, 11], [84, 9]]),
  rear: 311.6, zr: 12.4,
  trail: curve([[25.5, 311.8], [28, 311], [30.4, 309.4], [36, 304.4], [45, 296.4], [55, 287.4], [66, 277.4], [72, 272.2], [84, 266]]), zt: curve([[25.5, 13], [27, 16.4], [28.6, 20.4], [30.4, 23.6], [35, 26], [44, 27.6], [66, 28.9], [72, 29.5], [84, 29.8]]),
  // Where each element ends along the chord, and how far up its rear edge stands.
  cuts: [[0, 0], [0.24, 0.1], [0.55, 0.34], [0.82, 0.68], [1, 1]],
};
export const cut = (i, y) => { const [t, f] = FRONT.cuts[i], { lead, zl, trail, zt } = FRONT; return [lead(y) + (trail(y) - lead(y)) * t, zl(y) + (zt(y) - zl(y)) * f + (i ? 0.5 : 0)]; };
export function frontWing(CAR, M = model()) {
  const v = Math.abs, { inner, bare, span, lead, zl, rear, zr } = FRONT;
  wing(M, "frontWing", SILVER, "frontWing.main", -inner, inner, 1.5, (y) => between([lead(v(y)), zl(v(y))], [rear, zr], 0.09, 0.01), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.lip", label: "fwmain", points: range(-span, span, 3).map((y) => [r3(lead(v(y)) - 0.2), r3(y), r3(zl(v(y)) - 0.5)]), r: 0.6 });
  for (const s of [1, -1]) {
    const at = (i) => (y) => { const [x0, z0] = cut(i, v(y)), [x1, z1] = cut(i + 1, v(y)); return between([x0 - (i ? 0.9 : 0), z0 + (i ? 0.7 : 0)], [x1, z1], i > 1 ? 0.09 : 0.07, 0.07); };
    // An outboard element arches: it stands higher in the middle of its span than at its ends.
    const arched = (i) => (y) => { const e = at(i)(y), k = Math.sin((Math.PI * (v(y) - bare)) / (span - bare)); return { ...e, z: e.z + (i ? 1.6 : 0.4) * k }; };
    for (const i of [0, 1, 2, 3]) {
      const label = i ? (i > 1 ? "fwflap2" : "fwflap") : "fwmain", name = i ? `frontWing.flap${i > 1 ? i : ""}` : "frontWing.main";
      wing(M, "frontWing", SILVER, name, s * (inner + [0, 0.8, 1.6, 2.4][i]), s * bare, 1.2, at(i), label, "carbon");
      wing(M, "frontWing", "carbon2", i ? "frontWing.flapend" : "frontWing.mainend", s * (bare - 0.1), s * span, 1, arched(i), label, "carbon");
    }
    // Each slot shows as a dark line; short bright brackets bridge it.
    for (const i of [1, 2, 3]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "void", name: "frontWing.slot", label: i > 1 ? "fwflap2" : "fwflap", points: range(inner + 2 + i, bare, 1.8).map((y) => { const [x, z] = cut(i, y); return [r3(x + 0.1), r3(s * y), r3(z + 0.2)]; }), r: 0.42 });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", label: "gurney", points: range(31, span - 0.6, 2.5).map((y) => { const [x, z] = cut(4, y); return [r3(x), r3(s * y), r3(z + 0.4)]; }), r: 0.26 });
    for (const [i, y] of [[1, 34], [1, 46], [1, 58], [2, 40], [2, 52], [3, 38], [3, 50]]) { const [x, z] = cut(i, y); M.shape("frontWing", "alu", YF, ccw([[x + 1.8, z - 0.2], [x - 2, z + 1], [x - 2.2, z + 1.9], [x + 1.6, z + 0.7]]), s * y - 0.16, s * y + 0.16, { name: "frontWing.bracket", label: "adjuster" }); }
    // The flaps' adjuster: a thin arm with round screws over the slots at the silver part's outer end.
    { const p = [1, 2, 3].map((i) => cut(i, 65.6)); M.tube("frontWing", "alu", [[p[1][0] + 4, s * 64.8, p[1][1] - 1], [p[1][0] - 1, s * 65.4, p[1][1] + 1.4], [p[2][0] + 1, s * 65.8, p[2][1] + 1.6], [p[2][0] - 4, s * 66, p[2][1] + 3]], 0.45, { name: "frontWing.adjuster", label: "adjuster" }); for (const [x, z] of [p[1], p[2]]) M.lathe("frontWing", "alu", { o: [x - 0.6, s * 65.6, z + 1.8], a: [0.3, 0, 0.954], u: [0, 1, 0], v: [-0.954, 0, 0.3] }, [[-0.4, 1.2], [0.4, 1.2], [0.5, 0.7], [0.2, 0.01]], { name: "frontWing.adjuster", label: "adjuster" }); }
    // The small curved deflector over the slots near the flaps' inner end.
    { const [x, z] = cut(2, 35); M.parts.push({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.deflector", label: "vane", F: XF, caps: ["carbon2", "carbon2"], stations: range(x - 4, x + 4, 1).map((q) => { const t = (q - x + 4) / 8; return { s: r3(q), poly: roundPoly(sheet(range(0, 1, 0.25).map((w) => [s * (35.4 - 1.6 * w * w), z - 1.4 + 3 * (1 - t) * 0.6 + (4.6 - 2.4 * t) * w]), 0.5)) }; }) }); }
    // The screwed hatch on the neutral middle.
    for (const [x, y] of [[331, 5], [331, 12], [325.6, 13], [320.6, 13], [320.4, 7], [320.4, 1.4]]) M.bolt("frontWing", [x, s * y, 12.5 - 0.04 * (x - 320)], [0, 0, 1], 0.4, 0.12);
  }
  // Endplate: bare carbon, turned out toward the rear, highest behind its middle; a footplate rolls out from its lower edge.
  const plan = curve([[264, 90], [276, 88.4], [292, 86.4], [308, 84.8], [321, 83.8]]), top = curve([[264, 27.6], [272, 29.8], [282, 30.8], [298, 30.4], [312, 29.6], [321, 29]]);
  const plate = (mat, name, from, to, z0, z1, off, label = "endplate", t = 0.75) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label, F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const y = plan(x) + off, a = z0(x), b = z1(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y + 0.6 * Math.sin(Math.PI * q) * smooth01((300 - x) / 20), a + (b - a) * q]), t)) }; }) }));
  plate(BLACK, "frontWing.endplate", 264, 320.6, (x) => 9 + 9 * smooth01((272 - x) / 9), top, 0);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.footplate", label: "footplate", F: XF, caps: ["carbon2", "carbon2"], stations: range(265, 322, 1.4).map((x) => { const y = plan(x) - 1.6, o = 90, k = smooth01((x - 262) / 12); return { s: r3(x), poly: roundPoly(sheet([[y - 3, 9.4], [y, 9.2], [y + (o - y) * 0.5, 9 + 0.8 * (1 - k)], [o, 8.2 + 1.4 * (1 - k)]], 0.7)) }; }) }));
  // Two lens-shaped winglets on its outer face, one behind the other.
  for (const [x0, x1, z, w] of [[284, 300, 15.4, 4.2], [270, 283, 19.6, 3.4]]) M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.platewing", label: "endplate", F: XF, caps: ["carbon2", "carbon2"], stations: range(x0, x1, 1).map((x) => { const t = (x - x0) / (x1 - x0), k = Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t))) ** 0.7, y = plan(x); return { s: r3(x), poly: roundPoly(sheet([[y, z + 2.6 * (1 - t)], [y + w * k * 0.5, z + 2.6 * (1 - t) + 0.9 * k], [y + w * k + 0.1, z + 2.6 * (1 - t) + 0.4 * k]], 0.55)) }; }) }));
  for (const [x, z] of [[314, 25], [274, 26]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.4), z], [0, s, 0], 0.35, 0.15);
  // Upright slats inside the plate's rear half.
  for (const [i, x] of [[0, 276], [1, 282], [2, 288]]) plate("carbon2", "frontWing.slat", x - 4, x + 4, () => 24.4, (q) => top(q) - 0.6, -2.4 - 1.1 * i, "vane", 0.5);
  // Two black fences: a tall one over the teal, and a broader one on the bare carbon that carries small shelves.
  const skin = (x, y) => { let z = zl(y); for (let i = 0; i < 4; i++) { const [x0, z0] = cut(i, y), [x1, z1] = cut(i + 1, y); if (x <= x0 && x >= x1) z = z0 + ((z1 - z0) * (x0 - x)) / (x0 - x1); } return z; };
  const fence = (name, mat, from, to, y, up, lift = 0) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label: "vane", F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const z0 = Math.min(skin(Math.min(x, lead(y(x)) - 0.5), y(x)) - 0.4 + lift, up(x) - 0.8); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y(x) + (1 - q) * 0.4 + 0.8 * q * q, z0 + (up(x) - z0) * q]), 0.6)) }; }) }));
  fence("frontWing.fence", BLACK, 300, 327.4, curve([[300, 63.4], [312, 58.6], [327.4, 53]]), curve([[300, 26.6], [307, 28.2], [318, 29.4], [325, 29.6], [327.4, 28.6]]));
  fence("frontWing.fence2", BLACK, 296, 324, curve([[296, 69.6], [310, 67.4], [324, 65.8]]), curve([[296, 20], [300, 21.4], [310, 26.4], [319, 29.6], [324, 29.4]]));
  fence("frontWing.strake", "carbon2", 300, 320, curve([[300, 77], [320, 74.6]]), curve([[300, 21], [312, 22.6], [320, 21]]));
  const shelf = (y0, y1, x, z, d) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.cascade", label: "vane", F: YF, caps: ["carbon2", "carbon2"], stations: range(y0, y1, 1.05).map((y) => { const t = (y - y0) / (y1 - y0); return { s: r3(y), poly: roundPoly(ccw(sheet([[x - 2 * t, z], [x - d * 0.4 - 2 * t, z + 0.6], [x - d - 3 * t, z + 2.6]], 0.55))) }; }) }));
  shelf(66.6, 83, 318, 21.6, 7);
  shelf(67.6, 82.6, 311.6, 24.4, 6.4);
  return M;
}

// ---------- rear wing ----------
// Spoon-shaped: the main plane's leading edge sinks toward the middle, and the flap's trailing edge dips over the actuator.
const spoon = (y) => 1 - smooth01((y - 6) / 34);
const REAR = {
  y: 46.6,
  mats: { wing: SILVER, plate: BLACK, inner: BLACK, under: BLACK },
  elements: [
    [(y) => [-171.4 + 0.6 * spoon(y), 79.2 - 4.4 * spoon(y)], (y) => [-194.4, 81 - 1.6 * spoon(y)], 0.12],
    [(y) => [-193.4, 81.8 - 1.6 * spoon(y)], (y) => [-207.8, 89.8 - 1.8 * (1 - smooth01(y / 6))], 0.1],
  ],
  separators: [], separator: [[-190, 82], [-194, 84], [-196, 86.4], [-195, 87], [-191, 84]],
  plate: [[-170.5, 67.4], [-170.5, 91.5], [-204, 89], [-225.5, 88.4], [-201, 39], [-190, 39]],
  bolts: [],
};
// The plate's front and rear edges by height, and its bulge: out behind the wheel at the top, tucked in below.
const EDGE = {
  front: curve([[26, -197], [34, -192.6], [44, -186], [54, -178.6], [62, -172.4], [67.4, -170.6], [92, -170.4]]),
  rear: curve([[26, -199.4], [39, -201.4], [48, -205.4], [56, -209.4], [61, -215], [72, -219.6], [85.4, -224.8], [92, -226.4]]),
};
const bulge = (x, z) => { const back = smooth01((EDGE.front(z) - 6 - x) / 16); return 2.8 * smooth01((z - 58) / 12) * back - 2.6 * smooth01((64 - z) / 12); };
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  const Y0 = REAR.y;
  // The flap and the main plane are painted on both sides; the livery's teal comes as artwork.
  for (const p of M.parts) if (/^rearWing\.(flap|main)$/.test(p.name)) { delete p.paint; for (const s of p.stations) delete s.paint; }
  M.parts = M.parts.filter((p) => !/^rearWing\.endplate(in)?$/.test(p.name));
  const skin = (name, mat, off, t) => M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat, name, label: "rwendplate", F: ZF, caps: [mat, mat], stations: range(26, 85.4, 1.1).map((z) => { const [x0, x1] = [EDGE.rear(z), EDGE.front(z)]; return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.05).map((q) => { const x = x0 + (x1 - x0) * q; return [x, Y0 + off + bulge(x, z)]; }), t)) }; }) }));
  skin("rearWing.endplate", BLACK, 0.85, 0.6);
  skin("rearWing.endplatein", BLACK, 0.25, 0.6);
  // Its upper edge: straight along the wing, a notch behind it, then the raised rear tip.
  const topEdge = curve([[-226.2, 88.6], [-222, 87.6], [-214, 86.2], [-209, 85.6], [-206.6, 86.6], [-204, 89], [-190, 90.2], [-170.4, 91.6]]);
  for (const [name, off] of [["rearWing.platecorner", 0.85], ["rearWing.platecornerin", 0.25]]) M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat: BLACK, name, label: "rwendplate", F: XF, caps: [BLACK, BLACK], stations: range(-225.4, -170.5, 0.8).map((x) => { let z0 = 84.6; while (z0 < 88 && EDGE.rear(z0) > x) z0 += 0.2; const z1 = Math.max(z0 + 0.3, topEdge(x)); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.25).map((q) => [Y0 + off + bulge(x, z0 + (z1 - z0) * q), z0 + (z1 - z0) * q]), 0.6)) }; }) }));
  // The upright slits low down toward the rear edge.
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const x = -192.6 - 2.6 * i; M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slit", label: "rwendplate", points: range(0, 1, 0.25).map((t) => { const z = 31 + 3.4 * i * 0.6 + 17 * t, q = x + 7.4 * t - 3; return [r3(q), r3(s * (Y0 + 1.14 + bulge(q, z))), r3(z)]; }), r: 0.36 }); }
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slot", label: "rwflap", points: range(-Y0, Y0, 6).map((y) => [-193.9, r3(y), r3(81.3 - 1.6 * spoon(Math.abs(y)))]), r: 0.5 });
  // Five louvres along each endplate's upper front corner, open to the front edge.
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
    const to = -190 + 1.8 * i, z = 88.8 - 2.5 * i, points = (dz) => range(0, 1, 0.1).map((t) => { const x = -172 + (to + 172) * t; return [r3(x), r3(s * (Y0 + 1.12 + bulge(x, z))), r3(z + dz - 1.4 * t ** 3)]; });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0), r: 0.5 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: i < 4 ? TEAL : BLACK, name: "rearWing.gilllip", label: "rwendplate", points: points(-0.85), r: 0.42 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0).map(([x, y, q]) => [x, r3(y - s * 1.26), q]), r: 0.5 });
  }
  // DRS: the actuator's silver pod stands over the wing on the pylon's head and pulls the flap open about its rear edge.
  const drs = (x) => { const t = (x + 187) / 26; return 2.3 * Math.sin(Math.PI * Math.min(0.96, Math.max(0.05, t ** 1.2))) ** 0.55 + 0.2; };
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: SILVER, name: "rearWing.drs", label: "drs", F: XF, caps: [SILVER, SILVER], stations: range(-187, -161, 1.05).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: drs(x), zb: 90 - drs(x) * 0.9, zt: 90.2 + drs(x) * 0.8, nTop: 2.2, nBot: 2.2, N: 32 })) })) });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "steel", name: "rearWing.drsrod", label: "drs", points: [[-185, 0, 89.6], [-195, 0, 88.8], [-201, 0, 87.6]], r: 0.55 });
  for (const s of [1, -1]) {
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "alu", name: "rearWing.drslink", label: "drs", points: [[-201, 0, 87.6], [-202, s * 1.6, 86.8], [-201, s * 2, 85]], r: 0.5 });
    M.cyl("rearWing", "alu", { o: [-205.6, s * (Y0 - 0.2), 87.4], a: [0, -s, 0], u: [1, 0, 0], v: [0, 0, 1] }, 0, 1.2, 0.9, { name: "rearWing.drspivot", label: "drs" });
  }
  // One slim pylon on the centre line: from the gearbox past the exhaust and the main plane's leading edge to the pod.
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon2", name: "rearWing.pylon", label: "rwpylon", F: ZF, caps: ["carbon2", "carbon2"], stations: range(56, 89.6, 1.6).map((z) => { const at = (rows) => curve(rows)(z); const x1 = at([[56, -157], [66, -160.4], [76, -163.6], [84, -164.6], [89.6, -164]]), x0 = at([[56, -166], [66, -168], [73, -169.6], [80, -170.4], [84, -172], [89.6, -178]]), w = at([[56, 1.4], [70, 1.1], [89.6, 0.9]]); return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 2.4, nBot: 2.4, N: 32 }).map(([u, q]) => [u + (x0 + x1) / 2, q])) }; }) });
  // The flat carbon hoop round the exhaust, standing on the crash structure.
  const arch = (w, top, foot) => [[-w, foot], [-w - 0.9, 55], [-w - 0.6, 60], [-w + 1.6, top - 2], [-w + 4.6, top - 0.3], [0, top], [w - 4.6, top - 0.3], [w - 1.6, top - 2], [w + 0.6, 60], [w + 0.9, 55], [w, foot]];
  M.shape("rearWing", "carbon2", XF, ccw([...arch(8.6, 67, 47), ...arch(7.8, 66.1, 47).reverse()]), -186.4, -182.4, { bevel: 0.1, name: "rearWing.monkeyseat", label: "rwpylon" });
  return M;
}

// ---------- floor and diffuser ----------
const FLOOR = {
  plank: 184,
  step: [[118, 0], [117, 40], [112, 60], [104, 76], [98, 82], [86, 84.6], [73, 86], [41, 84], [22, 82.6], [4, 77.6], [-10, 73.6], [-39, 73.2], [-72, 73.8], [-100, 76.4], [-120, 74.4], [-133, 72], [-138, 57], [-155, 56], [-155, 0]],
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
    // Slanted slots along the floor's edge ahead of the rear wheel, and the low upright strip beside them.
    for (let i = 0; i < 12; i++) { const x = -43 - 4.9 * i; M.parts.push({ kind: "tube", piece: "chassis", mat: "void", name: "chassis.floorslit", label: "floor", points: [[x, s * 63.4, 10.5], [x - 7.4, s * 72, 10.5]], r: 0.5 }); M.parts.push({ kind: "tube", piece: "chassis", mat: "carbon", name: "chassis.floorlip", label: "floor", points: [[x + 1.2, s * 63.4, 10.6], [x - 6.2, s * 72, 10.6]], r: 0.42 }); }
    M.shape("chassis", "carbon2", YF, ccw([[-104, 10.2], [-131, 10.2], [-131, 14.6], [-110, 14.8]]), s * 66 - 0.35, s * 66 + 0.35, { bevel: 0.15, name: "chassis.floorboard", label: "floor" });
  }
  return M;
}

// The sidepods' own page: the pods with their radiators and feet, the arches and vanes ahead of them, and the bargeboards.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge|turningvane/.test(name) ? "bargeboard" : /vane|foot|arch/.test(name) && !/podfoot/.test(name) ? "winglet" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|turningvane|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
