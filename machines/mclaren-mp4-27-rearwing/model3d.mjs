// McLaren MP4-27 rear wing, 3D: main plane, flap with its DRS actuator (2011), louvred endplates, beam wing and pylon.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup, side } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../mclaren-mp4-27/model.mjs";
import { rearWing } from "../mclaren-mp4-27/aero3d.mjs";

const parts = regroup(rearWing(CAR).parts, {
  rwmain: "main",
  rwflap: "flap",
  gurney: "flap",
  drs: "flap",
  rwendplate: side("endN", "endF"),
  beam: "beam",
  rwpylon: "pylon",
  "*": (part, y) => (part.name === "rearWing.bolt" ? (y >= 0 ? "endN" : "endF") : "main"),
});
writeModel("mclaren-mp4-27-rearwing", {
  parts,
  mats: PAINT,
  pieces: { main: { move: [0, 0, 0] }, flap: { move: [-8, 0, 12] }, endN: { move: [0, 22, 0] }, endF: { move: [0, -22, 0] }, beam: { move: [0, 0, -14] }, pylon: { move: [12, 0, -10] } },
  groups: { flap: ["flap"], endplates: ["endN", "endF"], beam: ["beam"], pylon: ["pylon"], main: ["flap", "endN", "endF", "beam", "pylon"] },
  stagger: ["flap", "endN", "endF", "beam", "pylon", "main"],
  stage: { auto: true, az: 145, el: 22, zoom: 1.7 },
});
