import { vec3 } from "gl-matrix";
import { ustvariBuffer } from "./buffer";
export enum TipLuci {
  TOCKASTI,
  ODDALJEN,
}
export class Luc {
  private readonly pozicija: vec3;
  private readonly barva: vec3;
  private readonly moc: number;
  private readonly tip: TipLuci;
  constructor(pozicija: vec3, barva: vec3, moc: number, tip: TipLuci) {
    this.pozicija = pozicija;
    this.barva = barva;
    this.moc = moc;
    this.tip = tip;
  }
  public dobiPodatke() {
    const podatki = new Float32Array(8);

    podatki[0] = this.pozicija[0];
    podatki[1] = this.pozicija[1];
    podatki[2] = this.pozicija[2];
    podatki[3] = this.tip === TipLuci.ODDALJEN ? 0.0 : 1.0;

    podatki[4] = this.barva[0];
    podatki[5] = this.barva[1];
    podatki[6] = this.barva[2];
    podatki[7] = this.moc;

    return podatki;
  }
}

export class Luci {
  private bufferji: {
    luci: GPUBuffer;
    splosno: GPUBuffer;
  };
  private zupanovKoeficient: number;
  private ambient: vec3;
  private readonly gpuNaprava: GPUDevice;
  private readonly skupinaPovezav: GPUBindGroup;
  private readonly lucke: Array<Luc>;
  constructor(
    luci: Array<Luc>,
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
    ambient: vec3,
    zupanovKoeficient: number,
  ) {
    this.lucke = luci;
    this.zupanovKoeficient = zupanovKoeficient;
    this.ambient = ambient;
    this.gpuNaprava = gpuNaprava;
    this.bufferji = this.ustvariBufferje(gpuNaprava);
    this.skupinaPovezav = this.ustvariSkupinoPovezav(gpuNaprava, cevovod);
  }
  public dobiAmbient() {
    return this.ambient;
  }
  public dobiZupanovKoeficient() {
    return this.zupanovKoeficient;
  }
  public nastaviZupanovKoeficient(vr: number) {
    this.zupanovKoeficient = vr;
    this.posodobiSplosniBuffer();
  }
  public nastaviAmbient(vr: vec3) {
    this.ambient = vr;
    this.posodobiSplosniBuffer();
  }
  private ustvariBufferje(gpuNaprava: GPUDevice): {
    luci: GPUBuffer;
    splosno: GPUBuffer;
  } {
    return {
      splosno: ustvariBuffer(
        gpuNaprava,
        this.narediSplosnePodatke(),
        GPUBufferUsage.UNIFORM,
      ),
      luci: ustvariBuffer(
        gpuNaprava,
        this.dobiPodatkeLuci(),
        GPUBufferUsage.STORAGE,
      ),
    };
  }

  private dobiPodatkeLuci() {
    const podatki = new Float32Array(8 * this.lucke.length);
    for (let i = 0; i < this.lucke.length; i++)
      podatki.set(this.lucke[i].dobiPodatke(), i * 8);
    return podatki;
  }
  private narediSplosnePodatke() {
    const podatki = new Float32Array(8);
    podatki[0] = this.ambient[0];
    podatki[1] = this.ambient[1];
    podatki[2] = this.ambient[2];
    podatki[3] = this.zupanovKoeficient;
    podatki[7] = this.lucke.length;
    return podatki;
  }

  public dobiSkupinoPovezav() {
    return this.skupinaPovezav;
  }
  private posodobiSplosniBuffer() {
    this.gpuNaprava.queue.writeBuffer(
      this.bufferji.splosno,
      0,
      this.narediSplosnePodatke(),
    );
  }
  private ustvariSkupinoPovezav(
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
  ) {
    return gpuNaprava.createBindGroup({
      label: "luci BG",
      layout: cevovod.getBindGroupLayout(1),
      entries: [
        { binding: 0, resource: { buffer: this.bufferji.splosno } },
        { binding: 1, resource: { buffer: this.bufferji.luci } },
      ],
    });
  }
}
