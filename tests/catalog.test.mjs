import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalogPage, catalogHref, CATALOG_PAGE_SIZE, CATALOG_MAX_PAGE } from '../lib/catalog.js';

test('nomor halaman valid dan dibatasi', () => {
  assert.equal(CATALOG_PAGE_SIZE, 30);
  for (const value of [undefined, '0', '-3', '2.5', 'NaN']) assert.equal(catalogPage(value), 1);
  assert.equal(catalogPage('3'), 3);
  assert.equal(catalogPage(String(CATALOG_MAX_PAGE + 1)), CATALOG_MAX_PAGE);
});

test('tautan halaman mempertahankan pencarian, kategori, dan urutan', () => {
  assert.equal(catalogHref({}), '/');
  assert.equal(catalogHref({ q: 'kopi & teh', kategori: 'minuman', tab: 'rating', page: 2 }), '/?q=kopi+%26+teh&kategori=minuman&tab=rating&page=2');
  assert.equal(catalogHref({ q: 'kopi', tab: 'terlaris', page: 1 }), '/?q=kopi');
});
