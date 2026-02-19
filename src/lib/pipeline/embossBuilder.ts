import type { ManifoldToplevel, Manifold } from 'manifold-3d';
import type { PolygonLayer } from './types';

/**
 * Build an extruded emboss body from polygon contours for one color layer.
 * Polygons are in the XY plane, extruded upward by embossHeight,
 * then translated to sit on the block top surface at topZ.
 */
export function buildEmbossLayer(
  wasm: ManifoldToplevel,
  layer: PolygonLayer,
  embossHeight: number,
  topZ: number,
): Manifold | null {
  if (layer.polygons.length === 0) return null;

  // Convert polygon arrays to the format manifold-3d expects: SimplePolygon[]
  // Each polygon is number[][] which matches Vec2[] (SimplePolygon)
  const contours = layer.polygons.map((poly) =>
    poly.map(([x, y]) => [x, y] as [number, number]),
  );

  let cs: InstanceType<typeof wasm.CrossSection>;
  try {
    cs = new wasm.CrossSection(contours, 'Positive');
  } catch {
    // Invalid polygon — skip this layer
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

  return placed;
}
