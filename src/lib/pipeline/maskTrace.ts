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

const WHITE_FILLS = new Set(['white', '#ffffff', '#fff', 'rgb(255,255,255)']);

/**
 * Get the effective fill color of an element, walking up to parent <g> elements.
 */
function getEffectiveFill(el: Element): string {
  let node: Element | null = el;
  while (node) {
    const fill = node.getAttribute('fill');
    if (fill) return fill.toLowerCase().trim();
    node = node.parentElement;
  }
  return 'black'; // SVG default
}

/**
 * Extract foreground SVG path `d` attributes from potrace SVG output.
 * Skips paths whose effective fill (own or inherited from parent <g>) is white.
 */
function extractPaths(svgString: string): string[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgString, 'image/svg+xml');
  const pathEls = doc.querySelectorAll('path');
  const paths: string[] = [];
  for (const path of pathEls) {
    const d = path.getAttribute('d');
    if (!d) continue;
    const fill = getEffectiveFill(path);
    if (WHITE_FILLS.has(fill)) continue;
    paths.push(d);
  }
  return paths;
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

      traceWidth = tw;
      traceHeight = th;

      const paths = extractPaths(typeof svg === 'string' ? svg : '');

      diagnostics.push(
        `Color ${i} (rgb ${entry.color.r},${entry.color.g},${entry.color.b}): ` +
        `${paths.length} paths (traced at ${tw}x${th})`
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
