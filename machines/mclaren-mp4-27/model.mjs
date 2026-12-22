// The MP4-27's truth: the published figures, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // McLaren published no length, width, height, wheelbase or tracks. The model's are measured on a side
  // photograph against the wheels' 660 mm diameter (the 2012 Canadian Grand Prix, in the gallery): a wheelbase of
  // about 3,360 mm, about 1,180 mm ahead of the front axle and 500 mm behind the rear one, so about 5,040 mm in
  // all. Its width is the 1,800 mm front wing.
  length: 504,
  width: 180,
  height: 95,
  frontAxle: 181,
  rearAxle: -155,
  // Tracks not published: estimated from photographs.
  frontY: 73,
  rearY: 70,
  // Pirelli P Zero slicks on Enkei 13 in wheels; sizes not published here, so the 2009 sizes are kept (estimated).
  tyreR: 33,
  rimR: 17,
  frontW: 27,
  rearW: 32.5,
  slick: true,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; then the MP4-27's nose, falling in one smooth line to its tip:
  // McLaren lowered the whole chassis, so the 2012 nose-height rule needed no step (it.wikipedia).
  noseRoot: 196,
  noseTip: 299,
  keelY: 9,
  keelZ: 14,
  podFront: 48,
  podRear: -48,
  engineRear: -98,
  gearboxHalf: 12,
  // 2011-12 rules: the diffuser at most 125 mm above the reference plane, no second deck.
  diffuserTop: 16.5,
  frontSpan: 88.8,
  rearSpan: 36.1,
  rearWingBack: 10,
  rearWingTop: 99,
  // 2012 rules: the tailpipes must leave high, away from the diffuser; McLaren's end on the sidepods' tops.
  rampExhaust: true,
  // Pull rods at the rear (en.wikipedia).
  pullRear: true,
};

// The 2012 livery after photographs of the car: chrome silver, Vodafone's "rocket red", black. The drawing's silver is a
// lacquered metal; the 3D view's (silver) mirrors its surroundings, as the photographs show it.
export const PAINT = { metalsilver: "#b8bdc4", silver: "#b9bfc5", paintred: "#e8201c", paintblack: "#151618", paintsilver: "#c4c8cd", tcam: "#e8371f" };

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
  engine: ["engine"],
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
