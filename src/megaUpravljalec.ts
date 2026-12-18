import GUI from "lil-gui";
import { Scena } from "./Scena";
import { vec3 } from "gl-matrix";
export class MegaUpravljalec {
  private static gui: GUI;
  private static grupaAlNeki: {
    zupanovKoeficient: number;
    ambient: number;
    kX: number;
    kY: number;
    kZ: number;
    blizu: number;
    dalc: number;
    ktX: number;
    ktY: number;
    ktZ: number;
    fow: number;
  };
  public static init(scenca: Scena) {
    MegaUpravljalec.grupaAlNeki = {
      zupanovKoeficient: scenca.luci.dobiZupanovKoeficient(),
      ambient: scenca.luci.dobiAmbient()[0],
      kX: scenca.kamera.dobiPozicijo()[0],
      kY: scenca.kamera.dobiPozicijo()[1],
      kZ: scenca.kamera.dobiPozicijo()[2],
      blizu: scenca.kamera.dobiBlizu(),
      dalc: scenca.kamera.dobiDalec(),
      ktX: scenca.kamera.dobiTarco()[0],
      ktY: scenca.kamera.dobiTarco()[1],
      ktZ: scenca.kamera.dobiTarco()[2],
      fow: scenca.kamera.dobifov(),
    };

    MegaUpravljalec.gui = new GUI();

    const luci = MegaUpravljalec.gui.addFolder("Osvetlitev");
    luci
      .add(MegaUpravljalec.grupaAlNeki, "zupanovKoeficient", 0, 1, 0.1)
      .name("Županov koeficient");
    luci
      .add(MegaUpravljalec.grupaAlNeki, "ambient", 0, 1, 0.1)
      .name("Ambientna osvetlitev");
    const kamera = MegaUpravljalec.gui.addFolder("Kamera");
    kamera
      .add(MegaUpravljalec.grupaAlNeki, "fow", 1, 179, 0.1)
      .name("Zorni kot");
    const Kpos = kamera.addFolder("Pozicija");
    Kpos.add(MegaUpravljalec.grupaAlNeki, "kX").name("X");
    Kpos.add(MegaUpravljalec.grupaAlNeki, "kY").name("Y");
    Kpos.add(MegaUpravljalec.grupaAlNeki, "kZ").name("Z");
    const ravnene = kamera.addFolder("Globina");
    ravnene
      .add(MegaUpravljalec.grupaAlNeki, "blizu", 0.1, undefined, 0.1)
      .name("Bližnja ravnina");
    ravnene
      .add(MegaUpravljalec.grupaAlNeki, "dalc", undefined, 1000, 0.1)
      .name("Oddaljena ravnina");
    const Ktar = kamera.addFolder("Tarča");
    Ktar.add(MegaUpravljalec.grupaAlNeki, "ktX").name("X");
    Ktar.add(MegaUpravljalec.grupaAlNeki, "ktY").name("Y");
    Ktar.add(MegaUpravljalec.grupaAlNeki, "ktZ").name("Z");
    MegaUpravljalec.gui.onChange((event) => {
      switch (event.property) {
        case "zupanovKoeficient": {
          scenca.luci.nastaviZupanovKoeficient(event.value);
          break;
        }
        case "ambient": {
          scenca.luci.nastaviAmbient(
            vec3.fromValues(
              MegaUpravljalec.grupaAlNeki.ambient,
              MegaUpravljalec.grupaAlNeki.ambient,
              MegaUpravljalec.grupaAlNeki.ambient,
            ),
          );
          break;
        }
        case "fow": {
          scenca.kamera.setFov(event.value);
          break;
        }
        case "kX": {
          scenca.kamera.setPozicija(
            vec3.fromValues(
              event.value,
              MegaUpravljalec.grupaAlNeki.kY,
              MegaUpravljalec.grupaAlNeki.kZ,
            ),
          );
          break;
        }
        case "kY": {
          scenca.kamera.setPozicija(
            vec3.fromValues(
              MegaUpravljalec.grupaAlNeki.kX,
              event.value,
              MegaUpravljalec.grupaAlNeki.kZ,
            ),
          );
          break;
        }
        case "kZ": {
          scenca.kamera.setPozicija(
            vec3.fromValues(
              MegaUpravljalec.grupaAlNeki.kX,
              MegaUpravljalec.grupaAlNeki.kY,
              event.value,
            ),
          );
          break;
        }
        case "blizu": {
          scenca.kamera.setNear(event.value);
          break;
        }
        case "dalc": {
          scenca.kamera.setFar(event.value);
          break;
        }
        case "ktX": {
          scenca.kamera.setTarca(
            vec3.fromValues(
              event.value,
              MegaUpravljalec.grupaAlNeki.ktY,
              MegaUpravljalec.grupaAlNeki.ktZ,
            ),
          );
          break;
        }
        case "ktY": {
          scenca.kamera.setTarca(
            vec3.fromValues(
              MegaUpravljalec.grupaAlNeki.ktX,
              event.value,
              MegaUpravljalec.grupaAlNeki.ktZ,
            ),
          );
          break;
        }
        case "ktZ": {
          scenca.kamera.setTarca(
            vec3.fromValues(
              MegaUpravljalec.grupaAlNeki.ktX,
              MegaUpravljalec.grupaAlNeki.ktY,
              event.value,
            ),
          );
          break;
        }
        default: {
          console.log(event.property);
        }
      }
    });
  }
}
