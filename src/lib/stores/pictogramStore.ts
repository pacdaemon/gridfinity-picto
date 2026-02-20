import { writable, get } from 'svelte/store';
import { searchPictograms, type ArasaacPictogram } from '../services/arasaac';
import { locale } from '../i18n';

export const searchResults = writable<ArasaacPictogram[]>([]);
export const selectedPictogram = writable<ArasaacPictogram | null>(null);
export const searching = writable(false);

let debounceTimer: ReturnType<typeof setTimeout>;
let lastQuery = '';

export function debouncedSearch(query: string, delay = 300): void {
  clearTimeout(debounceTimer);
  lastQuery = query;
  if (!query.trim()) {
    searchResults.set([]);
    searching.set(false);
    return;
  }
  searching.set(true);
  debounceTimer = setTimeout(async () => {
    const results = await searchPictograms(query, get(locale));
    searchResults.set(results.slice(0, 50));
    searching.set(false);
  }, delay);
}

// Re-trigger search when locale changes
locale.subscribe(() => {
  if (lastQuery.trim()) {
    debouncedSearch(lastQuery);
  }
});
