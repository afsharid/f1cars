// Livery fields on a sweep: a second paint over part of a section, with crisp edges.
//
// A sweep's quads join point i of one station to point i of the next, so a paint boundary that falls between
// points comes out as a saw-tooth. paintBands puts the boundary on the points: wherever g crosses one of the
// levels along the closed section it inserts two coincident points, the first painted like the side it comes
// from, the second like the side it goes to. Every station must cross each level the same number of times (the
// sweep needs the same point count everywhere); `count` is that number of inserted points, and stations that
// cross fewer times are padded with copies of their last point. Per-point arrays in `carry` (the cockpit's
// shade) come back aligned with the new points, interpolated at the cuts.
export function paintBands(poly, g, levels, inside, count, carry = []) {
  const out = [];
  const paint = [];
  const carried = carry.map(() => []);
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % n];
    out.push(p);
    paint.push(inside(p) ? 1 : 0);
    carry.forEach((arr, k) => carried[k].push(arr[i]));
    const cuts = [];
    for (const level of levels) {
      const a = g(p) - level;
      const b = g(q) - level;
      if (a * b < 0) cuts.push(a / (a - b));
    }
    cuts.sort((s, t) => s - t);
    // Each piece of the segment between cuts is painted as its middle is.
    const at = (t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const stops = [0, ...cuts, 1];
    cuts.forEach((t, k) => {
      const c = at(t);
      out.push(c, c);
      paint.push(inside(at((stops[k] + t) / 2)) ? 1 : 0, inside(at((t + stops[k + 2]) / 2)) ? 1 : 0);
      carry.forEach((arr, j) => {
        const v = arr[i] + (arr[(i + 1) % n] - arr[i]) * t;
        carried[j].push(v, v);
      });
    });
  }
  if (out.length - n > count) throw new Error(`paintBands: ${out.length - n} cut points, expected at most ${count}`);
  while (out.length - n < count) {
    out.push(out[out.length - 1]);
    paint.push(paint[paint.length - 1]);
    carried.forEach((arr) => arr.push(arr[arr.length - 1]));
  }
  return { poly: out, paint, carried };
}
