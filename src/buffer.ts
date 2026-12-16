export function ustvariBuffer(
  gpuNaprava: GPUDevice,
  tabela:
    | BufferSource
    | Float32Array<ArrayBufferLike>
    | Uint32Array<ArrayBufferLike>,
  uporaba: GPUBufferUsageFlags,
): GPUBuffer {
  const buffer = gpuNaprava.createBuffer({
    size: tabela.byteLength,
    usage: uporaba | GPUBufferUsage.COPY_DST,
  });
  gpuNaprava.queue.writeBuffer(buffer, 0, tabela);
  return buffer;
}
