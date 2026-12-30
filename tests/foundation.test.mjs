import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { orderBreakdown, commissionOf } from '../lib/fees.js';
import { parseSettings } from '../lib/settings.js';
import { isAuthorizedCron } from '../lib/cronAuth.js';
import * as midtrans from '../lib/payments/midtrans.js';
import * as tripay from '../lib/payments/tripay.js';
import * as xendit from '../lib/payments/xendit.js';
const env = { ...process.env };
afterEach(() => { process.env = { ...env }; });

test('perhitungan komisi dan biaya COD/QRIS', () => {
  assert.equal(commissionOf(25000, 2.5), 625);
  const cod = orderBreakdown({ goods: 25000, shipping: 5000, commissionPercent: 2.5, serviceFee: 1000 });
  assert.equal(cod.total, 31000); assert.equal(cod.gatewayFee, 0); assert.equal(cod.storeNet, 24375);
  const qris = orderBreakdown({ goods: 25000, shipping: 5000, commissionPercent: 2.5, serviceFee: 1000, method: 'qris' });
  assert.equal(qris.gatewayFee, 217); assert.equal(qris.platformNet, 1408);
});
test('saklar nonaktif secara default', () => {
  const a = parseSettings([]);
  assert.equal(a.webOrdersOn, false); assert.equal(a.onlinePaymentOn, false); assert.equal(a.courierOn, false); assert.equal(a.freeProductLimit, 10);
  assert.equal(parseSettings([{ key: 'feature.web_orders', value: 'true' }]).webOrdersOn, false);
});
test('cron memerlukan secret yang cukup panjang dan benar', () => {
  const req = token => new Request('https://example.test/api/cron/daily', { headers: { authorization: `Bearer ${token}` } });
  delete process.env.CRON_SECRET; assert.equal(isAuthorizedCron(req('anything')), false);
  process.env.CRON_SECRET = 'short'; assert.equal(isAuthorizedCron(req('short')), false);
  process.env.CRON_SECRET = 'dummy-secret-123456789';
  assert.equal(isAuthorizedCron(req('wrong')), false); assert.equal(isAuthorizedCron(req('dummy-secret-123456789')), true);
});
test('Midtrans menolak kunci kosong dan signature hasil manipulasi', () => {
  delete process.env.MIDTRANS_SERVER_KEY;
  const body = { order_id: 'DUMMY', status_code: '200', gross_amount: '31000.00' };
  const sig = key => crypto.createHash('sha512').update(`${body.order_id}${body.status_code}${body.gross_amount}${key}`).digest('hex');
  body.signature_key = sig('undefined'); assert.equal(midtrans.verifyNotification(body), false);
  process.env.MIDTRANS_SERVER_KEY = 'dummy-key'; body.signature_key = sig('dummy-key');
  assert.equal(midtrans.verifyNotification(body), true); assert.equal(midtrans.verifyNotification({ ...body, gross_amount: '1.00' }), false);
});
test('TriPay menolak kunci kosong dan perubahan payload', () => {
  delete process.env.TRIPAY_PRIVATE_KEY; const raw = '{"status":"PAID"}';
  const sig = key => crypto.createHmac('sha256', key).update(raw).digest('hex');
  assert.equal(tripay.verifyCallback(raw, sig('')), false); process.env.TRIPAY_PRIVATE_KEY = 'dummy-key';
  assert.equal(tripay.verifyCallback(raw, sig('dummy-key')), true); assert.equal(tripay.verifyCallback(raw + ' ', sig('dummy-key')), false);
});
test('Xendit memerlukan token benar', () => {
  delete process.env.XENDIT_CALLBACK_TOKEN; assert.equal(xendit.verifyCallback(new Headers()), false);
  process.env.XENDIT_CALLBACK_TOKEN = 'dummy-token';
  assert.equal(xendit.verifyCallback(new Headers({ 'x-callback-token': 'dummy-token' })), true);
  assert.equal(xendit.verifyCallback(new Headers({ 'x-callback-token': 'salah' })), false);
});

test('login mengarahkan admin dan toko sesuai hasil pemeriksaan peran', async () => {
  const { loginDestination } = await import('../lib/loginRedirect.js');
  assert.equal(await loginDestination({ rpc: async name => { assert.equal(name, 'is_admin'); return { data: true, error: null }; } }), '/admin');
  const client = { rpc: async () => ({ data: false, error: null }), auth: { getUser: async () => ({ data: { user: { id: 'user' } } }) }, from: () => ({ select: () => ({ eq: () => ({ limit: async () => ({ data: [] }) }) }) }) };
  assert.equal(await loginDestination(client), '/akun');
  assert.equal(await loginDestination(client, 'toko'), '/daftar-toko');
  assert.equal(await loginDestination(client, 'pembeli'), '/akun');
  client.from = () => ({ select: () => ({ eq: () => ({ limit: async () => ({ data: [{ id: 'toko' }] }) }) }) });
  assert.equal(await loginDestination(client), '/dashboard-toko');
  await assert.rejects(() => loginDestination({ rpc: async () => ({ data: null, error: new Error('gagal') }) }), /gagal/);
});
