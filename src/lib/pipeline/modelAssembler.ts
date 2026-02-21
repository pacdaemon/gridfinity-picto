import type {
  AssembledModel,
  BlockConfig,
  ColoredMesh,
  FilamentMapping,
  QuantizeResult,
} from './types';
import { getManifold } from '../services/manifoldInit';
import { traceAllLayers } from './maskTrace';
import { layersToPolygons } from './svgToPolygons';
import { buildBlock, blockHeight, manifoldToMeshData } from './gridfinityBase';
import { buildEmbossLayer } from './embossBuilder';
import { buildTextLayer } from './textBuilder';
import { ENGRAVE_SIZE, TEXT_ZONE_HEIGHT, TEXT_ZONE_TOTAL } from '../utils/constants';

export interface AssembleResult {
  model: AssembledModel;
  warnings: string[];
}

/**
 * Full pipeline: quantized image + config + mappings -> assembled 3D model.
 */
export async function assembleModel(
  qr: QuantizeResult | null,
  config: BlockConfig,
  mappings: FilamentMapping[],
  onBaseReady?: (model: AssembledModel) => void,
): Promise<AssembleResult> {
  const warnings: string[] = [];
  const wasm = await getManifold();
  const topZ = blockHeight(config);

  // Step 1: Build base block
  const baseManifold = buildBlock(wasm, config);
  const baseMesh = manifoldToMeshData(baseManifold);
  baseManifold.delete();

  const bgMapping = mappings.find((m) => m.skip) ?? mappings[0];
  const baseColor = bgMapping?.filamentColor ?? '#cccccc';

  const baseModel: AssembledModel = {
    baseMesh: { mesh: baseMesh, color: baseColor, name: 'Base' },
    embossMeshes: [],
  };

  onBaseReady?.(baseModel);

  // Step 2: Trace and emboss color layers (emboss mode only)
  let embossMeshes: ColoredMesh[] = [];
  const hasLabel = config.labelText.trim().length > 0;

  if (config.pictogramMode === 'emboss' && qr) {
    try {
      const traceResult = await traceAllLayers(qr);
      warnings.push(...traceResult.diagnostics);

      const polyLayers = layersToPolygons(traceResult.layers);

      // If label is enabled, shrink and reposition pictogram to make room for text
      if (hasLabel) {
        const pictoScale = (ENGRAVE_SIZE - TEXT_ZONE_TOTAL) / ENGRAVE_SIZE;
        const pictoOffsetY = config.labelPosition === 'below'
          ? TEXT_ZONE_TOTAL / 2
          : -TEXT_ZONE_TOTAL / 2;

        for (const polyLayer of polyLayers) {
          for (const group of polyLayer.pathGroups) {
            for (const poly of group) {
              for (const pt of poly) {
                pt[0] = pt[0] * pictoScale;
                pt[1] = pt[1] * pictoScale + pictoOffsetY;
              }
            }
          }
        }
      }

      for (const polyLayer of polyLayers) {
        const mapping = mappings.find((m) => m.paletteIndex === polyLayer.paletteIndex);
        if (!mapping || mapping.skip) continue;

        const totalPolys = polyLayer.pathGroups.reduce((s, g) => s + g.length, 0);
        warnings.push(
          `Layer "${mapping.filamentName}": ${polyLayer.pathGroups.length} path groups, ${totalPolys} polygons`
        );

        if (polyLayer.pathGroups.length === 0) continue;

        try {
          const embossResult = buildEmbossLayer(
            wasm,
            polyLayer,
            config.embossHeight,
            topZ,
          );

          warnings.push(`Layer "${mapping.filamentName}": ${embossResult.diagnostic}`);

          if (!embossResult.manifold) continue;

          const mesh = manifoldToMeshData(embossResult.manifold);
          embossResult.manifold.delete();

          warnings.push(
            `Layer "${mapping.filamentName}": emboss OK, ` +
            `${mesh.vertices.length / 3} verts, ${mesh.indices.length / 3} tris`
          );

          embossMeshes.push({
            mesh,
            color: mapping.filamentColor,
            name: mapping.filamentName,
          });
        } catch (layerErr) {
          warnings.push(`Layer "${mapping.filamentName}": emboss FAILED — ${layerErr}`);
        }
      }
    } catch (traceErr) {
      warnings.push(`Tracing failed: ${traceErr}`);
    }
  }

  // Build text label layer (runs in both modes)
  if (hasLabel) {
    const textCenterY = config.labelPosition === 'below'
      ? -(ENGRAVE_SIZE / 2 - TEXT_ZONE_HEIGHT / 2)
      : (ENGRAVE_SIZE / 2 - TEXT_ZONE_HEIGHT / 2);

    try {
      const textMesh = await buildTextLayer(
        wasm,
        config.labelText.trim(),
        ENGRAVE_SIZE,
        TEXT_ZONE_HEIGHT,
        textCenterY,
        config.embossHeight,
        topZ,
      );

      if (textMesh) {
        embossMeshes.push({
          mesh: textMesh,
          color: config.labelColor,
          name: 'Label',
        });
        warnings.push(`Label: text mesh OK, ${textMesh.vertices.length / 3} verts`);
      } else {
        warnings.push('Label: text produced no geometry');
      }
    } catch (textErr) {
      warnings.push(`Label: text mesh FAILED — ${textErr}`);
    }
  }

  warnings.push(`Final: ${embossMeshes.length} emboss layers built`);

  return {
    model: {
      baseMesh: baseModel.baseMesh,
      embossMeshes,
    },
    warnings,
  };
}
