import type { ManifoldToplevel } from 'manifold-3d';

let instance: ManifoldToplevel | null = null;

export async function getManifold(): Promise<ManifoldToplevel> {
  if (instance) return instance;
  const Module = (await import('manifold-3d')).default;
  instance = await Module();
  instance.setup();
  return instance;
}
