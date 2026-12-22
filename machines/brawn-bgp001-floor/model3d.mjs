// Brawn BGP 001 floor and diffuser, 3D: the stepped floor, the plank with its skid blocks and the 2009
// double diffuser's two decks.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { regroup } from "../../scripts/lib/regroup.mjs";
import { CAR, PAINT } from "../brawn-bgp001/model.mjs";
import { floorDetails } from "../brawn-bgp001/aero3d.mjs";

const parts = regroup(floorDetails(CAR).parts, { floor: "floor", plank: "plank", diffuser: "diffuser", deck: "deck" });
writeModel("brawn-bgp001-floor", {
  parts,
  mats: PAINT,
  pieces: { floor: { move: [0, 0, 0] }, plank: { move: [0, 0, -14] }, diffuser: { move: [-30, 0, 8] }, deck: { move: [-30, 0, 26] } },
  groups: { plank: ["plank"], diffuser: ["diffuser", "deck"], deck: ["deck"], floor: ["plank", "diffuser", "deck"] },
  stagger: ["plank", "deck", "diffuser", "floor"],
  stage: { auto: true, az: 205, el: -18, zoom: 1.4 },
});
