import { Objekt3D } from "./Objekt3D";
import { Scena } from "./Scena";

export class Upodabljalnik {
  private readonly platno: HTMLCanvasElement;
  private readonly gpuNaprava: GPUDevice;
  private readonly gpuKontekst: GPUCanvasContext;
  private readonly cevovod: GPURenderPipeline;
  private readonly vzorcevalnik: GPUSampler;
  private readonly globinskaTekstura: GPUTexture;
  private readonly shaderModul: GPUShaderModule;
  // TODO
  public async preveriPrevajanje(): Promise<void> {
    try {
      const info = await this.shaderModul.getCompilationInfo();
      for (const sporocilce of info.messages) {
        console.error(
          `[${sporocilce.lineNum}:${sporocilce.linePos}] ${sporocilce.message}`,
        );
      }
    } catch {
      console.log("Napaka");
    }
  }

  private constructor(
    platno: HTMLCanvasElement,
    gpuNaprava: GPUDevice,
    shaderText: string,
  ) {
    this.platno = platno;
    this.gpuNaprava = gpuNaprava;

    // Pridobivanje GPU konteksta
    const kontekst = this.platno.getContext("webgpu") as GPUCanvasContext;
    if (!kontekst) {
      throw new Error("Napaka ni GPU konteksta");
    }
    this.gpuKontekst = kontekst;

    this.gpuKontekst.configure({
      device: this.gpuNaprava,
      format: navigator.gpu.getPreferredCanvasFormat(),
    });

    this.shaderModul = this.gpuNaprava.createShaderModule({
      code: shaderText,
    });

    // Globinska slika al neki
    // Iz spletne učilnice
    this.globinskaTekstura = gpuNaprava.createTexture({
      size: [this.platno.width, this.platno.height],
      format: "depth24plus",
      usage: GPUTextureUsage.RENDER_ATTACHMENT,
    });

    // Sampler kr isti za vse
    this.vzorcevalnik = gpuNaprava.createSampler({
      magFilter: "linear",
      minFilter: "linear",
      addressModeU: "repeat",
      addressModeV: "repeat",
    }); // pac krneki

    // Cevovod
    const kameraBindGroupLayout = gpuNaprava.createBindGroupLayout({
      entries: [
        {
          binding: 0,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          buffer: {},
        },
      ],
    });
    const luciBindGroupLayout = gpuNaprava.createBindGroupLayout({
      entries: [
        {
          binding: 0,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          buffer: { type: "uniform" },
        },
        {
          binding: 1,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          buffer: { type: "read-only-storage" },
        },
      ],
    });
    const objektBindGroupLayout = gpuNaprava.createBindGroupLayout({
      entries: [
        {
          binding: 0,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          buffer: {},
        },
      ],
    });
    const materialBindGroupLayout = gpuNaprava.createBindGroupLayout({
      entries: [
        {
          binding: 0,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          buffer: {},
        },
        {
          binding: 1,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          texture: {},
        },
        {
          binding: 2,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          texture: {},
        },
        {
          binding: 3,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          sampler: {},
        },
      ],
    });

    this.cevovod = this.gpuNaprava.createRenderPipeline({
      vertex: {
        module: this.shaderModul,
        entryPoint: "vs",
        buffers: [
          {
            arrayStride: 4 * (3 + 2 + 3),
            attributes: [
              { shaderLocation: 0, offset: 0, format: "float32x3" },
              { shaderLocation: 1, offset: 3 * 4, format: "float32x2" },
              { shaderLocation: 2, offset: 5 * 4, format: "float32x3" },
            ],
          },
        ],
      },
      fragment: {
        module: this.shaderModul,
        entryPoint: "fs",
        targets: [{ format: navigator.gpu.getPreferredCanvasFormat() }],
      },
      layout: gpuNaprava.createPipelineLayout({
        bindGroupLayouts: [
          kameraBindGroupLayout,
          luciBindGroupLayout,
          objektBindGroupLayout,
          materialBindGroupLayout,
        ],
      }),
      depthStencil: {
        depthWriteEnabled: true,
        depthCompare: "less",
        format: "depth24plus",
      },
    });
  }
  static async Ustvari(
    platnoId: string,
    shaderDat: string,
  ): Promise<Upodabljalnik> {
    // Platno
    const platno = document.getElementById(platnoId) as HTMLCanvasElement;
    if (platno === null) {
      throw new Error(`Napaka platno z id ${platnoId} ne obstaja`);
    }

    // kao je to mau jače za neki
    const dpr = window.devicePixelRatio || 1;
    platno.width = Math.max(1, Math.round(platno.clientWidth * dpr));
    platno.height = Math.max(1, Math.round(platno.clientHeight * dpr));

    // GPU zadeve
    const adapter = await navigator.gpu.requestAdapter();
    if (adapter === null) {
      throw new Error("Napaka ni GPU adapterja");
    }
    const gpuNaprava = await adapter.requestDevice();
    if (gpuNaprava === null) {
      throw new Error("Napaka ni GPU naprave");
    }

    const wgsl = await (await fetch(shaderDat)).text();

    return new Upodabljalnik(platno, gpuNaprava, wgsl);
  }
  public dobiPomembnePodatke(): {
    gpuNaprava: GPUDevice;
    cevovod: GPURenderPipeline;
    vzorcnik: GPUSampler;
  } {
    return {
      gpuNaprava: this.gpuNaprava,
      cevovod: this.cevovod,
      vzorcnik: this.vzorcevalnik,
    };
  }
  public upodobi(scena: Scena) {
    const ukazniKodirnik = this.gpuNaprava.createCommandEncoder();

    const obhodUpodablanja = ukazniKodirnik.beginRenderPass({
      colorAttachments: [
        {
          view: this.gpuKontekst.getCurrentTexture().createView(),
          loadOp: "clear",
          clearValue: [0.3, 0.6, 0.8, 1],
          storeOp: "store",
        },
      ],
      depthStencilAttachment: {
        view: this.globinskaTekstura.createView(),
        depthClearValue: 1.0,
        depthLoadOp: "clear",
        depthStoreOp: "store",
      },
    });
    obhodUpodablanja.setPipeline(this.cevovod);

    // S Sceno

    // Kamera
    obhodUpodablanja.setBindGroup(0, scena.kamera.dobiSkupinoPovezav());

    // Luči
    obhodUpodablanja.setBindGroup(1, scena.luci.dobiSkupinoPovezav());
    // Objekti
    for (const objekt of scena.objekti) {
      obhodUpodablanja.setBindGroup(
        3,
        scena.materiali[objekt.material].dobiSkupinoPovezav(),
      );
      const bufferja = objekt.objekt.dobiBufferjiZaIzris();
      obhodUpodablanja.setVertexBuffer(0, bufferja.vb);
      obhodUpodablanja.setIndexBuffer(bufferja.ib, "uint32");
      objekt.objekt.pripraviZaIzris(
        this.gpuNaprava,
        objekt.ustvariGlobalnoMateiko(scena),
      );
      obhodUpodablanja.setBindGroup(2, objekt.objekt.dobiSkupinoPovezav());
      obhodUpodablanja.drawIndexed(objekt.objekt.dobiVelIndeksov());
    }
    obhodUpodablanja.end();
    this.gpuNaprava.queue.submit([ukazniKodirnik.finish()]);
  }
}
