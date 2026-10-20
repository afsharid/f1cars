// Ferrari 062 EVO, the 1.6-litre 90° V6 turbo hybrid power unit of the 2018 Ferrari SF71H (and of the Haas VF-18 and
// the Sauber C37), 3D. Sources in sources.md. Published (Ferrari): a 90° V6 in cast aluminium, four valves a
// cylinder, 1,600 cc, 80 mm bore and 53 mm stroke, 15,000 rpm, a single turbocharger, direct injection at up to
// 500 bar, 100 kg/h; F1Technical adds one tailpipe on the centre line and two wastegate pipes. Ferrari did not
// publish where the turbo's halves, the MGU-H or the intercooler sit: the model shows the compressor and turbine
// together at the rear with the MGU-H between them, a common layout of the hybrid rules, and says so. Internal sizes
// and the parts' exact shapes are representative. What sets it apart from the other two power units of 2017-21 on
// this site: the turbo at the rear (the Mercedes M08 and the Honda RA621H split theirs), red cam covers and a flat-topped
// plenum. Units: 10 mm, x forward (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6-2017.mjs";

const V6 = buildV6({ turbo: "rear", wastegate: "separate", cover: "paintred", plenumMat: "carbon", plenum: "tall", pipe: "heat3" });

writeModel("ferrari-062evo", {
  parts: V6.parts,
  mats: { paintred: "#c4121c", hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
