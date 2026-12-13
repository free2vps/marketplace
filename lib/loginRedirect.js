// Pemeriksaan ini hanya menentukan tujuan navigasi; otorisasi tetap di server/RLS.
export async function loginDestination(client) {
  const { data, error } = await client.rpc('is_admin');
  if (error) throw error;
  return data === true ? '/admin' : '/dashboard-toko';
}
