import { vec4, mat4, vec3, mat3 } from "gl-matrix";
import { ustvariBuffer } from "./buffer";

export class Objekt3D {
  private bufferji: {
    indeksni: GPUBuffer;
    ogljiscni: GPUBuffer;
    matriki: GPUBuffer;
  };
  private readonly skupinaPovezav: GPUBindGroup;
  private readonly rotacija: vec3;
  private readonly pozicija: vec3;
  private readonly velikost: vec3;
  private readonly indeksiVel: number;
  constructor(
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
    vzorcevalnik: GPUSampler,
    indeksi: Uint32Array,
    ogljisca: Float32Array,
    rotacija: vec3,
    pozicija: vec3,
    velikost: vec3,
  ) {
    this.indeksiVel = indeksi.length;
    this.bufferji = this.ustvariBuferrje(gpuNaprava, indeksi, ogljisca);
    this.rotacija = rotacija;
    this.velikost = velikost;
    this.pozicija = pozicija;
    this.skupinaPovezav = this.ustvariSkupinoPovezav(
      gpuNaprava,
      cevovod,
      vzorcevalnik,
    );
  }
  private ustvariBuferrje(
    gpuNaprava: GPUDevice,
    indeksi: Uint32Array,
    ogljisca: Float32Array,
  ): {
    indeksni: GPUBuffer;
    ogljiscni: GPUBuffer;
    matriki: GPUBuffer;
  } {
    return {
      indeksni: ustvariBuffer(gpuNaprava, indeksi, GPUBufferUsage.INDEX),
      ogljiscni: ustvariBuffer(gpuNaprava, ogljisca, GPUBufferUsage.VERTEX),
      matriki: ustvariBuffer(
        gpuNaprava,
        new Float32Array(16 * 2),
        GPUBufferUsage.UNIFORM,
      ),
    };
  }

  private ustvariSkupinoPovezav(
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
    vzorcevalnik: GPUSampler,
  ): GPUBindGroup {
    return gpuNaprava.createBindGroup({
      label: "objekt BG",
      layout: cevovod.getBindGroupLayout(2),
      entries: [{ binding: 0, resource: { buffer: this.bufferji.matriki } }],
    });
  }
  public izracunajMatrikoModela(): mat4 {
    const S = mat4.fromScaling(mat4.create(), this.velikost);

    const R = mat4.create();
    mat4.rotateX(R, R, (this.rotacija[0] * Math.PI) / 180);
    mat4.rotateY(R, R, (this.rotacija[1] * Math.PI) / 180);
    mat4.rotateZ(R, R, (this.rotacija[2] * Math.PI) / 180);

    const T = mat4.fromTranslation(mat4.create(), this.pozicija);
    const RS = mat4.multiply(mat4.create(), R, S);
    const TRS = mat4.multiply(mat4.create(), T, RS);

    return TRS;
  }
  public pripraviZaIzris(gpuNaprava: GPUDevice, globlnaMatrika: mat4) {
    const matrikaNormal = mat3.create();
    mat3.fromMat4(matrikaNormal, globlnaMatrika);
    mat3.invert(matrikaNormal, matrikaNormal);
    mat3.transpose(matrikaNormal, matrikaNormal);
    const normalaMat4 = mat4.fromValues(
      matrikaNormal[0],
      matrikaNormal[1],
      matrikaNormal[2],
      0,
      matrikaNormal[3],
      matrikaNormal[4],
      matrikaNormal[5],
      0,
      matrikaNormal[6],
      matrikaNormal[7],
      matrikaNormal[8],
      0,
      0,
      0,
      0,
      1,
    );

    const podatki = new Float32Array(16 * 2);
    podatki.set(globlnaMatrika as Float32Array, 0);
    podatki.set(normalaMat4 as Float32Array, 16);

    gpuNaprava.queue.writeBuffer(this.bufferji.matriki, 0, podatki);
  }
  public dobiSkupinoPovezav() {
    return this.skupinaPovezav;
  }
  public dobiBufferjiZaIzris(): { ib: GPUBuffer; vb: GPUBuffer } {
    return { ib: this.bufferji.indeksni, vb: this.bufferji.ogljiscni };
  }
  public dobiVelIndeksov() {
    return this.indeksiVel;
  }
}
