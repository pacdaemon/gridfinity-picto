import { zipSync, strToU8 } from 'fflate';
import type { AssembledModel } from '../pipeline/types';
import { hexToRgb } from '../utils/colorUtils';

const CONTENT_TYPES = `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>
</Types>`;

const RELS = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>
</Relationships>`;

function colorToSrgb(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Build a 3MF file as a Uint8Array (ZIP).
 * All bodies are merged into a single mesh with per-triangle material assignment.
 */
export function buildThreeMf(model: AssembledModel): Uint8Array {
  const allBodies = [model.baseMesh, ...model.embossMeshes];

  // Build materials
  const materials = allBodies.map((b) => ({
    name: b.name,
    color: colorToSrgb(b.color),
  }));

  // Merge all meshes into a single vertex/triangle buffer with material IDs
  let totalVerts = 0;
  let totalTris = 0;
  for (const b of allBodies) {
    totalVerts += b.mesh.vertices.length / 3;
    totalTris += b.mesh.indices.length / 3;
  }

  // Build XML
  let verticesXml = '';
  let trianglesXml = '';
  let vertexOffset = 0;

  for (let bodyIdx = 0; bodyIdx < allBodies.length; bodyIdx++) {
    const mesh = allBodies[bodyIdx].mesh;
    const numVerts = mesh.vertices.length / 3;
    const numTris = mesh.indices.length / 3;

    for (let v = 0; v < numVerts; v++) {
      const x = mesh.vertices[v * 3].toFixed(6);
      const y = mesh.vertices[v * 3 + 1].toFixed(6);
      const z = mesh.vertices[v * 3 + 2].toFixed(6);
      verticesXml += `        <vertex x="${x}" y="${y}" z="${z}"/>\n`;
    }

    for (let t = 0; t < numTris; t++) {
      const v1 = mesh.indices[t * 3] + vertexOffset;
      const v2 = mesh.indices[t * 3 + 1] + vertexOffset;
      const v3 = mesh.indices[t * 3 + 2] + vertexOffset;
      trianglesXml += `        <triangle v1="${v1}" v2="${v2}" v3="${v3}" pid="1" p1="${bodyIdx}"/>\n`;
    }

    vertexOffset += numVerts;
  }

  // Build materials XML
  let materialsXml = '';
  for (const mat of materials) {
    materialsXml += `      <base name="${mat.name}" displaycolor="${mat.color}"/>\n`;
  }

  const modelXml = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"
       xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02">
  <resources>
    <basematerials id="1">
${materialsXml}    </basematerials>
    <object id="2" type="model">
      <mesh>
        <vertices>
${verticesXml}        </vertices>
        <triangles>
${trianglesXml}        </triangles>
      </mesh>
    </object>
  </resources>
  <build>
    <item objectid="2"/>
  </build>
</model>`;

  return zipSync({
    '[Content_Types].xml': strToU8(CONTENT_TYPES),
    '_rels/.rels': strToU8(RELS),
    '3D/3dmodel.model': strToU8(modelXml),
  });
}
