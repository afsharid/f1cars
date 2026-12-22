// The R26's livery as artwork for the 3D view, drawn from measurements: node machines/audi-r26/livery.mjs writes
// logos/livery-*.svg and the hand-drawn marks, which logos.json projects onto the bodywork. Outlines were read off the
// Austrian Grand Prix photograph from the side through its solved camera (sculpt.mjs), each on the plane it lies in.
// Model units, 1 = 10 mm; one SVG unit is one model unit. The Titanium itself is the bodywork's material.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { area, line, r2, tyreArt, widthOf } from "../../scripts/lib/livery2026.mjs";

const OUT = join(import.meta.dirname, "logos");
const save = (name, w, h, body) => writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">\n${body}\n</svg>\n`);
const RED = "#e2200e";
const BLACK = "#17181a";

// ---------- from the side: x 150..-160 falling to the right, z 110..0 top to bottom ----------
const side = ([x, z]) => [150 - x, 110 - z];
const BLOCK = [[-26.5, 66.8], [-47.2, 62.4], [-57.8, 58.6], [-63.3, 56.5], [-68.7, 54.9], [-73.7, 52.2], [-79.1, 51.6], [-93.2, 45], [-97.2, 39.5], [-97.1, 21], [-70.6, 18.7], [-48.2, 19.1], [-26.5, 18.8]];
save("livery-side", 310, 110, [
  // Everything behind a line 2.1 m behind the front axle, and the lower edge of the tub and the pod.
  area([[-26.5, 110], [-26.5, 0], [-160, 0], [-160, 110]].map(side), BLACK),
  area([[142, 35.6], [118, 34.6], [94, 34], [93.6, 38], [89.6, 36.9], [77.2, 29.6], [62.4, 23], [47.2, 22.1], [40.7, 21.4], [-26.6, 19], [-26.6, 0], [142, 0]].map(side), BLACK),
  // The red block between the two, on the pod and up the cover's flank.
  area(BLOCK.map(side), RED),
].join("\n"));

// ---------- marks drawn by hand after the photographs ----------
const word = (text, colour, weight, slant = 0) => `<g transform="translate(1.6 11)">${line(text, { colour, weight, slant })}</g>`;
const INK = "#1b1b1c";
const boxed = (name, text, colour, weight, slant) => save(name, r2(widthOf(text) + 3), 14.5, word(text, colour, weight, slant));
boxed("perk", "perk", INK, 1.5);
boxed("nexo", "NEXO", INK, 1.3);
boxed("hyatt-word", "WORLD OF HYATT", INK, 1.7);
// Visit Qatar's two lines.
const qatar = (name, colour) => save(name, 44, 25, `<g transform="translate(12.4 9.6) scale(0.92)">${line("visit", { colour, weight: 1.5, slant: 0 })}</g><g transform="translate(0.4 23)">${line("QATAR", { colour, weight: 1.8, slant: 0 })}</g>`);
qatar("visit-qatar", INK);
qatar("visit-qatar-white", "#f2f4f5");
// The ringed E that marks the extinguisher's switch.
save("mark-e", 12, 12, `<circle cx="6" cy="6" r="5.3" fill="#e9e9e7" stroke="#e0231c" stroke-width="0.9"/><path fill="none" stroke="#e0231c" stroke-width="1.4" d="M8.2 3H4.3V9H8.2M4.3 6H7.6"/>`);
// Hülkenberg's number, as on the car in the photograph from the side.
save("number-27", 19, 11.4, `<g transform="translate(1.4 10.4)">${line("27", { colour: RED, weight: 3, slant: -10 })}</g>`);

// bp's sunflower: rings of eighteen petals from green to a white heart, the letters beside it.
const petals = (n, r0, r1, w, fill, turn = 0) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${r2((i * 360) / n + turn)})" fill="${fill}" d="M0 ${-r0}L${w} ${r2(-(r0 + r1) / 2)}L0 ${-r1}L${-w} ${r2(-(r0 + r1) / 2)}Z"/>`).join("");
const flower = `<g transform="translate(12 12)">${petals(18, 3, 11.4, 1.9, "#009a3e")}${petals(18, 2.4, 10, 1.7, "#97d700", 10)}${petals(18, 1.6, 8, 1.6, "#ffe600")}<circle r="5" fill="#ffe600"/>${petals(18, 0.4, 5.6, 1.1, "#ffffff", 10)}<circle r="2.6" fill="#ffffff"/></g>`;
const letters = (colour, x) => `<g transform="translate(${x} 17.4) scale(1.25)">${line("bp", { colour, weight: 1.7, slant: 0 })}</g>`;
save("bp", 45, 24, `${flower}${letters("#00a53c", 25)}`);
save("bp-white", 45, 24, `<g transform="translate(12 12)">${petals(18, 4.4, 11, 1.7, "#e9ecef")}</g>${letters("#e9ecef", 25)}`);

// ---------- crops of the marks in logos/ ----------
const inner = (from) => readFileSync(join(OUT, `${from}.svg`), "utf8").replace(/<\?xml[^>]*>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/g, "").trim();
const nest = (from, box, [x, y, w, h], fill) => inner(from).replace(/<svg([^>]*)>/, (_, a) => `<svg${a.replace(/\s(width|height|viewBox|x|y|preserveAspectRatio)="[^"]*"/g, "")} x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${box.join(" ")}" preserveAspectRatio="none"${fill ? ` fill="${fill}"` : ""}>`);
// Revolut's R alone, as on the nose and the halo.
save("revolut-r", 24, 32, nest("revolut", [0, 0, 24, 32], [0, 0, 24, 32]));

// ---------- the wings ----------
// The rear flaps, both under one artwork 114 wide and 29 deep: Audi's rings in red across them, read from ahead. Seen from
// above they are tall, so that they read round from ahead.
const rings = [-1.5, -0.5, 0.5, 1.5].map((i) => `<ellipse cx="${r2(57 + i * 15.4)}" cy="14.5" rx="9.8" ry="12.2" fill="none" stroke="${RED}" stroke-width="2.5"/>`).join("");
save("livery-flap", 114, 29, `<rect width="114" height="29" fill="${BLACK}"/>${rings}`);

// ---------- the tyre's sidewall ----------
save("tyre-hard", 72, 72, tyreArt(readFileSync(join(OUT, "pirelli.svg"), "utf8"), "#e8e8e4"));
