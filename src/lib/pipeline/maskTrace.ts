import { init as potraceInit, potrace } from 'esm-potrace-wasm';
import type { QuantizeResult, TracedLayer } from './types';

let initialized = false;

async function ensureInit(): Promise<void> {
  if (!initialized) {
    await potraceInit();
    initialized = true;
  }
}

/** Max dimension for the mask passed to potrace. 2500px is too large. */
const TRACE_MAX_SIZE = 500;

/**
 * Create a downscaled canvas with a binary mask for a given palette index.
 * Returns the canvas and the actual dimensions used for tracing.
 */
function createMaskCanvas(
  qr: QuantizeResult,
  paletteIndex: number,
): { canvas: HTMLCanvasElement; traceWidth: number; traceHeight: number } {
  const { indices, width, height } = qr;

  // Build full-resolution mask into a canvas
  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = width;
  fullCanvas.height = height;
  const fullCtx = fullCanvas.getContext('2d')!;
  const imageData = fullCtx.createImageData(width, height);
  const data = imageData.data;

  for (let i = 0; i < indices.length; i++) {
    const off = i * 4;
    if (indices[i] === paletteIndex) {
      data[off] = 0;
      data[off + 1] = 0;
      data[off + 2] = 0;
      data[off + 3] = 255;
    } else {
      data[off] = 255;
      data[off + 1] = 255;
      data[off + 2] = 255;
      data[off + 3] = 255;
    }
  }
  fullCtx.putImageData(imageData, 0, 0);

  // Downscale for potrace if needed
  const ratio = Math.min(1, TRACE_MAX_SIZE / Math.max(width, height));
  if (ratio >= 1) {
    return { canvas: fullCanvas, traceWidth: width, traceHeight: height };
  }

  const tw = Math.round(width * ratio);
  const th = Math.round(height * ratio);
  const smallCanvas = document.createElement('canvas');
  smallCanvas.width = tw;
  smallCanvas.height = th;
  const smallCtx = smallCanvas.getContext('2d')!;
  smallCtx.imageSmoothingEnabled = false; // nearest-neighbor for binary mask
  smallCtx.drawImage(fullCanvas, 0, 0, tw, th);
  return { canvas: smallCanvas, traceWidth: tw, traceHeight: th };
}

interface ExtractedSvg {
  paths: string[];
  /** Width of the SVG coordinate space (from width attr or viewBox). */
  svgWidth: number;
  /** Height of the SVG coordinate space (from width attr or viewBox). */
  svgHeight: number;
}

/**
 * Extract SVG path `d` attributes and the coordinate-space dimensions
 * from an SVG string. Potrace applies a default scale factor (typically 10x)
 * so the SVG dimensions differ from the input bitmap size.
 */
function extractSvg(svgString: string, fallbackW: number, fallbackH: number): ExtractedSvg {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');

  let svgWidth = fallbackW;
  let svgHeight = fallbackH;

  if (svgEl) {
    // Prefer viewBox, fall back to width/height attributes
    const vb = svgEl.getAttribute('viewBox');
    if (vb) {
      const parts = vb.split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts.every((n) => !isNaN(n))) {
        svgWidth = parts[2];
        svgHeight = parts[3];
      }
    } else {
      const w = parseFloat(svgEl.getAttribute('width') ?? '');
      const h = parseFloat(svgEl.getAttribute('height') ?? '');
      if (w > 0 && h > 0) {
        svgWidth = w;
        svgHeight = h;
      }
    }
  }

  const pathEls = doc.querySelectorAll('path');
  const paths: string[] = [];
  for (const path of pathEls) {
    const d = path.getAttribute('d');
    if (d) paths.push(d);
  }
  return { paths, svgWidth, svgHeight };
}

export interface TraceResult {
  layers: TracedLayer[];
  diagnostics: string[];
  /** Dimensions the tracing was performed at (may differ from source image). */
  traceWidth: number;
  traceHeight: number;
}

/**
 * Trace all non-background palette entries to SVG paths.
 */
export async function traceAllLayers(
  qr: QuantizeResult,
): Promise<TraceResult> {
  await ensureInit();
  const layers: TracedLayer[] = [];
  const diagnostics: string[] = [];
  let traceWidth = qr.width;
  let traceHeight = qr.height;

  const nonBgEntries = qr.palette
    .map((entry, i) => ({ entry, i }))
    .filter(({ entry }) => !entry.isBackground);

  diagnostics.push(`Tracing ${nonBgEntries.length} non-background colors`);

  for (const { entry, i } of nonBgEntries) {
    try {
      const { canvas, traceWidth: tw, traceHeight: th } = createMaskCanvas(qr, i);
      traceWidth = tw;
      traceHeight = th;

      const svg = await potrace(canvas, {
        turdsize: 2,
        alphamax: 1.0,
        opticurve: 1,
        opttolerance: 0.2,
      });

      const { paths, svgWidth, svgHeight } = extractSvg(svg, tw, th);
      // Use the SVG coordinate space (potrace may apply a scale factor)
      traceWidth = svgWidth;
      traceHeight = svgHeight;

      diagnostics.push(
        `Color ${i} (rgb ${entry.color.r},${entry.color.g},${entry.color.b}): ` +
        `${paths.length} paths (bitmap ${tw}x${th}, svg ${svgWidth}x${svgHeight})`
      );

      if (paths.length > 0) {
        layers.push({ paletteIndex: i, svgPaths: paths });
      }
    } catch (err) {
      diagnostics.push(`Color ${i}: trace failed — ${err}`);
    }
  }

  diagnostics.push(`Total traced layers with paths: ${layers.length}`);
  return { layers, diagnostics, traceWidth, traceHeight };
}
