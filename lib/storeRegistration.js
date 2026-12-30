import { confirmationRedirect } from './authFlow.js';

// Alamat disimpan pada kolom stores.address yang sudah tersedia.
// Komponen disertakan sebagai teks berlabel; belum menjadi kolom terpisah.
export function formatStoreAddress({ address = '', street = '', village = '', district = '' }) {
  const parts = [address.trim(), street.trim() && `Jalan: ${street.trim()}`,
    village.trim() && `Kelurahan/Desa: ${village.trim()}`,
    district.trim() && `Kecamatan: ${district.trim()}`];
  if (!village.trim() || !district.trim()) throw new Error('Kelurahan/Desa dan Kecamatan wajib diisi.');
  return parts.filter(Boolean).join(', ');
}

export async function registerStore(client, form, origin) {
  const address = formatStoreAddress(form);
  const name = form.name.trim();
  const phone = form.phone.trim();
  if (!name || !phone) throw new Error('Nama toko dan nomor HP wajib diisi.');

  const current = await client.auth.getSession();
  if (current.error) throw current.error;
  let session = current.data.session;
  if (!session) {
    const result = await client.auth.signUp({ email: form.email.trim(), password: form.password, ...(origin ? { options: { emailRedirectTo: confirmationRedirect(origin, 'toko') } } : {}) });
    if (result.error) throw result.error;
    session = result.data.session;
    // Supabase dapat menyembunyikan apakah email sudah terdaftar.
    if (!session) return 'confirm-email';
  }
  const userId = session.user?.id;
  if (!userId) throw new Error('Sesi tidak valid. Silakan masuk kembali.');
  const existing = await client.from('stores').select('id').eq('owner_id', userId).limit(1);
  if (existing.error) throw existing.error;
  if (existing.data?.length) return 'existing';
  const slugBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'toko';
  const created = await client.from('stores').insert({ owner_id: userId, name,
    slug: `${slugBase}-${userId.slice(0, 6)}`, phone, address });
  if (created.error) throw created.error;
  return 'created';
}
