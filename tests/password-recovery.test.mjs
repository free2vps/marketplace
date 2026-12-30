import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recoveryRedirect, requestPasswordRecovery, updateRecoveredPassword } from '../lib/passwordRecovery.js';

test('pemulihan menggunakan rute tetap dan email dibersihkan', async () => {
  let params;
  const client = { auth: { resetPasswordForEmail: async (...args) => { params = args; return { error: null }; } } };
  assert.equal(recoveryRedirect('https://example.com'), 'https://example.com/atur-ulang-kata-sandi');
  await requestPasswordRecovery(client, ' a@example.com ', 'https://example.com');
  assert.deepEqual(params, ['a@example.com', {redirectTo:'https://example.com/atur-ulang-kata-sandi'}]);
  await assert.rejects(requestPasswordRecovery({auth:{resetPasswordForEmail:async () => ({error:new Error('limit')})}}, 'a@example.com', 'https://example.com'), /limit/);
});

test('kata sandi baru divalidasi sebelum pembaruan dan error diteruskan', async () => {
  let calls = 0;
  const client = {auth:{ updateUser: async payload => { calls++; assert.deepEqual(payload, {password:'sandi-baru'}); return {error:null}; } }};
  await assert.rejects(updateRecoveredPassword(client, 'a', 'a'), /minimal/);
  await assert.rejects(updateRecoveredPassword(client, 'sandi-baru', 'lainnya'), /tidak cocok/);
  assert.equal(calls, 0);
  await updateRecoveredPassword(client, 'sandi-baru', 'sandi-baru');
  assert.equal(calls, 1);
  await assert.rejects(updateRecoveredPassword({auth:{updateUser:async () => ({error:new Error('expired')})}}, 'sandi-baru','sandi-baru'), /expired/);
});

test('event recovery tersimpan dalam memori untuk pelanggan yang mendaftar belakangan', async () => {
  const { observeRecoveryEvent, subscribeRecovery, clearRecovery } = await import('../lib/recoveryState.js');
  clearRecovery();
  observeRecoveryEvent('INITIAL_SESSION', { user: {} });
  let state = true;
  const unsubscribe = subscribeRecovery(value => { state = value; });
  assert.equal(state, false);
  observeRecoveryEvent('PASSWORD_RECOVERY', { user: {} });
  assert.equal(state, true);
  unsubscribe();
  let late;
  const stop = subscribeRecovery(value => { late = value; });
  assert.equal(late, true);
  observeRecoveryEvent('SIGNED_OUT', null);
  assert.equal(late, false);
  stop();
});
