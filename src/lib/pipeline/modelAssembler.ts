import type { ManifoldToplevel } from 'manifold-3d';
import type {
  AssembledModel,
  BlockConfig,
  FilamentMapping,
  QuantizeResult,
} from './types';
import { getManifold } from '../services/manifoldInit';
import { traceAllLayers } from './maskTrace';
import { layersToPolygons } from './svgToPolygons';
import { buildBlock, blockHeight, manifoldToMeshData } from './gridfinityBase';
import { buildEmbossLayer } from './embossBuilder';

/**
 * Full pipeline: quantized image + config + mappings -> assembled 3D model.
 */
export async function assembleModel(
  qr: QuantizeResult,
  config: BlockConfig,
  mappings: FilamentMapping[],
): Promise<AssembledModel> {
  const wasm = await getManifold();
  const topZ = blockHeight(config);

  // Build base block
  const baseManifold = buildBlock(wasm, config);
  const baseMesh = manifoldToMeshData(wasm, baseManifold);
  baseManifold.delete();

  // Find the base/background filament color (first mapping that is background or first non-skipped)
  const bgMapping = mappings.find((m) => m.skip) ?? mappings[0];
  const baseColor = bgMapping?.filamentColor ?? '#cccccc';

  // Trace non-skipped color layers
  const tracedLayers = await traceAllLayers(qr);
  const polyLayers = layersToPolygons(tracedLayers, qr);

  // Build emboss bodies
  const embossMeshes: AssembledModel['embossMeshes'] = [];

  for (const polyLayer of polyLayers) {
    const mapping = mappings.find((m) => m.paletteIndex === polyLayer.paletteIndex);
    if (!mapping || mapping.skip) continue;

    const embossManifold = buildEmbossLayer(
      wasm,
      polyLayer,
      config.embossHeight,
      topZ,
    );
    if (!embossManifold) continue;

    const mesh = manifoldToMeshData(wasm, embossManifold);
    embossManifold.delete();

    embossMeshes.push({
      mesh,
      color: mapping.filamentColor,
      name: mapping.filamentName,
    });
  }

  return {
    baseMesh: { mesh: baseMesh, color: baseColor, name: 'Base' },
    embossMeshes,
  };
}
