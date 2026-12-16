import { vec3 } from "gl-matrix";
import { ustvariTeksturo } from "./Tekstura";

export class Material {
  private readonly difuzna: vec3;
  private readonly zrcalna: vec3;
  private readonly sijaj: number;
  private readonly difuznaTekstura: GPUTextureView;
  private readonly zrcalnaTekstura: GPUTextureView;
  private readonly skupinaPovezav: GPUBindGroup;
  private readonly uniformBuffer: GPUBuffer;
  constructor(
    difuzna: vec3,
    zrcalna: vec3,
    sijaj: number,
    difuznaTekstura: GPUTextureView,
    zrcalnaTekstura: GPUTextureView,
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
    vzorcevalnik: GPUSampler,
  ) {
    this.difuzna = difuzna;
    this.zrcalna = zrcalna;
    this.sijaj = sijaj;
    this.difuznaTekstura = difuznaTekstura;
    this.zrcalnaTekstura = zrcalnaTekstura;

    this.uniformBuffer = this.ustavriUniformBuffer(gpuNaprava);

    this.skupinaPovezav = this.ustvariSkupinoPovezav(
      gpuNaprava,
      cevovod,
      vzorcevalnik,
    );
  }

  public static async ustvari(
    difuznaKartaDat: string,
    zrcalnaKartaDat: string,
    difuzna: vec3,
    zrcalna: vec3,
    sijaj: number,
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
    vzorcevalnik: GPUSampler,
  ) {
    return new Material(
      difuzna,
      zrcalna,
      sijaj,
      await ustvariTeksturo(difuznaKartaDat, gpuNaprava),
      await ustvariTeksturo(zrcalnaKartaDat, gpuNaprava),
      gpuNaprava,
      cevovod,
      vzorcevalnik,
    );
  }
  private ustavriUniformBuffer(gpuNaprava: GPUDevice): GPUBuffer {
    const podatki = this.dobiPodatkeZaBuffer();
    const buffer = gpuNaprava.createBuffer({
      size: podatki.byteLength,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    gpuNaprava.queue.writeBuffer(buffer, 0, podatki);
    return buffer;
  }
  private posodobiUniformBuffer(gpuNaprava: GPUDevice) {
    gpuNaprava.queue.writeBuffer(
      this.uniformBuffer,
      0,
      this.dobiPodatkeZaBuffer(),
    );
  }
  private dobiPodatkeZaBuffer() {
    return new Float32Array([
      this.difuzna[0],
      this.difuzna[1],
      this.difuzna[2],
      this.sijaj,
      this.zrcalna[0],
      this.zrcalna[1],
      this.zrcalna[2],
      0,
    ]);
  }
  private ustvariSkupinoPovezav(
    gpuNaprava: GPUDevice,
    cevovod: GPURenderPipeline,
    vzorcevalnik: GPUSampler,
  ): GPUBindGroup {
    return gpuNaprava.createBindGroup({
      label: "material BG",
      layout: cevovod.getBindGroupLayout(3),
      entries: [
        { binding: 0, resource: { buffer: this.uniformBuffer } },
        { binding: 1, resource: this.difuznaTekstura },
        { binding: 2, resource: this.zrcalnaTekstura },
        { binding: 3, resource: vzorcevalnik },
      ],
    });
  }
  public dobiSkupinoPovezav() {
    return this.skupinaPovezav;
  }
}
