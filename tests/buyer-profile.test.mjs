import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_BUYER_PROFILE, validateBuyerProfile, loadBuyerProfile, saveBuyerProfile } from '../lib/buyerProfile.js';

test('profil mengharuskan nama, menerima alamat opsional dan memvalidasi kode pos', () => {
  assert.throws(() => validateBuyerProfile(EMPTY_BUYER_PROFILE), /Nama/);
  assert.throws(() => validateBuyerProfile({ full_name: 'Budi', postal_code: '123' }), /Kode pos/);
  const p = validateBuyerProfile({ full_name: ' Budi ', address_line: ' RT 1 ', postal_code: '84355' });
  assert.equal(p.full_name, 'Budi'); assert.equal(p.address_line, 'RT 1'); assert.equal(p.district, '');
  assert.throws(() => validateBuyerProfile({full_name:'A'.repeat(101)}), /panjang/);
});

test('pemilik ditetapkan oleh sesi, error database diteruskan', async () => {
  let payload;
  const client = { from: table => { assert.equal(table, 'buyer_profiles'); return { upsert: async (value, options) => { payload = value; assert.deepEqual(options, {onConflict:'user_id'}); return {}; }, select: () => ({ eq: (column, value) => { assert.equal(column, 'user_id'); assert.equal(value, 'a'); return { maybeSingle: async () => ({ data: null }) }; } }) }; } };
  await saveBuyerProfile(client, 'a', { full_name: 'Budi', user_id: 'b' });
  assert.equal(payload.user_id, 'a');
  assert.equal(await loadBuyerProfile(client, 'a'), null);
  await assert.rejects(saveBuyerProfile(client, '', {full_name:'Budi'}), /Sesi/);
  await assert.rejects(saveBuyerProfile({from: () => ({upsert: async () => ({error:new Error('RLS')})})}, 'a', {full_name:'Budi'}), /RLS/);
});
