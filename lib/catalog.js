export const CATALOG_PAGE_SIZE = 30;
export const CATALOG_MAX_PAGE = 1000;

export function catalogPage(value) {
  const n = Number(value);
  return Number.isSafeInteger(n) ? Math.max(1, Math.min(n, CATALOG_MAX_PAGE)) : 1;
}

export function catalogHref({ q, kategori, tab, page } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (kategori) params.set('kategori', kategori);
  if (tab && tab !== 'terlaris') params.set('tab', tab);
  if (page && page > 1) params.set('page', String(catalogPage(page)));
  const query = params.toString();
  return query ? `/?${query}` : '/';
}
