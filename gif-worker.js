import { GIFEncoder, quantize, applyPalette } from "gifenc";
const encoder = GIFEncoder();
self.onmessage = ({
  data: { buffer, width, height, delay, repeat, last, quality },
}) => {
  try {
    const rgba = new Uint8Array(buffer);
    const palette = quantize(rgba, quality);
    const pixels = applyPalette(rgba, palette);
    encoder.writeFrame(pixels, width, height, { delay, repeat, palette });
    if (!last) return self.postMessage({ next: true });
    encoder.finish();
    const bytes = encoder.bytes();
    self.postMessage({ bytes }, [bytes.buffer]);
  } catch {
    self.postMessage({ error: true });
  }
};
