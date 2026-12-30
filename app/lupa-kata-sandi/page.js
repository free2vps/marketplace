'use client';

import { useState } from 'react';
import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import { supabase } from '../../lib/supabase';
import { authErrorMessage } from '../../lib/authFlow';
import { requestPasswordRecovery } from '../../lib/passwordRecovery';

export default function LupaKataSandi() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setBusy(true); setNotice(''); setError('');
    try {
      await requestPasswordRecovery(supabase, email, window.location.origin);
      setNotice('Jika akun dapat dipulihkan, tautan akan dikirim ke email. Periksa juga folder spam.');
    } catch (err) { setError(authErrorMessage(err)); }
    finally { setBusy(false); }
  }
  return <><SiteHeader /><main className="container-narrow">
    <h1>Lupa kata sandi</h1>
    <p>Masukkan email akun pembeli atau toko. Jangan bagikan tautan pemulihan kepada siapa pun.</p>
    <form onSubmit={submit}>
      <div className="field"><label htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} /></div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {notice && <div className="alert alert-success" role="status">{notice}</div>}
      <button className="btn btn-navy" disabled={busy}>{busy ? 'Mengirim...' : 'Kirim tautan pemulihan'}</button>
    </form>
    <p><Link href="/masuk-toko">Kembali ke masuk</Link></p>
  </main></>;
}
