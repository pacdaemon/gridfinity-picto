import * as THREE from 'three';
import type { MeshData } from '../pipeline/types';

/**
 * Convert our MeshData to a THREE.Mesh with the given color.
 */
export function meshDataToThreeMesh(data: MeshData, color: string): THREE.Mesh {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data.vertices, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
  geometry.setIndex(new THREE.BufferAttribute(data.indices, 1));

  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: 0.6,
    metalness: 0.1,
  });

  return new THREE.Mesh(geometry, material);
}
