import { vec3 } from "gl-matrix";
import { Scena } from "./Scena";

export class Upravljalec {
  private static ar: HTMLInputElement;
  private static ag: HTMLInputElement;
  private static ab: HTMLInputElement;
  private static zupanovKoeficient: HTMLInputElement;
  private static Cfov: HTMLInputElement;
  private static Cnear: HTMLInputElement;
  private static Cfar: HTMLInputElement;
  private static Cx: HTMLInputElement;
  private static Cy: HTMLInputElement;
  private static Cz: HTMLInputElement;
  private static Ctx: HTMLInputElement;
  private static Cty: HTMLInputElement;
  private static Ctz: HTMLInputElement;
  private static scena: Scena;
  public static init(scena: Scena) {
    this.scena = scena;
    this.ar = this.dobiEL("aR");
    this.ag = this.dobiEL("aG");
    this.ab = this.dobiEL("aB");
    this.zupanovKoeficient = this.dobiEL("zk");
    this.Cfov = this.dobiEL("Cfov");
    this.Cnear = this.dobiEL("Cblizu");
    this.Cfar = this.dobiEL("Cdalec");
    this.Cx = this.dobiEL("Cx");
    this.Cy = this.dobiEL("Cy");
    this.Cz = this.dobiEL("Cz");
    this.Ctx = this.dobiEL("Ctx");
    this.Cty = this.dobiEL("Cty");
    this.Ctz = this.dobiEL("Ctz");

    this.ar.value = (scena.luci.dobiAmbient()[0] * 100).toString();
    this.ag.value = (scena.luci.dobiAmbient()[1] * 100).toString();
    this.ab.value = (scena.luci.dobiAmbient()[2] * 100).toString();
    this.zupanovKoeficient.value = (
      scena.luci.dobiZupanovKoeficient() * 100
    ).toString();

    this.Cfov.value = scena.kamera.dobifov().toString();
    this.Cnear.value = scena.kamera.dobiBlizu().toString();
    this.Cfar.value = scena.kamera.dobiDalec().toString();
    this.Cx.value = scena.kamera.dobiPozicijo()[0].toString();
    this.Cy.value = scena.kamera.dobiPozicijo()[1].toString();
    this.Cz.value = scena.kamera.dobiPozicijo()[2].toString();
    this.Ctx.value = scena.kamera.dobiTarco()[0].toString();
    this.Cty.value = scena.kamera.dobiTarco()[1].toString();
    this.Ctz.value = scena.kamera.dobiTarco()[2].toString();

    this.zupanovKoeficient.oninput = () => {
      const vr = Number(this.zupanovKoeficient.value) / 100;
      this.scena.luci.nastaviZupanovKoeficient(vr);
    };
    this.ar.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.ar.value) / 100,
        Number(this.ag.value) / 100,
        Number(this.ab.value) / 100,
      );
      this.scena.luci.nastaviAmbient(vr);
    };
    this.ag.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.ar.value) / 100,
        Number(this.ag.value) / 100,
        Number(this.ab.value) / 100,
      );
      this.scena.luci.nastaviAmbient(vr);
    };
    this.ab.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.ar.value) / 100,
        Number(this.ag.value) / 100,
        Number(this.ab.value) / 100,
      );
      this.scena.luci.nastaviAmbient(vr);
    };

    this.Cfov.oninput = () => {
      const vr = Number(this.Cfov.value);

      this.scena.kamera.setFov(vr);
    };
    this.Cnear.oninput = () => {
      const vr = Number(this.Cnear.value);

      this.scena.kamera.setNear(vr);
    };
    this.Cfar.oninput = () => {
      const vr = Number(this.Cfar.value);

      this.scena.kamera.setFar(vr);
    };
    this.Cx.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.Cx.value),
        Number(this.Cy.value),
        Number(this.Cz.value),
      );
      this.scena.kamera.setPozicija(vr);
    };
    this.Cy.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.Cx.value),
        Number(this.Cy.value),
        Number(this.Cz.value),
      );
      this.scena.kamera.setPozicija(vr);
    };
    this.Cz.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.Cx.value),
        Number(this.Cy.value),
        Number(this.Cz.value),
      );
      this.scena.kamera.setPozicija(vr);
    };

    this.Ctx.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.Ctx.value),
        Number(this.Cty.value),
        Number(this.Ctz.value),
      );
      this.scena.kamera.setTarca(vr);
    };
    this.Cty.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.Ctx.value),
        Number(this.Cty.value),
        Number(this.Ctz.value),
      );
      this.scena.kamera.setTarca(vr);
    };
    this.Ctz.oninput = () => {
      const vr = vec3.fromValues(
        Number(this.Ctx.value),
        Number(this.Cty.value),
        Number(this.Ctz.value),
      );
      this.scena.kamera.setTarca(vr);
    };
  }
  private static dobiEL(id: string) {
    return (
      (document.getElementById(id) as HTMLInputElement) ??
      (() => {
        throw new Error("N");
      })()
    );
  }
}
