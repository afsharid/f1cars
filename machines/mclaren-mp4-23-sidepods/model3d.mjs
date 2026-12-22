// McLaren MP4-23 sidepods and barge boards, 3D: the pods measured on the photographs (sculpt.mjs) with
// their radiators, blades, winglets, shells and exhaust cowls, and the barge boards ahead of them.
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mp4-23/model.mjs";
import { sidepodDetails } from "../mclaren-mp4-23/aero3d.mjs";

const parts = regroup(sidepodDetails(CAR).parts, {
  pod: side("podN", "podF"),
  chimney: side("podN", "podF"),
  flipup: side("flipN", "flipF"),
  winglet: side("flipN", "flipF"),
  radiator: side("radN", "radF"),
  waterhose: side("radN", "radF"),
  oilcooler: side("radN", "radF"),
  bargeboard: side("bbN", "bbF"),
});
// The car's own livery and logos for these parts (machines/mclaren-mp4-23/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mclaren-mp4-23/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mclaren-mp4-23/${logo}.svg`, ...p }));
writeModel("mclaren-mp4-23-sidepods", {
  parts,
  logos,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] }, bbN: { move: [20, 26, 0] }, bbF: { move: [20, -26, 0] }, flipN: { move: [-14, 18, 0] }, flipF: { move: [-14, -18, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], bargeboards: ["bbN", "bbF"], flipups: ["flipN", "flipF"], all: ["podN", "podF", "radN", "radF", "bbN", "bbF", "flipN", "flipF"] },
  stagger: ["bbN", "bbF", "flipN", "flipF", "podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
