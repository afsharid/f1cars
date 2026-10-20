// Ferrari 061, the 1.6-litre 90° V6 turbo hybrid power unit of the 2016 Ferrari SF16-H, 3D. Sources in sources.md.
// Published: a 1.6-litre direct-injection turbocharged V6 limited to 15,000 rpm, with an MGU-K and an MGU-H (the
// rules). Ferrari did not publish where the turbocharger's halves sit; this model keeps them together behind the
// engine with the MGU-H between them, a conventional layout, and is representative. From 2016 the wastegate's gas
// leaves through its own pipes beside the tailpipe. Internal sizes and the parts' shapes were not published.
// Units: 10 mm, x forward (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6.mjs";

const V6 = buildV6({ turbo: "rear", wastegate: "separate", cover: "carbon", plenumMat: "carbon", pipe: "heat3", tail: 26 });

writeModel("ferrari-061", {
  parts: V6.parts,
  mats: { hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
