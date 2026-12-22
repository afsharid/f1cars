// The SF71H's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within the
// rules of 2017, kept for 2018: a swept front wing 1,800 mm wide, its middle 500 mm neutral; a rear wing 950 mm wide on two
// thin pylons, whose flap the driver may open (the drag reduction system); a floor 1,600 mm wide and a diffuser that starts
// 175 mm ahead of the rear axle and rises 175 mm. The wings' sections, the floor's underside, the diffuser's inner channels
// and the inside of the DRS actuator were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing's edge at x = 322, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, both, ccw, pair, r3, roundPoly, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

const RED = "paintred", BLACK = "paintblack", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

// ---------- front wing ----------
// A main plane right across, swept back to its ends; outside the neutral middle three slotted flaps over it, all rolled
// down to the main plane at their inner ends. Outboard of y = 66 everything is bare carbon and arches over the wheel's front.
const FRONT = {
  span: 86, inner: 25.5, bare: 66,
  lead: curve([[0, 322], [4, 321.8], [10, 320.6], [25, 317.4], [41, 313.6], [55, 310.8], [65, 309.4], [87, 308.6]]), zl: curve([[0, 10], [25, 10], [50, 9.6], [66, 9.4], [74, 12], [81, 10.6], [87, 9]]),
  rear: 296, zr: 12.4,
  trail: curve([[25.5, 296.2], [28, 295.2], [30.4, 293.4], [36, 288.6], [45, 281.4], [55, 274], [66, 266.4], [73, 262], [87, 257]]), zt: curve([[25.5, 13], [27, 16.6], [28.6, 20.8], [30.4, 24], [35, 26.6], [44, 27.8], [66, 27.4], [73, 28.8], [87, 28.8]]),
  // Where each element ends along the chord, and how far up its rear edge stands.
  cuts: [[0, 0], [0.26, 0.1], [0.55, 0.34], [0.8, 0.66], [1, 1]],
};
export const cut = (i, y) => { const [t, f] = FRONT.cuts[i], { lead, zl, trail, zt } = FRONT; return [lead(y) + (trail(y) - lead(y)) * t, zl(y) + (zt(y) - zl(y)) * f + (i ? 0.5 : 0)]; };
export function frontWing(CAR, M = model()) {
  const v = Math.abs, { inner, bare, span, lead, zl, rear, zr } = FRONT;
  wing(M, "frontWing", RED, "frontWing.main", -inner, inner, 1.5, (y) => between([lead(v(y)), zl(v(y))], [rear, zr], 0.09, 0.01), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.lip", label: "fwmain", points: range(-span, span, 3).map((y) => [r3(lead(v(y)) - 0.2), r3(y), r3(zl(v(y)) - 0.5)]), r: 0.6 });
  for (const s of [1, -1]) {
    const at = (i) => (y) => { const [x0, z0] = cut(i, v(y)), [x1, z1] = cut(i + 1, v(y)); return between([x0 - (i ? 0.9 : 0), z0 + (i ? 0.7 : 0)], [x1, z1], i > 1 ? 0.09 : 0.07, 0.07); };
    // An outboard element arches: it stands higher in the middle of its span than at its ends.
    const arched = (i) => (y) => { const e = at(i)(y), k = Math.sin((Math.PI * (v(y) - bare)) / (span - bare)); return { ...e, z: e.z + (i ? 1.6 : 0.4) * k }; };
    for (const i of [0, 1, 2, 3]) {
      const label = i ? (i > 1 ? "fwflap2" : "fwflap") : "fwmain", name = i ? `frontWing.flap${i > 1 ? i : ""}` : "frontWing.main";
      wing(M, "frontWing", RED, name, s * (inner + [0, 0.8, 1.6, 2.4][i]), s * bare, 1.2, at(i), label, "carbon");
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
    for (const [x, y] of [[315, 5], [315, 12], [310, 13], [305, 13], [304.8, 7], [304.8, 1.4]]) M.bolt("frontWing", [x, s * y, 12.6 - 0.04 * (x - 304)], [0, 0, 1], 0.4, 0.12);
  }
  // Endplate: red, a black strip along its top; its rear edge leans and stands out from a second, bare plate inside it.
  const plan = curve([[252, 93.4], [264, 92.2], [280, 90.6], [296, 89], [308, 88.2]]), top = curve([[252, 27.2], [262, 27.9], [280, 27.6], [296, 27.2], [308.6, 26.8]]);
  const plate = (mat, name, from, to, z0, z1, off, label = "endplate", t = 0.75) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label, F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const y = plan(x) + off, a = z0(x), b = z1(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y + 0.5 * Math.sin(Math.PI * q) * smooth01((296 - x) / 20), a + (b - a) * q]), t)) }; }) }));
  const lower = curve([[256.6, 27], [257.8, 24], [260, 19.8], [263.6, 15.6], [268, 13], [276, 11.4], [290, 10.2], [308.6, 9.2]]);
  plate(RED, "frontWing.endplate", 256.6, 308.4, lower, (x) => Math.max(lower(x) + 0.5, top(x) - 1), 0);
  plate("carbon2", "frontWing.platetop", 253, 308.6, (x) => top(x) - 1.2, top, 0);
  plate("carbon2", "frontWing.plateinner", 252, 292, () => 8.8, (x) => top(x) - 0.6, -1.5);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.footplate", label: "footplate", F: XF, caps: ["carbon2", "carbon2"], stations: range(252, 309, 1.4).map((x) => { const y = plan(x) - 1.6, o = 96 - 2.4 * smooth01((x - 296) / 13), k = smooth01((x - 250) / 12); return { s: r3(x), poly: roundPoly(sheet([[y - 3, 9.2], [y, 9], [y + (o - y) * 0.5, 7.8 + 0.8 * (1 - k)], [o, 7 + 1.4 * (1 - k)]], 0.7)) }; }) }));
  // A long blade low on its outer face that turns up at the rear.
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: RED, name: "frontWing.platewing", label: "endplate", F: XF, caps: [RED, RED], stations: range(261.6, 286, 1).map((x) => { const t = (286 - x) / 24.4, k = Math.sin(Math.PI * Math.min(0.94, Math.max(0.03, t * 0.78))) ** 0.7, y = plan(x) + 0.3, z = 14.6 + 0.6 * t + 7.4 * smooth01((t - 0.66) / 0.34); return { s: r3(x), poly: roundPoly(sheet([[y, z], [y + 1.2 * k, z + 0.35 * k], [y + 2.4 * k + 0.1, z + 0.2 * k]], 0.55)) }; }) }));
  for (const [x, z] of [[303, 23], [303, 13], [266, 24.6]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.4), z], [0, s, 0], 0.35, 0.15);
  // Two red fences on the flaps and the main plane; the outer one carries a wide upper wing in three steps.
  const skin = (x, y) => { let z = zl(y); for (let i = 0; i < 4; i++) { const [x0, z0] = cut(i, y), [x1, z1] = cut(i + 1, y); if (x <= x0 && x >= x1) z = z0 + ((z1 - z0) * (x0 - x)) / (x0 - x1); } return z; };
  const fence = (name, mat, from, to, y, up) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label: "vane", F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const z0 = Math.min(skin(Math.min(x, lead(y(x)) - 0.5), y(x)) - 0.4, up(x) - 0.8); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y(x) + (1 - q) * 0.4 + 0.8 * q * q, z0 + (up(x) - z0) * q]), 0.6)) }; }) }));
  fence("frontWing.fence", RED, 287, 309.6, curve([[287, 61.8], [298, 58.6], [309.6, 55]]), curve([[287, 25.4], [294, 26.8], [303, 27.2], [308, 26.4], [309.6, 25]]));
  fence("frontWing.fence2", "carbon2", 284, 307, curve([[284, 76.4], [307, 72.6]]), curve([[284, 19], [298, 20.6], [307, 19]]));
  const shelf = (y0, y1, x, z, d, up) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: RED, name: "frontWing.cascade", label: "vane", F: YF, caps: [RED, RED], stations: range(y0, y1, 1.05).map((y) => { const t = (y - y0) / (y1 - y0); return { s: r3(y), poly: roundPoly(ccw(sheet(range(0, 1, 0.125).map((q) => [x - d * q - (3 + 0.6 * q) * t, z + up * (0.15 * q + 0.85 * q ** 2.2)]), 0.85))) }; }) }));
  shelf(59.2, 71, 303, 21, 13, 6.2);
  shelf(71, 80, 300.4, 21.2, 12.4, 6);
  shelf(80, 87.6, 298, 21.4, 12, 5.8);
  shelf(57.6, 87.6, 305.4, 16.6, 8, 2.2);
  return M;
}

// ---------- rear wing ----------
// Spoon-shaped: the main plane's leading edge sinks a little toward the middle, and the flap's trailing edge dips over the actuator.
const spoon = (y) => 1 - smooth01((y - 6) / 34);
const REAR = {
  y: 46.6,
  mats: { wing: RED, plate: RED, inner: "carbon2", under: BLACK },
  elements: [
    [(y) => [-174.6 + 0.6 * spoon(y), 77.4 - 1.8 * spoon(y)], (y) => [-196.6, 81 - 0.8 * spoon(y)], 0.1],
    [(y) => [-195.4, 81.9 - 0.8 * spoon(y)], (y) => [-209.4, 91.6 - 1.4 * (1 - smooth01(y / 5))], 0.1],
  ],
  separators: [], separator: [[-190, 82], [-194, 84], [-196, 86.4], [-195, 87], [-191, 84]],
  plate: [[-170.5, 67.4], [-170.5, 91.5], [-204, 89], [-225.5, 88.4], [-201, 39], [-190, 39]],
  bolts: [],
};
// The plate's front and rear edges by height, and its bulge: out behind the wheel at the top, tucked in below.
const EDGE = {
  front: curve([[26, -192], [34, -187], [44, -178.6], [54, -170], [61, -165.2], [66, -165.6], [76, -169.2], [94, -175.6]]),
  rear: curve([[26, -197.6], [39, -200.6], [46, -203.6], [57, -207.4], [60, -208.8], [65, -214.8], [77, -220.4], [85.4, -224], [92, -226.4]]),
};
const bulge = (x, z) => { const back = smooth01((EDGE.front(z) - 6 - x) / 16); return 2.8 * smooth01((z - 58) / 12) * back - 2.6 * smooth01((64 - z) / 12); };
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  const Y0 = REAR.y;
  // The flap is red on both sides; the main plane's underside is black.
  for (const p of M.parts) if (/^rearWing\.flap$/.test(p.name)) { delete p.paint; for (const s of p.stations) delete s.paint; }
  M.parts = M.parts.filter((p) => !/^rearWing\.endplate(in)?$/.test(p.name));
  const skin = (name, mat, off, t) => M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat, name, label: "rwendplate", F: ZF, caps: [mat, mat], stations: range(26, 85.4, 1.1).map((z) => { const [x0, x1] = [EDGE.rear(z), EDGE.front(z)]; return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.05).map((q) => { const x = x0 + (x1 - x0) * q; return [x, Y0 + off + bulge(x, z)]; }), t)) }; }) }));
  skin("rearWing.endplate", RED, 0.85, 0.6);
  skin("rearWing.endplatein", RED, 0.25, 0.6);
  // Its upper edge: straight along the wing, a notch behind it, then the raised rear tip.
  const topEdge = curve([[-226.2, 88.7], [-218, 88.5], [-211.4, 88.3], [-209.6, 88.9], [-208.4, 92.6], [-207, 93.2], [-190, 93.3], [-172, 93.4]]);
  for (const [name, off] of [["rearWing.platecorner", 0.85], ["rearWing.platecornerin", 0.25]]) M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat: RED, name, label: "rwendplate", F: XF, caps: [RED, RED], stations: range(-225.2, -173, 0.8).map((x) => { let z0 = 84.6; while (z0 < 88 && EDGE.rear(z0) > x) z0 += 0.2; while (z0 < 93 && EDGE.front(z0) < x) z0 += 0.2; const z1 = Math.max(z0 + 0.3, topEdge(x)); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.25).map((q) => [Y0 + off + bulge(x, z0 + (z1 - z0) * q), z0 + (z1 - z0) * q]), 0.6)) }; }) }));
  // The upright slits low down toward the rear edge.
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const x = -192.6 - 2.6 * i; M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slit", label: "rwendplate", points: range(0, 1, 0.25).map((t) => { const z = 31 + 3.4 * i * 0.6 + 17 * t, q = x + 7.4 * t - 3; return [r3(q), r3(s * (Y0 + 1.14 + bulge(q, z))), r3(z)]; }), r: 0.36 }); }
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slot", label: "rwflap", points: range(-Y0, Y0, 6).map((y) => [-196, r3(y), r3(81.4 - 0.8 * spoon(Math.abs(y)))]), r: 0.5 });
  // Five louvres along each endplate's upper front corner, open to the front edge.
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
    const to = -191 + 1.4 * i, z = 91 - 2.3 * i, points = (dz) => range(0, 1, 0.1).map((t) => { const x0 = EDGE.front(z) - 1, x = x0 + (to - x0) * t; return [r3(x), r3(s * (Y0 + 1.12 + bulge(x, z))), r3(z + dz - 1.4 * t ** 3)]; });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0), r: 0.5 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: RED, name: "rearWing.gilllip", label: "rwendplate", points: points(-0.85), r: 0.42 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0).map(([x, y, q]) => [x, r3(y - s * 1.26), q]), r: 0.5 });
  }
  // DRS: the actuator's red pod stands on its stalk over the main plane and pulls the flap open about its rear edge.
  const drs = (x) => { const t = (x + 202) / 25; return 1.9 * Math.sin(Math.PI * Math.min(0.94, Math.max(0.06, t))) ** 0.5 + 0.2; };
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: RED, name: "rearWing.drs", label: "drs", F: XF, caps: [RED, RED], stations: range(-202, -177, 1.05).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: drs(x), zb: 91.6 - drs(x) * 0.9, zt: 91.8 + drs(x) * 0.8, nTop: 2.4, nBot: 2.4, N: 32 })) })) });
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: RED, name: "rearWing.drsstalk", label: "drs", F: ZF, caps: [RED, RED], stations: range(77.4, 91, 1.2).map((z) => { const t = (z - 77.4) / 13.6, h = 3.4 + 4.4 * t ** 2; return { s: r3(z), poly: roundPoly(superSection({ a: h, zb: -0.8, zt: 0.8, nTop: 2.2, nBot: 2.2, N: 28 }).map(([u, q]) => [u - 184.4 - 2.6 * t, q])) }; }) });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "steel", name: "rearWing.drsrod", label: "drs", points: [[-200, 0, 91.4], [-206, 0, 91], [-208.6, 0, 90.4]], r: 0.5 });
  for (const s of [1, -1]) M.cyl("rearWing", "alu", { o: [-207.4, s * (Y0 - 0.2), 89.4], a: [0, -s, 0], u: [1, 0, 0], v: [0, 0, 1] }, 0, 1.2, 0.9, { name: "rearWing.drspivot", label: "drs" });
  // Two slim pylons: from the crash structure past the exhaust, round the main plane's leading edge to its top.
  for (const s of [1, -1]) M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon2", name: "rearWing.pylon", label: "rwpylon", F: ZF, caps: ["carbon2", "carbon2"], stations: range(41, 87, 1.6).map((z) => { const at = (rows) => curve(rows)(z); const x1 = at([[41, -166], [55, -162.6], [70, -163], [78, -165], [83, -168.4], [87, -175]]), x0 = at([[41, -176], [55, -171], [70, -171.6], [75.6, -174], [80, -178], [84, -180.6], [87, -180]]), w = at([[41, 0.75], [70, 0.65], [87, 0.5]]); return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 2.4, nBot: 2.4, N: 32 }).map(([u, q]) => [u + (x0 + x1) / 2, q + s * 6.2])) }; }) });
  return M;
}

// ---------- floor and diffuser ----------
const FLOOR = {
  plank: 184,
  step: [[112, 0], [111, 40], [106, 58], [98, 68], [86, 74], [70, 80], [48, 83], [22, 81], [4, 77.6], [-18, 74.6], [-39, 73], [-72, 71.6], [-100, 72.6], [-120, 71.4], [-133, 69.6], [-138, 57], [-155, 56], [-155, 0]],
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

// The sidepods' own page: the pods with their radiators and feet, the shelves and panels ahead of them, and the bargeboards.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge|turningvane/.test(name) ? "bargeboard" : /vane|foot|arch|panel|shelf/.test(name) && !/podfoot/.test(name) ? "winglet" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|turningvane|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
