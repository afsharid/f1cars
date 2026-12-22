// The RB7's truth: the few published figures, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // Red Bull published no length, width, height, wheelbase or tracks. The model's are measured on a side
  // photograph against the wheels' 660 mm diameter (the 2011 Malaysian Grand Prix, in the gallery): a wheelbase
  // of about 3,380 mm (a few centimetres longer than the RB6's, to make room for KERS), about 990 mm ahead of the
  // front axle and 500 mm behind the rear one, so about 4,870 mm in all. Its width is the 1,800 mm front wing.
  length: 487,
  width: 180,
  height: 95,
  frontAxle: 183,
  rearAxle: -155,
  // Tracks not published: estimated from photographs.
  frontY: 73,
  rearY: 70,
  // Pirelli P Zero slicks on OZ 13 in wheels; sizes not published here, so the 2009 sizes are kept (estimated).
  tyreR: 33,
  rimR: 17,
  frontW: 27,
  rearW: 32.5,
  slick: true,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; then the RB7's high nose, almost level to its tip.
  noseRoot: 198,
  noseTip: 282,
  // Lower front wishbones on a keel under the high nose (representative).
  keelY: 9,
  keelZ: 14,
  podFront: 48,
  podRear: -48,
  engineRear: -98,
  gearboxHalf: 12,
  // 2011 rules: the diffuser at most 125 mm above the reference plane (cut from 175 mm), double diffusers banned.
  diffuserTop: 16.5,
  frontSpan: 88.8,
  rearSpan: 36.1,
  rearWingBack: 10,
  rearWingTop: 99,
  // The exhaust-blown diffuser: each tailpipe runs low along the floor and ends level with the rear tyre, so the
  // gas blows the diffuser's flank (fr.wikipedia).
  blownExhaust: true,
  // Pull rods at the rear (en.wikipedia): the rod runs from the top of the upright down to a rocker low on the gearbox.
  pullRear: true,
};

// The 2011 livery after photographs of the car: dark blue, a yellow nose tip and airbox, red accents. The drawing's blue is
// flat; the 3D view's (paintnavy) is glossy, as the photographs show it.
export const PAINT = { mattenavy: "#1d2442", paintyellow: "#f2c40c", paintred: "#d4122a", paintblack: "#151618", tcam: "#e8371f", paintnavy: "#141b45" };
// The OZ wheels were bare metal.
export const RIM = null;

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
