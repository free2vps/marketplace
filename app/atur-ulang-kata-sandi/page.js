'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import { supabase } from '../../lib/supabase';
import { updateRecoveredPassword } from '../../lib/passwordRecovery';
import { subscribeRecovery, clearRecovery } from '../../lib/recoveryState';

export default function AturUlangKataSandi() {
  const [status, setStatus] = useState('checking');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    // Event ditangkap sejak client dibuat, termasuk sebelum komponen ini mount.
    const unsubscribe = subscribeRecovery(recovery => {
      if (active) setStatus(current => recovery ? 'ready' : current === 'ready' ? 'unavailable' : current);
    });
    const timer = setTimeout(() => { if (active) setStatus(s => s === 'checking' ? 'unavailable' : s); }, 8000);
    return () => { active = false; clearTimeout(timer); unsubscribe(); };
  }, []);
  async function submit(event) {
    event.preventDefault(); setError('');
    if (password.length < 6) { setError('Kata sandi minimal 6 karakter.'); return; }
    if (password !== confirm) { setError('Konfirmasi kata sandi tidak cocok.'); return; }
    setBusy(true);
    try {
      await updateRecoveredPassword(supabase, password, confirm);
      clearRecovery(); setPassword(''); setConfirm(''); setStatus('done');
    } catch { setError('Kata sandi belum dapat diperbarui. Tautan mungkin kedaluwarsa atau kata sandi terlalu lemah. Minta tautan baru dan coba lagi.'); }
    finally { setBusy(false); }
  }
  return <><SiteHeader /><main className="container-narrow">
    <h1>Atur ulang kata sandi</h1>
    {status === 'checking' && <p>Memeriksa tautan pemulihan...</p>}
    {status === 'unavailable' && <><p>Tautan tidak tersedia atau kedaluwarsa. Minta tautan pemulihan baru dan buka dari email pada perangkat ini.</p><Link href="/lupa-kata-sandi">Minta tautan baru</Link></>}
    {status === 'ready' && <><p>Buat kata sandi baru untuk akun yang terkait dengan tautan ini.</p><form onSubmit={submit}>
      <div className="field"><label htmlFor="password">Kata sandi baru</label><input id="password" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} /></div>
      <div className="field"><label htmlFor="confirm">Ulangi kata sandi baru</label><input id="confirm" type="password" autoComplete="new-password" required minLength={6} value={confirm} onChange={e => setConfirm(e.target.value)} /></div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <button className="btn btn-navy" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan kata sandi baru'}</button>
    </form></>}
    {status === 'done' && <><div className="alert alert-success" role="status">Kata sandi berhasil diubah. Anda masih masuk pada perangkat ini.</div><Link href="/akun">Buka akun</Link> · <Link href="/dashboard-toko">Dashboard toko</Link></>}
  </main></>;
}
