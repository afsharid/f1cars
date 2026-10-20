// Ferrari SF71H sidepods and barge boards, 3D: high, narrow sidepod mouths set back behind the side-impact
// structure's fairing, radiator cores, and the barge boards ahead of them, after photographs of the car.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../ferrari-sf71h/model.mjs";
import { sidepodDetails } from "../ferrari-sf71h/aero3d.mjs";
import { sculpt } from "../ferrari-sf71h/sculpt.mjs";

// The barge boards (a slotted main board, three upright vanes, a slotted outer board) and the side-impact fairing.
const BARGE = { "sculpt.bargeboard": "bargeboard", "sculpt.bargevane": "bargevane", "sculpt.bargeouter": "bargeouter", "sculpt.sidewing": "sidewing" };
const pods = sculpt(CAR).filter((p) => /^sculpt\.(pod[NF]|bargeboard|bargevane|bargeouter|sidewing)$/.test(p.name)).map((p) => ({ ...p, label: BARGE[p.name] ?? "pod" }));
const parts = regroup([...pods, ...sidepodDetails(CAR).parts], {
  pod: side("podN", "podF"),
  radiator: side("radN", "radF"),
  bargeboard: side("bbN", "bbF"),
  bargevane: side("bbN", "bbF"),
  bargeouter: side("bbN", "bbF"),
  sidewing: side("podN", "podF"),
});
writeModel("ferrari-sf71h-sidepods", {
  parts,
  mats: PAINT,
  pieces: { podN: { move: [0, 30, 0] }, podF: { move: [0, -30, 0] }, radN: { move: [24, 12, 0] }, radF: { move: [24, -12, 0] }, bbN: { move: [20, 26, 0] }, bbF: { move: [20, -26, 0] } },
  groups: { pods: ["podN", "podF"], radiators: ["podN", "podF", "radN", "radF"], bargeboards: ["bbN", "bbF"], all: ["podN", "podF", "radN", "radF", "bbN", "bbF"] },
  stagger: ["bbN", "bbF", "podN", "podF", "radN", "radF"],
  stage: { auto: true, az: 50, el: 30, zoom: 1.5 },
});
