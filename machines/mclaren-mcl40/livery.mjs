// The MCL40's painted livery as artwork for the 3D view, drawn from measurements: node machines/mclaren-mcl40/livery.mjs
// writes logos/livery-*.svg and the hand-drawn marks, which logos.json projects onto the bodywork. Outlines were read off
// the Austrian Grand Prix photograph from the side through its solved camera (sculpt.mjs), each on the plane it lies in.
// Model units, 1 = 10 mm; one SVG unit is one model unit.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, line, r2, tyreArt, widthOf } from "../../scripts/lib/livery2026.mjs";
import { PAINT } from "./model.mjs";

const OUT = join(import.meta.dirname, "logos");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">\n${body}\n</svg>\n`);
const PAPAYA = PAINT.paintorange;
const TEAL = "#12758a"; // brighter in the sun than the drawing's
const PURPLE = "#2a1a5e";

// ---------- from the side: x from x0 falling to the right, z 110..0 top to bottom ----------
const side = (x0) => ([x, z]) => [x0 - x, 110 - z];
// The nose and the front of the tub, x 312..82: papaya down to a line along the flank, which steps up behind the front
// suspension over the purple panel.
const nose = side(312);
save("livery-nose", 230, 110, [
  area([[289.1, 90], [289.1, 39], [281.0, 40], [271.6, 40.6], [264.3, 43.2], [256.8, 44.8], [172, 45], [160, 57], [99, 58.6], [88, 67.4], [86, 72], [86, 90]].map(nose), PAPAYA),
  area([[161, 57], [99, 58.6], [112, 46], [172.4, 45]].map(nose), PURPLE),
].join("\n"));
// The tub round the cockpit, x 100..-42: a teal collar, papaya from the driver's shoulder back.
const tub = side(100);
save("livery-tub", 142, 110, [
  area([[86, 66.6], [70, 62.4], [54, 62], [44, 66.4], [36, 90], [86, 90]].map(tub), TEAL),
  area([[54, 62], [44, 66.4], [36, 90], [-42, 90], [-42, 54], [54, 54]].map(tub), PAPAYA),
].join("\n"));
// The engine cover and its fin, x 100..-160: teal behind the airbox, a papaya flank under it, black, and the papaya tail
// behind a long diagonal.
const cover = side(100);
save("livery-cover", 260, 110, [
  area([[14, 85], [-41, 85.6], [-58.4, 99.4], [-60, 110], [14, 110]].map(cover), TEAL),
  area([[14, 85], [-41, 85.6], [-25.3, 73.6], [8.6, 55.6], [14, 44]].map(cover), PAPAYA),
  area([[-119.4, 110], [-122, 91], [-106.3, 75.7], [-90.3, 63.3], [-75.9, 50.8], [-60, 34.8], [-75, 28], [-160, 28], [-160, 110]].map(cover), PAPAYA),
].join("\n"));
// The sidepods: a papaya cheek behind the inlet and a papaya triangle low at the rear.
save("livery-pod", 260, 110, [
  area([[86, 74], [86, 38], [68, 47.4], [60.7, 48.5], [50, 47], [39.4, 44.6], [18.8, 57], [8, 66], [8, 74]].map(cover), PAPAYA),
  area([[-32.4, 23.8], [-50.7, 36.6], [-63, 34.8], [-80.9, 28.2]].map(cover), PAPAYA),
].join("\n"));

// ---------- the wings ----------
// The front wing's endplate, 70 wide from x 294.4, z 45..0: a papaya field inside a carbon border.
save("livery-fwplate", 70, 45, area([[278.6, 18], [279, 20.6], [274, 27], [268.4, 31], [259.6, 36.2], [249, 38.7], [240, 37.4], [230, 34.2], [230, 31.4], [243, 24], [250.4, 15.4], [277, 17]].map(([x, z]) => [290 - x, 45 - z]), PAPAYA, 0.8));
// The rear wing's endplate, 70 wide from x -165, z 95..25: papaya above, black below a line that falls to the front.
save("livery-rwplate", 70, 70, area([[-165, 95], [-172, 82], [-183, 63], [-196, 65.2], [-219, 69.6], [-229, 72], [-229, 95]].map(([x, z]) => [-165 - x, 95 - z]), PAPAYA));
// Its inner face: papaya behind the carbon of the leading edge.
save("livery-rwinner", 70, 70, area([[-180, 95], [-184, 72], [-196, 58], [-208, 44], [-229, 44], [-229, 95]].map(([x, z]) => [-165 - x, 95 - z]), PAPAYA));
// The rear flaps, both under one artwork 114 wide and 29 deep: papaya with OKX's name in black across each half, read from ahead.
const okx = readFileSync(join(OUT, "okx.svg"), "utf8").replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, "").replace(/<sodipodi:namedview[\s\S]*?(\/>|<\/sodipodi:namedview>)/, "").replace(/<metadata[\s\S]*?<\/metadata>/, "").trim();
const okxAt = (x) => okx.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|x|y|preserveAspectRatio)="[^"]*"/g, "")} x="${x}" y="3.2" width="44" height="23.4" preserveAspectRatio="none" style="fill:#141516">`);
save("livery-flap", 114, 29, `<rect width="114" height="29" fill="${PAPAYA}"/>${okxAt(5)}${okxAt(65)}`);

// ---------- marks drawn by hand after the photographs ----------
const word = (text, colour, weight, slant = 0) => `<g transform="translate(1.6 11)">${line(text, { colour, weight, slant })}</g>`;
save("allwyn", r2(widthOf("allwyn") + 3), 15, word("allwyn", "#ffffff", 2.4));
save("number-1", 9, 13, `<path fill="none" stroke="#23204a" stroke-width="2.2" stroke-linejoin="round" d="M1.6 4.4L5.4 1.6V11.6"/>`);
// The ringed E that marks the extinguisher's switch.
save("mark-e", 12, 12, `<circle cx="6" cy="6" r="5.3" fill="none" stroke="#e0231c" stroke-width="0.7"/><path fill="none" stroke="#e0231c" stroke-width="1.3" d="M8.2 3H4.3V9H8.2M4.3 6H7.6"/>`);
// McLaren's speedmark on the nose's tip.
save("speedmark", 20, 10, `<path fill="${PAPAYA}" d="M0.6 7.4C5 3 11.4 0.8 19.4 1.2C16.4 3 14 5.4 12.6 8.8C11.4 5.8 6.6 5.2 0.6 7.4Z"/>`);
save("groq", r2(widthOf("groq") + 3), 15, word("groq", "#ffffff", 1.9));

// ---------- crops of the marks in logos/ ----------
const crop = (from, name, [x, y, w, h], stretch = 1, edit = (t) => t) => {
  const text = edit(readFileSync(join(OUT, `${from}.svg`), "utf8").replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/g, "").trim());
  const inner = text.replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|viewBox|x|y|preserveAspectRatio)="[^"]*"/g, "")} width="${r2(w * stretch)}" height="${h}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none">`);
  writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w * stretch)} ${h}">${inner}</svg>\n`);
};
// Gemini's star keeps its colours; the word beside it is white. Richard Mille's letters stand wide on the car.
crop("gemini", "gemini-star", [0, 0, 66, 65]);
crop("gemini", "gemini-word", [79, 0, 209, 65]);
crop("richardmille", "richardmille-wide", [0, 0, 360, 28], 1.0);
crop("delltech", "dell-word", [0, 0, 23.4, 9.2]);
crop("delltech", "dell-technologies", [23.4, 0, 48.6, 9.2]);
// The pods' cheeks as seen from the front: papaya outboard of the mouth, 30 wide from y 76, z 70..40.
save("livery-cheek", 30, 30, area([[76, 70], [76, 46], [56, 46], [63, 49.6], [66, 54], [65.6, 60], [61, 64.6], [30, 65.4], [30, 70]].map(([y, z]) => [76 - y, 70 - z]), PAPAYA));
// The same cheek from above, where neither view reaches: 40 wide from the seam, 66 long from the lip.
save("livery-podtop", 40, 66, area([[0, 0], [40, 0], [40, 66], [0, 66]], PAPAYA));
// The cockpit's rim from above, 64 wide and 112 long back from x 88: teal ahead of the driver's shoulder, papaya behind.
save("livery-rim", 64, 112, [area([[0, 70], [64, 70], [64, 112], [0, 112]], TEAL), area([[0, 12], [8, 12], [8, 0], [56, 0], [56, 12], [64, 12], [64, 70], [0, 70]], PAPAYA)].join("\n"));
// The strip along the front wing's leading edge, from above: 140 wide (y), 40 deep from x 312.
const strip = [[10, 306.4], [20, 301.4], [30, 296], [40, 291.4], [50, 288], [58, 286], [58, 281.4], [44, 285], [30, 291], [14, 299]];
save("livery-fwmain", 140, 40, [1, -1].map((s) => area(strip.map(([y, x]) => [70 + s * y, x - 272]), PAPAYA)).join(""));

// DeWalt's name without its yellow box; DP World's emblem beside its name, as on the tub.
crop("dewalt", "dewalt-word", [70, 92, 820, 160], 1, (t) => t.replace(/<path[^>]*#febd18[^>]*>/, "").replace(/<path[^>]*id="path449[46]"[^>]*>/g, ""));
crop("dpworld", "dpworld-emblem", [0, 0, 196, 128]);
crop("dpworld", "dpworld-word", [-38, 160, 334, 48]);
// The front flaps carry Mastercard's circles stretched, so that they read round from ahead.
crop("mastercard", "mastercard-tall", [0, 0, 1000, 618], 0.55);
save("etihad", r2(widthOf("ETIHAD") + 3), 13, `<g transform="translate(1.6 11.4)">${line("ETIHAD", { colour: "#d9dcdf", weight: 1.5, slant: 0 })}</g>`);

// ---------- the tyre's sidewall ----------
save("tyre-medium", 72, 72, tyreArt(readFileSync(join(OUT, "pirelli.svg"), "utf8")));
