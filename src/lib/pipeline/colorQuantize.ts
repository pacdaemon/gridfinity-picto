import type { RgbColor, PaletteEntry, QuantizeResult } from './types';

interface ColorBox {
  pixels: RgbColor[];
  counts: number[];
}

function channelRange(pixels: RgbColor[], channel: 'r' | 'g' | 'b'): number {
  let min = 255, max = 0;
  for (const p of pixels) {
    if (p[channel] < min) min = p[channel];
    if (p[channel] > max) max = p[channel];
  }
  return max - min;
}

function splitBox(box: ColorBox): [ColorBox, ColorBox] {
  const rRange = channelRange(box.pixels, 'r');
  const gRange = channelRange(box.pixels, 'g');
  const bRange = channelRange(box.pixels, 'b');

  const channel: 'r' | 'g' | 'b' =
    rRange >= gRange && rRange >= bRange ? 'r' : gRange >= bRange ? 'g' : 'b';

  const indices = box.pixels.map((_, i) => i);
  indices.sort((a, b) => box.pixels[a][channel] - box.pixels[b][channel]);

  const mid = Math.floor(indices.length / 2);
  const a: ColorBox = { pixels: [], counts: [] };
  const b: ColorBox = { pixels: [], counts: [] };
  for (let i = 0; i < indices.length; i++) {
    const target = i < mid ? a : b;
    target.pixels.push(box.pixels[indices[i]]);
    target.counts.push(box.counts[indices[i]]);
  }
  return [a, b];
}

function boxAverage(box: ColorBox): RgbColor {
  let rSum = 0, gSum = 0, bSum = 0, total = 0;
  for (let i = 0; i < box.pixels.length; i++) {
    const c = box.counts[i];
    rSum += box.pixels[i].r * c;
    gSum += box.pixels[i].g * c;
    bSum += box.pixels[i].b * c;
    total += c;
  }
  return {
    r: Math.round(rSum / total),
    g: Math.round(gSum / total),
    b: Math.round(bSum / total),
  };
}

function boxPixelCount(box: ColorBox): number {
  let sum = 0;
  for (const c of box.counts) sum += c;
  return sum;
}

function nearestPaletteIndex(color: RgbColor, palette: RgbColor[]): number {
  let best = 0, bestDist = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const dr = color.r - palette[i].r;
    const dg = color.g - palette[i].g;
    const db = color.b - palette[i].b;
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

export function quantize(imageData: ImageData, maxColors: number): QuantizeResult {
  const { data, width, height } = imageData;
  const totalPixels = width * height;

  // Collect unique opaque colors
  const colorMap = new Map<number, { color: RgbColor; count: number }>();
  const transparentCount = { value: 0 };
  const pixelKeys = new Uint32Array(totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    const off = i * 4;
    if (data[off + 3] < 128) {
      transparentCount.value++;
      pixelKeys[i] = 0xFFFFFFFF;
      continue;
    }
    const r = data[off], g = data[off + 1], b = data[off + 2];
    const key = (r << 16) | (g << 8) | b;
    pixelKeys[i] = key;
    const existing = colorMap.get(key);
    if (existing) {
      existing.count++;
    } else {
      colorMap.set(key, { color: { r, g, b }, count: 1 });
    }
  }

  // Reserve one slot for background if there are transparent pixels
  const hasBg = transparentCount.value > 0;
  const targetColors = hasBg ? maxColors - 1 : maxColors;

  // Build initial box
  const allPixels: RgbColor[] = [];
  const allCounts: number[] = [];
  for (const { color, count } of colorMap.values()) {
    allPixels.push(color);
    allCounts.push(count);
  }

  let boxes: ColorBox[] = [{ pixels: allPixels, counts: allCounts }];

  // Median-cut splitting
  while (boxes.length < targetColors && boxes.length < colorMap.size) {
    // Find largest box by pixel count
    let bestIdx = 0, bestSize = 0;
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].pixels.length > 1) {
        const s = boxPixelCount(boxes[i]);
        if (s > bestSize) {
          bestSize = s;
          bestIdx = i;
        }
      }
    }
    if (boxes[bestIdx].pixels.length <= 1) break;
    const [a, b] = splitBox(boxes[bestIdx]);
    boxes.splice(bestIdx, 1, a, b);
  }

  // Build palette from box averages
  const paletteColors = boxes.map(boxAverage);
  const palette: PaletteEntry[] = [];

  if (hasBg) {
    palette.push({
      color: { r: 255, g: 255, b: 255 },
      count: transparentCount.value,
      isBackground: true,
    });
  }
  for (const color of paletteColors) {
    palette.push({ color, count: 0, isBackground: false });
  }

  // Map each pixel to nearest palette entry
  const bgIndex = hasBg ? 0 : -1;
  const indices = new Uint8Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    if (pixelKeys[i] === 0xFFFFFFFF) {
      indices[i] = bgIndex;
    } else {
      const r = (pixelKeys[i] >> 16) & 0xff;
      const g = (pixelKeys[i] >> 8) & 0xff;
      const b = pixelKeys[i] & 0xff;
      const idx = nearestPaletteIndex({ r, g, b }, paletteColors) + (hasBg ? 1 : 0);
      indices[i] = idx;
      palette[idx].count++;
    }
  }

  return { palette, indices, width, height };
}

export async function loadImageData(url: string): Promise<ImageData> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}
