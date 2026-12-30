// Navigasi bukan otorisasi. Hak akses tetap ditegakkan oleh database dan RLS.
export async function loginDestination(client, intent) {
  const { data, error } = await client.rpc('is_admin');
  if (error) throw error;
  if (data === true) return '/admin';
  if (intent === 'toko') return '/daftar-toko';
  if (intent === 'pembeli') return '/akun';
  const userResult = await client.auth.getUser();
  if (userResult.error || !userResult.data.user) throw userResult.error || new Error('Sesi tidak tersedia');
  const stores = await client.from('stores').select('id').eq('owner_id', userResult.data.user.id).limit(1);
  if (stores.error) throw stores.error;
  return stores.data?.length ? '/dashboard-toko' : '/akun';
}
