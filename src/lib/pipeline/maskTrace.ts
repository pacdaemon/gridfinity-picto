import { init as potraceInit, potrace } from 'esm-potrace-wasm';
import type { QuantizeResult, TracedLayer } from './types';

let initialized = false;

async function ensureInit(): Promise<void> {
  if (!initialized) {
    await potraceInit();
    initialized = true;
  }
}

/**
 * Create a binary mask ImageData for a given palette index.
 * Matching pixels become black, others become white.
 */
function createMask(
  qr: QuantizeResult,
  paletteIndex: number,
): ImageData {
  const { indices, width, height } = qr;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < indices.length; i++) {
    const off = i * 4;
    if (indices[i] === paletteIndex) {
      // Black pixel (foreground for potrace)
      data[off] = 0;
      data[off + 1] = 0;
      data[off + 2] = 0;
      data[off + 3] = 255;
    } else {
      // White pixel (background)
      data[off] = 255;
      data[off + 1] = 255;
      data[off + 2] = 255;
      data[off + 3] = 255;
    }
  }
  return new ImageData(data, width, height);
}

/**
 * Extract SVG path `d` attributes from an SVG string.
 */
function extractPaths(svgString: string): string[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const paths = doc.querySelectorAll('path');
  const result: string[] = [];
  for (const path of paths) {
    const d = path.getAttribute('d');
    if (d) result.push(d);
  }
  return result;
}

/**
 * Trace all non-background palette entries to SVG paths.
 */
export async function traceAllLayers(
  qr: QuantizeResult,
): Promise<TracedLayer[]> {
  await ensureInit();
  const layers: TracedLayer[] = [];

  for (let i = 0; i < qr.palette.length; i++) {
    if (qr.palette[i].isBackground) continue;

    const mask = createMask(qr, i);
    const svg = await potrace(mask, {
      turdsize: 4,
      alphamax: 1.0,
      opticurve: 1,
      opttolerance: 0.2,
      pathonly: false,
      extractcolors: false,
      posterizelevel: 1,
    });

    const paths = extractPaths(svg);
    if (paths.length > 0) {
      layers.push({ paletteIndex: i, svgPaths: paths });
    }
  }

  return layers;
}
