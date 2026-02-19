const API_BASE = 'https://api.arasaac.org/v1';
const STATIC_BASE = 'https://static.arasaac.org/pictograms';

export interface ArasaacPictogram {
  _id: number;
  keywords: { keyword: string; type: number }[];
}

export async function searchPictograms(
  query: string,
  lang = 'en',
): Promise<ArasaacPictogram[]> {
  const res = await fetch(
    `${API_BASE}/pictograms/${lang}/search/${encodeURIComponent(query)}`,
  );
  if (!res.ok) return [];
  return res.json();
}

export function pictogramUrl(id: number, resolution: 300 | 500 | 2500 = 300): string {
  return `${STATIC_BASE}/${id}/${id}_${resolution}.png`;
}
