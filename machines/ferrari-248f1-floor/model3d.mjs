// Ferrari 248 F1 floor and diffuser, 3D: the stepped floor, the plank with its skid blocks and the
// diffuser's channels.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup } from "../../scripts/lib/regroup.mjs";
import { CAR } from "../ferrari-248f1/model.mjs";
import { floorDetails } from "../ferrari-248f1/aero3d.mjs";

const parts = regroup(floorDetails(CAR).parts, { floor: "floor", plank: "plank", diffuser: "diffuser" });
writeModel("ferrari-248f1-floor", {
  parts,
  pieces: { floor: { move: [0, 0, 0] }, plank: { move: [0, 0, -14] }, diffuser: { move: [-30, 0, 8] } },
  groups: { plank: ["plank"], diffuser: ["diffuser"], floor: ["plank", "diffuser"] },
  stagger: ["plank", "diffuser", "floor"],
  stage: { auto: true, az: 205, el: -18, zoom: 1.4 },
});
