// The BGP 001's truth: published sizes, the estimated ones, and how its assemblies come apart.
// Units: 1 = 10 mm. Sources in sources.md.
import { prefixStates, springStates, uniformStates, reversalsOf } from "../../kit/kit/audit.mjs";

export const CAR = {
  // Length, width and height were not published. The model's length comes from the published wheelbase and
  // the overhangs measured on a side photograph against the wheels (the 2009 German Grand Prix, in the gallery):
  // about 1,180 mm ahead of the front axle and 500 mm behind the rear one, so about 4,860 mm from the front
  // wing's leading edge to the rear wing's trailing edge. Its width is the 2009 front wing's 1,800 mm.
  length: 486,
  width: 180,
  height: 95,
  // Published (de.wikipedia): wheelbase 3,180 mm, tracks 1,470 mm front and 1,405 mm rear.
  frontAxle: 163,
  rearAxle: -155,
  frontY: 73.5,
  rearY: 70.25,
  // Bridgestone slicks (2009: no grooves), 270/55 R13 front and 325/45 R13 rear (de.wikipedia): 13 in rims,
  // a 660 mm tyre diameter.
  tyreR: 33,
  rimR: 17,
  frontW: 27,
  rearW: 32.5,
  slick: true,
  floorZ: 6,
  tubZ: 6,
  tubRear: -40,
  // The bulkhead runs 15 past the front axle; then a high nose, broad and flat on top, to the front wing.
  noseRoot: 178,
  noseTip: 281,
  // Lower front wishbones on a keel under the bulkhead (representative).
  keelY: 9,
  keelZ: 14,
  podFront: 48,
  podRear: -48,
  // A 2.4-litre V8 is shorter than the V10s it replaced; the seven-speed gearbox starts here.
  engineRear: -98,
  gearboxHalf: 12,
  // 2009 rules (de.wikipedia): the diffuser behind the rear axle, at most 175 mm above the reference plane
  // (the floor's underside, z = 4).
  diffuserTop: 21.5,
  // The BGP 001's double diffuser: a second, shorter deck over the main one, through the crash structure.
  deckTop: 31,
  // 2009 rules: the front wing 1,800 mm wide (half span 90 with its endplates), the rear wing 750 mm wide and
  // 950 mm high (de.wikipedia).
  frontSpan: 88.8,
  rearSpan: 36.1,
  // The rear wing stands further back than on the 2005-08 cars: its trailing edge 500 mm behind the rear axle.
  rearWingBack: 10,
  rearWingTop: 99,
};

// The 2009 livery after photographs of the car: white, a fluorescent yellow-green stripe edged in black.
export const PAINT = { paintwhite: "#eceeec", paintfluo: "#c4ec1a", paintblack: "#151618" };
// The wheels were painted the stripe's colour (3D view only; the drawing keeps bare rims).
export const RIM = "#c4ec1a";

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
