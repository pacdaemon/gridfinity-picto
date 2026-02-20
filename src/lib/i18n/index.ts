import { writable, derived } from 'svelte/store';
import { translations, supportedLocales, type Locale } from './translations';

const STORAGE_KEY = 'gridfinity-picto-locale';

function detectInitialLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && supportedLocales.includes(stored as Locale)) {
      return stored as Locale;
    }
  } catch {
    // localStorage unavailable
  }

  for (const lang of navigator.languages ?? [navigator.language]) {
    const prefix = lang.slice(0, 2).toLowerCase();
    if (supportedLocales.includes(prefix as Locale)) {
      return prefix as Locale;
    }
  }

  return 'en';
}

export const locale = writable<Locale>(detectInitialLocale());

locale.subscribe((value) => {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // localStorage unavailable
  }
});

export const t = derived(locale, ($locale) => translations[$locale]);

export { supportedLocales, type Locale } from './translations';
export type { TranslationSet } from './translations';
