// Move a detailed model's parts into another model's coordinates: a turn about z (0, 90, 180 or 270°, so
// axis-aligned boxes stay axis-aligned) followed by a translation, and a new assembly (piece) name.
const rot = (deg) => {
  const q = ((Math.round(deg / 90) % 4) + 4) % 4;
  return ([x, y, z]) => (q === 0 ? [x, y, z] : q === 1 ? [-y, x, z] : q === 2 ? [-x, -y, z] : [y, -x, z]);
};
export function place(parts, { turn = 0, at = [0, 0, 0], piece } = {}) {
  const R = rot(turn);
  const P = (p) => {
    const r = R(p);
    return [r[0] + at[0], r[1] + at[1], r[2] + at[2]];
  };
  const F = (f) => ({ o: P(f.o), a: R(f.a), u: R(f.u), v: R(f.v) });
  return parts.map((part) => {
    const out = { ...part, ...(piece ? { piece: typeof piece === "function" ? piece(part) : piece } : {}) };
    if (part.F) out.F = F(part.F);
    if (part.kind === "box") {
      const a = P(part.min);
      const b = P(part.max);
      out.min = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])];
      out.max = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
    }
    if (part.kind === "ball" || part.kind === "helmet") out.c = P(part.c);
    if (part.kind === "tube") out.points = part.points.map(P);
    return out;
  });
}
