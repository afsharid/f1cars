// Mercedes W17 sidepods, 3D: the downwash pods of 2026 with their mid-height inlets and the Petronas line along the
// undercut, with the radiator cores inside; no barge boards since 2022.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mercedes-w17/model.mjs";
import { sidepodDetails } from "../mercedes-w17/aero3d.mjs";
import { sculpt } from "../mercedes-w17/sculpt.mjs";

const pods = sculpt(CAR).filter((p) => /^sculpt\.pod[NF]$/.test(p.name)).map((p) => ({ ...p, label: "pod" }));
const parts = regroup([...pods, ...sidepodDetails(CAR).parts], {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
});
writeModel("mercedes-w17-sidepods", {
  parts,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], all: ["podN", "podF", "radN", "radF"] },
  stagger: ["podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
