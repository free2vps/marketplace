'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { EMPTY_BUYER_PROFILE, loadBuyerProfile, saveBuyerProfile, validateBuyerProfile } from '../../lib/buyerProfile';
import SiteHeader from '../components/SiteHeader';

const FIELDS = [
  { key: 'full_name', label: 'Nama lengkap', max: 100, auto: 'name', required: true },
  { key: 'phone', label: 'Nomor HP / WhatsApp', max: 30, auto: 'tel', type: 'tel' },
  { key: 'address_line', label: 'Alamat dan patokan', max: 200, auto: 'street-address' },
  { key: 'village', label: 'Kelurahan / Desa', max: 100 },
  { key: 'district', label: 'Kecamatan', max: 100 },
  { key: 'city', label: 'Kabupaten / Kota', max: 100, auto: 'address-level2' },
  { key: 'province', label: 'Provinsi', max: 100, auto: 'address-level1' },
  { key: 'postal_code', label: 'Kode pos', max: 5, auto: 'postal-code', inputMode: 'numeric' },
];

export default function AkunPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(EMPTY_BUYER_PROFILE);
  const [loading, setLoading] = useState(true);
  const [profileAvailable, setProfileAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data, error: authError } = await supabase.auth.getUser();
        if (!active) return;
        if (authError || !data.user) { router.replace('/masuk-toko?tujuan=pembeli'); return; }
        setUser(data.user);
        try {
          const saved = await loadBuyerProfile(supabase, data.user.id);
          if (!active) return;
          setProfile(saved || { ...EMPTY_BUYER_PROFILE, full_name: data.user.user_metadata?.full_name || '' });
          setProfileAvailable(true);
        } catch {
          if (active) setError('Profil dan alamat belum dapat dimuat. Coba lagi atau hubungi pengelola; data sebelumnya tidak akan ditimpa.');
        }
      } catch {
        if (active) setError('Akun tidak dapat dimuat. Coba lagi.');
      } finally { if (active) setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [router]);

  async function save(e) {
    e.preventDefault(); setError(''); setNotice('');
    try { validateBuyerProfile(profile); } catch (err) { setError(err.message); return; }
    setBusy(true);
    try {
      await saveBuyerProfile(supabase, user?.id, profile);
      setNotice('Profil dan alamat berhasil disimpan.');
    } catch { setError('Profil belum dapat disimpan. Periksa koneksi dan coba lagi.'); }
    finally { setBusy(false); }
  }

  async function signOut() {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError('Gagal keluar. Coba lagi.');
    else router.replace('/');
  }
  return <><SiteHeader /><main className="container-narrow">
    <h1>Akun saya</h1>
    {loading ? <p>Memuat...</p> : <>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {user && <>
        <p>Email akun: <strong>{user.email}</strong></p>
        <h2>Profil dan alamat utama</h2>
        <p>Lengkapi sekarang atau nanti. Hanya nama yang wajib; alamat belum digunakan untuk checkout dan tidak dibagikan kepada toko melalui fitur ini.</p>
        {profileAvailable && <form onSubmit={save}>
          {FIELDS.map(field => <div className="field" key={field.key}>
            <label htmlFor={field.key}>{field.label}{!field.required && ' (opsional)'}</label>
            <input id={field.key} type={field.type || 'text'} autoComplete={field.auto} inputMode={field.inputMode} required={field.required} maxLength={field.max} value={profile[field.key]} onChange={e => setProfile(prev => ({ ...prev, [field.key]: e.target.value }))} />
          </div>)}
          {notice && <div className="alert alert-success" role="status">{notice}</div>}
          <button className="btn btn-navy" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan profil dan alamat'}</button>
        </form>}
        <p style={{ marginTop: 20 }}>Akun pembeli belum terhubung ke riwayat pesanan. Pemesanan aplikasi masih ditutup.</p>
        <p><Link href="/">Lihat katalog</Link> · <Link href="/daftar-toko">Buka toko</Link> · <Link href="/dashboard-toko">Dashboard toko</Link></p>
        <button className="btn btn-outline" type="button" onClick={signOut}>Keluar</button></>}
    </>}
  </main></>;
}
