import { Kamera } from "./Kamrea";
import { Luci, Luc, TipLuci } from "./Luc";
import { Material } from "./Material";
import { Objekt3D } from "./Objekt3D";
import { ScenaOpisovalec } from "./ScenaOpisovalec";
import { OBJBralnik } from "./ObjBralnik";
import { mat4 } from "gl-matrix";
class ScenskiObjekt {
  public objekt: Objekt3D;
  public material: number;
  public stars: number;
  public id: number;
  public constructor(
    objekt: Objekt3D,
    material: number,
    stars: number,
    id: number,
  ) {
    this.objekt = objekt;
    this.material = material;
    this.stars = stars;
    this.id = id;
  }
  public ustvariGlobalnoMateiko(scena: Scena): mat4 {
    const globalnaMatrika = mat4.create();
    let i: ScenskiObjekt = this;
    while (i) {
      mat4.multiply(
        globalnaMatrika,
        i.objekt.izracunajMatrikoModela(),
        globalnaMatrika,
      );
      if (i.stars === -1) {
        break;
      }
      i =
        scena.dobiObjekt(i.stars) ??
        (() => {
          throw new Error("NI objeta");
        })();
    }
    return globalnaMatrika;
  }
}
export class Scena {
  public luci: Luci;
  public kamera: Kamera;
  public objekti: Array<ScenskiObjekt>;
  public materiali: Array<Material>;

  constructor(
    luci: Luci,
    kamera: Kamera,
    objekti: Array<ScenskiObjekt>,
    materiali: Array<Material>,
  ) {
    this.luci = luci;
    this.kamera = kamera;
    this.objekti = objekti;
    this.materiali = materiali;
  }
  public dobiObjekt(i: number): ScenskiObjekt | null {
    for (const o of this.objekti) {
      if (o.id === i) return o;
    }
    return null;
  }
  public static async NarediVseTakoDaBoLepoInPrav(
    opisovalec: ScenaOpisovalec,
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
    vzorcnik: GPUSampler,
  ) {
    const luciVSceni = [] as Array<Luc>;
    for (const lucka of opisovalec.lights) {
      luciVSceni.push(
        new Luc(
          lucka.source,
          lucka.color,
          lucka.intensity,
          lucka.type === "point" ? TipLuci.TOCKASTI : TipLuci.ODDALJEN,
        ),
      );
    }
    const luci = new Luci(
      luciVSceni,
      gpuNaprava,
      cevovod,
      opisovalec.ambient,
      opisovalec.zupanovKoeficient ?? 0,
    );

    const kamera = new Kamera(
      gpuNaprava,
      cevovod,
      opisovalec.camera.fov,
      opisovalec.camera.near,
      opisovalec.camera.far,
      opisovalec.camera.position,
      opisovalec.camera.target,
      16 / 9,
    );

    const materiali: Array<Material> = await Promise.all(
      opisovalec.materials.map((material) =>
        Material.ustvari(
          material.diffuseMap,
          material.specularMap,
          material.diffuse,
          material.specular,
          material.shininess,
          gpuNaprava,
          cevovod,
          vzorcnik,
        ),
      ),
    );

    const objekti: Array<ScenskiObjekt> = await Promise.all(
      opisovalec.scene.map(async (objektek) => {
        const prebrano = await OBJBralnik.precitaj(
          opisovalec.models[objektek.model],
        );

        const objekt = new Objekt3D(
          gpuNaprava,
          cevovod,
          vzorcnik,
          prebrano.indeksi,
          prebrano.tocke,
          objektek.rotation,
          objektek.translation,
          objektek.scale,
        );
        return new ScenskiObjekt(
          objekt,
          objektek.material,
          objektek.parent ?? -1,
          objektek.model,
        );
      }),
    );
    return new Scena(luci, kamera, objekti, materiali);
  }
}
