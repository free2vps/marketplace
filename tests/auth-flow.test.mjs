import { test } from 'node:test';
import assert from 'node:assert/strict';
import { confirmationRedirect, registerBuyer } from '../lib/authFlow.js';

test('redirect konfirmasi hanya ke jalur tetap di origin aplikasi', () => {
  assert.equal(confirmationRedirect('https://e-beez.hivecomp.my.id', 'toko'), 'https://e-beez.hivecomp.my.id/konfirmasi?jenis=toko');
  assert.throws(() => confirmationRedirect('https://e-beez.hivecomp.my.id', 'admin'));
});
test('pendaftaran pembeli menggunakan tujuan konfirmasi dan meneruskan error', async () => {
  let input;
  const client = { auth: { signUp: async (value) => { input = value; return { data: { session: null } }; } } };
  assert.equal(await registerBuyer(client, {email:' x@example.com ', password:'secret'}, 'https://example.com'), 'confirm-email');
  assert.equal(input.email, 'x@example.com');
  assert.equal(input.options.emailRedirectTo, 'https://example.com/konfirmasi?jenis=pembeli');
  client.auth.signUp = async () => ({ error: new Error('gagal') });
  await assert.rejects(registerBuyer(client, {email:'x@example.com',password:'secret'}, 'https://example.com'), /gagal/);
});
