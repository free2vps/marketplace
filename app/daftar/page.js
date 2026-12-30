'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { registerBuyer, resendConfirmation, authErrorMessage } from '../../lib/authFlow';
import SiteHeader from '../components/SiteHeader';

export default function DaftarPembeli() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [awaiting, setAwaiting] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const result = await registerBuyer(supabase, { email, password, name }, window.location.origin);
      setPassword(''); setAwaiting(result === 'confirm-email');
      setNotice(result === 'signed-in' ? 'Akun sudah masuk. Buka halaman akun Anda.' : 'Jika alamat dapat didaftarkan, periksa email atau spam untuk konfirmasi.');
    } catch (e) { setError(authErrorMessage(e)); }
    finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true); setError(''); setNotice('');
    try {
      await resendConfirmation(supabase, email, window.location.origin, 'pembeli');
      setNotice('Jika alamat dapat dikonfirmasi, tautan baru akan dikirim. Periksa juga folder spam.');
    } catch (e) { setError(authErrorMessage(e)); }
    finally { setBusy(false); }
  }
  return <><SiteHeader /><main className="container-narrow">
    <h1>Daftar pembeli</h1>
    <p>Buat akun terlebih dahulu. Setelah konfirmasi email dan masuk, Anda dapat mengisi nomor HP dan alamat utama di Akun saya. Pemesanan aplikasi belum dibuka; hubungi toko melalui WhatsApp.</p>
    <form onSubmit={submit}>
      <div className="field"><label htmlFor="name">Nama lengkap</label><input id="name" autoComplete="name" required maxLength={100} value={name} onChange={e => setName(e.target.value)} /></div>
      <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div className="field"><label htmlFor="password">Kata sandi</label><input id="password" type="password" autoComplete="new-password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} /><span className="muted small">Minimal 6 karakter.</span></div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {notice && <div className="alert alert-warn" role="status">{notice}</div>}
      <button className="btn btn-navy" disabled={busy}>{busy ? 'Memproses...' : 'Daftar pembeli'}</button>
    </form>
    {awaiting && <button className="btn btn-outline" type="button" disabled={busy} onClick={resend}>Kirim ulang email konfirmasi</button>}
    <p style={{ marginTop: 20 }}>Sudah punya akun? <Link href="/masuk-toko?tujuan=pembeli">Masuk</Link> · <Link href="/akun">Akun saya</Link></p>
  </main></>;
}
