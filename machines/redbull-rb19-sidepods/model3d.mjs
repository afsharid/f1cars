// Red Bull Racing RB19 sidepods, 3D: the "downwash" pods of 2023 measured on the photographs (sculpt.mjs), undercut below and
// ramping down to the floor behind, with the radiators inside; no barge boards (the 2022 rules took them away).
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../redbull-rb19/model.mjs";
import { sidepodDetails } from "../redbull-rb19/aero3d.mjs";

const parts = regroup(sidepodDetails(CAR).parts, {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
  waterhose: side("radN", "radF"),
  oilcooler: side("radN", "radF"),
});
// The car's own livery and logos for these parts (machines/redbull-rb19/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../redbull-rb19/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/redbull-rb19/${logo}.svg`, ...p }));
writeModel("redbull-rb19-sidepods", {
  parts,
  logos,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], all: ["podN", "podF", "radN", "radF"] },
  stagger: ["podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
