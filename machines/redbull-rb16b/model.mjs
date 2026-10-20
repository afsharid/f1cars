// The RB16B's truth: the published figures, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // Red Bull published no length, wheelbase or tracks: they are measured on a side photograph (sources.md).
  length: 567,
  // 2017 rules: the car 2,000 mm wide (1,800 mm before).
  width: 200,
  height: 95,
  // A wheelbase of about 3,650 mm, measured on a side photograph against the tyres' 670 mm diameter.
  frontAxle: 210,
  rearAxle: -155,
  // Tracks not published: the wheels' outer faces stand just inside the 2,000 mm limit (estimated).
  frontY: 84,
  rearY: 79.5,
  // 2017 rules: Pirelli slicks 305 mm wide at the front and 405 mm at the rear, 670 mm in diameter, on 13 in wheels.
  tyreR: 33.5,
  rimR: 17,
  frontW: 30.5,
  rearW: 40.5,
  slick: true,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; its top at most 525 mm above the reference plane (the floor's
  // underside, z = 4) and the nose's tip low, just above the front wing (rules since 2014).
  // About 1,220 mm from the front axle to the front wing's leading edge, measured on the same photograph.
  noseRoot: 225,
  noseTip: 332,
  bulkTop: 56.5,
  tipTop: 22.5,
  // Lower front wishbones on a keel under the bulkhead (representative).
  keelY: 9,
  keelZ: 14,
  podFront: 48,
  podRear: -48,
  // The RA621H (its turbo split, as Honda's have been since 2017): the compressor against the tub at x = -40, the block from -51 to -85, the turbine behind it, the
  // gearbox from -96. Lengths not published: representative.
  blockFront: -51,
  blockRear: -85,
  engineRear: -96,
  gearboxHalf: 12,
  // 2017 rules: the floor up to 1,600 mm wide; the diffuser up to 175 mm above the reference plane, starting
  // 175 mm ahead of the rear axle.
  floorHalf: 78,
  // The floor runs forward to just behind the front wheels, under the barge boards.
  floorFront: 118,
  diffuserTop: 21.5,
  diffuserStart: -137.5,
  // 2017 rules: the front wing 1,800 mm wide, its tips swept back; the rear wing 950 mm wide over the endplates and
  // its top 800 mm above the reference plane, 150 mm lower than before; no beam wing (banned since 2014).
  frontSpan: 88.8,
  frontSweep: 12,
  rearSpan: 46.1,
  rearWingBack: 40,
  rearWingTop: 84,
  // The rear wing's elements sit this much lower than on the 2014 car the drawing was built from.
  rearWingDrop: -15,
  // One central tailpipe behind the rear axle, angled up, with the two wastegate pipes beside it.
  tailX: -178,
  tailZ: 50,
  // Pull rods at the rear: the rod runs from the top of the upright down to a rocker low on the gearbox.
  pullRear: true,
  // The halo over the cockpit (compulsory since 2018); the 2021 floor trimmed ahead of the rear tyres.
  floorCut2021: true,
  halo: true,
};

// The 2021 livery after photographs of the car: matt dark blue, red and yellow (de.wikipedia: matt dark blue and yellow).
export const PAINT = { matteblue: "#1d2548", mattered: "#d3213d", matteyellow: "#f4bd1a", paintblack: "#141516" };
// The wheels were dark.
export const RIM = "#2b2d33";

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
