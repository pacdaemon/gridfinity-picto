import { writable } from 'svelte/store';
import type { AssembledModel } from '../pipeline/types';

export const assembledModel = writable<AssembledModel | null>(null);
export const modelBuilding = writable(false);
export const modelError = writable<string | null>(null);
export const modelWarnings = writable<string[]>([]);
