import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatStoreAddress, registerStore } from '../lib/storeRegistration.js';

const form = { name: ' Toko Contoh ', phone: ' 08000 ', address: ' RT 1 ', street: ' Merdeka ', village: ' Desa A ', district: ' Kecamatan B ', email: 'toko@example.com', password: 'contoh' };

test('alamat terdiri dari komponen yang diminta dan memerlukan desa serta kecamatan', () => {
  assert.equal(formatStoreAddress(form), 'RT 1, Jalan: Merdeka, Kelurahan/Desa: Desa A, Kecamatan: Kecamatan B');
  assert.equal(formatStoreAddress({ village: 'A', district: 'B' }), 'Kelurahan/Desa: A, Kecamatan: B');
  assert.throws(() => formatStoreAddress({ ...form, village: ' ' }), /wajib diisi/);
  assert.throws(() => formatStoreAddress({ ...form, district: '' }), /wajib diisi/);
});

test('konfirmasi email tidak membuat toko sebelum ada sesi', async () => {
  const client = { auth: { getSession: async () => ({ data: { session: null } }), signUp: async () => ({ data: { session: null } }) }, from: () => { throw new Error('tidak boleh memanggil tabel'); } };
  assert.equal(await registerStore(client, form), 'confirm-email');
});

test('pengguna yang sudah masuk dapat melengkapi toko tanpa signup ulang', async () => {
  let saved;
  const client = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'abcdef99-user' } } } }), signUp: async () => { throw new Error('signup ulang'); } },
    from: () => ({ select: () => ({ eq: (key, value) => { assert.equal(key, 'owner_id'); assert.equal(value, 'abcdef99-user'); return { limit: async () => ({ data: [] }) }; } }), insert: async (payload) => { saved = payload; return {}; } }),
  };
  assert.equal(await registerStore(client, form), 'created');
  assert.deepEqual(saved, { owner_id: 'abcdef99-user', name: 'Toko Contoh', phone: '08000', address: 'RT 1, Jalan: Merdeka, Kelurahan/Desa: Desa A, Kecamatan: Kecamatan B', slug: 'toko-contoh-abcdef' });
});

test('toko yang sudah ada tidak dibuat lagi dan kesalahan RLS diteruskan', async () => {
  let exists = true;
  const client = { auth: { getSession: async () => ({ data: { session: { user: { id: 'abcdef' } } } }) },
    from: () => ({ select: () => ({ eq: () => ({ limit: async () => ({ data: exists ? [{ id: 'ada' }] : [] }) }) }), insert: async () => ({ error: new Error('ditolak RLS') }) }) };
  assert.equal(await registerStore(client, form), 'existing');
  exists = false;
  await assert.rejects(registerStore(client, form), /ditolak RLS/);
});

test('signup dengan sesi langsung tetap membuat toko', async () => {
  let inserted = 0;
  const client = { auth: { getSession: async () => ({ data: { session: null } }), signUp: async () => ({ data: { session: { user: { id: 'abcdef' } } } }) },
    from: () => ({ select: () => ({ eq: () => ({ limit: async () => ({ data: [] }) }) }), insert: async () => { inserted++; return {}; } }) };
  assert.equal(await registerStore(client, form), 'created');
  assert.equal(inserted, 1);
});

test('pendaftaran toko mengarahkan konfirmasi ke halaman pelengkapan', async () => {
  let options;
  const client = { auth: { getSession: async () => ({ data: { session: null } }), signUp: async (args) => { options = args.options; return { data: { session: null } }; } } };
  assert.equal(await registerStore(client, form, 'https://e-beez.hivecomp.my.id'), 'confirm-email');
  assert.equal(options.emailRedirectTo, 'https://e-beez.hivecomp.my.id/konfirmasi?jenis=toko');
});
