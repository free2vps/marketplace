'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import SiteHeader from '../components/SiteHeader';

export default function KonfirmasiPage() {
  const router = useRouter();
  const [status, setStatus] = useState('loading');
  const [kind, setKind] = useState('pembeli');
  useEffect(() => {
    let active = true;
    const requested = new URLSearchParams(window.location.search).get('jenis');
    setKind(requested === 'toko' ? 'toko' : 'pembeli');
    // getSession menunggu inisialisasi klien, termasuk pemrosesan token pada URL.
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setStatus(error ? 'error' : data.session ? 'session' : 'no-session');
      if (!error && data.session) router.replace(requested === 'toko' ? '/daftar-toko' : '/akun');
    }).catch(() => { if (active) setStatus('error'); });
    return () => { active = false; };
  }, [router]);
  const isStore = kind === 'toko';
  return <><SiteHeader /><main className="container-narrow">
    <h1>Konfirmasi akun</h1>
    {status === 'loading' && <p>Memeriksa sesi...</p>}
    {status === 'session' && <>
      <p>{isStore ? 'Akun sudah masuk. Silakan lengkapi data toko; isi data toko setelah konfirmasi.' : 'Akun sudah masuk. Selamat datang di e-Beez.'}</p>
      <Link className="btn btn-navy" href={isStore ? '/daftar-toko' : '/akun'}>{isStore ? 'Lengkapi profil toko' : 'Buka akun'}</Link>
    </>}
    {(status === 'no-session' || status === 'error') && <>
      <p>Sesi belum tersedia atau tautan sudah tidak berlaku. Jika email sudah dikonfirmasi, silakan masuk dengan email dan kata sandi. Jika belum, minta tautan konfirmasi baru.</p>
      <Link className="btn btn-navy" href={`/masuk-toko?tujuan=${kind}`}>Masuk{isStore ? ' dan lengkapi toko' : ''}</Link> <Link href="/kirim-ulang">Kirim ulang konfirmasi</Link>
    </>}
  </main></>;
}
