// McLaren MCL38 sidepods, 3D: the downwash pods of 2024 with the "waterslide" channel along their tops, with the radiator
// cores inside their small inlets; no barge boards (the 2022 rules took them away).
import { readFileSync } from "node:fs";
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mcl38/model.mjs";
import { sidepodDetails } from "../mclaren-mcl38/aero3d.mjs";

const parts = regroup(sidepodDetails(CAR).parts, {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
  waterhose: side("radN", "radF"),
  oilcooler: side("radN", "radF"),
});
// The car's own livery and logos for these parts (machines/mclaren-mcl38/logos.json).
const LOGOS = JSON.parse(readFileSync(new URL("../mclaren-mcl38/logos.json", import.meta.url), "utf8")).placements;
const logos = LOGOS.filter((p) => parts.some((q) => q.name === p.part)).map(({ logo, ...p }) => ({ url: `/models/logos/mclaren-mcl38/${logo}.svg`, ...p }));
writeModel("mclaren-mcl38-sidepods", {
  parts,
  logos,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], all: ["podN", "podF", "radN", "radF"] },
  stagger: ["podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
