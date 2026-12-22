// A 2004-08 car's 3D view, assembled: the drawing's parts that stay, the sculpted body, the wings and floor, what stands
// under the bodywork, and the engine, gearbox and steering wheel from their own detailed models, with the moves that take
// the car apart. Everything that sets one car apart is passed in.
import { place } from "./transform.mjs";
import { SCULPTED } from "./body2004.mjs";
import { inside2004 } from "./inside2004.mjs";

// slug: the car's; load(slug): a built model's parts; engine: { slug, skip: the parts the bodywork replaces, lift };
// steering: where its wheel stands; parts: the drawing's; aero: { frontWing, rearWing, floorDetails }; wheel: the rims' face; wheel.rear: what differs at the rear.
export function assemble2004({ slug, CAR, SHAPE, PIECES, STAGGER, GROUPS, SPRING, MATS, parts: MESH, load: read, engine, steering, sculpt, aero, wheel, logos }) {
  // Only in 3D: the engine cover lifts off, each wheel comes further away than its corner so that the brake shows between
  // them, and the fuel cell slides out of the tub's rear into the engine's bay once the engine is off.
  const { rear, ...face } = wheel;
  const WHEELS = { frontN: "wheelFN", frontF: "wheelFF", rearN: "wheelRN", rearF: "wheelRF" };
  const pieces = { ...PIECES, cover: { move: [0, 0, 92] }, engine: { move: [0, 0, 63] }, podN: { move: [0, 100, 0] }, podF: { move: [0, -100, 0] }, ...Object.fromEntries(Object.entries(WHEELS).map(([corner, id]) => [id, { move: PIECES[corner].move.map((v) => v * 2) }])), cell: { move: [-47, 0, 0] } };
  const withWheels = (ids) => ids.flatMap((id) => (WHEELS[id] ? [WHEELS[id], id] : [id]));
  const stagger = ["cover", ...withWheels(STAGGER).flatMap((id) => (id === "engine" ? [id, "cell"] : [id]))];
  const groups = { ...GROUPS, front: withWheels(GROUPS.front), rear: withWheels(GROUPS.rear), bodywork: ["cover", ...GROUPS.bodywork], engine: ["cover", ...GROUPS.bodywork, ...GROUPS.engine, "cell"], chassis: ["cover", ...withWheels(GROUPS.chassis), "cell"] };
  // The systems' parts keep their own pages' explanations: their labels carry the system's slug (two systems may use the same id).
  const from = (id, parts) => parts.map((part) => (part.label ? { ...part, label: `${id}:${part.label}` } : part));
  const load = (id) => from(id, read(id));
  return {
    unit: "10 mm",
    parts: [
      // The engine's front face against the tub's rear bulkhead, its sump plate on the floor.
      ...place(load(engine.slug).filter((part) => !engine.skip?.test(part.name)), { at: [CAR.tubRear, 0, engine.lift ?? 8], piece: "engine" }),
      // The gearbox is modelled in the car's own coordinates; the steering wheel's display is turned to face the driver.
      ...place(load(`${slug}-gearbox`), { piece: "gearbox" }),
      ...place(load(`${slug}-steering`), { turn: 180, at: steering, piece: "chassis" }),
      ...MESH.filter((part) => !SCULPTED.test(part.name))
        .map((part) => (/\.tyre$/.test(part.name) ? { ...part, bore: CAR.rimR - 0.4 } : /\.rim$/.test(part.name) ? { ...part, wheel: part.name.startsWith("rear") ? { ...face, ...rear } : face } : part))
        // A dished rear wheel carries its nut in with its hub.
        .map((part) => (rear?.deep && /^rear[NF]\.nut(cap)?$/.test(part.name) ? { ...part, profile: part.profile.map(([at, r]) => [at - rear.deep, r]) } : part))
        .map((part) => (/^(front|rear)[NF]\.(tyre|rim)$/.test(part.name) ? { ...part, piece: WHEELS[part.piece] } : part)),
      ...sculpt(CAR).map((part) => (part.label && !part.label.includes(":") ? { ...part, label: `${slug}-sidepods:${part.label}` } : part)),
      ...from(`${slug}-frontwing`, aero.frontWing(CAR).parts),
      ...from(`${slug}-rearwing`, aero.rearWing(CAR).parts),
      ...from(`${slug}-floor`, aero.floorDetails(CAR).parts),
      ...inside2004(CAR, SHAPE).parts,
    ],
    merge: true, scale3d: {}, mats: MATS, pieces, groups, stagger, spring: SPRING, car: CAR, logos,
  };
}
