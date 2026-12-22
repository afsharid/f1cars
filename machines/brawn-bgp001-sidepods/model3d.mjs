// Brawn BGP 001 sidepods, 3D: the undercut pods measured on the photographs (sculpt.mjs) with their radiators, black
// feet and shells, the upright vanes at their front corners, and the turning vanes under the tub. No chimneys or
// flip-ups: the 2009 rules removed them.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../brawn-bgp001/model.mjs";
import { sidepodDetails } from "../brawn-bgp001/aero3d.mjs";

const parts = regroup(sidepodDetails(CAR).parts, {
  pod: side("podN", "podF"),
  chimney: side("podN", "podF"),
  winglet: side("vaneN", "vaneF"),
  radiator: side("radN", "radF"),
  waterhose: side("radN", "radF"),
  oilcooler: side("radN", "radF"),
  bargeboard: side("bbN", "bbF"),
});
// The car's own livery and logos for these parts (machines/brawn-bgp001/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../brawn-bgp001/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/brawn-bgp001/${logo}.svg`, ...p }));
writeModel("brawn-bgp001-sidepods", {
  parts,
  logos,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] }, bbN: { move: [20, 26, 0] }, bbF: { move: [20, -26, 0] }, vaneN: { move: [10, 40, 0] }, vaneF: { move: [10, -40, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], bargeboards: ["bbN", "bbF"], vanes: ["vaneN", "vaneF"], all: ["podN", "podF", "radN", "radF", "bbN", "bbF", "vaneN", "vaneF"] },
  stagger: ["bbN", "bbF", "vaneN", "vaneF", "podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
