import { mat4, vec3 } from "gl-matrix";

export class Kamera {
  private zorniKot: number;
  private blizu: number;
  private dalec: number;
  private pozicija: vec3;
  private tarca: vec3;
  private readonly aspect: number;
  private matrika: mat4;
  private readonly gpuNaprava: GPUDevice;
  private readonly matrikaBuffer: GPUBuffer;
  private readonly skupinaPovezav: GPUBindGroup;
  constructor(
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
    zorniKot: number,
    blizu: number,
    dalec: number,
    pozicija: vec3,
    tarca: vec3,
    aspect: number,
  ) {
    this.gpuNaprava = gpuNaprava;
    this.zorniKot = zorniKot;
    this.blizu = blizu;
    this.dalec = dalec;
    this.pozicija = pozicija;
    this.tarca = tarca;
    this.aspect = aspect;
    this.matrika = mat4.create();

    this.matrikaBuffer = gpuNaprava.createBuffer({
      size: 20 * 4,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });

    this.skupinaPovezav = gpuNaprava.createBindGroup({
      label: "kamera BG",
      layout: cevovod.getBindGroupLayout(0),
      entries: [{ binding: 0, resource: { buffer: this.matrikaBuffer } }],
    });

    this.posodobi();
  }
  private posodobi() {
    const pogled = mat4.lookAt(
      mat4.create(),
      this.pozicija,
      this.tarca,
      [0, 1, 0],
    );
    const proj = mat4.perspectiveZO(
      mat4.create(),
      (this.zorniKot * Math.PI) / 180,
      this.aspect,
      this.blizu,
      this.dalec,
    );

    this.matrika = mat4.mul(mat4.create(), proj, pogled);
    const podatki = new Float32Array(20);
    podatki.set(this.matrika as Float32Array, 0);
    podatki.set(this.pozicija as Float32Array, 16);
    podatki[19] = 1;

    this.gpuNaprava.queue.writeBuffer(this.matrikaBuffer, 0, podatki);
  }

  public dobiSkupinoPovezav() {
    return this.skupinaPovezav;
  }
  public dobifov() {
    return this.zorniKot;
  }
  public dobiBlizu() {
    return this.blizu;
  }
  public dobiDalec() {
    return this.dalec;
  }
  public dobiPozicijo() {
    return this.pozicija;
  }
  public dobiTarco() {
    return this.tarca;
  }
  public setPozicija(vr: vec3) {
    this.pozicija = vr;
    this.posodobi();
  }
  public setTarca(vr: vec3) {
    this.tarca = vr;
    this.posodobi();
  }
  public setNear(vr: number) {
    this.blizu = vr;
    this.posodobi();
  }
  public setFar(vr: number) {
    this.dalec = vr;
    this.posodobi();
  }
  public setFov(vr: number) {
    this.zorniKot = vr;
    this.posodobi();
  }
}
