import { parse, type Font, type PathCommand } from 'opentype.js';
import type { ManifoldToplevel } from 'manifold-3d';
import type { MeshData } from './types';
import { manifoldToMeshData } from './gridfinityBase';

import fontUrl from '../../assets/fonts/Inter-Bold.ttf';

let cachedFont: Font | null = null;

export async function loadFont(): Promise<Font> {
  if (cachedFont) return cachedFont;
  const res = await fetch(fontUrl);
  const buf = await res.arrayBuffer();
  cachedFont = parse(buf);
  return cachedFont;
}

/** Adaptive sampling tolerance (squared distance) */
const BEZIER_TOL2 = 0.25;

/** Sample a quadratic Bezier curve into line segments. */
function sampleQuadratic(
  x0: number, y0: number,
  x1: number, y1: number,
  x: number, y: number,
  pts: [number, number][],
) {
  const mx = (x0 + 2 * x1 + x) / 4;
  const my = (y0 + 2 * y1 + y) / 4;
  const midX = (x0 + x) / 2;
  const midY = (y0 + y) / 2;
  const dx = mx - midX;
  const dy = my - midY;
  if (dx * dx + dy * dy > BEZIER_TOL2) {
    sampleQuadratic(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2, mx, my, pts);
    sampleQuadratic(mx, my, (x1 + x) / 2, (y1 + y) / 2, x, y, pts);
  } else {
    pts.push([x, y]);
  }
}

/** Sample a cubic Bezier curve into line segments. */
function sampleCubic(
  x0: number, y0: number,
  x1: number, y1: number,
  x2: number, y2: number,
  x: number, y: number,
  pts: [number, number][],
) {
  const mx = (x0 + 3 * (x1 + x2) + x) / 8;
  const my = (y0 + 3 * (y1 + y2) + y) / 8;
  const midX = (x0 + x) / 2;
  const midY = (y0 + y) / 2;
  const dx = mx - midX;
  const dy = my - midY;
  if (dx * dx + dy * dy > BEZIER_TOL2) {
    const x01 = (x0 + x1) / 2, y01 = (y0 + y1) / 2;
    const x12 = (x1 + x2) / 2, y12 = (y1 + y2) / 2;
    const x23 = (x2 + x) / 2, y23 = (y2 + y) / 2;
    const x012 = (x01 + x12) / 2, y012 = (y01 + y12) / 2;
    const x123 = (x12 + x23) / 2, y123 = (y12 + y23) / 2;
    const x0123 = (x012 + x123) / 2, y0123 = (y012 + y123) / 2;
    sampleCubic(x0, y0, x01, y01, x012, y012, x0123, y0123, pts);
    sampleCubic(x0123, y0123, x123, y123, x23, y23, x, y, pts);
  } else {
    pts.push([x, y]);
  }
}

/**
 * Convert opentype.js path commands to polygon contours.
 * Each M...Z subpath becomes one contour.
 */
function commandsToContours(commands: PathCommand[]): [number, number][][] {
  const contours: [number, number][][] = [];
  let current: [number, number][] = [];
  let cx = 0, cy = 0;

  for (const cmd of commands) {
    switch (cmd.type) {
      case 'M':
        if (current.length >= 3) contours.push(current);
        current = [[cmd.x, cmd.y]];
        cx = cmd.x;
        cy = cmd.y;
        break;
      case 'L':
        current.push([cmd.x, cmd.y]);
        cx = cmd.x;
        cy = cmd.y;
        break;
      case 'Q':
        sampleQuadratic(cx, cy, cmd.x1, cmd.y1, cmd.x, cmd.y, current);
        cx = cmd.x;
        cy = cmd.y;
        break;
      case 'C':
        sampleCubic(cx, cy, cmd.x1, cmd.y1, cmd.x2, cmd.y2, cmd.x, cmd.y, current);
        cx = cmd.x;
        cy = cmd.y;
        break;
      case 'Z':
        if (current.length >= 3) contours.push(current);
        current = [];
        break;
    }
  }
  if (current.length >= 3) contours.push(current);

  return contours;
}

/**
 * Build an extruded text mesh from a string.
 */
export async function buildTextLayer(
  wasm: ManifoldToplevel,
  text: string,
  engraveSize: number,
  textZoneHeight: number,
  textCenterY: number,
  embossHeight: number,
  topZ: number,
): Promise<MeshData | null> {
  const font = await loadFont();

  const fontSize = 72;
  const path = font.getPath(text, 0, 0, fontSize);
  const contours = commandsToContours(path.commands);

  if (contours.length === 0) return null;

  // Compute bounding box
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const contour of contours) {
    for (const [x, y] of contour) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  const rawW = maxX - minX;
  const rawH = maxY - minY;
  if (rawW <= 0 || rawH <= 0) return null;

  // Scale to fit within engraveSize x textZoneHeight, maintaining aspect ratio
  const scaleX = engraveSize / rawW;
  const scaleY = textZoneHeight / rawH;
  const scale = Math.min(scaleX, scaleY);

  const rawCenterX = (minX + maxX) / 2;
  const rawCenterY = (minY + maxY) / 2;

  // Transform: center, scale, flip Y, translate to textCenterY
  const transformed = contours.map((contour) =>
    contour.map(([x, y]) => [
      (x - rawCenterX) * scale,
      (y - rawCenterY) * -scale + textCenterY,
    ] as [number, number]),
  );

  let cs;
  try {
    cs = new wasm.CrossSection(transformed, 'EvenOdd');
  } catch {
    return null;
  }

  if (cs.area() < 0.01) {
    cs.delete();
    return null;
  }

  const extruded = cs.extrude(embossHeight);
  cs.delete();

  const placed = extruded.translate([0, 0, topZ]);
  extruded.delete();

  const mesh = manifoldToMeshData(placed);
  placed.delete();

  return mesh;
}
