// Ferrari 066/7, the 1.6-litre 90° V6 turbo hybrid power unit of the 2022 Ferrari F1-75 (and of the Haas VF-22 and
// the Alfa Romeo C42), 3D. Sources in sources.md. The first of the "Superfast" family of the Italian press (it.wikipedia),
// built for the 2022 rules' E10 fuel and frozen from March 2022 to the end of 2025. Published: a 90° V6 of 1,600 cc
// with an 80 mm bore, 15,000 rpm, one turbocharger, an MGU-H turning at up to 125,000 rpm and a 120 kW MGU-K (the
// rules). Ferrari did not publish its layout; the trade press notes that Ferrari alone kept the compressor and turbine
// together, so the model shows both at the rear of the vee with the MGU-H between them, and says so. Internal sizes
// and the parts' exact shapes are representative. What sets it apart from the other two power units of 2022-24 on
// this site: the turbo at the rear (the Honda RBPTH001 and the Mercedes M15 split theirs), red cam covers and a wide,
// flat-lidded carbon plenum. Units: 10 mm, x forward (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6-2022.mjs";

const V6 = buildV6({ turbo: "rear", wastegate: "separate", cover: "paintred", plenumMat: "carbon", plenum: "flat", pipe: "heat3" });

writeModel("ferrari-066-7", {
  parts: V6.parts,
  mats: { paintred: "#c80b1c", hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
