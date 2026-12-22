// Draws the R25's livery and the marks no published artwork covers, after the photographs named in sources.md: the blue
// panel on the nose, the yellow band along the engine cover, the dark-blue lines between them, the period's lettering. Run
// it to rebuild the svgs in logos/; elf, hanjin, michelin, renault-diamond and telefonica are the published artwork and
// are only read here.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GLYPHS, nester, r2, ringText, widthOf } from "../../scripts/lib/livery2026.mjs";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const nest = nester((name) => readFileSync(join(OUT, `${name}.svg`), "utf8"));
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const { blue: BLUE, yellow: YELLOW, navy: NAVY } = PAINT;
const WHITE = "#f1f2f0", BLACK = "#17181b", LIME = "#ccdf1a";

// A smooth outline: runs of points joined by curves (Catmull-Rom), each run straight to the next.
const smooth = (p) => p.slice(1).map((b, i) => { const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b; return `C${[a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (c[0] - a[0]) / 6, b[1] - (c[1] - a[1]) / 6, ...b].map(r2).join(" ")}`; }).join("");
const shape = (fill, ...runs) => `<path fill="${fill}" d="${runs.map((run, i) => `${i ? "L" : "M"}${run[0].map(r2).join(" ")}${smooth(run)}`).join("")}Z"/>`;
// Letters with `track` between them.
const spanOf = (text, track = 0) => widthOf(text) + track * (text.length - 1);
const word = (text, { x = 0, y = 0, scale = 1, sy = scale, colour = NAVY, weight = 2.3, slant = 0, middle, track = 0 }) => {
  let at = 0;
  const letters = [...text].map((c) => { const g = `<path transform="translate(${r2(at)} 0) skewX(${slant})" d="${GLYPHS[c][1]}"/>`; at += GLYPHS[c][0] + track; return g; }).join("");
  return `<g transform="translate(${r2(middle === undefined ? x : middle - (spanOf(text, track) * scale) / 2)} ${r2(y)}) scale(${r2(scale * 1000) / 1000} ${r2(sy * 1000) / 1000})" fill="none" stroke="${colour}" stroke-width="${weight}" stroke-linejoin="round">${letters}</g>`;
};
// Side views: x runs from `x0` at the left backwards, z from `z0` at the top downwards.
const side = (x0, z0) => (points) => points.map(([x, z]) => [x0 - x, z0 - z]);

// ---------- monocoque and nose, from the side: x 250..-42, z 74..4 ----------
{
  const s = side(250, 74);
  const back = (d) => [[52 + d, 24], [56 + d, 34], [55.4 + d, 44], [51 + d, 53], [44 + d, 61], [36 + d, 69], [31 + d, 76]];
  save("livery-tub", 292, 70, [
    shape(NAVY, s([[250, 2], [250, 74], [229, 74]]), s([[229, 74], [227.4, 42], [217.6, 35], [213, 30.8]]), s([[213, 30.8], [192, 35.8], [166, 35], [120, 33], [80, 31], [50, 27]]), s([[50, 27], [50, 2]])),
    shape(NAVY, s(back(2.4)), s([[-42, 76], [-42, 2], [50, 2]])), shape(BLUE, s(back(0)), s([[-42, 76], [-42, 8], [51, 8]])),
  ].join("\n"));
}
// ---------- the tub from above, read from the front: y -36..36 across, x -42..250 downwards ----------
{
  const at = (x, y) => [36 + y, x + 42];
  const panel = (g) => { const edge = [[20, 38 - g], [34, 34 - g], [47, 28.4 - g], [60, 25.6 - g], [100, 21 - g], [140, 16.6 - g], [166, 13.4 - g], [176 - g * 0.4, 11 - g], [181.4 - g, 5]]; const m = (k) => edge.map(([x, y]) => at(x, y * k)); return [m(1), m(-1).reverse(), [at(-46, -38 + g), at(-46, 38 - g)]]; };
  save("livery-tubtop", 72, 292, [shape(NAVY, [at(228, -36), at(228, 36)], [at(252, 36), at(252, -36)]), shape(NAVY, ...panel(0)), shape(BLUE, ...panel(1.7))].join("\n"));
}
// ---------- the cockpit's raised sides, from the side: blue on top, yellow below a dark-blue line; x 52..-42, z 76..50 ----------
{
  const s = side(52, 76);
  const rim = [[52, 67.6], [34, 69], [18, 70.8], [4, 72.6], [-10, 73.2], [-19, 72.4], [-27, 69], [-34, 62.6], [-42, 55]];
  const below = (d) => [s(rim.map(([x, z]) => [x, z - d])), s([[-42, 48], [52, 48]])];
  save("livery-rim", 94, 26, [shape(NAVY, ...below(2)), shape(YELLOW, ...below(3))].join("\n"));
}
// ---------- engine cover from the side: x -26..-166, z 104..38 ----------
{
  const s = side(-26, 104);
  const top = [[-24, 67], [-45, 65], [-75, 63.2], [-115, 60.6], [-168, 56.6]], low = [[-24, 57], [-45, 53.8], [-70, 50.6], [-95, 48], [-120, 45.4], [-168, 42.4]];
  const band = (d) => [s(top.map(([x, z]) => [x, z + d])), s(low.map(([x, z]) => [x, z - d]).reverse())];
  save("livery-cover", 140, 66, [shape(NAVY, ...band(2)), shape(YELLOW, ...band(0))].join("\n"));
}

// ---------- marks ----------
// Mild Seven: the name in plain letters set for this site, and the emblem's two hooks round a lens.
const name = (w, h, colour = WHITE, shade = null, slant = 0) => { const k = w / (spanOf("MILD SEVEN", 1.5) + 2.4), y = h / 11.4; const t = (c, d) => word("MILD SEVEN", { x: (1.2 + d) * k, y: (10.3 + d) * y, scale: k, sy: y, colour: c, weight: 2.7, track: 1.5, slant }); return `${shade ? t(shade, 0.7) : ""}${t(colour, 0)}`; };
save("mildseven", 78, 13, name(77.4, 12.4, WHITE, NAVY));
save("mildseven-flank", 78, 19, name(77, 18.4, WHITE, NAVY, -10));
save("mildseven-plain", 78, 13, name(77.6, 12.6));
const hook = "M100 19C80 -4 34 -8 13 12C-5 30 2 52 30 60C44 63.6 55 62 62 58C44 57 31 49 30 37C29 22 46 11 66 10C82 9.6 92 13 100 19Z";
const emblem = (w, colour = WHITE, shade = null) => { const k = w / 104; const art = (c) => `<g fill="${c}"><path d="${hook}"/><path transform="rotate(180 50 40)" d="${hook}"/><path d="M37 32C52 25 66 32 69 46C55 52 42 47 37 32Z"/></g>`; return `<g transform="scale(${r2(k * 1000) / 1000}) translate(2 4)">${shade ? `<g transform="translate(1.8 1.8)">${art(shade)}</g>` : ""}${art(colour)}</g>`; };
save("mildseven-mark", 40, 34, emblem(39.4, WHITE, NAVY));
save("mildseven-flap", 34, 26, `<g transform="translate(5.4 0)">${emblem(23, WHITE, NAVY)}</g><g transform="translate(0.8 19.6)">${name(32.4, 5.8, WHITE, NAVY)}</g>`);
save("mildseven-rear", 97, 15, `<rect width="97" height="15" fill="${BLUE}"/><g transform="translate(5 1.4)">${name(87, 12, WHITE, NAVY)}</g>`);
// elf with its red and blue roundel, white with a dark outline.
const elf = (t) => t.replace(/fill:#ffffff/g, `fill:${WHITE};stroke:${BLACK};stroke-width:1.5;paint-order:stroke;stroke-linejoin:round`);
const roundel = "M1.6 4.4L4.4 2.6L6.6 0.6L9 1.2L11.8 0.4L12.4 3.6L14 6L12.6 8.6L12.8 11.4L9.8 12.4L7.6 14.8L5.2 13.2L2 13L1.8 10L0.4 7.4Z";
save("elf-mark", 48, 17, `${nest("elf", [-0.5, 15, 47.5, 20.6], [0, 1.2, 33, 14.6], null, elf)}<g transform="translate(32.4 0.7)"><path d="${roundel}" fill="${WHITE}" stroke="${BLACK}" stroke-width="1" stroke-linejoin="round"/><g transform="translate(1.1 1.15) scale(0.85)"><path d="${roundel}" fill="#d3202c"/><path d="M1.6 4.4L4.4 2.6L6.6 0.6L9 1.2C5.6 4.4 5.4 7.4 8.4 10C7.2 11.6 5.4 11.8 1.8 10L0.4 7.4Z" fill="#3550a8"/><path d="M9 1.2C5.6 4.4 5.4 7.4 8.4 10" fill="none" stroke="${WHITE}" stroke-width="0.8"/></g></g>`);
save("hanjin-mark", 77.5, 15.5, readFileSync(join(OUT, "hanjin.svg"), "utf8").replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/fill="#[0-9A-Fa-f]{3,6}"/g, `fill="${NAVY}"`).replace(/\sclip-path="[^"]*"/g, ""));
// The Renault diamond without the yellow square behind it.
save("diamond", 40, 47, nest("renault-diamond", [40, 5, 40, 47], [0, 0, 40, 47], null, (t) => t.replace(/<rect id="rect3"[^>]*>/, "")));
// i-mode's figure in yellow: the dot, the waisted body, the wide-set name.
const mode = (y, sx, sy, w = 2.6) => word("MODE", { middle: 0, y, scale: sx, sy, colour: YELLOW, weight: w, track: 2.4 });
const imode = (x, y, kx, ky = kx) => `<g transform="translate(${x} ${y}) scale(${kx} ${ky})"><ellipse cx="0" cy="3" rx="6" ry="2.9" fill="${YELLOW}"/><path fill="${YELLOW}" d="M-4.6 8.2C-2 7 3 7 5 8.4C6.6 9.8 5 11.4 5.2 13C5.4 14.4 6.8 15.4 6 17.2C5.2 18.6 5.8 19.6 6 20.8C6 23.6 -5.4 23.6 -6 21C-6.2 19.4 -4.8 18.6 -5 17C-5.2 15.4 -6.4 14.6 -5.8 12.8C-5.2 11.2 -6.4 9.4 -4.6 8.2Z"/>${mode(28.8, 0.44, 0.34)}</g>`;
save("imode", 22, 30, imode(11, 0.4, 1));
save("imode-wide", 26, 16, imode(13, 0.3, 1.1, 0.54));
save("guru", 28, 11, `<rect x="0.3" y="4.4" width="20" height="5.6" rx="1.4" fill="${BLACK}"/>${word("GURU", { x: 1.4, y: 9, scale: 0.42, colour: WHITE, weight: 2, track: 0.8 })}${[0, 51.4, 102.8, 154.2, 205.6, 257, 308.4].map((a) => `<ellipse cx="22.4" cy="2.2" rx="1.35" ry="2" transform="rotate(${a} 22.4 5.4)" fill="${WHITE}" stroke="${BLACK}" stroke-width="0.45"/>`).join("")}<circle cx="22.4" cy="5.4" r="1.1" fill="#dd7a22"/>`);
save("magneti", 20, 7, `${word("MAGNETI", { middle: 10, y: 3.2, scale: 0.29, colour: BLACK, weight: 2.4 })}${word("MARELLI", { middle: 10, y: 6.6, scale: 0.29, colour: BLACK, weight: 2.4 })}`);
save("renault-name", 44, 10, word("RENAULT", { x: 0.4, y: 9.2, scale: 0.66, sy: 0.86, colour: BLACK, weight: 2.2, track: 0.8 }));
save("navy", 12, 12, `<rect width="12" height="12" fill="${NAVY}"/>`);
save("puma", 12, 4, word("PUMA", { middle: 6, y: 3.6, scale: 0.28, sy: 0.32, colour: BLACK, weight: 2.4, track: 0.8 }));
save("chronotech", 20, 9, `<path d="M8.4 0.6A2.2 2.2 0 1 0 8.4 4.2A3 3 0 0 1 8.4 0.6ZM12.4 0.6A2.2 2.2 0 1 0 12.4 4.2A3 3 0 0 1 12.4 0.6Z" fill="${NAVY}"/>${word("CHRONOTECH", { middle: 10, y: 8, scale: 0.21, sy: 0.27, colour: NAVY, weight: 2, track: 0.6 })}`);
save("chronotech-white", 20, 9, `<path d="M8.4 0.6A2.2 2.2 0 1 0 8.4 4.2A3 3 0 0 1 8.4 0.6ZM12.4 0.6A2.2 2.2 0 1 0 12.4 4.2A3 3 0 0 1 12.4 0.6Z" fill="${WHITE}"/>${word("CHRONOTECH", { middle: 10, y: 8, scale: 0.21, sy: 0.27, colour: WHITE, weight: 2, track: 0.6 })}`);
save("number-5", 10, 12, word("5", { x: 0.8, y: 11, scale: 1, colour: BLACK, weight: 2.4 }));
// Telefónica's word in lime, without the line below it.
save("telefonica-lime", 72, 18, nest("telefonica", [52, 32, 700, 176], [0, 0, 72, 18], null, (t) => t.replace(/fill:#ccf102/g, `fill:${LIME}`)));
save("elf-mirror", 13, 5, nest("elf", [1.257, 16.827, 43.83, 16.87], [0.4, 0.3, 12.2, 4.4], null, (t) => t.replace(/fill:#ffffff/g, `fill:${WHITE}`)));
const michelin = (middle, y, scale, w = 2.4) => word("MICHELIN", { middle, y, scale, colour: WHITE, weight: w, track: 0.8, slant: -8 });
save("michelin-bar", 36, 5.4, `<rect width="36" height="5.4" fill="${WHITE}"/><rect x="0.35" y="0.4" width="35.3" height="4.6" fill="#24439b"/>${michelin(18, 4.5, 0.36)}`);
save("michelin-plate", 60, 6.4, `<rect width="60" height="6.4" fill="#2f63c8"/><rect width="60" height="0.5" fill="${WHITE}"/><rect y="5.9" width="60" height="0.5" fill="${WHITE}"/>${michelin(31, 5.2, 0.42)}`);
save("michelin-arm", 27, 4.6, `<rect width="27" height="4.6" fill="${WHITE}"/><rect x="0.4" y="0.4" width="26.2" height="3.8" fill="#24439b"/>${michelin(13.5, 3.8, 0.31)}`);
// The tyre's sidewall: gold letters in two dark-blue panels.
const panel = (mid) => { const at = (r, a) => [36 + r * Math.sin((a * Math.PI) / 180), 36 - r * Math.cos((a * Math.PI) / 180)].map(r2).join(" "); const [i, o, h] = [24, 29, 33]; return `<path d="M${at(o, mid - h)}A${o} ${o} 0 0 1 ${at(o, mid + h)}L${at(i, mid + h)}A${i} ${i} 0 0 0 ${at(i, mid - h)}Z" fill="#1b2140" stroke="#b9a672" stroke-width="0.35"/>${ringText("MICHELIN", 26.5, mid, 0.38, "#c9b681", 2.3)}`; };
save("tyre-michelin", 72, 72, panel(-10) + panel(170));
