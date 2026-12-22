// A 2026 car's 3D view, assembled: the drawing's parts that stay, the sculpted body, the wings and floor, what stands
// under the bodywork, and the engine, gearbox and steering wheel from their own detailed models, with the moves that take
// the car apart. Everything that sets one car apart is passed in.
import { place } from "./transform.mjs";
import { smoothPath } from "./model3d.mjs";
import { SCULPTED } from "./body2026.mjs";
import { inside } from "./inside2026.mjs";

// slug: the car's; load(slug): a built model's parts; engine: the power unit's slug; steering: where its wheel stands;
// parts: the drawing's; aero: { frontWing, rearWing, floorDetails }; wheel: the rims' face; mats: extra colours.
export function assemble2026({ slug, CAR, SHAPE, PIECES, STAGGER, GROUPS, SPRING, MATS, mats, parts: MESH, load: read, engine, steering, sculpt, aero, wheel, glow, logos }) {
  // Also only in 3D: the sidepods part far enough to show the coolers behind them, and before the engine does; each wheel comes further away than its corner, so the brake shows between them, and the fuel cell and
  // the energy store slide out of the tub's rear into the engine's bay once the engine is off.
  const WHEELS = { frontN: "wheelFN", frontF: "wheelFF", rearN: "wheelRN", rearF: "wheelRF" };
  const PIECES3D = { ...PIECES, cover: { move: [0, 0, 92] }, engine: { move: [0, 0, 63] }, podN: { move: [0, 112, 0] }, podF: { move: [0, -112, 0] }, ...Object.fromEntries(Object.entries(WHEELS).map(([corner, wheel]) => [wheel, { move: PIECES[corner].move.map((v) => v * 2.25) }])), cell: { move: [-47, 0, 0] }, store: { move: [-49, 0, 0] } };
  const STAGGER3D = ["cover", ...STAGGER.flatMap((id) => (WHEELS[id] ? [WHEELS[id], id] : id === "engine" ? [id, "store", "cell"] : [id]))];
  const withWheels = (ids) => ids.flatMap((id) => (WHEELS[id] ? [WHEELS[id], id] : [id]));
  const GROUPS3D = { ...GROUPS, front: withWheels(GROUPS.front), rear: withWheels(GROUPS.rear), bodywork: ["cover", ...GROUPS.bodywork], engine: ["cover", ...GROUPS.bodywork, ...GROUPS.engine, "store", "cell"], chassis: ["cover", ...withWheels(GROUPS.chassis), "store", "cell"] };
  // The systems' parts keep their own pages' explanations: their labels carry the system's slug (two systems may use the same id).
  const from = (id, parts) => parts.map((part) => (part.label ? { ...part, label: `${id}:${part.label}` } : part));

  // The detailed system models, read from their built files and placed in the car.
  function detailed() {
    const TAIL = { o: [CAR.tailX, 0, CAR.tailZ], a: [-1, 0, 0.04], u: [0, 1, 0], v: [0.04, 0, 1] };
    const load = (id) => from(id, read(id));
    return [
      // Power unit: the compressor's face against the tub's rear bulkhead, its sump plate on the floor. The energy
      // store and its control electronics sit inside the tub, under the fuel cell, and the short tailpipe stub is replaced by
      // the full pipe to its mouth under the rear wing (its exit 390-400 mm behind the rear axle, 2026 rules).
      ...place(load(engine).filter((part) => !/^(es|tail)\./.test(part.name)), { at: [CAR.tubRear, 0, 8], piece: "engine" }),
      ...place(load(engine).filter((part) => /^es\./.test(part.name)), { at: [CAR.tubRear + 1.4, 0, 8], piece: "store" }),
      // Gearbox: modelled in the car's own coordinates.
      ...place(load(`${slug}-gearbox`), { piece: "gearbox" }),
      // Steering wheel in the cockpit, its display turned to face the driver.
      ...place(load(`${slug}-steering`), { turn: 180, at: steering, piece: "chassis" }),
      // The single tailpipe, from the turbine's outlet over the gearbox to its mouth (it comes out with the gearbox).
      { kind: "tube", piece: "gearbox", mat: "steel", name: "gearbox.tailpipe3d", points: smoothPath([[-94, 0, 35], [-100, 0, 38], [-120, 0, 44], [-150, 0, 44], [-178, 0, CAR.tailZ + 1], [CAR.tailX, 0, CAR.tailZ]], 8), r: 3 },
      { kind: "ring", piece: "gearbox", mat: "ti", name: "gearbox.tailmouth3d", F: TAIL, points: [[3.02, 0], [3.2, 0], [3.5, 3], [3.4, 3.15], [3.25, 3], [2.9, 0]] },
      { kind: "lathe", piece: "gearbox", mat: "void", name: "gearbox.tailmouth3d", F: TAIL, profile: [[0.05, 2.95], [0.12, 2.95]] },
    ];
  }

  return {
    unit: "10 mm",
    // In 3D the nose rockers sit under the bodywork (the pushrods disappear into it) and the pick-up brackets are carbon.
    // The wings, floor and diffuser come from the detailed aero module, and the engine, gearbox and steering
    // wheel from their own detailed models (the same parts their pages show), placed where they sit in the car.
    parts: [
      ...detailed(),
      ...MESH.filter((part) => !SCULPTED.test(part.name) && !/^chassis\.(tub|scuttle|bulkhead|nose|nosefront|nosetip)lo$/.test(part.name) && !/^(chassis\.rocker|frontWing\..*|rearWing\..*|chassis\.(floor|floor-rear|plank|diffuser|tunnel|fence)|engine\..*|gearbox\.(case|crash|light|damper|rocker|deck|tailpipe|tailtip|tailbracket|tailflange|tailpost|tailpost2|tailhanger))$/.test(part.name)).map((part) => (/\.bracket$/.test(part.name) ? { ...part, mat: "carbon2" } : /\.tyre$/.test(part.name) ? { ...part, slick: true, bore: CAR.rimR - 0.8 } : /\.rim$/.test(part.name) ? { ...part, wheel } : part)).map((part) => (/^(front|rear)[NF]\.(tyre|rim)$/.test(part.name) ? { ...part, piece: WHEELS[part.piece] } : part)),
      ...sculpt(CAR).filter((part) => !/^sculpt\.(fw|rw|steering)/.test(part.name)),
      ...from(`${slug}-frontwing`, aero.frontWing(CAR).parts),
      ...from(`${slug}-rearwing`, aero.rearWing(CAR).parts),
      ...from(`${slug}-floor`, aero.floorDetails(CAR).parts),
      ...inside(CAR, SHAPE).parts,
    ],
    merge: true, glow, scale3d: {}, mats: { ...MATS, ...mats }, pieces: PIECES3D, groups: GROUPS3D, stagger: STAGGER3D, spring: SPRING, car: CAR,
    logos };
}
