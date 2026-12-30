'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { registerStore } from '../../lib/storeRegistration';
import { registerAccount, resendConfirmation, authErrorMessage } from '../../lib/authFlow';
import SiteHeader from '../components/SiteHeader';

export default function DaftarTokoPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', phone: '', address: '', street: '', village: '', district: '', email: '', password: '' });
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [awaitingEmail, setAwaitingEmail] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError('Sesi tidak dapat diperiksa. Muat ulang halaman.');
      else setSession(data.session);
      setCheckingSession(false);
    }).catch(() => {
      if (active) { setError('Sesi tidak dapat diperiksa. Muat ulang halaman.'); setCheckingSession(false); }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  function update(field, value) { setForm((prev) => ({ ...prev, [field]: value })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const result = session
        ? await registerStore(supabase, form, window.location.origin)
        : await registerAccount(supabase, form, window.location.origin, 'toko');
      if (result === 'confirm-email') {
        setForm((prev) => ({ ...prev, password: '' }));
        setAwaitingEmail(true);
        setNotice('Jika alamat dapat didaftarkan, periksa kotak masuk atau spam. Setelah konfirmasi, masuk untuk mengisi profil toko.');
      } else if (result === 'signed-in') {
        setNotice('Akun siap. Sekarang lengkapi profil toko.');
      } else {
        router.push('/dashboard-toko');
      }
    } catch (err) {
      setError(session ? (err.message || 'Profil belum dapat disimpan.') : authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setLoading(true); setError(null); setNotice(null);
    try {
      await resendConfirmation(supabase, form.email, window.location.origin, 'toko');
      setNotice('Jika alamat dapat dikonfirmasi, tautan baru akan dikirim. Periksa juga folder spam.');
    } catch (err) { setError(authErrorMessage(err)); }
    finally { setLoading(false); }
  }

  async function signOut() {
    setError(null);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError('Tidak dapat keluar. Coba lagi.');
    else setSession(null);
  }

  return (
    <>
      <SiteHeader />
      <div className="auth">
        <aside className="auth-aside">
          <h2>Buka tokomu di depan pembeli Taliwang</h2>
          <p>Daftar, aktifkan langganan, lalu atur sendiri produk dan harga tokomu.</p>
        </aside>
        <main className="auth-main">
          <div className="auth-card">
            <h1>Daftar toko</h1>
            <p className="muted">{session ? 'Langkah 2 dari 2: lengkapi profil toko untuk akun yang sedang masuk.' : 'Langkah 1 dari 2: buat akun dan konfirmasi email. Setelah itu, isi profil toko.'}</p>
            {session && <p className="muted small">Masuk sebagai {session.user?.email || 'akun saat ini'}. <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>Keluar / ganti akun</button></p>}
            <form onSubmit={handleSubmit}>
              {session && <>
              <div className="field">
                <label htmlFor="name">Nama toko</label>
                <input id="name" required maxLength={150} value={form.name} onChange={(e) => update('name', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="phone">Nomor HP / WhatsApp</label>
                <input id="phone" required type="tel" maxLength={30} value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="address">Alamat / patokan <span className="muted">(opsional)</span></label>
                <input id="address" maxLength={200} value={form.address} onChange={(e) => update('address', e.target.value)} placeholder="Nomor rumah, RT/RW, atau patokan" />
              </div>
              <div className="field">
                <label htmlFor="street">Jalan <span className="muted">(opsional)</span></label>
                <input id="street" maxLength={150} value={form.street} onChange={(e) => update('street', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="village">Kelurahan / Desa</label>
                <input id="village" required maxLength={100} value={form.village} onChange={(e) => update('village', e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="district">Kecamatan</label>
                <input id="district" required maxLength={100} value={form.district} onChange={(e) => update('district', e.target.value)} />
              </div>
              </>}
              {!session && <>
                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" required type="email" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="password">Kata sandi</label>
                  <input id="password" required type="password" minLength={6} autoComplete="new-password" value={form.password} onChange={(e) => update('password', e.target.value)} />
                  <span className="hint muted small">Minimal 6 karakter.</span>
                </div>
              </>}
              {error && <div className="alert alert-error" role="alert">{error}</div>}
              {notice && <div className="alert alert-warn" role="status">{notice} <a href="/masuk-toko">Masuk</a></div>}
              <button className="btn btn-navy btn-block" type="submit" disabled={loading || checkingSession}>
                {loading ? 'Memproses...' : session ? 'Simpan profil toko' : 'Buat akun toko'}
              </button>
            </form>
            {awaitingEmail && !session && <button type="button" className="btn btn-outline" onClick={resend} disabled={loading}>Kirim ulang email konfirmasi</button>}
            <p className="muted" style={{ marginTop: 20 }}>Sudah punya akun? <a href="/masuk-toko">Masuk</a></p>
          </div>
        </main>
      </div>
    </>
  );
}
