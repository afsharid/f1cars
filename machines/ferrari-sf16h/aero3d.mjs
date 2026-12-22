// The SF16-H's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within the
// rules of 2014-16: a front wing 1,650 mm wide, its middle 500 mm neutral; a rear wing 750 mm wide on one central pylon,
// with no beam wing below it, whose flap the driver may open (the drag reduction system); a diffuser from the rear axle
// back, at most 125 mm high. The wings' sections, the floor's underside, the diffuser's inner channels and the inside of
// the DRS actuator were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing's edge at x = 296, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, board, both, ccw, pair, r3, roundPoly, sheet, smooth01, spline, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

const RED = "paintred", WHITE = "paintwhite", BLACK = "paintblack", ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };

// ---------- front wing ----------
// A red main plane right across; outside the neutral middle a second red element and three steep white ones over it, all
// rolled down to the main plane at their inner ends.
const FRONT = {
  span: 78.4, inner: 26.4,
  lead: curve([[0, 296.4], [40, 295.8], [66, 295.6], [79, 296]]), zl: curve([[0, 10.6], [40, 10.4], [54, 9.8], [62, 11.6], [70, 12.6], [79, 9.6]]),
  rear: 260, zr: 12.4,
  trail: curve([[26.4, 270], [30, 267], [36, 262.6], [43, 257], [53, 250.5], [65, 243.6], [79, 238.6]]), zt: curve([[26.4, 13], [28.6, 15.8], [30.4, 20], [32.7, 24.8], [36, 27.2], [43, 28], [65, 28.6], [79, 29]]),
  // Where each element ends along the chord, and how far up its rear edge stands.
  cuts: [[0, 0], [0.4, 0.08], [0.7, 0.36], [0.81, 0.58], [0.91, 0.79], [1, 1]],
};
const cut = (i, y) => { const [t, f] = FRONT.cuts[i], { lead, zl, trail, zt } = FRONT; return [lead(y) + (trail(y) - lead(y)) * t, zl(y) + (zt(y) - zl(y)) * f + (i ? 0.5 : 0)]; };
export function frontWing(CAR, M = model()) {
  const v = Math.abs, { inner, lead, zl, rear, zr } = FRONT;
  wing(M, "frontWing", RED, "frontWing.main", -inner, inner, 1.6, (y) => between([lead(v(y)), zl(v(y))], [rear, zr], 0.07, 0.01), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.lip", label: "fwmain", points: range(-76.2, 76.2, 3).map((y) => [r3(lead(v(y)) - 0.2), r3(y), r3(zl(v(y)) - 0.5)]), r: 0.6 });
  for (const s of [1, -1]) {
    // The main plane's outer end is bare carbon, and so is the second element's.
    [["frontWing.main", "fwmain", RED, inner, 55], ["frontWing.mainend", "fwmain", "carbon2", 54.9, 76.4], ["frontWing.flap", "fwflap", RED, inner + 1.4, 58], ["frontWing.flapend", "fwflap", "carbon2", 57.9, 77], ["frontWing.flap2", "fwflap", WHITE, inner + 2.4, 77.4], ["frontWing.flap3", "fwflap2", WHITE, inner + 3.4, 77.8], ["frontWing.flap4", "fwflap2", WHITE, inner + 4.4, 78.2]].forEach(([name, label, mat, y0, y1], k) => {
      const i = [0, 0, 1, 1, 2, 3, 4][k];
      wing(M, "frontWing", mat, name, s * y0, s * y1, 1.2, (y) => { const [x0, z0] = cut(i, v(y)), [x1, z1] = cut(i + 1, v(y)); return between([x0 - (i ? 0.9 : 0), z0 + (i ? 0.7 : 0)], [x1, z1], i > 1 ? 0.1 : 0.07, i > 1 ? 0.05 : 0.07); }, label, "carbon");
    });
    // Each slot shows as a dark line.
    for (const i of [1, 2, 3, 4]) M.parts.push({ kind: "tube", piece: "frontWing", mat: "void", name: "frontWing.slot", label: i > 2 ? "fwflap2" : "fwflap", points: range(inner + 3 + i, 76, 1.8).map((y) => { const [x, z] = cut(i, y); return [r3(x + 0.1), r3(s * y), r3(z + 0.2)]; }), r: 0.4 });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", label: "gurney", points: range(35, 77.6, 2.5).map((y) => { const [x, z] = cut(5, y); return [r3(x), r3(s * y), r3(z + 0.4)]; }), r: 0.26 });
    for (const [i, y] of [[1, 36], [1, 52], [2, 40], [2, 54], [3, 45], [4, 41], [4, 58]]) { const [x, z] = cut(i, y); M.shape("frontWing", i > 1 ? WHITE : RED, YF, ccw([[x + 1.8, z - 0.2], [x - 2, z + 1], [x - 2.2, z + 1.9], [x + 1.6, z + 0.7]]), s * y - 0.16, s * y + 0.16, { name: "frontWing.bracket", label: "adjuster" }); }
    // The flap's adjuster: a black arm with a round screw over the last two slots.
    { const [x, z] = cut(4, 64.6); M.tube("frontWing", "black", [[x + 6, s * 65.4, z - 1.6], [x + 3.4, s * 65, z + 1.4], [x - 1.6, s * 64.6, z + 2.4]], 0.7, { name: "frontWing.adjuster", label: "adjuster" }); M.lathe("frontWing", "alu", { o: [x + 0.4, s * 64.6, z + 2.6], a: [0.3, 0, 0.954], u: [0, 1, 0], v: [-0.954, 0, 0.3] }, [[-0.4, 1.3], [0.4, 1.3], [0.5, 0.8], [0.2, 0.01]], { name: "frontWing.adjuster", label: "adjuster" }); }
    for (const y of [21, 6]) M.bolt("frontWing", [272, s * y, zr + 0.9], [0, 0, 1], 0.45, 0.15);
  }
  // Endplate: a white plate, turned out toward the rear and cut on a slant, over a taller black one; a carbon footplate.
  const plan = curve([[297, 77.8], [286, 78.2], [270, 79], [254, 80.4], [243, 81.4], [240, 81.6]]);
  const sheetOn = (mat, name, from, to, top, foot, off = 0, label = "endplate", t = 0.75) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label, F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const y = plan(x) + off, z0 = foot(x), z1 = top(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y + 0.5 * Math.sin(Math.PI * q) * smooth01((262 - x) / 16), z0 + (z1 - z0) * q]), t)) }; }) }));
  const top = curve([[240, 29.2], [250, 28.7], [270, 28.1], [297, 27.2]]);
  sheetOn(WHITE, "frontWing.endplate", 243, 296.6, top, (x) => 10.4 + 18 * Math.max(0, Math.min(1, (253.4 - x) / 10.6)) ** 1.05);
  sheetOn("carbon2", "frontWing.endplatein", 240.6, 296, (x) => top(x) - 0.4, () => 10, -0.8);
  sheetOn("paintgreen", "frontWing.plateline", 252.6, 296.7, () => 13.2, () => 12.5, 0.08);
  sheetOn(RED, "frontWing.plateline", 253.4, 296.7, () => 11.4, () => 10.5, 0.08);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.footplate", label: "footplate", F: XF, caps: ["carbon2", "carbon2"], stations: range(240.4, 297, 1.4).map((x) => { const y = plan(x) - 1.6, o = 82.5; return { s: r3(x), poly: roundPoly(sheet([[y, 10.4], [y + (o - y) * 0.4, 10.2], [y + (o - y) * 0.8, 8.6], [o, 7.4]], 0.7)) }; }) }));
  // The little white wing on the plate's outer face.
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: WHITE, name: "frontWing.platewing", label: "endplate", F: YF, caps: [WHITE, WHITE], stations: range(79, 82.5, 0.5).map((y) => { const t = (y - 79) / 3.5; return { s: r3(y), poly: roundPoly(ccw(sheet([[272.6 - 1.4 * t, 14.6], [266, 15], [257.6 + 0.6 * t, 17]], 0.7))) }; }) }));
  for (const [x, z] of [[290, 24], [258, 26]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.4), z], [0, s, 0], 0.35, 0.15);
  // A tall upright fence over the flaps, and outboard of it the white cascade: three curved uprights under a slatted top.
  const skin = (x, y) => { let z = 9; for (let i = 0; i < 5; i++) { const [x0, z0] = cut(i, y), [x1, z1] = cut(i + 1, y); if (x <= x0 && x >= x1) z = z0 + ((z1 - z0) * (x0 - x)) / (x0 - x1); } return z; };
  const fence = (name, mat, from, to, y, up, down) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label: "vane", F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const z0 = Math.min(down ? down(x) : skin(Math.min(x, 295), y(x)) - 0.4, up(x) - 0.8); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y(x) + (1 - q) * 0.4, z0 + (up(x) - z0) * q]), 0.6)) }; }) }));
  fence("frontWing.fence", WHITE, 268, 295.4, curve([[268, 42.6], [280, 44], [295.4, 45.4]]), curve([[268, 21.6], [276, 24.6], [284, 25.6], [295.4, 26]]));
  // Each upright bends over outward into its slat.
  const slat = (y0, y1, x, z, d) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: WHITE, name: "frontWing.cascade", label: "vane", F: YF, caps: [WHITE, WHITE], stations: range(y0, y1, 1.05).map((y) => { const t = (y - y0) / (y1 - y0), up = smooth01((y - y0) / 5); return { s: r3(y), poly: roundPoly(ccw(sheet([[x, z - 1.6 + 1.2 * up], [x - d * 0.35, z - 0.2 + 1.4 * up], [x - d * 0.75, z + 1.2 + 1.4 * up], [x - d - 1.4 * t, z + 2 + 1.4 * up]], 0.6))) }; }) }));
  slat(45.6, 77, 291, 22.4, 8);
  slat(50.4, 77, 285.4, 23.6, 7);
  slat(54, 76.6, 280.6, 24.8, 6.4);
  for (const [y, from, to, z] of [[56.6, 274, 292, 14], [63.2, 276, 291.4, 13.8], [71, 279, 291, 13.8]]) fence("frontWing.strake", WHITE, from, to, curve([[from, y - 1.6], [to, y]]), curve([[from, 25.8], [(from + to) / 2, 25.4], [to, 23.6]]), curve([[from, 21], [to, z]]));
  // Three arched carbon vanes under it, falling toward the endplate.
  for (const [x, z] of [[288, 15.4], [282.6, 17], [277, 18.6]]) M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.arch", label: "vane", F: YF, caps: ["carbon2", "carbon2"], stations: range(58, 77, 1.1).map((y) => { const t = (y - 58) / 19, d = 3.2 * (1 - t) ** 1.8; return { s: r3(y), poly: roundPoly(ccw(sheet([[x, z - d], [x - 2.6, z + 0.8 - d], [x - 5.2, z + 2 - d]], 0.6))) }; }) }));
  return M;
}

// ---------- rear wing ----------
// The flap's rear edge dips to a notch on the centre line, over the actuator's rod.
const notch = (y) => 1.8 * (1 - smooth01(y / 5));
const REAR = {
  y: 36.1,
  mats: { wing: RED, plate: RED, inner: "carbon2", under: "carbon2" },
  elements: [
    [() => [-156.4, 88.2], () => [-179.6, 96.4], 0.1],
    [() => [-178.4, 97.8], (y) => [-191.4, 107 - notch(y)], 0.1],
  ],
  separators: [], separator: [[-172, 92], [-178.6, 94.6], [-182, 97.6], [-181, 98.4], [-174, 95.4]],
  plate: [[-150.6, 74], [-150.6, 105.6], [-191, 105.8], [-215, 102], [-215, 38], [-190, 26]],
  bolts: [],
};
// The plate's front and rear edges by height, and how far its flank is hollowed behind the wheel.
const EDGE = {
  front: curve([[26, -190.6], [38, -188.4], [48, -184.6], [56, -177], [61, -168.6], [68, -161.6], [76.6, -154.8], [82, -151.8], [88, -150.7], [105.6, -150.5]]),
  // Below its raised rear corner; the corner itself is a sheet of its own.
  rear: curve([[26, -192.4], [29, -199.6], [32.6, -206], [35, -211], [38.6, -215], [102.6, -215]]),
};
const tuck = (x, z) => 2.6 * smooth01((80 - z) / 16) * smooth01((x - EDGE.front(z) + 10) / 8);
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  const Y0 = REAR.y;
  // The flap is white on both sides, the main plane red with a bare carbon leading edge.
  for (const p of M.parts) if (p.name === "rearWing.flap") { p.mat = WHITE; p.caps = [WHITE, WHITE]; delete p.paint; for (const s of p.stations) delete s.paint; }
  wing(M, "rearWing", "carbon2", "rearWing.lead", -Y0, Y0, 2.5, () => between([-156, 87.6], [-164.4, 91.3], 0.26, 0.06), "rwmain", "carbon2");
  // The endplates: red outside and bare carbon inside, with a rolled channel along the lower front edge.
  M.parts = M.parts.filter((p) => !/^rearWing\.endplate(in)?$/.test(p.name));
  const skin = (name, mat, off, t, z0 = 26, z1 = 102.6) => M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat, name, label: "rwendplate", F: ZF, caps: [mat, mat], stations: [...range(z0, z1, 1.2), z1 + 0.1].map((z) => { const [x0, x1] = [EDGE.rear(z), EDGE.front(z)]; return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.05).map((q) => { const x = x0 + (x1 - x0) * q; return [x, Y0 + off - tuck(x, z)]; }), t)) }; }) }));
  skin("rearWing.endplate", RED, 0.85, 0.6);
  skin("rearWing.endplatein", "carbon2", 0.25, 0.6);
  // Its raised upper part above the notch in the rear edge.
  for (const [mat, y0, y1] of [[RED, Y0 + 0.55, Y0 + 1.15], ["carbon2", Y0 - 0.05, Y0 + 0.55]]) M.parts.push(...pair({ kind: "shape", piece: "rearWing", mat, name: "rearWing.platecorner", label: "rwendplate", F: YF, outline: ccw([[-150.6, 100], [-150.6, 105.6], [-191.8, 105.9], [-192.2, 103], [-193.2, 101.9], [-195, 101.6], [-195, 100]]).map((p) => p.map(r3)), s0: y0, s1: y1, bevel: 0.1 }));
  // The channel's raised lips: two thin lines that run down the front edge.
  for (const s of [1, -1]) for (const [d, mat] of [[1.6, WHITE], [6.4, WHITE]]) M.parts.push({ kind: "tube", piece: "rearWing", mat, name: "rearWing.platelip", label: "rwendplate", points: range(47, 77, 2).map((z) => { const x = EDGE.front(z) - d; return [r3(x), r3(s * (Y0 + 1.05 - tuck(x, z))), z]; }), r: 0.3 });
  // The serrated foot: upright slits between the plate's teeth.
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const x = -212 + 3.9 * i, z = 37 - 2.1 * i; M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slit", label: "rwendplate", points: [[x, s * (Y0 + 1.1), z - 0.4], [x + 0.5, s * (Y0 + 1.1), z + 5.4]], r: 0.42 }); }
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slot", label: "rwflap", points: range(-Y0, Y0, 6).map((y) => [-179, r3(y), 97]), r: 0.5 });
  // Four long louvres along each endplate's upper front corner, each a little shorter than the one above.
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const to = [-184.6, -181.4, -177.6, -173.4][i], z = [101.9, 99.4, 97, 94.6][i];
    const points = (dz) => range(0, 1, 0.1).map((t) => [r3(-156 + (to + 156) * t), r3(s * (Y0 + 1.12)), r3(z + dz)]);
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0), r: 0.46 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: RED, name: "rearWing.gilllip", label: "rwendplate", points: points(0.74), r: 0.4 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0).map(([x, , q]) => [x, r3(s * (Y0 - 0.14)), q]), r: 0.46 });
  }
  // DRS: the actuator in its white pod stands over the wing on a white web and turns the flap about its rear edge.
  const drs = (x) => { const t = (x + 178) / 23.4; return 1.9 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.05, t ** 1.1))) ** 0.5 + 0.2; };
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: WHITE, name: "rearWing.drs", label: "drs", F: XF, caps: [WHITE, WHITE], stations: range(-178, -154.8, 1.05).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: drs(x), zb: 104.6 - drs(x) * 0.9, zt: 104.8 + drs(x) * 0.8, nTop: 2.2, nBot: 2.2, N: 32 })) })) });
  M.parts.push({ kind: "shape", piece: "rearWing", mat: WHITE, name: "rearWing.drsstalk", label: "drs", F: YF, outline: ccw([[-157, 104.4], [-174, 104.4], [-179.4, 100], [-178, 95.4], [-172, 93.4], [-162.4, 91.4], [-160.6, 97]]), s0: -0.6, s1: 0.6, bevel: 0.3 });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "steel", name: "rearWing.drsrod", label: "drs", points: [[-177, 0, 104.6], [-184, 0, 107.6], [-188.4, 0, 108.4]], r: 0.5 });
  for (const s of [1, -1]) {
    M.parts.push({ kind: "tube", piece: "rearWing", mat: WHITE, name: "rearWing.drslink", label: "drs", points: [[-188.4, s * 1.6, 108.2], [-190.6, s * 2, 106.6], [-187, s * 2, 102.4]], r: 0.5 });
    M.cyl("rearWing", "alu", { o: [-189.4, s * (Y0 - 0.2), 105], a: [0, -s, 0], u: [1, 0, 0], v: [0, 0, 1] }, 0, 1.2, 0.9, { name: "rearWing.drspivot", label: "drs" });
  }
  // One slim pylon on the centre line: from the gearbox past the main plane's leading edge to the actuator's web.
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "carbon2", name: "rearWing.pylon", label: "rwpylon", F: ZF, caps: ["carbon2", "carbon2"], stations: range(44, 100.4, 2).map((z) => { const at = (rows) => curve(rows)(z); const x1 = at([[44, -149.4], [58, -146.6], [65, -147.6], [72, -151.8], [84, -152], [92, -152.2], [98, -155.4], [100.4, -158]]), x0 = at([[44, -163.4], [58, -162], [65, -161], [72, -159.6], [84, -158.8], [92, -159.4], [98, -163], [100.4, -164]]), w = at([[44, 1.7], [58, 1.5], [65, 1.3], [72, 1], [100.4, 0.8]]); return { s: r3(z), poly: roundPoly(superSection({ a: (x1 - x0) / 2, zb: -w, zt: w, nTop: 2.4, nBot: 2.4, N: 32 }).map(([u, q]) => [u + (x0 + x1) / 2, q])) }; }) });
  // The winglet behind it over the tailpipe: two elements between curved plates, on arched feet.
  M.parts.push(...pair({ ...board("rearWing", "carbon2", "rearWing.monkeyplate", [[-170, 71.6], [-181, 72.4], [-190, 72.4], [-193, 66], [-192, 58.6], [-187, 61.4], [-181, 65], [-174, 67.6]], 12.6, 0.6), label: "rwpylon" }));
  wing(M, "rearWing", "carbon2", "rearWing.monkeyseat", -12.6, 12.6, 1.5, () => between([-163, 67.4], [-180, 69.6], 0.1, 0.12), "rwpylon", "carbon2");
  wing(M, "rearWing", "carbon2", "rearWing.monkeyseat", -12.6, 12.6, 1.5, () => between([-179, 70.2], [-189.6, 72.8], 0.1, 0.1), "rwpylon", "carbon2");
  return M;
}

// ---------- floor and diffuser ----------
const FLOOR = {
  plank: 158,
  step: [[79, 0], [63, 48], [72, 62], [78, 69.4], [74, 70], [30, 70], [-60, 70], [-108, 68], [-116, 60], [-124, 50], [-155, 50], [-155, 0]],
  ref: [[161, 0], [160.4, 8], [157, 12], [146, 13], [100, 20], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[161, 10], [146, 13], [100, 20], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top].
  channels: [[-16, 16, -150, -190, 16.4], [16.4, 50, -155, -190, 16.4]],
  fences: [[16.4, -150, -190, 8, 16.8], [24, -156, -190, 8, 16.8], [32, -156, -190, 8, 16.8], [41, -156, -190, 8.4, 16.8], [49.6, -155, -190, 8.4, 17.6]],
};
export function floorDetails(CAR, M = model()) {
  floor2004(CAR, FLOOR, M);
  for (const s of [1, -1]) {
    // The Gurney along the exit.
    M.box("chassis", "carbon2", [-190.6, Math.min(s * 17, s * 50), 16.6], [-190.1, Math.max(s * 17, s * 50), 18], { r: 0.05, name: "chassis.gurney", label: "diffuser" });
    // A low upright board near the floor's edge ahead of the rear wheel, and the slits cut in the edge beside it.
    M.shape("chassis", "carbon2", YF, ccw([[-66, 10.2], [-112, 10.2], [-112, 15], [-70, 15.2]]), s * 58 - 0.35, s * 58 + 0.35, { bevel: 0.15, name: "chassis.floorboard", label: "floor" });
    for (let i = 0; i < 8; i++) M.parts.push({ kind: "tube", piece: "chassis", mat: "void", name: "chassis.floorslit", label: "floor", points: [[-70 - 5 * i, s * 64.4, 10.5], [-71.4 - 5 * i, s * 68.6, 10.5]], r: 0.3 });
  }
  return M;
}

// The sidepods' own page: the pods with their radiators and feet, the tall deflectors ahead of them, and the bargeboards.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge|turningvane/.test(name) ? "bargeboard" : /vane/.test(name) ? "winglet" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|turningvane|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
