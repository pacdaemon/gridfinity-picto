import type { MeshData } from '../pipeline/types';

/**
 * Encode mesh data to a binary STL ArrayBuffer.
 */
export function meshToStl(mesh: MeshData): ArrayBuffer {
  const numTri = mesh.indices.length / 3;
  // Binary STL: 80-byte header + 4-byte tri count + 50 bytes per triangle
  const bufLen = 80 + 4 + numTri * 50;
  const buf = new ArrayBuffer(bufLen);
  const view = new DataView(buf);

  // Header (80 bytes, zeroed)
  // Triangle count
  view.setUint32(80, numTri, true);

  let offset = 84;
  for (let t = 0; t < numTri; t++) {
    const i0 = mesh.indices[t * 3];
    const i1 = mesh.indices[t * 3 + 1];
    const i2 = mesh.indices[t * 3 + 2];

    // Compute face normal
    const ax = mesh.vertices[i1 * 3] - mesh.vertices[i0 * 3];
    const ay = mesh.vertices[i1 * 3 + 1] - mesh.vertices[i0 * 3 + 1];
    const az = mesh.vertices[i1 * 3 + 2] - mesh.vertices[i0 * 3 + 2];
    const bx = mesh.vertices[i2 * 3] - mesh.vertices[i0 * 3];
    const by = mesh.vertices[i2 * 3 + 1] - mesh.vertices[i0 * 3 + 1];
    const bz = mesh.vertices[i2 * 3 + 2] - mesh.vertices[i0 * 3 + 2];
    let nx = ay * bz - az * by;
    let ny = az * bx - ax * bz;
    let nz = ax * by - ay * bx;
    const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (len > 0) { nx /= len; ny /= len; nz /= len; }

    // Normal
    view.setFloat32(offset, nx, true); offset += 4;
    view.setFloat32(offset, ny, true); offset += 4;
    view.setFloat32(offset, nz, true); offset += 4;

    // Vertices
    for (const idx of [i0, i1, i2]) {
      view.setFloat32(offset, mesh.vertices[idx * 3], true); offset += 4;
      view.setFloat32(offset, mesh.vertices[idx * 3 + 1], true); offset += 4;
      view.setFloat32(offset, mesh.vertices[idx * 3 + 2], true); offset += 4;
    }

    // Attribute byte count
    view.setUint16(offset, 0, true); offset += 2;
  }

  return buf;
}
