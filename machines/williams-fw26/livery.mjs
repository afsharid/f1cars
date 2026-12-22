// Draws the FW26's livery and the marks no published artwork covers, after the photographs named in sources.md: the white
// top and grey bands over the dark-blue body, the white wave at the tail, the period's lettering. Run it to rebuild the svgs
// in logos/; allianz, bmw, castrol, fedex, hp, petrobras and reuters are the published artwork and are only read here.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, line, nester, r2, ringText, widthOf } from "../../scripts/lib/livery2026.mjs";

const OUT = join(import.meta.dirname, "logos");
const read = (name) => readFileSync(join(OUT, `${name}.svg`), "utf8");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}">\n${body}\n</svg>\n`);
const nest = nester(read);
const WHITE = "#eeefec", GREY = "#a9adb3", DARK = "#7f848c", NAVY = "#16225c", BLUE = "#1d2f8c";

// A smooth outline: runs of points joined by curves (Catmull-Rom), each run straight to the next.
const smooth = (p) => p.slice(1).map((b, i) => { const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b; return `C${[a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (c[0] - a[0]) / 6, b[1] - (c[1] - a[1]) / 6, ...b].map(r2).join(" ")}`; }).join("");
const shape = (fill, ...runs) => `<path fill="${fill}" d="${runs.map((run, i) => `${i ? "L" : "M"}${run[0].map(r2).join(" ")}${smooth(run)}`).join("")}Z"/>`;
const word = (text, { x = 0, y = 0, scale = 1, colour = NAVY, weight = 2.3, slant = 0, middle }) => `<g transform="translate(${r2(middle === undefined ? x : middle - (widthOf(text) * scale) / 2)} ${y}) scale(${scale})">${line(text, { colour, weight, slant })}</g>`;
// Side views: x runs from `x0` at the left backwards, z from `z0` at the top downwards.
const side = (x0, z0) => (points) => points.map(([x, z]) => [x0 - x, z0 - z]);

// ---------- monocoque and nose, from the side: x 200..-42, z 70..8 ----------
{
  const s = side(200, 70);
  const light = [[56, 60.5], [75, 57.6], [97, 54.8], [125, 53], [153, 51], [172, 46.6], [186, 41], [200, 34]]; // white over grey
  const dark = [[55, 60.5], [76, 55], [97, 49.4], [120, 41], [140, 32.4], [158, 23]]; // grey over blue
  save("livery-tub", 242, 62, [shape(DARK, s(light), s([[200, 8], [100, 8]]), s([[56, 40], [56, 60.5]])), shape(NAVY, s(dark), s([[158, 8], [-42, 8]]), s([[-42, 70], [50, 70]]))].join("\n"));
}
// ---------- the nose from above, read from the front: y -22..22 across, x 40..221 downwards ----------
{
  const at = (x, y) => [22 + y, x - 40];
  const arm = (k) => { const m = (p) => p.map(([x, y]) => at(x, y * k)); return (fill, g) => shape(fill, m([[171 - g, 12.4 + g * 0.4], [184, 9.4 - g], [193, 7.2 - g], [201, 5.4 - g], [205.4, 1.3 - g * 0.6]]), m([[215 + g, 1.3 - g * 0.6], [215.4 + g, 6]]), m([[215.4 + g, 6], [213.4 + g, 9.6 + g], [207, 11.6 + g], [196, 12.6 + g], [184, 13 + g], [171 - g, 12.4 + g * 0.4]])); };
  save("livery-nose", 44, 181, [1, -1].map((k) => { const a = arm(k); return a(GREY, 0.7) + a(NAVY, 0); }).join("\n"));
}
// Behind the white nose the tub's top is dark blue too: x 54..-42, y -34..34.
save("livery-tubtop", 68, 96, `<rect width="68" height="96" fill="${NAVY}"/>`);
save("bmw-nose", 14, 14, nest("bmw", [-0.68, -0.847, 1015, 1015], [0.4, 0.4, 13.2, 13.2]));
save("williams-f1", 30, 5, `${word("WILLIAMS", { x: 0.5, y: 4.4, scale: 0.34, weight: 2.2 })}${word("F1", { x: 25, y: 4.4, scale: 0.34, colour: "#7a6a48", weight: 1.4 })}`);
save("reuters-nose", 34, 8.6, nest("reuters", [0, 0, 517.1, 130.6], [0.2, 0, 33.6, 8.5], null, (t) => t.replace(/fill:#[0-9A-F]{6}/gi, `fill:${NAVY}`)));
const bud = (y, scale, colour) => word("Bud", { middle: 17, y, scale, colour, weight: 3, slant: -12 });
save("bud", 34, 18, `${bud(12.6, 1.12, NAVY)}${word("KING OF BEERS", { middle: 17, y: 17.2, scale: 0.26, weight: 1.8 })}`);

// ---------- engine cover from the side: x -26..-160, z 102..38 ----------
{
  const s = side(-26, 102);
  const front = [[-24, 80], [-34, 79.6], [-46, 82], [-58, 87], [-68, 93.6], [-74, 100]]; // the airbox's white runs back over the crest
  const tail = [[-136, 74], [-127, 67.6], [-117, 60.6], [-107, 54], [-99, 48], [-93, 40]];
  const band = (line, d) => line.map(([x, z]) => [x + d, z - d * 0.5]);
  save("livery-cover", 134, 64, [shape(GREY, s(front.map(([x, z]) => [x - 2.4, z - 3.4])), s([[-74, 104], [-24, 104]])), shape(WHITE, s(front), s([[-74, 104], [-24, 104]])), shape(GREY, s(band(tail, 4.4)), s([[-93, 36], [-164, 36]]), s([[-164, 80], [-134, 80]])), shape(WHITE, s(tail), s([[-93, 36], [-164, 36]]), s([[-164, 80], [-136, 80]]))].join("\n"));
}
const eagle = (box, fill) => nest("allianz", [32, 42, 236, 52], box, fill, (t) => t.replace(/<rect[^>]*\/>/g, "").replace(/#FFFFFF/gi, fill));
save("allianz-word", 86, 19, eagle([0.2, 0.1, 85.6, 18.8], WHITE));
save("bmw-power", 58, 10, word("BMW Power", { x: 0.6, y: 9, scale: 0.72, colour: WHITE, weight: 2.4 }));
save("niquitin", 52, 10, word("NiQuitin CQ", { x: 0.6, y: 7.6, scale: 0.64, colour: WHITE, weight: 2.4 }));

// ---------- sidepod from the side: x 38..-126, z 70..8 ----------
{
  const s = side(38, 70);
  const wave = [[-50, 72], [-57, 58], [-54.4, 50], [-60, 43], [-66, 36.4], [-62, 28], [-51, 17.4]];
  save("livery-pod", 164, 62, [
    area(s([[25, 36], [-26, 47.6], [-34, 22], [18, 11.6]]), WHITE),
    shape(GREY, s(wave.map(([x, z]) => [x + 3.6, z - 2])), s([[-51, 6], [-130, 6]]), s([[-130, 72], [-48, 72]])),
    shape(WHITE, s(wave), s([[-51, 17.4], [-66, 16.6], [-82, 19.6], [-98, 27], [-112, 37], [-126, 50]]), s([[-130, 72], [-50, 72]])),
    shape(GREY, s([[-67, 38], [-78, 36.6], [-90, 39.4], [-102, 45]]), s([[-102, 45], [-90, 35.4], [-78, 30.8], [-65, 31]])),
  ].join("\n"));
}
// The top of the pod from above: white behind the same wave. x 38..-126 to the left side's right, y 14..72 downwards.
save("livery-podtop", 164, 58, [[GREY, 3.6], [WHITE, 0]].map(([fill, d]) => shape(fill, [[88 - d, -2], [94 - d, 12], [98 - d, 24], [95 - d, 40], [90 - d, 60]], [[168, 60], [168, -2]])).join("\n"));
// hp's disc with the letters cut out.
const hp = (box, fill) => nest("hp", [0, 0, 1000, 999.98], box, fill, (t) => t.replace(/#015294/g, fill));
save("hp-disc", 26, 26, hp([0.4, 0.4, 25.2, 25.2], NAVY));

// Castrol's box in white line on the blue flank.
save("castrol-box", 56, 14.6, nest("castrol", [0, 0, 153.8, 39.1], [0.2, 0.2, 55.6, 14.2], null, (t) => { let i = 0; return t.replace(/fill="[^"]*"/g, () => `fill="${[WHITE, NAVY][i++] ?? WHITE}"`); }));

// ---------- wings ----------
save("number-3", 12, 13, word("3", { x: 1.4, y: 12, scale: 1.05, weight: 2.6 }));
save("hp-panel", 32, 17, `${area([[0.3, 0.4], [31.7, 0.4], [30, 16.6], [2, 16.6]], BLUE, 1.6)}${hp([5, 1, 22, 15], WHITE)}`);
save("fedex-flap", 46, 15, nest("fedex", [-30, -30, 2170, 740], [0.2, 0.1, 45.6, 14.8], null, (t) => { const mark = t.match(/<path[\s\S]*?\/>/g); return `${t.match(/<svg[^>]*>/)[0]}${mark.map((q) => q.replace(/fill="[^"]*"/, /999/.test(q) ? `fill="${NAVY}" stroke="${WHITE}" stroke-width="44"` : `fill="${WHITE}"`)).join("")}</svg>`; }));
save("invent", 92, 20.6, `<g transform="scale(1 1.4)">${[..."invent"].map((c, i) => word(c, { middle: 6 + i * 16, y: 13.2, scale: 1.24, colour: BLUE, weight: 2.7 })).join("")}</g>`); // tall, for the flap's slope
// The rear endplate: a blue bar, BR on blue and Petrobras's name. Read from either side.
const petro = (box, fill) => nest("petrobras", [130, 20, 370, 60], box, fill, (t) => t.replace(/<path d="m0\.014[^>]*>/g, "").replace(/fill="[^"]*"/g, `fill="${fill}"`));
save("livery-rearplate", 28, 38, `${area([[1, 0.6], [27, 0.6], [27, 6], [1, 6]], NAVY)}${area([[1, 9], [27, 9], [27, 27.4], [1, 27.4]], NAVY)}${word("BR", { middle: 14, y: 23, scale: 1.12, colour: WHITE, weight: 3 })}${word("PETROBRAS", { middle: 14, y: 33.4, scale: 0.33, weight: 2.4 })}`);
save("petrobras-white", 40, 6, word("PETROBRAS", { middle: 20, y: 5.2, scale: 0.48, colour: WHITE, weight: 2.5 }));
save("michelin-arm", 27, 4.6, `<rect width="27" height="4.6" fill="${WHITE}"/><rect x="0.4" y="0.4" width="26.2" height="3.8" fill="${BLUE}"/>${word("MICHELIN", { middle: 13.5, y: 3.8, scale: 0.32, colour: WHITE, weight: 2.6 })}`);

// ---------- the grooved tyre's sidewall ----------
save("tyre-michelin", 72, 72, `${ringText("MICHELIN", 26.8, 24, 0.62, "#bba957", 2.2)}${ringText("MICHELIN", 26.8, 204, 0.62, "#bba957", 2.2)}`);
