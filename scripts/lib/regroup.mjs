// Split a car assembly's parts into finer groups for a part's own page: each part goes to the group its
// label names; parts on the near or far side can go to separate groups so they move apart sideways.
export function regroup(parts, map) {
  return parts.map((part) => {
    const rule = map[part.label] ?? map["*"];
    if (!rule) return part;
    const y = centreY(part);
    const piece = typeof rule === "function" ? rule(part, y) : rule;
    return { ...part, piece };
  });
}
function centreY(part) {
  if (part.kind === "box") return (part.min[1] + part.max[1]) / 2;
  if (part.kind === "ball") return part.c[1];
  if (part.kind === "tube") return part.points.reduce((s, p) => s + p[1], 0) / part.points.length;
  if (part.kind === "studs") return part.list.reduce((s, [c]) => s + c[1], 0) / part.list.length;
  if (part.kind === "boxes") return part.F.o[1] + part.F.a[1] * (part.list.reduce((s, b) => s + b[2] + b[5], 0) / (2 * part.list.length));
  if (part.F) {
    if (part.kind === "sweep") return part.stations.reduce((s, st) => s + st.s, 0) / part.stations.length * part.F.a[1] + part.F.o[1];
    if (part.s0 !== undefined) return part.F.o[1] + part.F.a[1] * (part.s0 + part.s1) / 2;
    return part.F.o[1];
  }
  return 0;
}
export const side = (near, far) => (_part, y) => (y >= 0 ? near : far);
