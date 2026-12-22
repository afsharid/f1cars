// The FW36's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within the
// 2014 rules: a front wing 1,650 mm wide (1,800 mm before), its middle 500 mm neutral; a rear wing 750 mm wide on two
// pylons, with no beam wing below it any more, whose flap the driver may open (the drag reduction system); a diffuser
// from the rear axle back, at most 125 mm high. The wings' sections, the floor's underside, the diffuser's inner channels
// and the inside of the DRS actuator were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing's edge at x = 285, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, board, both, ccw, pair, r3, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

// ---------- front wing ----------
// A main plane right across, and three broad elements stacked over it outside the neutral middle.
const FRONT = {
  span: 78.6, inner: 26,
  lead: curve([[0, 285], [66, 285], [79, 284.4]]), zl: curve([[0, 12.6], [52, 12.6], [60, 12.2], [67, 14.6], [73, 14.8], [79, 11.6]]),
  rear: 249, zr: 13.2,
  trail: curve([[26, 254], [32, 251], [43, 245.4], [53.5, 242], [69.5, 236.5], [79, 233]]), zt: curve([[26, 27], [32, 29], [43, 30], [69, 30.2], [79, 29.4]]),
  // Where each element ends along the chord, and how far up its rear edge stands.
  cuts: [[0, 0], [0.27, 0.1], [0.56, 0.46], [0.79, 0.76], [1, 1]],
};
const cut = (i, y) => { const [t, f] = FRONT.cuts[i], { lead, zl, trail, zt } = FRONT; return [lead(y) + (trail(y) - lead(y)) * t, zl(y) + (zt(y) - zl(y)) * f + (i ? 0.6 : 0)]; };
export function frontWing(CAR, M = model()) {
  const v = Math.abs, { span, inner, lead, zl, rear, zr } = FRONT;
  wing(M, "frontWing", "paintblack", "frontWing.main", -inner, inner, 1.6, (y) => between([lead(v(y)), zl(v(y))], [rear, zr], 0.09, 0.01), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.lip", label: "fwmain", points: range(-76.2, 76.2, 3).map((y) => [r3(lead(v(y)) - 0.1), r3(y), r3(zl(v(y)) - 0.4)]), r: 0.6 });
  for (const s of [1, -1]) {
    [["frontWing.main", "fwmain", "paintblack"], ["frontWing.flap", "fwflap", "paintblack"], ["frontWing.flap2", "fwflap", "paintblack"], ["frontWing.flap3", "fwflap2", "paintblack"]].forEach(([name, label, mat], i) => {
      wing(M, "frontWing", mat, name, s * (inner + [0, 1.4, 2.4, 3.6][i]), s * [76.4, 77, 77.8, 79][i], 1.2, (y) => { const [x0, z0] = cut(i, v(y)), [x1, z1] = cut(i + 1, v(y)), near = 1 - smooth01((v(y) - inner - i) / 5); return between([x0 - (i ? 1.1 : 0), z0 + (i ? 1.1 : 0)], [x1, z1 - (i ? 1.6 * near : 0)], 0.07, 0.07); }, label, "carbon");
      // Each slot shows as a dark line.
      if (i) M.parts.push({ kind: "tube", piece: "frontWing", mat: "void", name: "frontWing.slot", label, points: range(inner + 3, 76, 2).map((y) => { const [x, z] = cut(i, y); return [r3(x + 0.2), r3(s * y), r3(z + 0.3)]; }), r: 0.42 });
    });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", label: "gurney", points: range(34, span - 1, 2.5).map((y) => { const [x, z] = cut(4, y); return [r3(x), r3(s * y), r3(z + 0.4)]; }), r: 0.26 });
    for (const [i, y] of [[1, 36], [1, 54], [1, 66], [2, 47], [2, 66], [3, 40], [3, 60]]) { const [x, z] = cut(i, y); M.shape("frontWing", "alu", YF, ccw([[x + 1.8, z - 0.2], [x - 2, z + 1], [x - 2.2, z + 1.9], [x + 1.6, z + 0.7]]), s * y - 0.16, s * y + 0.16, { name: "frontWing.bracket", label: "adjuster" }); }
    // The flap's adjuster: a screwed link over the last two slots.
    for (const [i, y] of [[2, 38.4], [3, 39.6]]) { const [x, z] = cut(i, y); M.tube("frontWing", "black", [[x + 4, s * y, z + 0.4], [x + 2, s * y, z + 2.6], [x - 1.6, s * y, z + 2.8], [x - 3.4, s * y, z + 1.8]], 0.4, { name: "frontWing.adjuster", label: "adjuster" }); }
    for (const y of [22, 6]) M.bolt("frontWing", [270, s * y, zr + 1.4], [0, 0, 1], 0.45, 0.15);
  }
  // Endplate: a black plate that widens to the rear, its flank pushed out into a hollow there, on a carbon footplate.
  const plan = curve([[286, 77], [270, 77.4], [254, 78.6], [242, 79.6], [231, 80]]);
  const sheetOn = (mat, name, from, to, top, foot, off = 0, label = "endplate", t = 0.75) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label, F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const y = plan(x) + (typeof off === "function" ? 0 : off), z0 = foot(x), z1 = top(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y + (typeof off === "function" ? off(x, q) : 0), z0 + (z1 - z0) * q]), t)) }; }) }));
  const top = curve([[232, 28.6], [240, 29.4], [270, 29.9], [286, 29.8]]);
  sheetOn("paintblack", "frontWing.endplate", 243.6, 286, top, () => 11.6);
  sheetOn("paintblack", "frontWing.platetail", 231.6, 245, top, () => 11.6, (x, q) => -2.4 * smooth01((246 - x) / 5) * Math.sin(Math.PI * Math.min(1, q * 1.02)) ** 0.5);
  sheetOn("carbon2", "frontWing.endplatein", 233, 285.4, (x) => top(x) + 0.35, () => 12, -0.8);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.footplate", label: "footplate", F: XF, caps: ["carbon2", "carbon2"], stations: range(230.6, 286.4, 1.4).map((x) => { const y = plan(x) - 1.4, o = 82.5; return { s: r3(x), poly: roundPoly(sheet([[y, 11.8], [y + (o - y) * 0.4, 11.6], [y + (o - y) * 0.8, 10], [o, 8.6]], 0.7)) }; }) }));
  for (const [x, z] of [[281, 14], [262, 14], [246, 14]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.4), z], [0, s, 0], 0.4, 0.2);
  // Two upright fences over the flaps, and the carbon winglets between them and out to the endplate.
  const skin = (x, y) => { let z = 9; for (let i = 0; i < 4; i++) { const [x0, z0] = cut(i, y), [x1, z1] = cut(i + 1, y); if (x <= x0 && x >= x1) z = z0 + ((z1 - z0) * (x0 - x)) / (x0 - x1); } return z; };
  const fence = (name, from, to, foot, head, up) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name, label: "vane", F: XF, caps: ["carbon2", "carbon2"], stations: range(from, to, 1.05).map((x) => { const z0 = Math.min(skin(Math.min(x, 284.4), foot(x)) - 0.4, up(x) - 1); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [foot(x) + (head(x) - foot(x)) * q ** 1.5, z0 + (up(x) - z0) * q]), 0.55)) }; }) }));
  const topline = curve([[256, 27.6], [264, 29], [276, 29.8], [285, 29.8]]);
  fence("frontWing.strake", 257, 285.4, curve([[257, 54], [272, 50], [285.4, 48]]), curve([[257, 51], [272, 46], [285.4, 44]]), topline);
  fence("frontWing.fence", 262, 285, curve([[262, 64], [285, 60]]), curve([[262, 64], [274, 61.4], [285, 58.6]]), topline);
  const casc = (name, y0, y1, x0, z0, x1, z1, sag = 0, mat = "carbon2") => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label: "vane", F: YF, caps: [mat, mat], stations: range(y0, y1, 1.1).map((y) => { const t = (y - y0) / (y1 - y0), d = sag * (1 - t) ** 1.8; return { s: r3(y), poly: roundPoly(ccw(sheet([[x0 - 2 * t, z0 - d], [(x0 + x1) / 2 + 1 - 2 * t, z0 + 0.3 * (z1 - z0) - d], [x1 + 1.6 - 2 * t, z0 + 0.74 * (z1 - z0) - d], [x1 - 2 * t, z1 - d]], 0.6))) }; }) }));
  casc("frontWing.cascade", 46.4, 59.6, 284.4, 25.4, 275, 28);
  casc("frontWing.cascadetop", 46, 60, 275.8, 28.4, 267, 30.6);
  casc("frontWing.cascade", 60.6, 77, 281.4, 26, 273.6, 28.6);
  casc("frontWing.cascadetop", 60.6, 77.4, 274.2, 28.6, 265, 30.8);
  // Three arched vanes under them, falling toward the fence.
  for (const [x, z] of [[279.4, 22], [275.4, 23.4], [271.4, 24.8]]) casc("frontWing.arch", 60.8, 77, x, z, x - 5.4, z + 1.6, 4.6, "carbon2");
  return M;
}

// ---------- rear wing ----------
const REAR = {
  y: 36.1,
  mats: { wing: "paintblack", plate: "paintblack", inner: "carbon2", under: "carbon2" },
  elements: [
    [() => [-151.6, 86.6], () => [-176.2, 93], 0.11],
    [() => [-174.4, 95], () => [-190.6, 105], 0.1],
  ],
  separators: [], separator: [[-168, 90], [-174.6, 92.6], [-178, 95.6], [-177, 96.4], [-170, 93.4]],
  plate: [[-149.6, 74], [-149.6, 104.4], [-190, 104.8], [-213, 100], [-213.4, 36], [-190, 25]],
  bolts: [[-155.4, 88.6], [-166, 89.4], [-172, 86]],
};
// The plate's front and rear edges by height, and how far its flank is hollowed behind the wheel.
const ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
const EDGE = {
  front: curve([[17, -187.6], [24.7, -186], [30, -181], [36, -177], [44, -174.6], [52, -173.4], [60, -171], [66, -167], [69.6, -164], [73, -161.6], [76, -158.6], [81, -153.8], [84, -151], [87.6, -149.5], [104.4, -149.4]]),
  // Below its raised rear corner; the corner itself is a sheet of its own.
  rear: curve([[17, -190.4], [24.7, -191.4], [27, -197], [30, -203], [33.5, -210], [36.8, -214], [63, -213.3], [96.4, -212.9], [97, -199.6], [98.7, -195.5], [101.3, -192.9], [104.4, -190]]),
};
const tuck = (x, z) => 2.4 * smooth01((74 - z) / 14) * smooth01((x - EDGE.front(z) + 9) / 7);
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  // The endplates: bare carbon inside and black outside, a rounded recess along the front edge below the wing.
  M.parts = M.parts.filter((p) => !/^rearWing\.endplate(in)?$/.test(p.name));
  const skin = (name, mat, off, t) => M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat, name, label: "rwendplate", F: ZF, caps: [mat, mat], stations: [...range(17, 104.4, 1.2), 104.6].map((z) => { const [x0, x1] = [EDGE.rear(z), EDGE.front(z)]; return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.05).map((q) => { const x = x0 + (x1 - x0) * q; return [x, REAR.y + off - tuck(x, z)]; }), t)) }; }) }));
  skin("rearWing.endplate", "paintblack", 0.85, 0.6);
  skin("rearWing.endplatein", "carbon2", 0.25, 0.6);
  // The raised corner at the rear, and the slits along the foot.
  M.parts.push(...pair({ kind: "shape", piece: "rearWing", mat: "paintblack", name: "rearWing.platecorner", label: "rwendplate", F: YF, outline: ccw([[-213, 95], [-212.7, 105.6], [-209.6, 102], [-205, 98.4], [-201.6, 96.8], [-199.2, 96.4], [-199, 95]]).map((p) => p.map(r3)), s0: REAR.y - 0.05, s1: REAR.y + 1.15, bevel: 0.2 }));
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const x = -211 + 3.6 * i, z = 35.6 - 1.75 * i; M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slit", label: "rwendplate", points: [[x, s * (REAR.y + 1.1), z + 0.4], [x + 0.6, s * (REAR.y + 1.1), z + 6]], r: 0.34 }); }
  const Y0 = REAR.y;
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.slot", label: "rwflap", points: range(-Y0, Y0, 6).map((y) => [-175.2, r3(y), 94]), r: 0.55 });
  // Four long louvres along each endplate's upper front corner, each shorter than the one above: a slot under a rounded lip.
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
    const to = [-184, -180, -175.6, -175][i], z = [101.5, 98.2, 95, 92.4][i];
    const points = (dz) => range(0, 1, 0.1).map((t) => [r3(-152.7 + (to + 152.7) * t), r3(s * (Y0 + 1.12)), r3(z + dz)]);
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0), r: 0.5 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "paintblack", name: "rearWing.gilllip", label: "rwendplate", points: points(0.8), r: 0.42 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0).map(([x, , q]) => [x, r3(s * (Y0 - 0.14)), q]), r: 0.5 });
  }
  // DRS: the actuator in its black pod stands over the wing on a short stalk and turns the flap about its rear edge.
  const drs = (x) => { const t = (x + 178) / 27; return 2.1 * Math.sin(Math.PI * Math.min(0.985, Math.max(0.03, t ** 1.3))) ** 0.6 + 0.2; };
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "paintblack", name: "rearWing.drs", label: "drs", F: XF, caps: ["paintblack", "paintblack"], stations: range(-178, -151, 1.2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: drs(x), zb: 100.6 - drs(x) * 0.8, zt: 100.6 + drs(x) * 0.9, nTop: 2.2, nBot: 2.2, N: 32 })) })) });
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: "paintblack", name: "rearWing.drsstalk", label: "drs", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: ["paintblack", "paintblack"], stations: range(88, 100, 1.2).map((z) => ({ s: r3(z), poly: roundPoly(superSection({ a: 3.4, zb: -0.6, zt: 0.6, nTop: 2.4, nBot: 2.4, N: 24 }).map(([u, w]) => [u - 158.4, w])) })) });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "steel", name: "rearWing.drsrod", label: "drs", points: [[-177, 0, 100.4], [-185, 0, 102.6]], r: 0.45 });
  for (const s of [1, -1]) {
    M.cyl("rearWing", "alu", { o: [-188.8, s * (Y0 - 0.2), 104.2], a: [0, -s, 0], u: [1, 0, 0], v: [0, 0, 1] }, 0, 1.2, 0.9, { name: "rearWing.drspivot", label: "drs" });
    // Two slim pylons from the gearbox to the main plane's underside.
    M.shape("rearWing", "carbon2", YF, ccw([[-147, 42], [-160, 42], [-158.4, 58], [-157, 74], [-160, 84], [-168, 90], [-153, 87.4], [-150, 80], [-148.6, 64]]), s > 0 ? 7 : -8, s > 0 ? 8 : -7, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
  }
  // The two-element winglet over the tailpipe between its upright plates.
  M.parts.push(...pair({ ...board("rearWing", "carbon2", "rearWing.monkeyplate", [[-175, 45], [-184, 47], [-190, 53], [-194.4, 60], [-196, 71], [-190, 71.4], [-183, 66], [-178, 56]], 10.4, 0.6), label: "rwpylon" }));
  wing(M, "rearWing", "carbon2", "rearWing.monkeyseat", -10.4, 10.4, 1.5, () => between([-182, 63.6], [-193, 67.4], 0.1, 0.12), "rwpylon", "carbon2");
  wing(M, "rearWing", "carbon2", "rearWing.monkeyseat", -10.4, 10.4, 1.5, () => between([-191.4, 68.2], [-197, 71.6], 0.1, 0.1), "rwpylon", "carbon2");
  return M;
}

// ---------- floor and diffuser ----------
const FLOOR = {
  plank: 155,
  step: [[82, 0], [82, 60], [76, 69.6], [35, 67.4], [-5, 69.6], [-25, 68], [-78, 66], [-112, 65.6], [-118, 58], [-124, 50], [-155, 50], [-155, 0]],
  ref: [[155, 0], [154, 10], [140, 14], [84, 21], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[155, 9], [140, 14], [84, 21], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
  // Channels [y0, y1, from, to, roof's height at the exit]; fences [y, from, to, foot, top].
  channels: [[-16, 16, -150, -190, 16.4], [16.4, 50, -155, -190, 16.4]],
  fences: [[16.4, -150, -190, 8, 16.8], [28, -156, -190, 8, 16.8], [39, -156, -190, 8.4, 16.8], [49.6, -155, -190, 8.4, 17.6]],
};
export function floorDetails(CAR, M = model()) {
  floor2004(CAR, FLOOR, M);
  // The Gurney along the exit, and a round metal cover a side.
  for (const s of [1, -1]) {
    M.box("chassis", "carbon2", [-190.6, Math.min(s * 17, s * 50), 16.6], [-190.1, Math.max(s * 17, s * 50), 18], { r: 0.05, name: "chassis.gurney", label: "diffuser" });
// The round covers over the floor's jacking and mounting points.
    M.lathe("chassis", "steel", { o: [-80, s * 57, 10.2], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, [[0, 1.9], [0.35, 1.9], [0.4, 1.5], [0.2, 1.4], [0.2, 0.1]], { name: "chassis.floorcover", label: "floor" });
  }
  return M;
}

// The sidepods' own page: the pods with their radiators and feet, the tall boards ahead of them, and the boards under the tub.
export function sidepodDetails(CAR, M = model()) {
  const label = (name) => (/barge|turningvane/.test(name) ? "bargeboard" : /vane/.test(name) ? "winglet" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|turningvane|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
