// Mercedes-AMG F1 M08 EQ Power+, the 1.6-litre 90° V6 turbo hybrid power unit of the 2017 Mercedes-AMG F1 W08
// EQ Power+, 3D. Sources in sources.md. Published (Mercedes): 90° V6, 24 valves, 15,000 rpm, 100 kg/h above
// 10,500 rpm, 500 bar injection, a single-stage compressor and turbine on one shaft (125,000 rpm), 145 kg at least.
// Its mark is the split turbocharger it kept from 2014: the compressor at the front of the engine, the turbine at
// the rear, joined by a shaft through the vee with the MGU-H on it. By 2017 the wastegate's gas left through two
// small pipes of its own, over the tailpipe. Internal sizes and the parts' exact shapes were not published:
// representative. What sets it apart from the other two power units of 2017-21 here: the split turbo (the Ferrari
// 062 EVO is shown with both halves at the rear), a tall flat-topped carbon plenum, and the two wastegate pipes.
// Units: 10 mm, x forward (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6-2017.mjs";

const V6 = buildV6({ turbo: "split", wastegate: "separate", cover: "carbon", plenumMat: "carbon", plenum: "tall", pipe: "heat3" });

writeModel("mercedes-m08", {
  parts: V6.parts,
  mats: { hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
