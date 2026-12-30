'use client';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { resendConfirmation, authErrorMessage } from '../../lib/authFlow';
import SiteHeader from '../components/SiteHeader';

export default function KirimUlang() {
  const [email, setEmail] = useState('');
  const [kind, setKind] = useState('pembeli');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage(''); setError('');
    try {
      await resendConfirmation(supabase, email, window.location.origin, kind);
      setMessage('Jika alamat dapat dikonfirmasi, tautan baru akan dikirim. Periksa juga folder spam.');
    } catch (err) { setError(authErrorMessage(err)); }
    finally { setBusy(false); }
  }
  return <><SiteHeader /><main className="container-narrow">
    <h1>Kirim ulang konfirmasi</h1>
    <p>Masukkan alamat yang digunakan saat mendaftar. Tunggu sebelum mengirim kembali agar tidak melampaui batas email.</p>
    <form onSubmit={submit}>
      <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div className="field"><label htmlFor="kind">Tujuan setelah konfirmasi</label><select id="kind" value={kind} onChange={e => setKind(e.target.value)}><option value="pembeli">Akun pembeli</option><option value="toko">Lengkapi toko</option></select></div>
      {message && <div className="alert alert-warn" role="status">{message}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <button className="btn btn-navy" disabled={busy}>{busy ? 'Mengirim...' : 'Kirim ulang'}</button>
    </form>
  </main></>;
}
