// Tujuan tetap pada origin aplikasi; jangan memakai URL bebas dari input pengguna.
export function confirmationRedirect(origin, kind) {
  if (!['toko', 'pembeli'].includes(kind)) throw new Error('Jenis pendaftaran tidak valid.');
  const url = new URL('/konfirmasi', origin);
  url.searchParams.set('jenis', kind);
  return url.toString();
}

export async function registerBuyer(client, { email, password }, origin) {
  const result = await client.auth.signUp({
    email: email.trim(), password,
    options: { emailRedirectTo: confirmationRedirect(origin, 'pembeli') },
  });
  if (result.error) throw result.error;
  return result.data.session ? 'signed-in' : 'confirm-email';
}
