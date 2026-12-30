export const EMPTY_BUYER_PROFILE = Object.freeze({ full_name: '', phone: '', address_line: '', village: '', district: '', city: '', province: '', postal_code: '' });

export function validateBuyerProfile(values) {
  const profile = {};
  for (const [key, max] of Object.entries({ full_name: 100, phone: 30, address_line: 200, village: 100, district: 100, city: 100, province: 100, postal_code: 5 })) {
    const value = String(values[key] ?? '').trim();
    if (value.length > max) throw new Error('Data terlalu panjang. Periksa kembali isian Anda.');
    profile[key] = value;
  }
  if (!profile.full_name) throw new Error('Nama lengkap wajib diisi.');
  if (profile.postal_code && !/^\d{5}$/.test(profile.postal_code)) throw new Error('Kode pos harus terdiri dari 5 angka.');
  return profile;
}

export async function loadBuyerProfile(client, userId) {
  const { data, error } = await client.from('buyer_profiles').select('full_name,phone,address_line,village,district,city,province,postal_code').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveBuyerProfile(client, userId, values) {
  if (!userId) throw new Error('Sesi tidak tersedia. Silakan masuk kembali.');
  const profile = validateBuyerProfile(values);
  const { error } = await client.from('buyer_profiles').upsert({ user_id: userId, ...profile }, { onConflict: 'user_id' });
  if (error) throw error;
}
