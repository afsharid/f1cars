// McLaren MP4-23 sidepods and barge boards, 3D: undercut pods with radiator cores, chimneys and flip-ups,
// and the curved barge boards ahead of them.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR } from "../mclaren-mp4-23/model.mjs";
import { sidepodDetails } from "../mclaren-mp4-23/aero3d.mjs";
import { sculpt } from "../mclaren-mp4-23/sculpt.mjs";

const pods = sculpt(CAR).filter((p) => /^sculpt\.(pod[NF]|bargeboard)$/.test(p.name)).map((p) => ({ ...p, label: p.name.includes("bargeboard") ? "bargeboard" : "pod" }));
const parts = regroup([...pods, ...sidepodDetails(CAR).parts], {
  pod: side("podN", "podF"),
  chimney: side("podN", "podF"),
  flipup: side("flipN", "flipF"),
  radiator: side("radN", "radF"),
  bargeboard: side("bbN", "bbF"),
});
writeModel("mclaren-mp4-23-sidepods", {
  parts,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] }, bbN: { move: [20, 26, 0] }, bbF: { move: [20, -26, 0] }, flipN: { move: [-14, 18, 0] }, flipF: { move: [-14, -18, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], bargeboards: ["bbN", "bbF"], flipups: ["flipN", "flipF"], all: ["podN", "podF", "radN", "radF", "bbN", "bbF", "flipN", "flipF"] },
  stagger: ["bbN", "bbF", "flipN", "flipF", "podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
