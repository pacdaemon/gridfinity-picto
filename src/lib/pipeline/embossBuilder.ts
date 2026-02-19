import type { ManifoldToplevel, Manifold, CrossSection } from 'manifold-3d';
import type { PolygonLayer } from './types';

export interface EmbossResult {
  manifold: Manifold | null;
  diagnostic: string;
}

/**
 * Build an extruded emboss body from polygon contours for one color layer.
 *
 * Each pathGroup comes from a single SVG `<path>` element and its contours
 * share an EvenOdd fill relationship (outer boundary + holes). We build one
 * CrossSection per group, then union them all before extruding.
 */
export function buildEmbossLayer(
  wasm: ManifoldToplevel,
  layer: PolygonLayer,
  embossHeight: number,
  topZ: number,
): EmbossResult {
  if (layer.pathGroups.length === 0) {
    return { manifold: null, diagnostic: 'no path groups' };
  }

  const sections: CrossSection[] = [];
  let constructErrors = 0;

  for (const group of layer.pathGroups) {
    const contours = group.map((poly) =>
      poly.map(([x, y]) => [x, y] as [number, number]),
    );
    try {
      const cs = new wasm.CrossSection(contours, 'EvenOdd');
      if (cs.area() > 0.001) {
        sections.push(cs);
      } else {
        cs.delete();
      }
    } catch {
      constructErrors++;
    }
  }

  if (sections.length === 0) {
    return {
      manifold: null,
      diagnostic: `all ${layer.pathGroups.length} groups empty (${constructErrors} errors)`,
    };
  }

  // Union all per-path CrossSections
  let combined = sections[0];
  for (let i = 1; i < sections.length; i++) {
    const next = combined.add(sections[i]);
    combined.delete();
    sections[i].delete();
    combined = next;
  }

  const area = combined.area();

  // Compute bounding box for diagnostics
  const bounds = combined.bounds();
  const bboxInfo = `bbox [${bounds.min[0].toFixed(1)},${bounds.min[1].toFixed(1)}]-[${bounds.max[0].toFixed(1)},${bounds.max[1].toFixed(1)}]`;

  if (area < 0.01) {
    combined.delete();
    return { manifold: null, diagnostic: `area=${area.toFixed(6)} after union; ${bboxInfo}` };
  }

  const extruded = combined.extrude(embossHeight);
  combined.delete();

  const placed = extruded.translate([0, 0, topZ]);
  extruded.delete();

  return {
    manifold: placed,
    diagnostic: `area=${area.toFixed(2)}, ${sections.length}/${layer.pathGroups.length} groups; ${bboxInfo}`,
  };
}
