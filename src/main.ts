import { MegaUpravljalec } from "./megaUpravljalec";
import { Scena } from "./Scena";
import { ustvariOpisovalca } from "./ScenaOpisovalec";
import { Upodabljalnik } from "./Upodabljalnik";

const upodablajnik = await Upodabljalnik.Ustvari(
  "platno",
  "../wgsl/shader.wgsl",
);
const pomembniPodatko = upodablajnik.dobiPomembnePodatke();
const scena = await Scena.NarediVseTakoDaBoLepoInPrav(
  await ustvariOpisovalca("../data/scene.json"),
  pomembniPodatko.gpuNaprava,
  pomembniPodatko.cevovod,
  pomembniPodatko.vzorcnik,
);

MegaUpravljalec.init(scena);
function update() {
  upodablajnik.upodobi(scena);
  requestAnimationFrame(update);
}
requestAnimationFrame(update);
