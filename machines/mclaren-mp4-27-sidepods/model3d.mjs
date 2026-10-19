// McLaren MP4-27 sidepods and barge boards, 3D: low, tightly undercut pods with radiator cores and the barge boards
// ahead of them. No chimneys or flip-ups: the 2009 rules removed such small bodywork appendages.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mp4-27/model.mjs";
import { sidepodDetails } from "../mclaren-mp4-27/aero3d.mjs";
import { sculpt } from "../mclaren-mp4-27/sculpt.mjs";

const pods = sculpt(CAR).filter((p) => /^sculpt\.(pod[NF]|bargeboard)$/.test(p.name)).map((p) => ({ ...p, label: p.name.includes("bargeboard") ? "bargeboard" : "pod" }));
const parts = regroup([...pods, ...sidepodDetails(CAR).parts], {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
  bargeboard: side("bbN", "bbF"),
});
writeModel("mclaren-mp4-27-sidepods", {
  parts,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] }, bbN: { move: [20, 26, 0] }, bbF: { move: [20, -26, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], bargeboards: ["bbN", "bbF"], all: ["podN", "podF", "radN", "radF", "bbN", "bbF"] },
  stagger: ["bbN", "bbF", "podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
