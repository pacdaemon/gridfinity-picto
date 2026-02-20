import { pathDataToPolys } from 'svg-path-to-polygons';
import { ENGRAVE_SIZE } from '../utils/constants';
import type { TracedLayer, PolygonLayer } from './types';

/**
 * Convert traced SVG layers to polygon arrays scaled to the engrave area.
 *
 * Polygons are grouped by source SVG `<path>` element so that the
 * EvenOdd fill relationship between outer contours and holes is preserved.
 */
export function layersToPolygons(
  layers: TracedLayer[],
): PolygonLayer[] {
  // First pass: convert all paths to raw polygons and compute bounding box
  interface RawLayer {
    paletteIndex: number;
    groups: number[][][][]; // one group per SVG path `d` string
  }

  const rawLayers: RawLayer[] = [];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  for (const layer of layers) {
    const groups: number[][][][] = [];
    for (const d of layer.svgPaths) {
      try {
        const polys = pathDataToPolys(d, { tolerance: 1, decimals: 4 });
        const group: number[][][] = [];
        for (const poly of polys) {
          if (poly.length >= 3) {
            group.push(poly);
            for (const [x, y] of poly) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (group.length > 0) {
          groups.push(group);
        }
      } catch {
        // Skip unparseable path data
      }
    }
    rawLayers.push({ paletteIndex: layer.paletteIndex, groups });
  }

  const srcSize = Math.max(maxX - minX, maxY - minY);
  if (srcSize <= 0) return [];

  const scale = ENGRAVE_SIZE / srcSize;
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  // Second pass: scale, center, and flip Y — preserving group structure
  return rawLayers.map(({ paletteIndex, groups }) => {
    const pathGroups = groups.map((group) =>
      group.map((poly) =>
        poly.map(([x, y]) => [
          (x - centerX) * scale,
          -(y - centerY) * scale, // flip Y
        ]),
      ),
    );
    return { paletteIndex, pathGroups };
  });
}
