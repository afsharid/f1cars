// Artwork the cars' liveries are drawn with (machines/<slug>/livery.mjs): outlines, hand-drawn letters and the tyre's
// sidewall. Model units, 1 = 10 mm; one SVG unit is one model unit.
export const r2 = (v) => Math.round(v * 100) / 100;

// A closed outline with its corners rounded by up to r.
export function rounded(points, r = 0) {
  if (!r) return `M${points.map((p) => p.map(r2).join(" ")).join("L")}Z`;
  const n = points.length;
  let d = "";
  points.forEach((p, i) => {
    const step = (q) => {
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const t = Math.min(r, l * 0.45) / l;
      return [r2(p[0] + (q[0] - p[0]) * t), r2(p[1] + (q[1] - p[1]) * t)];
    };
    d += `${i ? "L" : "M"}${step(points[(i + n - 1) % n]).join(" ")}Q${p.map(r2).join(" ")} ${step(points[(i + 1) % n]).join(" ")}`;
  });
  return `${d}Z`;
}
export const area = (points, fill, r) => `<path fill="${fill}" d="${rounded(points, r)}"/>`;

// ---------- hand-drawn letters ----------
// Strokes on a cap height of 10 (baseline y = 0, up is negative); each: advance width, path.
export const GLYPHS = {
  P: [8, "M1.2 0V-8.8H4.6A2.7 2.7 0 0 1 4.6 -3.4H1.2"], R: [8.4, "M1.2 0V-8.8H4.6A2.7 2.7 0 0 1 4.6 -3.4H1.2M4.4 -3.4L7 0"],
  Z: [8.2, "M1 -8.8H6.8L1.2 -1.2H7.2"], E: [7.6, "M6.8 -8.8H1.2V-1.2H6.8M1.2 -5H6"],
  O: [9.6, "M4.8 -8.8A3.6 3.8 0 0 1 4.8 -1.2A3.6 3.8 0 0 1 4.8 -8.8Z"], I: [3.4, "M1.6 0V-10"],
  M: [10.4, "M1.2 0V-8.6L5.2 -3L9.2 -8.6V0"], A: [9, "M0.8 0L4.5 -8.8L8.2 0M2.2 -2.8H6.8"], X: [8.6, "M0.9 0L7.7 -10M0.9 -10L7.7 0"],
  S: [7.8, "M6.7 -8.2C5.4 -9.2 1.4 -9.4 1.4 -7C1.4 -4.6 6.7 -5.4 6.7 -2.9C6.7 -0.7 2.4 -0.8 0.9 -2"],
  y: [7, "M1 -7L3.6 -0.8M6.2 -7L3 0.8Q2.4 2.4 0.6 2.2"], n: [7, "M1.2 0V-7.2M1.2 -4.6Q1.8 -6.2 3.6 -6.2Q5.8 -6.2 5.8 -4V0"],
  t: [5.2, "M2.2 -9.4V-2.4Q2.2 -1 4.6 -1.2M0.4 -6.2H4.6"], i: [3.2, "M1.5 0V-7.2M1.5 -9.8V-8.6"],
  u: [7, "M1.2 -7.2V-3Q1.2 -1 3.4 -1Q5.2 -1 5.8 -2.6M5.8 -7.2V0"], m: [10.6, "M1.2 0V-7.2M1.2 -4.6Q1.8 -6.2 3.4 -6.2Q5.3 -6.2 5.3 -4V0M5.3 -4.4Q5.9 -6.2 7.5 -6.2Q9.4 -6.2 9.4 -4V0"],
  6: [9, "M7.4 -7.4Q6.9 -8.8 4.8 -8.8H4Q1.4 -8.8 1.4 -6.2V-3.6Q1.4 -1.2 4 -1.2H5.2Q7.6 -1.2 7.6 -3.4Q7.6 -5.6 5.2 -5.6H1.6"],
  3: [9, "M1.4 -7.4Q1.9 -8.8 4 -8.8H5Q7.4 -8.8 7.4 -7Q7.4 -5.2 5 -5.2H3.6H5.2Q7.6 -5.2 7.6 -3.2Q7.6 -1.2 5.2 -1.2H3.8Q1.6 -1.2 1.2 -2.8"], a: [7.6, "M6.4 -7.2V0M6.4 -3.6A2.7 2.8 0 1 1 1 -3.6A2.7 2.8 0 1 1 6.4 -3.6"], l: [3.2, "M1.6 0V-10.4"], w: [10.4, "M0.8 -7.2L3.1 -0.6L5.2 -7L7.3 -0.6L9.6 -7.2"],
  r: [4.8, "M1.2 0V-7.2M1.2 -4.4Q1.6 -6.4 4.4 -6.2"], o: [7.6, "M3.8 -6.4A2.7 2.8 0 1 1 3.8 -0.8A2.7 2.8 0 1 1 3.8 -6.4Z"], q: [7.6, "M6.4 -7.2V2.8M6.4 -3.6A2.7 2.8 0 1 1 1 -3.6A2.7 2.8 0 1 1 6.4 -3.6"],
  g: [7.6, "M6.4 -7.2V0Q6.4 2.4 3.8 2.4Q2 2.4 1.2 1.4M6.4 -3.6A2.7 2.8 0 1 1 1 -3.6A2.7 2.8 0 1 1 6.4 -3.6"], T: [7.8, "M0.6 -8.8H7.2M3.9 -8.8V0"], H: [8.8, "M1.2 0V-10M7.4 0V-10M1.2 -5H7.4"], D: [8.8, "M1.2 -1.2V-8.8H4A3.7 3.8 0 0 1 4 -1.2Z"], " ": [4, ""],
  v: [6.8, "M0.8 -7L3.4 -0.8L6 -7"], s: [5.8, "M5 -6.4C3.8 -7.2 1.2 -7 1.2 -5.3C1.2 -3.4 5 -4.2 5 -2.2C5 -0.4 2 -0.6 0.8 -1.6"], Q: [9.6, "M4.8 -8.8A3.6 3.8 0 0 1 4.8 -1.2A3.6 3.8 0 0 1 4.8 -8.8ZM5.2 -2.6L8 0.6"],
  b: [7.6, "M1.2 0V-10.4M1.2 -3.6A2.7 2.8 0 1 1 6.6 -3.6A2.7 2.8 0 1 1 1.2 -3.6"], p: [7.6, "M1.2 2.8V-7.2M1.2 -3.6A2.7 2.8 0 1 1 6.6 -3.6A2.7 2.8 0 1 1 1.2 -3.6"],
  2: [9, "M1.4 -7Q1.8 -8.8 4.4 -8.8Q7.4 -8.8 7.4 -6.6Q7.4 -5 5.2 -4L1.6 -1.2H7.8"], 7: [8.4, "M1 -8.8H7.4L3.4 0"],
  W: [12, "M0.8 -10L3.4 -1L6 -9L8.6 -1L11.2 -10"], L: [6.8, "M1.2 -10V-1.2H6.4"], F: [7.2, "M1.2 0V-8.8H6.6M1.2 -4.8H5.8"], Y: [8, "M0.6 -10L4 -4.6L7.4 -10M4 -4.6V0"],
  N: [9.2, "M1.2 0V-8.6L8 -1.4V-10"], k: [6.6, "M1.2 0V-10.4M6 -7L1.4 -3M2.8 -4.2L6.2 0"], e: [7.4, "M1.2 -3.8H6.2A2.6 2.8 0 1 0 5.6 -1.8"],
  U: [9, "M1.2 -10V-4.4Q1.2 -1.2 4.5 -1.2Q7.8 -1.2 7.8 -4.4V-10"], V: [8.8, "M0.6 -10L4.4 -1L8.2 -10"], K: [8.4, "M1.2 0V-10M7.4 -10L1.6 -4.4M3.4 -6L7.8 0"],
  B: [8.8, "M1.2 -5.2H4.6A1.9 1.8 0 0 0 4.6 -8.8H1.2V-1.2H4.9A2.1 2 0 0 0 4.9 -5.2"], G: [9.6, "M8 -7.4Q7 -8.8 4.8 -8.8A3.6 3.8 0 0 0 4.8 -1.2Q8.2 -1.2 8.2 -4.6H5"], C: [9, "M8 -7.4Q7 -8.8 4.8 -8.8A3.6 3.8 0 0 0 4.8 -1.2Q7 -1.2 8 -2.6"],
  h: [7, "M1.2 0V-10.4M1.2 -4.6Q1.8 -6.2 3.6 -6.2Q5.8 -6.2 5.8 -4V0"], c: [6.6, "M5.8 -5.2Q5 -6.4 3.7 -6.4A2.6 2.8 0 0 0 3.7 -0.8Q5 -0.8 5.8 -2"], d: [7.6, "M6.4 -10.4V0M6.4 -3.6A2.7 2.8 0 1 1 1 -3.6A2.7 2.8 0 1 1 6.4 -3.6"], f: [4.8, "M4.8 -9.4Q2.2 -9.8 2.2 -7V0M0.4 -6.2H4.4"], "-": [5, "M0.8 -4.4H4.2"],
  1: [6, "M1 -7L3.8 -8.8V0"], 4: [9, "M6.2 0V-8.8L1 -2.6H8.2"], 5: [9, "M7.2 -8.8H2.2L1.8 -5.2H4.8Q7.6 -5.2 7.6 -3.2Q7.6 -1.2 4.8 -1.2H1.2"], 8: [9, "M4.5 -5.2A1.9 1.8 0 1 1 4.5 -8.8A1.9 1.8 0 1 1 4.5 -5.2A2.4 2 0 1 0 4.5 -1.2A2.4 2 0 1 0 4.5 -5.2"], 9: [9, "M7.6 -5H3.8Q1.4 -5 1.4 -6.8Q1.4 -8.8 4 -8.8H5Q7.6 -8.8 7.6 -6.4V-3.8Q7.6 -1.2 5 -1.2H4.2Q2.1 -1.2 1.6 -2.6"], 0: [9, "M4.5 -8.8A3.1 3.8 0 0 1 4.5 -1.2A3.1 3.8 0 0 1 4.5 -8.8Z"],
};
export const widthOf = (text) => [...text].reduce((w, c) => w + GLYPHS[c][0], 0);
export const line = (text, { colour, weight = 2.3, slant = -14 }) => {
  let x = 0;
  return [...text].map((c) => { const g = `<path transform="translate(${r2(x)} 0) skewX(${slant})" fill="none" stroke="${colour}" stroke-width="${weight}" stroke-linejoin="round" d="${GLYPHS[c][1]}"/>`; x += GLYPHS[c][0]; return g; }).join("");
};
// ---------- the tyre's sidewall ----------
// Hand-drawn letters set round a ring 72 across: radius of the letters' middle, angle of the text's middle from the top.
export const ringText = (text, r, mid, scale, colour, weight = 2.5) => {
  const total = widthOf(text);
  let x = -total / 2;
  return [...text].map((c) => {
    const [w, d] = GLYPHS[c];
    const deg = mid + (((x + w / 2) * scale) / r) * (180 / Math.PI);
    x += w;
    const [px, py] = [36 + r * Math.sin((deg * Math.PI) / 180), 36 - r * Math.cos((deg * Math.PI) / 180)];
    return `<path transform="translate(${r2(px)} ${r2(py)}) rotate(${r2(deg)}) scale(${scale}) translate(${-w / 2} 5) skewX(-10)" fill="none" stroke="${colour}" stroke-width="${weight}" stroke-linejoin="round" d="${d}"/>`;
  }).join("");
};
// A ring 72 across: PIRELLI above, P ZERO below, a stripe breaking into chequers on each side.
// `pirelli` is the text of Pirelli's mark (logos/pirelli.svg); yellow is the medium.
export function tyreArt(pirelli, YELLOW = "#f3cf12") {
  const polar = (r, deg) => [36 + r * Math.sin((deg * Math.PI) / 180), 36 - r * Math.cos((deg * Math.PI) / 180)];
  const sector = (r0, r1, a0, a1) => {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3));
    const arc = (r) => Array.from({ length: n + 1 }, (_, i) => polar(r, a0 + ((a1 - a0) * i) / n));
    return area([...arc(r1), ...arc(r0).reverse()], YELLOW);
  };
  const stripes = [90, 270].map((mid) => {
    const out = [sector(29.9, 31.1, mid - 40, mid + 8)];
    for (let i = 0; i < 13; i++) out.push(sector(28.9, 29.9, mid - 34 + i * 3.4, mid - 34 + i * 3.4 + 1.9 + i * 0.03));
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) out.push(sector(28.3 + j * 0.95, 29.25 + j * 0.95, mid + 10 + i * 3.4, mid + 13.4 + i * 3.4));
    return out.join("");
  });
  const mark = pirelli.replace(/<\?xml[^>]*>/, "").replace(/^[\s\S]*?<svg[^>]*>/, "").replace("</svg>", "");
  return `${stripes.join("\n")}\n${ringText("P ZERO", 28.4, 180, 0.52, YELLOW)}\n<g fill="${YELLOW}" transform="translate(27.3 5) scale(0.092)">${mark}</g>`;
}

// ---------- crops of the marks in a car's logos/ ----------
// nest(name, [x, y, w, h] of the mark's own drawing, [x, y, w, h] here, fill): the mark's artwork as an inner <svg>;
// `edit` may change its text first.
export const nester = (read) => (from, box, [x, y, w, h], fill, edit = (t) => t) => edit(read(from).replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/g, "").trim())
  .replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(id|width|height|viewBox|x|y|preserveAspectRatio|style)="[^"]*"/g, "")} x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box.join(" ")}" preserveAspectRatio="none"${fill ? ` fill="${fill}"` : ""}>`);
