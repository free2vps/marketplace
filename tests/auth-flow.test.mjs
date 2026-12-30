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

test('akun toko didaftarkan sebelum data toko dan konfirmasi bisa dikirim ulang', async () => {
  const { registerAccount, resendConfirmation, authErrorMessage } = await import('../lib/authFlow.js');
  let signup, resend;
  const client = { auth: {
    signUp: async value => { signup = value; return { data: { session: null } }; },
    resend: async value => { resend = value; return { error: null }; },
  } };
  assert.equal(await registerAccount(client, {email:'store@example.com', password:'abcdef'}, 'https://example.com', 'toko'), 'confirm-email');
  assert.equal(signup.options.emailRedirectTo, 'https://example.com/konfirmasi?jenis=toko');
  assert.equal(signup.options.data, undefined);
  await resendConfirmation(client, ' store@example.com ', 'https://example.com', 'toko');
  assert.equal(resend.email, 'store@example.com');
  assert.equal(resend.type, 'signup');
  assert.match(authErrorMessage({status:429}), /Terlalu banyak/);
  assert.equal(authErrorMessage({message:'detail rahasia'}).includes('rahasia'), false);
});

test('nama pembeli disimpan sebagai metadata tampilan, bukan peran', async () => {
  const { registerBuyer } = await import('../lib/authFlow.js');
  let signup;
  const client = { auth: { signUp: async value => { signup = value; return { data: { session: null } }; } } };
  await registerBuyer(client, {email:'a@example.com', password:'abcdef', name:'  Pembeli  '}, 'https://example.com');
  assert.deepEqual(signup.options.data, { full_name: 'Pembeli' });
});
