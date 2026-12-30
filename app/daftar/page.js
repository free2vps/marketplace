'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { registerBuyer } from '../../lib/authFlow';
import SiteHeader from '../components/SiteHeader';

export default function DaftarPembeli() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const result = await registerBuyer(supabase, { email, password }, window.location.origin);
      setPassword('');
      setNotice(result === 'signed-in' ? 'Akun sudah masuk. Anda dapat kembali ke katalog.' : 'Jika alamat dapat didaftarkan, periksa email atau spam untuk konfirmasi.');
    } catch (e) { setError(e.message || 'Pendaftaran gagal. Coba lagi.'); }
    finally { setBusy(false); }
  }
  return <><SiteHeader /><main className="container-narrow">
    <h1>Daftar pembeli</h1>
    <p>Buat akun untuk masuk ke e-Beez. Pemesanan melalui aplikasi belum dibuka; Anda masih bisa menghubungi toko melalui WhatsApp.</p>
    <form onSubmit={submit}>
      <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div className="field"><label htmlFor="password">Kata sandi</label><input id="password" type="password" autoComplete="new-password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} /></div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {notice && <div className="alert alert-warn" role="status">{notice}</div>}
      <button className="btn btn-navy" disabled={busy}>{busy ? 'Memproses...' : 'Daftar pembeli'}</button>
    </form>
    <p style={{ marginTop: 20 }}>Sudah punya akun? <Link href="/masuk-toko?tujuan=pembeli">Masuk</Link></p>
  </main></>;
}
