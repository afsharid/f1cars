// Rear-view mirrors for the 3D view, after photographs of the 2004 cars: an oval aero housing about 14 by 7 cm,
// its back closed by the glass and its front drawn out to a rounded nose, on a curved carbon stalk that
// rises from the cockpit's shoulder. Same place as the drawing's mirror boxes (x 34-42, y 25-36, z 64-73).
// Units 10 mm, x forward, y left, z up.
const XF = { o: [0, 0, 0], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] };
const r3 = (v) => Math.round(v * 1000) / 1000;

// `foot` (near side, [x, y, z]) stands the stalk somewhere else, such as on a sidepod's top; it then runs
// straight up to the housing.
export function mirrors(mat, { y = 31, z = 71, rear = 33.4, front = 44.4, w = 7, h = 3.4, N = 32, foot: footAt = null } = {}) {
  const parts = [];
  for (const side of [1, -1]) {
    const yc = side * y;
    // Stations from the glass (rear) to the nose: full size over the back third, then an ogive to the tip.
    const stations = [];
    const count = 14;
    for (let k = 0; k <= count; k++) {
      const t = k / count;
      const x = rear + (front - rear) * t;
      const f = t < 0.3 ? 1 : Math.sqrt(Math.max(0.02, 1 - ((t - 0.3) / 0.7) ** 2.2));
      const poly = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        // A flat-bottomed oval: the underside a little flatter than the top.
        const s = Math.sin(a);
        poly.push([r3(yc + w * f * Math.cos(a)), r3(z + h * f * (s >= 0 ? s : 0.8 * s))]);
      }
      stations.push({ s: r3(x), poly });
    }
    parts.push({ kind: "sweep", piece: "chassis", mat, name: "sculpt.mirror", F: XF, caps: ["chrome", mat], stations });
    // Stalk: from the cockpit's shoulder up and out to the housing's underside, a little ahead of its middle.
    if (footAt) {
      const [fx, fy, fz] = footAt;
      const top = [fx, side * fy, z - h * 0.6];
      parts.push({ kind: "tube", piece: "chassis", mat: "carbon", name: "sculpt.mirrorstalk", points: [[fx, side * fy, fz], [fx, side * fy, (fz + top[2]) / 2], top].map((p) => p.map(r3)), r: 0.65 });
      continue;
    }
    const foot = [38.6, side * (y - 3.6), 63.4];
    parts.push({ kind: "tube", piece: "chassis", mat: "carbon", name: "sculpt.mirrorstalk", points: [foot, [38.6, side * (y - 2.8), 66], [38.4, side * (y - 1.6), 68.2], [38.2, side * (y - 0.6), z - h * 0.6]].map((p) => p.map(r3)), r: 0.65 });
  }
  return parts;
}
