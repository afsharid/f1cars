// The MP4-23's truth: published sizes, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // Published (Wikipedia): 4,630 mm long, 1,800 mm wide, 950 mm tall.
  length: 463,
  width: 180,
  height: 95,
  // Published: wheelbase 3,100 mm. The tracks were not published: representative, as on the site's Ferraris.
  frontAxle: 155,
  rearAxle: -155,
  frontY: 73.5,
  rearY: 70.25,
  // 13 in Enkei rims (Wikipedia); 660 mm tyre diameter (period maximum). Tyre widths not published: representative.
  tyreR: 33,
  rimR: 17,
  frontW: 32,
  rearW: 38,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; then a long, high nose over the raised front wing to the wing's
  // leading edge, so the car is 4,630 mm from wing to wing.
  noseRoot: 170,
  noseTip: 270.5,
  podFront: 48,
  podRear: -48,
  // The Mercedes V8's length was not published: estimated as the site's other 2.4 V8, its rear face at x = -98.
  engineRear: -98,
  gearboxHalf: 12,
  // 2005 rules, unchanged for 2006: the diffuser at most 125 mm above the reference plane (the floor's underside, z = 4).
  diffuserTop: 16.5,
  // 2005 rules: the rear wing 150 mm further forward than in 2004.
  rearWingShift: 15,
};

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

// The 3D view's own paint: the livery's chrome silver and red-orange.
export const PAINT = { silver: "#b9bfc5", orange: "#ec3a22" };
