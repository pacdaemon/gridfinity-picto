import { writable } from 'svelte/store';
import { searchPictograms, type ArasaacPictogram } from '../services/arasaac';

export const searchResults = writable<ArasaacPictogram[]>([]);
export const selectedPictogram = writable<ArasaacPictogram | null>(null);
export const searching = writable(false);

let debounceTimer: ReturnType<typeof setTimeout>;

export function debouncedSearch(query: string, delay = 300): void {
  clearTimeout(debounceTimer);
  if (!query.trim()) {
    searchResults.set([]);
    searching.set(false);
    return;
  }
  searching.set(true);
  debounceTimer = setTimeout(async () => {
    const results = await searchPictograms(query);
    searchResults.set(results.slice(0, 50));
    searching.set(false);
  }, delay);
}
