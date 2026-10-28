// Ferrari F1-75 sidepods, 3D: the "bathtub" pods of 2022, their tops scooped into a channel, with the radiator cores
// inside their tall inlets; no barge boards (the 2022 rules took them away).
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../ferrari-f1-75/model.mjs";
import { sidepodDetails } from "../ferrari-f1-75/aero3d.mjs";
import { sculpt } from "../ferrari-f1-75/sculpt.mjs";

const pods = sculpt(CAR).filter((p) => /^sculpt\.pod[NF]$/.test(p.name)).map((p) => ({ ...p, label: "pod" }));
const parts = regroup([...pods, ...sidepodDetails(CAR).parts], {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
});
writeModel("ferrari-f1-75-sidepods", {
  parts,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], all: ["podN", "podF", "radN", "radF"] },
  stagger: ["podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
