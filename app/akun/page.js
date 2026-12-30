'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import SiteHeader from '../components/SiteHeader';

export default function AkunPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!active) return;
      if (authError || !data.user) { router.replace('/masuk-toko?tujuan=pembeli'); return; }
      setUser(data.user); setLoading(false);
    }).catch(() => { if (active) { setError('Akun tidak dapat dimuat. Coba lagi.'); setLoading(false); } });
    return () => { active = false; };
  }, [router]);
  async function signOut() {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError('Gagal keluar. Coba lagi.');
    else router.replace('/');
  }
  return <><SiteHeader /><main className="container-narrow">
    <h1>Akun saya</h1>
    {loading ? <p>Memuat...</p> : <>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {user && <><p>Nama: {user.user_metadata?.full_name || 'Belum diisi'}</p><p>Email: {user.email}</p>
        <p>Akun pembeli belum terhubung ke riwayat pesanan. Pemesanan aplikasi masih ditutup.</p>
        <p><Link href="/">Lihat katalog</Link> · <Link href="/daftar-toko">Buka toko</Link> · <Link href="/dashboard-toko">Dashboard toko</Link></p>
        <button className="btn btn-outline" type="button" onClick={signOut}>Keluar</button></>}
    </>}
  </main></>;
}
