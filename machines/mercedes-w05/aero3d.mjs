// The W05 Hybrid's wings and floor: outlines read on the car's own planes from photographs (sculpt.mjs says how), within
// the 2014 rules: a front wing 1,650 mm wide (1,800 mm before), its middle 500 mm neutral; a rear wing 750 mm wide on two
// pylons, with no beam wing below it any more, whose flap the driver may open (the drag reduction system); a diffuser
// from the rear axle back, at most 125 mm high. The wings' sections, the floor's underside, the diffuser's inner channels
// and the inside of the DRS actuator were never published: representative.
// Car coordinates: 10 mm units, x forward, y to the left side, z up; front wing's edge at x = 299, rear axle at x = -155.
import { model } from "../../scripts/lib/model3d.mjs";
import { between, curve, floor2004, range, rearWing2004, wing } from "../../scripts/lib/aero2004.mjs";
import { XF, YF, board, both, ccw, pair, r3, roundPoly, rounded4, sheet, smooth01, superSection } from "../../scripts/lib/body2004.mjs";
import { radiators } from "../../scripts/lib/inside2004.mjs";
import { SHAPE, sculpt } from "./sculpt.mjs";

const SILVER = "silver", TEAL = "paintteal";

// ---------- front wing ----------
// A main plane right across, and four more elements stacked over it outside the neutral middle.
const FRONT = {
  span: 78.6, inner: 26,
  lead: curve([[0, 299], [60, 299], [79, 297.6]]), zl: curve([[0, 13], [26, 12.8], [36, 11], [58, 10.8], [66, 13], [73, 13.4], [79, 11]]),
  rear: 275, zr: 13.4,
  trail: curve([[26, 274.8], [31, 271.4], [37, 267.4], [45, 260.6], [54, 249.4], [60, 246], [66, 245], [79, 246]]), zt: curve([[26, 19.6], [31, 22], [37, 24.2], [44, 27.2], [54, 30.6], [66, 31.2], [79, 30.6]]),
  // Where each element ends along the chord, and how far up its rear edge stands.
  cuts: [[0, 0], [0.18, 0.07], [0.32, 0.18], [0.54, 0.4], [0.75, 0.68], [1, 1]],
};
const cut = (i, y) => { const [t, f] = FRONT.cuts[i], { lead, zl, trail, zt } = FRONT; return [lead(y) + (trail(y) - lead(y)) * t, zl(y) + (zt(y) - zl(y)) * f + (i ? 0.6 : 0)]; };
export function frontWing(CAR, M = model()) {
  const v = Math.abs, { span, inner, lead, zl, rear, zr } = FRONT;
  wing(M, "frontWing", TEAL, "frontWing.main", -inner, inner, 1.6, (y) => between([lead(v(y)), zl(v(y))], [rear, zr], 0.1, 0.01), "fwmain", "carbon");
  M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.lip", label: "fwmain", points: range(-76.2, 76.2, 3).map((y) => [r3(lead(v(y)) - 0.1), r3(y), r3(zl(v(y)) - 0.5)]), r: 0.55 });
  for (const s of [1, -1]) {
    [["frontWing.main", "fwmain", TEAL], ["frontWing.flap", "fwflap", TEAL], ["frontWing.flap2", "fwflap", SILVER], ["frontWing.flap3", "fwflap2", SILVER], ["frontWing.flap4", "fwflap2", SILVER]].forEach(([name, label, mat], i) => {
      wing(M, "frontWing", mat, name, s * (inner + (i ? 0.4 : 0)), s * [76.2, 76.4, 76.8, 77.6, 79.2][i], 1.2, (y) => { const [x0, z0] = cut(i, v(y)), [x1, z1] = cut(i + 1, v(y)); return between([x0 - (i ? 0.9 : 0), z0 + (i ? 0.9 : 0)], [x1, z1], 0.07, 0.06); }, label, "carbon");
      // Each slot shows as a dark line.
      if (i) M.parts.push({ kind: "tube", piece: "frontWing", mat: "black", name: "frontWing.slot", label, points: range(inner + 1, 76, 2).map((y) => { const [x, z] = cut(i, y); return [r3(x + 0.2), r3(s * y), r3(z + 0.35)]; }), r: 0.42 });
    });
    M.parts.push({ kind: "tube", piece: "frontWing", mat: "carbon2", name: "frontWing.gurney", label: "gurney", points: range(48, span - 1, 2.5).map((y) => { const [x, z] = cut(5, y); return [r3(x), r3(s * y), r3(z + 0.4)]; }), r: 0.26 });
    for (const [i, y] of [[2, 47.6], [2, 57.4], [2, 64], [2, 40], [3, 35.4], [4, 33]]) { const [x, z] = cut(i, y); M.shape("frontWing", "alu", YF, ccw([[x + 1.8, z - 0.2], [x - 2, z + 1], [x - 2.2, z + 1.9], [x + 1.6, z + 0.7]]), s * y - 0.16, s * y + 0.16, { name: "frontWing.bracket", label: "adjuster" }); }
    // The flap's adjusters by the long strake, each a screwed plate over its slot.
    for (const [i, y] of [[3, 53.6], [4, 55.4]]) { const [x, z] = cut(i, y); M.lathe("frontWing", "alu", { o: [x - 1.4, s * y, z + 1.6], a: [0.5, 0, 0.866], u: [0.866, 0, -0.5], v: [0, 1, 0] }, [[0, 0.1], [0, 1.5], [0.4, 1.5], [0.5, 0.6], [1, 0.6], [1, 0.1]], { name: "frontWing.adjuster", label: "adjuster" }); }
    // The outer panel's skin over the main plane's arch.
    for (const y of [22, 14]) M.bolt("frontWing", [283, s * y, zr + 1.1], [0, 0, 1], 0.45, 0.15);
  }
  // Endplate: a silver plate that turns outward to the rear, its lower rear corner cut away, a dark canard on its flank, and
  // the last flap's silver tail behind it, all on a carbon footplate.
  const plan = curve([[298, 77], [285, 77], [268, 78.4], [254, 81], [245, 82.2]]);
  const sheetOn = (mat, name, from, to, top, foot, off = 0, label = "endplate", t = 0.75) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label, F: XF, caps: [mat, mat], stations: range(from, to, 1.05).map((x) => { const y = plan(x) + off, z0 = foot(x), z1 = top(x); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [y, z0 + (z1 - z0) * q]), t)) }; }) }));
  const top = curve([[245, 28], [246.6, 30.6], [250, 31.2], [298, 29.8]]);
  sheetOn(SILVER, "frontWing.endplate", 245, 298.4, top, curve([[245, 25], [248, 21.6], [252, 18.4], [257, 15], [262, 12.6], [270, 12.2], [298, 12.2]]));
  sheetOn("carbon2", "frontWing.endplatein", 246, 297.8, (x) => top(x) + 0.35, curve([[246, 25.6], [252, 19], [262, 13], [298, 12.4]]), -0.8);
  sheetOn(SILVER, "frontWing.platetail", 243.6, 257, curve([[243.6, 21], [245, 25.6], [250, 27], [257, 26]]), () => 12.8, -2.6);
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.canard", label: "endplate", F: XF, caps: ["carbon2", "carbon2"], stations: range(261, 281, 1).map((x) => { const t = (x - 261) / 20, w = 4.2 * Math.sin(Math.PI * Math.min(0.96, Math.max(0.06, t ** 0.8))) ** 0.7, z = 20 + 4.8 * t ** 1.4, y = plan(x); return { s: r3(x), poly: roundPoly(sheet([[y, z], [y + w * 0.6, z - 0.3], [y + w, z - 1]], 0.6)) }; }) }));
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon", name: "frontWing.footplate", label: "footplate", F: XF, caps: ["carbon", "carbon"], stations: range(244, 298, 1.4).map((x) => { const y = plan(x) - 1.4, o = 82.5; return { s: r3(x), poly: roundPoly(sheet([[y, 12.2], [y + (o - y) * 0.4, 12.4], [y + (o - y) * 0.8, 11.2], [o, 9.6]], 0.6)) }; }) }));
  for (const [x, z] of [[293, 14], [280, 14], [268, 14]]) for (const s of [1, -1]) M.bolt("frontWing", [x, s * (plan(x) + 0.4), z], [0, s, 0], 0.45, 0.2);
  // The long curved strake over the flaps, and the fence that carries the stacked winglets.
  const skin = (x, y) => { let z = 9; for (let i = 0; i < 5; i++) { const [x0, z0] = cut(i, y), [x1, z1] = cut(i + 1, y); if (x <= x0 && x >= x1) z = z0 + ((z1 - z0) * (x0 - x)) / (x0 - x1); } return z; };
  const strake = (name, from, to, line, up) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name, label: "vane", F: XF, caps: ["carbon2", "carbon2"], stations: range(from, to, 1.05).map((x) => { const y = line(x), z0 = Math.min(skin(x, y) - 0.4, up(x) - 1); return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.2).map((q) => [y, z0 + (up(x) - z0) * q]), 0.5)) }; }) }));
  strake("frontWing.strake", 247, 300.6, curve([[247, 59.6], [262, 56.6], [280, 50.6], [300.6, 47.4]]), curve([[247, 32.4], [262, 31.2], [292, 30.4], [299, 30], [300.6, 28]]));
  M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat: "carbon2", name: "frontWing.fence", label: "vane", F: XF, caps: ["carbon2", "carbon2"], stations: range(276, 300, 1.05).map((x) => { const t = (300 - x) / 24, yt = 54.7 + 7.4 * t, yb = 60.6 + 2 * t; return { s: r3(x), poly: roundPoly(sheet(range(0, 1, 0.125).map((q) => [yb + (yt - yb) * q ** 1.6, skin(Math.min(x, 298), 62) + (29.8 - skin(Math.min(x, 298), 62)) * q]), 0.55)) }; }) }));
  const casc = (mat, name, x0, z0, x1, z1) => M.parts.push(...both({ kind: "sweep", piece: "frontWing", mat, name, label: "vane", F: YF, caps: [mat, mat], stations: range(57, 77, 1.1).map((y) => { const t = (77 - y) / 20, d = 2.6 * smooth01((t - 0.55) / 0.45); return { s: r3(y), poly: roundPoly(ccw(sheet([[x0 - 2 * t, z0 + 1.2 * t], [(x0 + x1) / 2 + 0.8 - 1.6 * t, z0 + 0.28 * (z1 - z0) + t], [x1 + 1.4 - t, z0 + 0.74 * (z1 - z0) + 0.6 * t], [x1, z1 - d * 0.2]], 0.65))) }; }) }));
  casc(TEAL, "frontWing.cascade", 298, 22.6, 286, 26.2);
  casc(SILVER, "frontWing.cascadetop", 286.4, 27, 275, 31);
  for (const s of [1, -1]) M.parts.push({ kind: "sweep", piece: "frontWing", mat: TEAL, name: "frontWing.pod", label: "vane", F: XF, caps: [TEAL, TEAL], stations: range(284.6, 295, 0.8).map((x) => { const t = (x - 284.6) / 10.4, k = Math.sin(Math.PI * Math.min(0.985, Math.max(0.03, t ** 1.3))) ** 0.6; return { s: r3(x), poly: roundPoly(superSection({ a: 1.6 * k, zb: 25.6 - 1.4 * k - 2.4 * t, zt: 27.4 + 0.9 * k - 2.4 * t, nTop: 2, nBot: 2, N: 28 }).map(([y, z]) => [y + s * 71.4, z])) }; }) });
  M.parts.push(...pair({ ...board("frontWing", "carbon2", "frontWing.cascadefin", [[298, 23], [288, 25], [280, 30], [279, 32], [290, 28.4]], 67, 0.4), label: "vane" }));
  return M;
}

// ---------- rear wing ----------
const REAR = {
  y: 36.4,
  mats: { wing: SILVER, plate: SILVER, inner: "carbon", under: "carbon" },
  elements: [
    [() => [-151.6, 87], () => [-176.4, 93.6], 0.11],
    [() => [-174.6, 95.4], () => [-191, 105.6], 0.1],
  ],
  separators: [], separator: [[-168, 90], [-174.6, 92.6], [-178, 95.6], [-177, 96.4], [-170, 93.4]],
  plate: [[-149.8, 72], [-149.6, 104.4], [-150.4, 105], [-189.6, 105.4], [-191.6, 104.2], [-193, 101.6], [-195, 98.8], [-198.4, 97.4], [-215.4, 97.2], [-216.4, 96.2], [-216.6, 78], [-216.2, 62], [-213, 51], [-207.4, 40], [-203, 35.6], [-201.6, 35.4], [-174, 38.4], [-167, 41.4], [-165.8, 43.6], [-168.2, 46.4], [-170.4, 50.6], [-169.4, 55.6], [-164, 60], [-156, 64.6], [-151.4, 68.4]],
  bolts: [[-156, 86.4], [-156.4, 83.8], [-155.8, 89], [-172, 86], [-171, 88.6], [-184.6, 95], [-189, 101.6]],
};
// The plate's front and rear edges by height, and how far it tucks in.
const ZF = { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] };
const EDGE = {
  front: curve([[35.6, -174], [38.4, -170], [41.4, -166.6], [43.6, -165.8], [46.4, -167.6], [50.6, -170], [55.6, -168.6], [60, -163.4], [64.6, -156], [68.4, -151.6], [74, -149.8], [104.4, -149.6], [105, -150.4]]),
  rear: curve([[35.6, -202.6], [40, -207.4], [51, -213], [62, -216.2], [78, -216.6], [94, -216.5], [96.6, -215.8], [97.6, -199], [98.8, -195], [101.6, -193], [104.4, -191.4], [105, -190]]),
};
const tuck = (x, z) => 2.2 * smooth01((82 - z) / 22) * smooth01((x + 214) / 20) - 0.6 * smooth01((52 - z) / 16);
export function rearWing(CAR, M = model()) {
  rearWing2004(CAR, REAR, M);
  // The endplates: carbon inside and silver outside, tucked in below the wing and flaring again toward the foot.
  M.parts = M.parts.filter((p) => !/^rearWing\.endplate(in)?$/.test(p.name));
  const skin = (name, mat, off, t) => M.parts.push(...both({ kind: "sweep", piece: "rearWing", mat, name, label: "rwendplate", F: ZF, caps: [mat, mat], stations: [...range(35.6, 104.4, 1.2), 105].map((z) => { const [x0, x1] = [EDGE.rear(z), EDGE.front(z)]; return { s: r3(z), poly: roundPoly(sheet(range(0, 1, 0.05).map((q) => { const x = x0 + (x1 - x0) * q; return [x, REAR.y + off - tuck(x, z)]; }), t)) }; }) }));
  skin("rearWing.endplate", SILVER, 0.85, 0.6);
  skin("rearWing.endplatein", "carbon", 0.25, 0.6);
  // The thin metal stay from each endplate's foot to the diffuser.
  for (const s of [1, -1]) M.shape("rearWing", "alu", XF, ccw([[s * 34.4, 17], [s * 36.4, 17], [s * 36.2, 40], [s * 34.8, 40]]), -192.4, -189.6, { bevel: 0.2, name: "rearWing.stay", label: "rwendplate" });
  const Y0 = REAR.y;
  for (const p of M.parts) if (p.name === "rearWing.flap") p.mat = TEAL;
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "black", name: "rearWing.slot", label: "rwflap", points: range(-Y0, Y0, 6).map((y) => [-175.4, r3(y), 94.4]), r: 0.55 });
  // Five long louvres along each endplate's upper front corner: a dark slot under a raised silver lip.
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) {
    const points = (dz) => range(0, 1, 0.1).map((t) => [r3(-151 - (35 - 3.4 * i) * t), r3(s * (Y0 + 1.12)), r3(102.4 - 2.9 * i + 1.2 * t ** 3 * -1 + dz)]);
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "void", name: "rearWing.gill", label: "rwendplate", points: points(0), r: 0.55 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: SILVER, name: "rearWing.gilllip", label: "rwendplate", points: points(0.85), r: 0.5 });
    M.parts.push({ kind: "tube", piece: "rearWing", mat: "black", name: "rearWing.gill", label: "rwendplate", points: points(0).map(([x, , z]) => [x, r3(s * (Y0 - 0.14)), z]), r: 0.5 });
  }
  // DRS: the actuator in its silver pod stands over the wing on a short stalk and turns the flap about its rear edge.
  const drs = (x) => { const t = (x + 178) / 27; return 2.1 * Math.sin(Math.PI * Math.min(0.985, Math.max(0.03, t ** 1.3))) ** 0.6 + 0.2; };
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: SILVER, name: "rearWing.drs", label: "drs", F: XF, caps: [SILVER, SILVER], stations: range(-178, -151, 1.2).map((x) => ({ s: r3(x), poly: roundPoly(superSection({ a: drs(x), zb: 100.6 - drs(x) * 0.8, zt: 100.6 + drs(x) * 0.9, nTop: 2.2, nBot: 2.2, N: 32 })) })) });
  M.parts.push({ kind: "sweep", piece: "rearWing", mat: SILVER, name: "rearWing.drsstalk", label: "drs", F: { o: [0, 0, 0], a: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] }, caps: [SILVER, SILVER], stations: range(88, 100, 1.2).map((z) => ({ s: r3(z), poly: roundPoly(superSection({ a: 3.4, zb: -0.6, zt: 0.6, nTop: 2.4, nBot: 2.4, N: 24 }).map(([u, w]) => [u - 158.4, w])) })) });
  M.parts.push({ kind: "tube", piece: "rearWing", mat: "steel", name: "rearWing.drsrod", label: "drs", points: [[-177, 0, 100.4], [-185, 0, 102.6]], r: 0.45 });
  for (const s of [1, -1]) {
    M.cyl("rearWing", "alu", { o: [-188.8, s * (Y0 - 0.2), 104.2], a: [0, -s, 0], u: [1, 0, 0], v: [0, 0, 1] }, 0, 1.2, 0.9, { name: "rearWing.drspivot", label: "drs" });
    // Two slim pylons from the gearbox to the main plane's underside.
    M.shape("rearWing", "carbon2", YF, ccw([[-147, 42], [-160, 42], [-158.4, 58], [-157, 74], [-160, 84], [-168, 90], [-153, 87.4], [-150, 80], [-148.6, 64]]), s > 0 ? 7 : -8, s > 0 ? 8 : -7, { bevel: 0.3, name: "rearWing.pylon", label: "rwpylon" });
  }
  // The winglet over the tailpipe between its two upright plates.
  M.parts.push(...pair({ ...board("rearWing", "carbon2", "rearWing.monkeyplate", [[-171, 47], [-184, 49.6], [-194, 54], [-196, 66], [-186, 67.4], [-175, 62]], 9.4, 0.6), label: "rwpylon" }));
  wing(M, "rearWing", "carbon2", "rearWing.monkeyseat", -9.4, 9.4, 1.5, () => between([-178, 62.4], [-195, 66], 0.1, 0.12), "rwpylon", "carbon2");
  return M;
}

// ---------- floor and diffuser ----------
const FLOOR = {
  plank: 164,
  step: [[92, 0], [92, 58], [86, 68], [60, 70], [-104, 70], [-114, 61], [-122, 50], [-155, 50], [-155, 0]],
  ref: [[164, 0], [163, 10], [148, 14], [92, 21], [20, 25], [-60, 24], [-120, 18], [-152, 15.4], [-152, 0]],
  refY: curve([[164, 9], [148, 14], [92, 21], [20, 25], [-60, 24], [-120, 18], [-152, 15.4]]),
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
  const label = (name) => (/barge|turningvane|boardstay/.test(name) ? "bargeboard" : /vane|fence/.test(name) ? "winglet" : "pod");
  M.parts.push(...sculpt(CAR).filter((p) => /^pod[NF]$/.test(p.piece) || /barge|turningvane|boardstay|podfoot|^pod[NF]\./.test(p.name)).map((p) => ({ ...p, label: p.label ?? label(p.name) })));
  M.parts.push(...radiators(SHAPE).parts.filter((p) => p.piece === "chassis"));
  return M;
}
