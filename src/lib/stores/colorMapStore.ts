import { writable, derived } from 'svelte/store';
import type { FilamentMapping, QuantizeResult } from '../pipeline/types';
import { rgbToHex } from '../utils/colorUtils';

export const quantizeResult = writable<QuantizeResult | null>(null);
export const filamentMappings = writable<FilamentMapping[]>([]);

/** Derive active (non-skipped, non-background) layers */
export const activeLayers = derived(filamentMappings, ($mappings) =>
  $mappings.filter((m) => !m.skip),
);

export function initMappingsFromPalette(result: QuantizeResult): void {
  const mappings: FilamentMapping[] = result.palette.map((entry, i) => ({
    paletteIndex: i,
    originalColor: entry.color,
    filamentColor: rgbToHex(entry.color),
    filamentName: entry.isBackground ? 'Background' : `Color ${i}`,
    skip: entry.isBackground,
  }));
  filamentMappings.set(mappings);
  quantizeResult.set(result);
}

export function updateMapping(
  index: number,
  update: Partial<FilamentMapping>,
): void {
  filamentMappings.update((prev) =>
    prev.map((m, i) => (i === index ? { ...m, ...update } : m)),
  );
}
