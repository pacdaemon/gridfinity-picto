import { writable } from 'svelte/store';
import type { BlockConfig } from '../pipeline/types';
import { DEFAULT_EMBOSS_HEIGHT } from '../utils/constants';

export const blockConfig = writable<BlockConfig>({
  pictogramMode: 'emboss',
  heightUnits: 1,
  magnets: true,
  embossHeight: DEFAULT_EMBOSS_HEIGHT,
  labelText: '',
  labelPosition: 'below',
  labelColor: '#ffffff',
});
