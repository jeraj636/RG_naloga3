import { Scena } from "./Scena";
import { ustvariOpisovalca } from "./ScenaOpisovalec";
import { Upodabljalnik } from "./Upodabljalnik";
import { Upravljalec } from "./upravljalec";

const upodablajnik = await Upodabljalnik.Ustvari(
  "platno",
  "../wgsl/shader.wgsl",
);
await upodablajnik.preveriPrevajanje();
const pomembniPodatko = upodablajnik.dobiPomembnePodatke();
const scena = await Scena.NarediVseTakoDaBoLepoInPrav(
  await ustvariOpisovalca("../data/scene.json"),
  pomembniPodatko.gpuNaprava,
  pomembniPodatko.cevovod,
  pomembniPodatko.vzorcnik,
);

Upravljalec.init(scena);

function update() {
  requestAnimationFrame(() => {
    upodablajnik.upodobi(scena);
    update();
  });
}

update();
