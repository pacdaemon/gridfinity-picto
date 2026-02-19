import { pathDataToPolys } from 'svg-path-to-polygons';
import { ENGRAVE_SIZE } from '../utils/constants';
import type { TracedLayer, PolygonLayer, QuantizeResult } from './types';

/**
 * Convert traced SVG layers to polygon arrays scaled to the engrave area.
 *
 * Coordinates are centered on origin, scaled from source image dimensions
 * to ENGRAVE_SIZE mm, with Y flipped (SVG Y-down to 3D Y-up).
 */
export function layersToPolygons(
  layers: TracedLayer[],
  qr: QuantizeResult,
): PolygonLayer[] {
  const { width, height } = qr;
  const srcSize = Math.max(width, height);
  const scale = ENGRAVE_SIZE / srcSize;
  const offsetX = (width * scale) / 2;
  const offsetY = (height * scale) / 2;

  return layers.map((layer) => {
    const polygons: number[][][] = [];

    for (const d of layer.svgPaths) {
      const polys = pathDataToPolys(d, { tolerance: 1, decimals: 4 });
      for (const poly of polys) {
        const points: number[][] = [];
        for (const [x, y] of poly) {
          points.push([
            x * scale - offsetX,
            -(y * scale - offsetY), // flip Y
          ]);
        }
        if (points.length >= 3) {
          polygons.push(points);
        }
      }
    }

    return { paletteIndex: layer.paletteIndex, polygons };
  });
}
