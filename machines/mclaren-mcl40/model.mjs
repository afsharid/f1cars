// The MCL40's truth: the published figures, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // The MCL40's size, as the W17's (sources.md; de.wikipedia gives 950 mm tall): under 5,505 mm long, 1,900 mm
  // wide, 970 mm tall, a wheelbase of 3,400 mm (the 2026 rules' maximum, art. C2.3.3; the rules also cap the width
  // at 1,900 mm, art. C2.3.1). The front wing may begin 1,250 mm ahead of the front axle (appendix C2 §22) and the
  // rear wing's endplates end 750 mm behind the rear one (§31), so the drawing is about 5,400 mm long over the wings.
  length: 550,
  width: 190,
  height: 97,
  frontAxle: 185,
  rearAxle: -155,
  // Tracks not published (estimated): the front wheels' outer faces stand just inside the 1,900 mm limit, which the
  // rules let the tyres exceed (art. C2.3.1); the rear ones a little outside it, so the rear wing's endplates, which
  // reach 575 mm from the centre line, clear the tyres' inner faces.
  frontY: 80,
  rearY: 78,
  // 2026 rules: 18 in wheels (a rim lip 496 mm across, art. C10.7.2) under tyres narrower than before: 280 mm at the
  // front and 375 mm at the rear (de.wikipedia; 25 and 30 mm narrower than 2022-25, en.wikipedia), their diameter
  // taken as the 720 mm of 2022-25 (estimated). No full wheel cover: an annular disc closes the rim's outer face
  // (art. C10.7.5), the spokes show inside it.
  tyreR: 36,
  rimR: 24.8,
  frontW: 28,
  rearW: 37.5,
  slick: true,
  wheelCovers: true,
  // No deflector over the front tyres: the 2022-25 brake-drum winglets were deleted for 2026 (FIA 2026 rules
  // summary; PlanetF1, Formula1.com). The wheel wake control boards ahead of the sidepods take their job.
  frontWinglets: false,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; the nose is short and broad: its tip 1,200 mm ahead of the axle, and at
  // least 200 mm wide 25 mm behind the tip (the surface RS-NOSE it must cover, appendix C2 §34.7), standing over
  // the front wing's main plane on two pylons (art. C3.10.7).
  noseRoot: 200,
  noseTip: 305,
  bulkTop: 55,
  tipTop: 18,
  // Lower front wishbones on a keel under the bulkhead (representative).
  keelY: 9,
  keelZ: 14,
  podFront: 42,
  podRear: -48,
  // The customer M17 (drawn split, the compressor against the tub at x = -40, the turbine behind the block,
  // representative): the block from -51 to -85, the gearbox from -96. Lengths not published: representative.
  blockFront: -51,
  blockRear: -85,
  engineRear: -96,
  gearboxHalf: 12,
  // 2026 rules (appendix C2 §4): the floor's body between 350 mm behind the front axle and 300 mm behind the rear
  // one, up to 390 mm from the centre line at the reference plane and 770 mm at 50 mm up; its underside no longer
  // two deep tunnels but a flatter floor whose central channel may rise only to 165 mm at the exit (§4.20) and whose
  // outer parts to 250 mm (§4.10): the "partially flat floor" of 2026. Its fences between 315 mm ahead of and 135 mm
  // behind the rear-axle datum (§33.3).
  floorHalf: 77,
  floorFront: 150,
  floorRear: -185,
  diffuserStart: -110,
  diffuserTop: 16.5,
  tunnelTop: 24,
  // 2026 rules (appendix C2 §22-24, §30-31): the front wing's profiles reach 675 mm from the centre line, its
  // endplates 680 mm and their footplates 900 mm, so the wing is 1,800 mm wide; up to three elements (art. C3.10.1).
  // The rear wing's profiles reach 575 mm, its endplates too, their top 880 mm above the reference plane; no beam
  // wing, only a brace between the endplates 310-350 mm up (§33.14); its flap drops for Straight Mode (art. C3.11.6).
  frontSpan: 68,
  frontFoot: 90,
  frontSweep: 15,
  rearSpan: 53,
  rearTip: 57.5,
  rearWingTop: 88,
  beamWing: false,
  // One central tailpipe behind the rear axle, its exit 390-400 mm behind the rear axle and above 350 mm (art. C3.9.2).
  tailX: -194.5,
  tailZ: 41.5,
  // Pushrods at both ends (McLaren's specification): the MCL38's and MCL39's front pull rods are gone.
  pullFront: false,
  pullRear: false,
  // The halo over the cockpit (compulsory since 2018).
  halo: true,
  floorCut2021: false,
};

// The 2026 livery after photographs of the car: papaya and anthracite as before, with more papaya on the engine cover and
// the front wing for the 2026 rule that at least 55% of the body be painted, and a dark teal airbox for Allwyn
// (en.wikipedia; its shade after the gallery photographs). The nose's and tub's tops, the sidepods' fronts, the front
// wing's endplates and the rear wing papaya; the engine cover anthracite crossed by a papaya diagonal ahead of the
// rear wing; the lower flanks, the undercuts, the front wing's elements, the halo and the mirrors black.
export const PAINT = { paintorange: "#ff8000", paintblack: "#141516", paintdark: "#1c1d20", paintgreen: "#145a62" };
// The rims were black.
export const RIM = "#1a1b1e";

// Each assembly's move when it comes off, in world units.
export const PIECES = {
  chassis: { move: [0, 0, 0] },
  frontWing: { move: [62, 0, 0] },
  rearWing: { move: [-46, 0, 42] },
  podN: { move: [0, 44, 0] },
  podF: { move: [0, -44, 0] },
  frontN: { move: [0, 56, 0] },
  frontF: { move: [0, -56, 0] },
  rearN: { move: [0, 56, 0] },
  rearF: { move: [0, -56, 0] },
  engine: { move: [0, 0, 56] },
  gearbox: { move: [-50, 0, 0] },
};

// Full explode order (Space, or a click on the chassis): first out, last back.
export const STAGGER = ["rearWing", "frontWing", "podN", "podF", "frontN", "frontF", "rearN", "rearF", "engine", "gearbox", "chassis"];
export const SPRING = { stagger: 0.035, stiffness: 64, damping: 14.2, substeps: 4 };

// What one click takes off. The gearbox can only come out with the rear wing off.
export const GROUPS = {
  frontWing: ["frontWing"],
  rearWing: ["rearWing"],
  bodywork: ["podN", "podF"],
  front: ["frontN", "frontF"],
  rear: ["rearN", "rearF"],
  // The tailpipe runs under the rear wing, so the wing comes off first.
  engine: ["rearWing", "engine"],
  gearbox: ["rearWing", "gearbox"],
  chassis: STAGGER.filter((id) => id !== "chassis"),
};

// Every pose the page can reach: each group alone (its own springs and stagger) and the full explode.
export function groupStates() {
  const depth = [...uniformStates(10)];
  const frames = [];
  const singles = Object.entries(GROUPS).filter(([id]) => id !== "chassis");
  for (const [, order] of singles) {
    const reversals = reversalsOf(order, SPRING.stagger);
    depth.push(...springStates(order, { ...SPRING, stride: 4, reversals }), ...prefixStates([...order, "chassis"]));
    frames.push(...springStates(order, { ...SPRING, reversals }), ...prefixStates([...order, "chassis"]));
    depth.push({ label: `${order.join("+")} out`, shares: Object.fromEntries(order.map((id) => [id, 1])) });
  }
  const reversals = reversalsOf(STAGGER, SPRING.stagger);
  depth.push(...springStates(STAGGER, { ...SPRING, stride: 4, reversals }), ...prefixStates(STAGGER));
  frames.push(...springStates(STAGGER, { ...SPRING, reversals }), ...prefixStates(STAGGER));
  return { depth, frames };
}
