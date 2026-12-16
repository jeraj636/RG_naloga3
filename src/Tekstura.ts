export async function ustvariTeksturo(
  potDoTeksture: string,
  gpuNaprava: GPUDevice,
) {
  const bitnaMapaSlicice = await fetch(potDoTeksture)
    .then((response) => response.blob())
    .then((blob) => createImageBitmap(blob));

  const tekstura = gpuNaprava.createTexture({
    size: [bitnaMapaSlicice.width, bitnaMapaSlicice.height],
    format: "rgba8unorm",
    usage:
      GPUTextureUsage.TEXTURE_BINDING |
      GPUTextureUsage.RENDER_ATTACHMENT |
      GPUTextureUsage.COPY_DST,
  });
  gpuNaprava.queue.copyExternalImageToTexture(
    { source: bitnaMapaSlicice },
    { texture: tekstura },
    [bitnaMapaSlicice.width, bitnaMapaSlicice.height],
  );
  const pogledTeksture = tekstura.createView();

  await gpuNaprava.queue.onSubmittedWorkDone();
  bitnaMapaSlicice.close();

  return pogledTeksture;
}
