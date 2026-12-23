// The wheels the 2022-25 rules brought, for a car's 3D view: 18 in rims under a flat cover that the rules make every team
// fit (FIA 2022 Technical Regulations, 10.7: supplied by one maker, alike on every car), open only round the wheel nut; and
// the winglets of the front corners, a blade that follows the tyre from above its top round its front (3.13.4), with the
// duct's face behind it. Outlines after photographs; what stands inside the rim was never published: representative.
// Units 10 mm, x forward, y left, z up.
import { XF, both, ccw, curve, r3, range, sheet } from "./body2004.mjs";

const RAD = Math.PI / 180;
// S: ring (the colour round the opening), tip (the nut's end), edge (the winglet's edge), cap (its rear end), lip (the rim's
// edge), winglet (from, to: its angles; edgeFrom: where its coloured edge starts; reach: its edge past the tyre's inner face by angle; back: its rear edge coloured), eye (the ring's outer radius; the cover then runs in to it).
export function wheels2022(CAR, S) {
  const parts = [];
  for (const [end, id, x, yc, width] of [["front", "wheelF", CAR.frontAxle, CAR.frontY, CAR.frontW], ["rear", "wheelR", CAR.rearAxle, CAR.rearY, CAR.rearW]])
    for (const [tag, side] of [["N", 1], ["F", -1]]) {
      const F = { o: [x, side * (yc + width / 2), CAR.tyreR], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
      const turn = (mat, name, profile, extra = {}) => parts.push({ kind: "ring", piece: `${id}${tag}`, mat, name: `${end}${tag}.${name}`, F, points: profile.map(([s, r]) => [r, s]), segments: 96, ...extra });
      const R = CAR.rimR;
      turn(S.lip ?? "rimblack", "rimlip", [[-3.4, R - 1.9], [-1.3, R - 1.7], [-0.7, R - 1.2], [-0.5, R - 0.5], [-0.8, R + 0.1], [-1.8, R + 0.2]]);
      turn("rimcover", "cover", [[-3.2, R - 1.8], [-2.2, R - 2.2], [-1.7, R - 3.2], [-1.5, R - 5], [-1.8, 16], [-2.4, 12.6], [-2.5, 11.8]]);
      if (S.eye) {
        const e = S.eye;
        turn("rimcover", "coverdish", [[-2.5, 12], [-3.4, 11.4], [-4.6, e + 2], [-4.8, e]]);
        turn(S.ring, "coverring", [[-4.9, e], [-4.3, e - 0.1], [-4.2, e - 0.7], [-4.8, e - 1.1], [-6.4, e - 1.2]]);
        turn("black", "cup", [[-6.3, e - 1.1], [-10, e - 1.3], [-10.4, 0.01]]);
      } else {
        turn(S.ring, "coverring", [[-2.6, 11.9], [-2.1, 11.7], [-2, 11.2], [-2.3, 10.8], [-6.4, 9.7], [-6.6, 9.5]]);
        turn("black", "cup", [[-6.3, 9.8], [-10, 8.8], [-10.4, 8], [-10.4, 0.01]]);
      }
      turn("metalnut", "nutbody", [[-10.4, 4.6], [-7.6, 4.5], [-7.2, 4], [-6.6, 3.8], [-6.4, 2.6], [-4.4, 2.3], [-4, 1.9]]);
      turn(S.tip, "nuttip", [[-4.2, 2], [-3, 1.8], [-2.2, 1.2], [-2, 0.01]]);
      parts.push({ kind: "studs", piece: `${id}${tag}`, mat: "void", name: `${end}${tag}.coverhole`, list: range(0, 7, 1).map((i) => { const a = (i * 45 + 14) * RAD; return [[r3(x + 17.6 * Math.cos(a)), r3(side * (yc + width / 2 - 1.72)), r3(CAR.tyreR + 17.6 * Math.sin(a))], [0, side, 0]]; }), r: 0.9, h: 0.1, sides: 16 });
      // The duct's drum closes the rim's inner side.
      const G = { o: [x, side * (yc - width / 2), CAR.tyreR], a: [0, side, 0], u: [1, 0, 0], v: [0, 0, 1] };
      parts.push({ kind: "lathe", piece: `${end}${tag}`, mat: "carbon2", name: `${end}${tag}.ductdrum`, F: G, profile: [[8, R - 1.8], [1, R - 1.4], [-0.8, R - 2.2], [-1.4, R - 4.6], [-1.2, 14], [0.2, 12], [0.4, 0.2]] });
    }
  // Front winglet: at each angle round the wheel (0 ahead, 90 on top) a section in (radius, y): the blade's edge over the
  // tyre's shoulder, rolling down into the upright face inboard of it.
  const W = { from: -24, to: 97, ...S.winglet };
  const x0 = CAR.frontAxle, yi = CAR.frontY - CAR.frontW / 2, z0 = CAR.tyreR;
  const reach = curve(W.reach ?? [[-24, 1.5], [0, 4], [30, 6], [60, 6.8], [90, 7], [97, 3.4]]), foot = curve([[-24, 26], [0, 22], [30, 19], [60, 21], [80, 27], [97, 35]]);
  // A sheet whose section turns with the angle: every station holds one section in (radius, y), carried round the axle.
  const turned = (end, name, mat, cx, degs, line, t) => both({ kind: "sweep", piece: `${end}N`, mat, name: `${end}N.${name}`, F: XF, caps: [mat, mat], stations: degs.map((d, i) => { const s = i * 0.01, c = Math.cos(d * RAD), n = Math.sin(d * RAD); return { s: r3(s), poly: ccw(sheet(line(d), t)).map(([r, y]) => [r3(y), r3(z0 + r * n), r3(cx + r * c - s)]) }; }) });
  const edge = (d) => yi + reach(d);
  const line = (d) => { const e = edge(d), f = foot(d); const k = W.reach ? Math.min(0, e - yi - 3.6) : 0; return [[39.6, e], [39.4, e - 2.4], [38.5, yi + 0.8 + k], [36.6, yi - 1.2 + Math.min(0, k + 1.4)], [(36.6 + f) / 2, yi - 2.2 + Math.min(0, k + 2)], [f, yi - 1.8 + Math.min(0, k + 2)]]; };
  const degs = range(W.from, W.to, 3.5);
  parts.push(...turned("front", "winglet", "carbonblack", x0, degs, line, 0.7));
  const rim = (list, r) => list.map((d) => [r3(x0 + r * Math.cos(d * RAD)), r3(edge(d)), r3(z0 + r * Math.sin(d * RAD))]);
  parts.push(...both({ kind: "tube", piece: "frontN", mat: S.edge, name: "frontN.wingletedge", points: rim(degs.filter((d) => d >= (W.edgeFrom ?? -90)), 39.6), r: 0.42 }));
  parts.push(...both({ kind: "tube", piece: "frontN", mat: S.cap, name: "frontN.wingletcap", points: rim([84, 88, 92], 39.8), r: 0.56 }));
  // The blade's rear edge in the edge's colour too, where S.winglet.back asks for it.
  if (W.back) { const d = W.to; parts.push(...both({ kind: "tube", piece: "frontN", mat: S.edge, name: "frontN.wingletback", points: line(d).slice(0, 5).map(([r, y]) => [r3(x0 + (r + 0.2) * Math.cos(d * RAD) - 0.2), r3(y), r3(z0 + (r + 0.2) * Math.sin(d * RAD))]), r: 0.42 })); }
  // Rear deflector: a tall curved plate inboard of the tyre's front.
  const yr = CAR.rearY - CAR.rearW / 2, low = curve([[-28, 30], [0, 23], [30, 24], [52, 33]]);
  parts.push(...turned("rear", "deflector", "carbonblack", CAR.rearAxle, range(-28, 52, 4), (d) => { const f = low(d); return [[38.6, yr + 1.6], [38, yr + 0.2], [36.6, yr - 1.2], [(36.6 + f) / 2, yr - 1.8], [f, yr - 1.6]]; }, 0.7));
  return parts;
}
