import { zipSync, strToU8 } from 'fflate';
import type { AssembledModel } from '../pipeline/types';
import { meshToStl } from './stlExport';
import { buildThreeMf } from './threeMfExport';

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadThreeMf(model: AssembledModel, filename = 'gridfinity-picto.3mf'): void {
  const data = buildThreeMf(model);
  downloadBlob(new Blob([data.buffer as ArrayBuffer], { type: 'application/vnd.ms-package.3dmanufacturing-3dmodel+xml' }), filename);
}

export function downloadSingleStl(model: AssembledModel, filename = 'gridfinity-picto.stl'): void {
  const stl = meshToStl(model.baseMesh.mesh);
  downloadBlob(new Blob([stl], { type: 'application/octet-stream' }), filename);
}

export function downloadStlZip(model: AssembledModel, filename = 'gridfinity-picto-stl.zip'): void {
  const files: Record<string, Uint8Array> = {};

  // Base STL
  const baseStl = meshToStl(model.baseMesh.mesh);
  files['base.stl'] = new Uint8Array(baseStl);

  // Emboss STLs
  for (let i = 0; i < model.embossMeshes.length; i++) {
    const emboss = model.embossMeshes[i];
    const name = emboss.name.replace(/[^a-zA-Z0-9_-]/g, '_');
    const stl = meshToStl(emboss.mesh);
    files[`${name}_${i}.stl`] = new Uint8Array(stl);
  }

  const zipped = zipSync(files);
  downloadBlob(new Blob([zipped.buffer as ArrayBuffer], { type: 'application/zip' }), filename);
}
