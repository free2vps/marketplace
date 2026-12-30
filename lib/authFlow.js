// Tujuan tetap pada origin aplikasi; jangan memakai URL bebas dari input pengguna.
export function confirmationRedirect(origin, kind) {
  if (!['toko', 'pembeli'].includes(kind)) throw new Error('Jenis pendaftaran tidak valid.');
  const url = new URL('/konfirmasi', origin);
  url.searchParams.set('jenis', kind);
  return url.toString();
}

export async function registerAccount(client, { email, password, name = '' }, origin, kind) {
  const options = { emailRedirectTo: confirmationRedirect(origin, kind) };
  if (kind === 'pembeli' && name.trim()) options.data = { full_name: name.trim().slice(0, 100) };
  const result = await client.auth.signUp({ email: email.trim(), password, options });
  if (result.error) throw result.error;
  return result.data.session ? 'signed-in' : 'confirm-email';
}

export function registerBuyer(client, fields, origin) {
  return registerAccount(client, fields, origin, 'pembeli');
}

export async function resendConfirmation(client, email, origin, kind) {
  const { error } = await client.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: confirmationRedirect(origin, kind) } });
  if (error) throw error;
}

export function authErrorMessage(error) {
  const code = error?.code;
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || error?.status === 429) return 'Terlalu banyak permintaan. Tunggu beberapa saat sebelum mencoba lagi.';
  if (code === 'invalid_credentials') return 'Email atau kata sandi tidak sesuai.';
  if (code === 'email_not_confirmed') return 'Email belum dikonfirmasi. Periksa kotak masuk atau minta tautan baru.';
  if (code === 'weak_password') return 'Kata sandi terlalu lemah. Gunakan kata sandi yang lebih kuat.';
  return 'Permintaan belum berhasil. Periksa data dan koneksi, lalu coba lagi.';
}
