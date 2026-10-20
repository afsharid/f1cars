// Honda RA621H, the 1.6-litre 90° V6 turbo hybrid power unit of the 2021 Red Bull Racing RB16B and Honda's last,
// 3D. Sources in sources.md. Honda brought forward for 2021 the "new framework" it had planned for 2022: the intake
// and exhaust camshafts closer together and a narrower valve angle, so a more compact cylinder head; a block machined
// from billet aluminium instead of cast, smaller and lighter; a new charge-air-cooler bypass; a new energy store
// from the Belgian Grand Prix. Like every Honda since the RA617H (2017) it splits the turbo: the compressor at the
// front of the engine, the turbine at the rear, the MGU-H in the vee. The model is shorter and lower than this site's
// other V6s to show that compactness (Honda published no dimensions: representative); its look follows the RA621H
// on show at the Honda Collection Hall (Liauzh and Tokumeigakarinoaoshima, Wikimedia Commons, CC BY-SA 4.0): a domed
// carbon plenum, foil-wrapped exhausts and purple caps over the coils. What sets it apart from the other two power
// units of 2017-21 here: the lowest heads and the shortest block, a domed plenum, the foil wrap and the purple caps.
// Units: 10 mm, x forward (the front face is x = 0), y across, z up.
import { writeModel } from "../../scripts/lib/model3d.mjs";
import { buildV6 } from "../../scripts/lib/v6-2017.mjs";

const V6 = buildV6({ turbo: "split", wastegate: "separate", cover: "alu", plenumMat: "carbon", plenum: "round", L: 31, H1: 24.5, coil: "anod_purple", wrap: "foil", pipe: "heat3" });

writeModel("honda-ra621h", {
  parts: V6.parts,
  mats: { anod_purple: "#7a2bd0", hv: "#f07818", heat3: "#a36f45", heat4: "#bb8e4f", heat5: "#c9a866" },
  pieces: V6.pieces,
  groups: V6.groups,
  stagger: V6.stagger,
  stage: { auto: true, az: 40, el: 26, zoom: 2.1 },
});
