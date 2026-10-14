import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/kit/iso-kit.mjs";
import * as G from "../../kit/kit/lathe.mjs";
import { tubePieces, tubeSvg } from "../../kit/kit/tube.mjs";
import * as A from "../../kit/kit/audit.mjs";
import { kitScript } from "../../kit/scripts/inline-kit.mjs";
import { emitFigure, pick, readMeta } from "../../scripts/lib/emit.mjs";
import { E, B, bankPoly, cylX, sectionShapes, throttlePoly, blockPoly, makeSection, valveFrame } from "./section.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const KIT = join(HERE, "../../kit/kit");
const META = readMeta(HERE);
const DEG = Math.PI / 180;
const W = 980;
const H = 720;
const AZ = 32;
const EL = 30;

const BASE = { x: -246, y: -132, w: 400, d: 264, r: 8 };
const BASE_TOP = -66;
const BASE_H = 9;
const FOOT_H = 7;
const CUT = E.CUT;
const X_REAR = -142;

const P = k.fitProjection(
  [...k.boxCorners(BASE, BASE_TOP - BASE_H - FOOT_H, BASE_TOP), [0, 0, 166], [CUT, 40, 166], [X_REAR, -40, 166]],
  W,
  H,
  { pad: 30, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const KS = G.scaleOf(P);
const at = (p) => k.iso(p, P);
const XF = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const SEC = makeSection(k, G, P);

// ---------- materials ----------
const MATS = {
  alu: "#9aa0a6",
  alu2: "#878d94",
  mag: "#8e9398",
  red: "#c8101e",
  polish: "#c3c8cd",
  steel: "#8a929b",
  ti: "#8c867b",
  black: "#26282c",
  rubber: "#1f2023",
  blue: "#1d5fc4",
  gold: "#d0a43a",
  braid: "#9ea2a6",
  carbon: "#2c2f34",
  stand: "#3d4753",
  plate: "#555c64",
  pad: "#2a2b2e",
  brass: "#b48a3c",
};
const HEAT_STOPS = ["#34385e", "#4f3f74", "#6e4a73", "#8a5a5c", "#a36f45", "#bb8e4f", "#c9a866"];
for (let i = 0; i < 18; i++) {
  const t = (i / 17) * (HEAT_STOPS.length - 1);
  const j = Math.min(HEAT_STOPS.length - 2, Math.floor(t));
  MATS[`heat${i}`] = mixHex(HEAT_STOPS[j], HEAT_STOPS[j + 1], t - j);
}
function mixHex(a, b, t) {
  const A = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const B2 = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${A.map((v, i) => Math.round(v + (B2[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const css = ([r, g, b]) => `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("")}`;
const mul = (c, f) => css(hex(c).map((v) => v * f));
const mix = (c, d, t) => {
  const a = hex(c);
  const b = hex(d);
  return css(a.map((v, i) => v + (b[i] - v) * t));
};
const matCss = Object.entries(MATS)
  .map(([name, c]) => {
    const top = mix(c, "#ffffff", 0.16);
    return `.m-${name}{--anatomy-paper:${mul(c, 0.8)};--anatomy-face:${c};--anatomy-top:${top};--anatomy-lit-top:${top};--anatomy-shade-0:${mul(c, 0.6)};--anatomy-shade-1:${mul(c, 0.72)};--anatomy-shade-2:${mul(c, 0.85)};--anatomy-shade-3:${mul(c, 0.97)};--anatomy-hi:${mul(c, 0.34)};--anatomy-mid:${mul(c, 0.52)};--anatomy-lo:${mul(c, 0.66)};--anatomy-faint:${mul(c, 0.78)};--anatomy-dot:${mul(c, 0.28)}}`;
  })
  .join("\n");
const SX = {
  cut: "#d6d9dc",
  alu: "#d6d9dc",
  alu2: "#cbced2",
  mag: "#cfd1cf",
  steelcut: "#aab5c0",
  ticut: "#c4bba9",
  pistoncut: "#efe9dc",
  pistonback: "#3a3d42",
  bronze: "#c08a4a",
  seat: "#b77a52",
  ring: "#59616a",
  valvein: "#c8c0ac",
  valveex: "#b9a68e",
  ceramic: "#ece8de",
  rubbercut: "#2f3034",
  void: "#1c1f23",
  water: "#132a36",
  oil: "#2c2412",
  gas: "#1b2129",
};
const sxCss = Object.entries(SX).map(([n, c]) => `.sx-${n}{fill:${c}}`).join("") + `.sx-edge{stroke:#2a2c2f;stroke-width:.5;stroke-linejoin:round;vector-effect:non-scaling-stroke}.sx-mark{fill:none;stroke:#3b4148;stroke-width:.8;stroke-linecap:round}.sx-burn{fill:url(#v10-burn)}`;

// ---------- recorder ----------
const R = A.recorder(P, {});
const { nameFor } = R;
const record = R.solid;
function put(piece, ref, svg, { bias = 0, shapes = [], name, route, chunk } = {}) {
  R.put({ piece, ride: piece, at: ref, bias, svg, move: [0, 0, 0], shapes, name: name ?? nameFor(`${piece}.item`), route, chunk });
}
const S = (paths, mat, style = {}) => k.solidSvg(paths, { tone: "hi", ...style, className: `m-${mat}` });

function prismX(piece, mat, poly, x0, x1, { extra = "", inner = "", bias = 0, name, bevel } = {}) {
  const id = nameFor(name ?? `${piece}.prism`);
  const paths = G.prismOf(XF, poly, x0, x1, P);
  const cy = poly.reduce((a, p) => a + p[0], 0) / poly.length;
  const cz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  const weave = mat === "carbon" ? `<path class="v10-weave" d="${paths.top}${paths.shades.join("")}"/>` : "";
  put(piece, [(x0 + x1) / 2, cy, cz], `<g class="m-${mat}">${k.solidSvg(paths, { tone: "hi", inner: weave + inner })}${extra}</g>`, { bias, name: id, shapes: [record(A.prism(XF, poly, x0, x1, { name: id, owner: piece === "engine" ? "engine.casting" : undefined }))] });
  return id;
}
function turned(piece, mat, F, profile, { extra = "", inner = "", bias = 0, name, bevel = 0, steps, owner, seated, cut, smooth: smoothOpt, radius } = {}) {
  const smooth = smoothOpt ? false : profile.some((p) => p[2]);
  const paths = G.solidOf(profile, F, P, { bevel, ...(steps ? { steps } : {}), ...(smoothOpt ? { smooth: smoothOpt } : {}) });
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  const id = nameFor(name ?? `${piece}.turned`);
  const shape = record(A.solid(F, profile, { name: id, owner, seated, cut, radius, curve: smooth ? profile : undefined }));
  put(piece, G.add3(F.o, G.mul3(F.a, mid)), `<g class="m-${mat}">${k.solidSvg(paths, { tone: "hi", inner })}${extra}</g>`, { bias, name: id, shapes: [shape] });
  return shape;
}
function cutFace(piece, centre, rOut, rIn, name) {
  const F = G.frameAlong(centre, [1, 0, 0]);
  put(piece, G.add3(centre, [0.3, 0, 0]), `<path class="sx-cut sx-edge" d="${G.circleOf(F, 0, rOut, P, 40)}"/><path class="sx-void" d="${G.circleOf(F, 0, rIn, P, 40)}"/>`, { name: `${name}.cut`, bias: 0.3, shapes: [record(A.disc(F, 0, 0.3, rOut, { name: `stand.cut.${name}`, ground: true }))] });
}
function discAt(piece, mat, F, s0, s1, r, { extra = "", bias = 0, name, owner, bevel = 0 } = {}) {
  const id = nameFor(name ?? `${piece}.disc`);
  put(piece, G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), `<g class="m-${mat}">${k.solidSvg(G.disc(s0, s1, r, F, P, { bevel }), { tone: "hi" })}${extra}</g>`, { bias, name: id, shapes: [record(A.disc(F, s0, s1, r, { name: id, owner }))] });
  return id;
}
function boxAt(piece, mat, plan, z, h, { extra = "", bias = 0, name, bevel = 0.5, steps = 3, inner = "" } = {}) {
  const id = nameFor(name ?? `${piece}.box`);
  put(piece, [plan.x + plan.w / 2, plan.y + plan.d / 2, z + h / 2], `<g class="m-${mat}">${k.solidSvg(k.slabOf(plan, z, h, P, steps, bevel), { tone: "hi", inner })}${extra}</g>`, { bias, name: id, shapes: [record(A.box([plan.x, plan.y, z], [plan.x + plan.w, plan.y + plan.d, z + h], { name: id }))] });
  return id;
}
function tubeItems(piece, route, r, { mat = "steel", mats, name, owner, touch, bundle, limp = false, gaps = [], caps = true, maxLength = 18, spacing, rings, rims, free, closed = false, ends } = {}) {
  const id = nameFor(name ?? `${piece}.tube`);
  R.route(id, route, r, { owner: owner ?? id, touch, bundle, limp, gaps, closed, rims, free, ends, piece, move: [0, 0, 0], ride: piece });
  const pieces = tubePieces(route, r, P, { maxLength, spacing: spacing ?? Math.max(0.8, Math.min(2.2, r * 0.2)), gaps, caps, closed, rings });
  const total = G.pathLength(route);
  pieces.forEach((part, index) => {
    const m = mats ? mats((part.from + part.to) / 2 / total) : mat;
    put(piece, part.mid, `<g class="m-${m}">${tubeSvg(part, { tone: "hi" })}</g>`, { name: `${id}:${index}`, route: id, chunk: index, shapes: [A.tube(part.points, part.radii)] });
  });
  return id;
}

// ---------- stand ----------
const back = [];
back.push(`<defs><pattern id="v10-twill" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="3" height="3" fill="#000" fill-opacity="0"/><rect width="1.5" height="1.5" fill="#fff" fill-opacity=".07"/><rect x="1.5" y="1.5" width="1.5" height="1.5" fill="#fff" fill-opacity=".07"/></pattern></defs>`);
back.push(`<path class="iso-halo" d="${k.haloOf(BASE, BASE_TOP - BASE_H - FOOT_H, BASE_H, P)}"/>`);
const FEET = k.corners(BASE, 18).sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
for (const [x, y] of FEET) {
  back.push(`<g class="m-pad">${k.solidSvg(k.cylinder(x, y, 9, BASE_TOP - BASE_H - FOOT_H, 2, P, 28), { tone: "hi" })}</g>`);
  back.push(`<g class="m-steel">${k.solidSvg(k.cylinder(x, y, 6.4, BASE_TOP - BASE_H - FOOT_H + 2, FOOT_H - 2, P, 28), { tone: "hi" })}</g>`);
}
back.push(`<g class="m-plate">${k.solidSvg(k.slabOf(BASE, BASE_TOP - BASE_H, BASE_H, P, 8, 1.4), { tone: "hi", inner: "" })}${Ln(k.planOutline(k.insetPlan(BASE, 6), BASE_TOP, P), { tone: "lo" })}${Ln(k.corners(BASE, 13).map(([x, y]) => k.ring(x, y, 2.8, BASE_TOP, P, 18)).join(""), { tone: "lo" })}${Dots(k.corners(BASE, 13).map(([x, y]) => at([x, y, BASE_TOP])), { size: 0.6, tone: "hi" })}</g>`);
record(A.box([BASE.x, BASE.y, BASE_TOP - BASE_H], [BASE.x + BASE.w, BASE.y + BASE.d, BASE_TOP], { name: "stand.base", ground: true }));
// T-slots along x
for (const y of [-80, -40, 0, 40, 80]) back.push(`<g class="m-plate">${Ln(k.planOutline({ x: BASE.x + 14, y: y - 2.2, w: BASE.w - 28, d: 4.4, r: 2.2 }, BASE_TOP, P, 4), { tone: "mid" })}</g>`);
// Ruler strip along the near edge, ticks every 5 units (10 mm), majors every 50 mm.
const STRIP = { x: -200, y: BASE.y + BASE.d - 13, w: 330, d: 7, r: 1 };
back.push(`<g class="m-polish">${k.solidSvg(k.slabOf(STRIP, BASE_TOP, 0.8, P, 3), { tone: "hi", crease: "none" })}</g>`);
const TICKS = k.topTicks(STRIP.x + 5, STRIP.x + STRIP.w - 5, 5, 5, STRIP.y + 0.6, BASE_TOP + 0.8, [2.2, 4.4], P);
back.push(`<g class="m-polish">${Ln(TICKS.minor, { tone: "mid" })}${Ln(TICKS.major, { tone: "hi" })}${Dots([at([STRIP.x + 2.4, STRIP.y + 3.5, BASE_TOP + 0.8]), at([STRIP.x + STRIP.w - 2.4, STRIP.y + 3.5, BASE_TOP + 0.8])], { size: 0.5, tone: "hi" })}</g>`);
// Label plate.
const LABEL = { x: 118, y: 20, w: 26, d: 62, r: 1.5 };
back.push(`<g class="m-polish">${k.solidSvg(k.slabOf(LABEL, BASE_TOP, 1, P, 3), { tone: "hi" })}${Ln(k.planOutline(k.insetPlan(LABEL, 1.8), BASE_TOP + 1, P), { tone: "lo" })}${k.faceTextSvg(k.topMatrix([LABEL.x + 9, LABEL.y + LABEL.d - 6], BASE_TOP + 1, P, "y"), "TIPO 053 · V10", { size: 4.6, tone: "hi" })}${Ln([0, 1, 2].map((row) => k.onTop([[LABEL.x + 14 + row * 3, LABEL.y + 6], [LABEL.x + 14 + row * 3, LABEL.y + [44, 34, 40][row]]], BASE_TOP + 1, P)).join(""), { tone: "lo", free: true })}${Dots([at([LABEL.x + LABEL.w / 2, LABEL.y + 2.6, BASE_TOP + 1]), at([LABEL.x + LABEL.w / 2, LABEL.y + LABEL.d - 2.6, BASE_TOP + 1])], { size: 0.5, tone: "hi" })}</g>`);

// Cradles under the sump.
for (const x of [-122, 98]) {
  const post = { x: x - 7, y: -30, w: 14, d: 60, r: 1.5 };
  boxAt("stand", "stand", post, BASE_TOP, 14, { name: "stand.post", extra: Dots(k.corners(post, 3).map(([px, py]) => at([px, py, BASE_TOP + 14])), { size: 0.5 }) });
  const beam = { x: x - 9, y: -48, w: 18, d: 96, r: 2 };
  boxAt("stand", "stand", beam, BASE_TOP + 14, 12, { name: "stand.cradle", bevel: 0.8, inner: Ln(k.sideSeam(beam, BASE_TOP + 20, P, 3), { tone: "lo" }) });
  for (const y of [-20, 20]) boxAt("stand", "pad", { x: x - 7, y: y - 7, w: 14, d: 14, r: 2 }, BASE_TOP + 26, -36 - (BASE_TOP + 26), { name: "stand.pad", bevel: 0.3 });
}

// ---------- castings ----------
const SH = sectionShapes();
const SUMP = SH.castings[0].poly;
const CASE = SH.castings[1].poly;
const sumpBolts = [];
for (let x = -124; x <= CUT - 8; x += 16) sumpBolts.push(at([x, 35.4, -28.5]));
prismX("engine", "alu2", SUMP, -128, CUT, { name: "engine.sump", extra: Dots(sumpBolts, { size: 0.55, tone: "hi" }) });
const caseBolts = [];
for (let x = -132; x <= CUT - 8; x += 18) caseBolts.push(at([x, 33.2, -24.5]));
prismX("engine", "alu2", CASE, X_REAR, CUT, { name: "engine.case", extra: Dots(caseBolts, { size: 0.55, tone: "hi" }) });

const HEAD = (bank) => bankPoly(bank, [[E.DECK, -42], [E.DECK, 42], [116, 42], [E.HEAD_TOP, 37], [E.HEAD_TOP, -37], [116, -42]]);
const BLOCK = blockPoly;
const COVER = (bank) => bankPoly(bank, [[E.HEAD_TOP, -40], [E.HEAD_TOP, 40], [140, 40], [146, 35], [E.COVER_TOP, 28], [E.COVER_TOP, -28], [146, -35], [140, -40]]);
for (const bank of [-1, 1]) {
  const tag = bank > 0 ? "R" : "L";
  // Block with core plugs on the outer face.
  const plugs = [];
  for (let i = 1; i < 5 && bank > 0; i++) {
    const x = cylX(i, bank);
    const c = [x, ...B(bank, 50, 33)];
    const F = G.frameAlong(c, [0, bank * Math.SQRT1_2, -Math.SQRT1_2]);
    plugs.push(Ln(G.circleOf(F, 0, 4.2, P, 20), { tone: "mid" }) + Ln(G.circleOf(F, 0, 3.2, P, 16), { tone: "faint" }));
  }
  prismX("engine", "alu", BLOCK(bank), X_REAR, CUT, { name: `engine.block${tag}`, extra: plugs.join("") });
  // Head: exhaust stud dots on the outer face, a gasket seam at the deck.
  const studs = [];
  for (let i = 0; i < 5; i++) {
    const x = cylX(i, bank);
    if (x > CUT - 10) continue;
    for (const [dx, ds] of [[-11, -6], [11, -6], [-11, 18], [11, 18]]) studs.push(at([x + dx, ...B(bank, 92 + ds, 42)]));
  }
  prismX("engine", "alu", HEAD(bank), X_REAR, CUT, { name: `engine.head${tag}`, extra: Dots(studs, { size: 0.55, tone: "hi" }) });
  // Cam cover, red, with its bolt row and a cast rib.
  const coverBolts = [];
  for (let x = X_REAR + 8; x < CUT - 4; x += 17) coverBolts.push(at([x, ...B(bank, 124.5, 40)]), at([x, ...B(bank, 124.5, -40)]));
  prismX("engine", "red", COVER(bank), X_REAR + 2, CUT, { name: `engine.cover${tag}`, extra: Dots(coverBolts, { size: 0.6, tone: "hi" }) });
  // Throttle body block along the vee.
  const seams = [];
  for (let i = 0; i < 5; i++) {
    const xb = cylX(i, bank) - E.PITCH / 2;
    if (xb > X_REAR + 8) seams.push(k.pathOf([at([xb, bank * 27, 110.3]), at([xb, bank * 50.9, 110.3])]));
  }
  prismX("engine", "carbon", throttlePoly(bank), X_REAR + 6, CUT, { name: `engine.throttle${tag}`, inner: Ln(seams.join(""), { tone: "lo" }) });
}

// ---------- the section face ----------
const fp = SEC.fp;
const d2 = SEC.d2;
const secParts = [];
secParts.push(`<defs><radialGradient id="v10-burn" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffb347"/><stop offset=".75" stop-color="#e2541c"/><stop offset="1" stop-color="#9c1d0c" stop-opacity=".6"/></radialGradient>`);
const clipIds = SH.voids.map((v, i) => `<path d="${d2(v.poly)}"/>`).join("");
secParts.push(`<clipPath id="v10-voids">${clipIds}</clipPath></defs>`);
for (const c of SH.castings) secParts.push(`<path class="sx-${c.mat} sx-edge" d="${d2(c.poly)}"/>`);
// Liners, then voids.
for (const bank of [1, -1]) for (const side of [1, -1]) secParts.push(`<path class="sx-steelcut sx-edge" d="${d2(bankPoly(bank, [[28, side * 24.5], [E.DECK, side * 24.5], [E.DECK, side * 26.6], [28, side * 26.6]]))}"/>`);
for (const v of SH.voids) secParts.push(`<path class="sx-${v.mat}" d="${d2(v.poly)}"/>`);
for (const p of SH.parts.sort((a, b) => a.z - b.z)) secParts.push(`<path class="sx-${p.mat} sx-edge" d="${d2(p.poly)}"/>`);
// Inside the hollow: the next main bulkhead and its bearing, seen through the cavity.
const bulk = [];
{
  const ring = Array.from({ length: 40 }, (_, i) => [26.6 * Math.sin((i / 40) * 2 * Math.PI), 26.6 * Math.cos((i / 40) * 2 * Math.PI)]);
  bulk.push(`<path class="sx-gas" d="${k.pathOf(ring.map(([y, z]) => at([82, y, z])), true)}"/>`);
  const cap = [[-17, -22], [17, -22], [19, -8], [-19, -8]];
  bulk.push(`<g class="m-alu2">${k.solidSvg(G.prismOf(XF, cap, 76, 82, P), { tone: "hi" })}</g>`);
  bulk.push(`<g class="m-steel">${k.solidSvg(G.disc(0, 6, 12.6, G.frameOf([76, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]), P), { tone: "hi" })}</g>`);
  bulk.push(Dots([at([82, -13, -15]), at([82, 13, -15])], { size: 0.8, tone: "hi" }));
}
const THETA0 = 70 * DEG;
const live = `<g clip-path="url(#v10-voids)">${bulk.join("")}<g data-live>${SEC.frame(THETA0, 0.3)}</g></g>`;
secParts.push(live);
const secShapes = SH.castings.map((c, i) => record(A.prism(XF, c.poly, CUT - 0.2, CUT + 0.6, { name: `section.face${i}` })));
put("section", [CUT, 0, 40], `<g class="v10-section">${secParts.join("")}</g>`, { name: "section", bias: 4, shapes: secShapes });

// ---------- intake: trumpets, injectors, fuel rails ----------
const INJ_N = [-0.966, 0.256];
const bellR = (s) => 10.4 + 9 * Math.pow(Math.max(0, s - 6) / 45.6, 3.2);
const bellSlope = (s) => ((9 * 3.2) / 45.6) * Math.pow(Math.max(0, s - 6) / 45.6, 2.2);
for (const bank of [-1, 1]) {
  for (let i = 0; i < 5; i++) {
    const x = cylX(i, bank);
    const inFront = x + 19.5 > CUT;
    if (!inFront) {
      const F = G.frameOf([x, bank * 39, 110.3], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
      discAt("intake", "blue", F, 0, 2.4, 12.4, { name: "intake.seat" });
      const lip = 51.6;
      const profile = [[2.4, 10.6], [6, 10.4], ...Array.from({ length: 22 }, (_, j) => {
        const s = 6 + ((j + 1) / 22) * (lip - 6);
        return [s, bellR(s), j < 21 ? 1 : 0];
      })];
      turned("intake", "polish", F, profile, {
        name: "intake.trumpet",
        smooth: { slope: bellSlope, rows: 5 },
        radius: (s) => (s <= 6 ? 10.4 : bellR(s)),
        extra: `<path class="sx-void" d="${G.circleOf(F, lip, 17.6, P, 48)}"/>` + Ln(G.arcOf(F, lip, 17.6, P, { inward: true, least: -1 }), { tone: "mid" }) + Ln(G.arcOf(F, lip, 19.4, P, { least: -1 }), { tone: "mid" }),
        inner: Ln(G.arcOf(F, 6, 10.4, P), { tone: "faint" }),
      });
    }
    // Injector on the inner face of the throttle body.
    if (x + 3 < CUT) {
      const base = [x, bank * 25.5, 104.6];
      const n = [0, bank * INJ_N[0], INJ_N[1]];
      const F = G.frameAlong(base, n);
      discAt("intake", "black", F, 0, 6, 2.4, { name: "intake.injector" });
      discAt("intake", "blue", F, 6, 8.2, 2.9, { name: "intake.injector-cap" });
    }
  }
  // Fuel rail along the injector caps, cut by the section.
  const railY = bank * (25.5 + INJ_N[0] * 11);
  const railZ = 104.6 + INJ_N[1] * 11;
  const rail = tubeItems("intake", [[X_REAR + 10, railY, railZ], [CUT, railY, railZ]], 2.8, { mat: "polish", name: `intake.rail${bank > 0 ? "R" : "L"}`, caps: [true, true], maxLength: 40, touch: ["intake.injector-cap*"], free: [false, true] });
  cutFace("intake", [CUT, railY, railZ], 2.8, 1.7, `intake.rail${bank > 0 ? "R" : "L"}`);
  const reach = 24 + (railZ - 3.4 - 99) * (3 / 11.3);
  const bracket = { x: X_REAR + 4, y: bank > 0 ? railY - 3.4 : -reach, w: 6, d: reach - railY * bank + 3.4, r: 0.8 };
  boxAt("intake", "blue", bracket, railZ - 3.4, 6.8, { name: "intake.rail-bracket" });
}

// ---------- coils and harness ----------
const coilPlugs = [];
for (const bank of [-1, 1]) {
  const tag = bank > 0 ? "R" : "L";
  const coilAxis = [0, bank * Math.SQRT1_2, Math.SQRT1_2];
  for (let i = 0; i < 5; i++) {
    const x = cylX(i, bank);
    if (x + 7.5 > CUT) continue;
    const base = [x, ...B(bank, E.COVER_TOP, 0)];
    const F = G.frameAlong(base, coilAxis);
    turned("ignition", "black", F, [[0, 7.4], [2.2, 7.4], [2.2, 6.2], [12, 6.2], [13.4, 5.4], [14, 4.2]], { name: "ignition.coil" });
    // Connector on the outboard side.
    const cBase = G.add3(base, G.add3(G.mul3(coilAxis, 9.5), [0, bank * Math.SQRT1_2 * 6.2, -Math.SQRT1_2 * 6.2]));
    const out = [0, bank * Math.SQRT1_2, -Math.SQRT1_2];
    discAt("ignition", "gold", G.frameAlong(cBase, out), 0, 3.6, 2.6, { name: "ignition.plug" });
    coilPlugs.push({ bank, x, face: G.add3(cBase, G.mul3(out, 3.6)), out });
  }
  // Loom along the cover's outboard edge, held by P-clips, with a lead to every coil.
  const LOOM_S = 151.8;
  const LOOM_T = 21;
  const xs = coilPlugs.filter((c) => c.bank === bank).map((c) => c.x);
  const x0 = X_REAR + 8;
  const x1 = Math.max(...xs) + 6;
  const loom = [[x0, ...B(bank, LOOM_S, LOOM_T)], [x1, ...B(bank, LOOM_S, LOOM_T)]];
  const clips = xs.filter((x) => x + 26.5 < x1 - 4).map((x) => x + 26.5);
  const CLIP_T = 1.8;
  const loomId = tubeItems("ignition", loom, 2.4, { mat: "rubber", name: `ignition.loom${tag}`, maxLength: 30, gaps: clips.map((x) => [x - x0 - CLIP_T / 2, x - x0 + CLIP_T / 2]), rings: { pitch: 1.6, twist: 0.6, cross: true, tone: "mid" }, bundle: `loom${tag}` });
  for (const x of clips) discAt("ignition", "blue", G.frameAlong([x, ...B(bank, LOOM_S, LOOM_T)], [1, 0, 0]), -CLIP_T / 2, CLIP_T / 2, 3.75, { name: "ignition.clip", owner: loomId });
  for (const x of [x0, x1]) discAt("ignition", "black", G.frameAlong([x, ...B(bank, LOOM_S, LOOM_T)], [1, 0, 0]), x === x0 ? -3 : 0, x === x0 ? 0 : 3, 3.85, { name: "ignition.boot" });
  for (const c of coilPlugs.filter((p) => p.bank === bank)) {
    const ballC = [c.x, ...B(bank, LOOM_S + 2.4, LOOM_T)];
    put("ignition", ballC, `<g class="m-rubber">${k.solidSvg(G.sphereOf(ballC, 1.4, P, { steps: 24 }), { tone: "hi" })}</g>`, { name: "ignition.breakout", shapes: [record(A.ball(ballC, 1.4, { name: nameFor("ignition.breakout"), owner: loomId }))] });
    const via = [c.x, ...B(bank, LOOM_S + 7, LOOM_T - 3)];
    const toBall = G.unit3(G.sub3(via, ballC));
    const onLoom = G.add3(ballC, G.mul3(toBall, Math.sqrt(1.4 ** 2 - 0.75 ** 2)));
    const lead = G.fillet([c.face, G.add3(c.face, G.mul3(c.out, 3.2)), via, onLoom], 2.2, 8, { P, tube: 0.75 });
    tubeItems("ignition", lead, 0.75, { mat: "black", name: "ignition.lead", maxLength: 12, limp: true, bundle: `loom${tag}`, touch: [loomId, "ignition.plug*"] });
  }
}

// ---------- exhaust ----------
const PIPE_R = 7;
const LEVELS = [-48.6, -30.6, -12.6, 5.4, 23.4];
const COLLECT_X = -196;
const RING_R = 15.6;
const RING_A = [234, 306, 162, 18, 90].map((d) => d * DEG);
const heat = (t) => `heat${Math.max(0, Math.min(17, Math.round(t * 17)))}`;
const CONE_L = 40;
const cone = (s) => 24.2 - 12.7 * Math.pow(Math.max(0, s) / CONE_L, 1.2);
const coneSlope = (s) => (-12.7 * 1.2 * Math.pow(Math.max(1e-4, s / CONE_L), 0.2)) / CONE_L;
for (const bank of [1, -1]) {
  const tag = bank > 0 ? "R" : "L";
  const out = [0, bank * Math.SQRT1_2, -Math.SQRT1_2];
  const cy = bank * 104.7;
  const cz = -8.5;
  for (let i = 0; i < 5; i++) {
    const x = cylX(i, bank);
    const port = [x, ...B(bank, 92, 42)];
    const lead = G.add3(port, G.mul3(out, 17));
    const z = LEVELS[i];
    const ring = [cy + bank * RING_R * Math.cos(RING_A[i]), cz + RING_R * Math.sin(RING_A[i])];
    const fromCut = x + PIPE_R + 0.5 > CUT;
    const merge = [-122, cy, z];
    const spread = [-146, ring[0], z];
    const rise = [-170, ...ring];
    const end = [COLLECT_X, ...ring];
    const into = rise;
    let pts;
    if (fromCut) pts = [[CUT, cy, z], merge, spread, into, end];
    else {
      const drop = lead[2] - z;
      pts = drop > 1 ? [port, lead, [x - drop * 1.2, cy, z], merge, spread, into, end] : [port, lead, spread, into, end];
    }
    const route = G.fillet(pts, PIPE_R * 2.6, 14, { P, tube: PIPE_R });
    const flangeT = 2.4;
    const gaps = fromCut ? [] : [[0, flangeT]];
    const id = tubeItems("exhaust", route, PIPE_R, { mats: (t) => heat(fromCut ? 0.35 + t * 0.65 : t), name: `exhaust.${tag}${i + 1}`, gaps, caps: [!fromCut, true], maxLength: 16, rims: [fromCut ? PIPE_R : 8.4, PIPE_R], free: [fromCut, false] });
    if (!fromCut) discAt("exhaust", "steel", G.frameAlong(G.add3(port, G.mul3(out, flangeT / 2)), out), -flangeT / 2, flangeT / 2, 8.4, { name: `exhaust.${tag}${i + 1}.flange`, owner: id, extra: Dots(G.dotsOf(G.frameAlong(G.add3(port, G.mul3(out, flangeT)), out), 0, 6.8, 4, P, { all: true, phase: Math.PI / 4 }), { size: 0.5, tone: "hi" }) });
    else cutFace("exhaust", [CUT, cy, z], PIPE_R, PIPE_R - 1.1, `exhaust.${tag}${i + 1}`);
  }
  // Collector cone, slip ring and tailpipe.
  const CF = G.frameAlong([COLLECT_X, cy, cz], [-1, 0, 0]);
  const prof = [[0, cone(0)], ...Array.from({ length: 16 }, (_, j) => {
    const s = ((j + 1) / 16) * CONE_L;
    return [s, cone(s), j < 15 ? 1 : 0];
  })];
  turned("exhaust", "heat17", CF, prof, { name: `exhaust.collector${tag}`, smooth: { slope: coneSlope, rows: 5 }, radius: cone, inner: Ln([8, 24].map((s) => G.arcOf(CF, s, cone(s), P, { slope: coneSlope(s) })).join(""), { tone: "mid" }) });
  discAt("exhaust", "steel", CF, CONE_L, CONE_L + 3, 13.2, { name: `exhaust.slip${tag}` });
  turned("exhaust", "heat17", CF, [[CONE_L + 3, 11.5], [CONE_L + 26, 11.5]], { name: `exhaust.tail${tag}`, extra: `<path class="sx-void" d="${G.circleOf(CF, CONE_L + 26, 10.3, P, 40)}"/>` });
  const stayX = COLLECT_X - CONE_L - 14;
  const stayTop = cz - 11.5;
  boxAt("exhaust", "stand", { x: stayX - 5, y: cy - 5, w: 10, d: 10, r: 1 }, BASE_TOP, stayTop - BASE_TOP, { name: "exhaust.stay" });
}

// ---------- assemble ----------
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const groups = R.items.map((item) => `<g class="it" data-name="${item.name}">${item.svg}</g>`);

const FIG = META.figure;
const latheSource = readFileSync(`${KIT}/lathe.mjs`, "utf8").replace(/^import .*$/m, "").replace(/^export /gm, "");
const latheScript = `const G = (() => {${latheSource}\nreturn { viewOf, scaleOf, frameAlong, frameOf, pointOf, disc, sphereOf, prismOf, circleOf, arcOf, dot3, add3, sub3, mul3, unit3, cross3, len3, lightOf, toneOf, radialOf, hullOf, stadium };})();\n`;
const sectionScript = readFileSync(join(HERE, "section.mjs"), "utf8").replace(/^export /gm, "");
const LIVE = readFileSync(join(HERE, "live.js"), "utf8");
const CSS = readFileSync(join(HERE, "v10.css"), "utf8") + matCss + sxCss;
const engineBody = `${back.join("")}<g class="v10-engine">${groups.join("")}</g>`;

emitFigure({
  slug: META.slug,
  title: pick(META.title, "en"),
  pageHtml: k.pageHtml,
  render: (lang) => {
    const t = (value) => pick(value, lang);
    const svg = k.figureSvg({ width: W, height: H, label: t(FIG.label), body: engineBody });
    const live = t(FIG.live);
    const plate = k.plateHtml({
      fig: t(FIG.fig),
      title: t(FIG.title),
      hint: t(FIG.hint),
      readout: live.readout,
      keys: FIG.keys.map((key) => ({ mark: key.mark, label: t(key.label) })),
      caption: "",
      body: `<div class="v10-stage" tabindex="0" role="slider" aria-label="${t(FIG.aria)}" aria-valuemin="4000" aria-valuemax="18300" aria-valuenow="18300" aria-valuetext="${live.readout}">${svg}</div>`,
    });
    const legend = `<div class="v10-legend"><p class="v10-caption">${t(FIG.caption)}</p><p class="v10-key">${t(FIG.key)}</p></div>`;
    const DATA = { P, E, theta0: THETA0, t: live };
    return {
      body: `<div class="v10">${plate}${legend}</div>`,
      css: CSS,
      script: kitScript() + latheScript + sectionScript + LIVE.replace("__DATA__", JSON.stringify(DATA)),
    };
  },
});
console.log(`${R.items.length} items`);
// Stand parts behind the exhaust curtain (over 140 units deeper), and the fuel rail's section cut beside its throttle body: checked at 8×.
const CROWD_OK = [["exhaust.R3", "stand.post*"], ["exhaust.R3", "stand.cradle*"], ["intake.railL", "engine.throttleL"]];
A.auditOrExit(R, P, { crowd: CROWD_OK });
