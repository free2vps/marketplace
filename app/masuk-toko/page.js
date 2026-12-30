'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import { loginDestination } from '../../lib/loginRedirect';
import { authErrorMessage } from '../../lib/authFlow';
import SiteHeader from '../components/SiteHeader';

export default function MasukTokoPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (loginError) {
      setError(authErrorMessage(loginError));
      setLoading(false);
      return;
    }

    try {
      const tujuan = new URLSearchParams(window.location.search).get('tujuan');
      const destination = await loginDestination(supabase, tujuan);
      router.push(destination);
    } catch {
      setError('Berhasil masuk, tetapi peran akun tidak dapat diperiksa. Coba buka panel admin atau dashboard toko secara langsung.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <div className="auth">
        <aside className="auth-aside">
          <h2>Kelola tokomu dari satu tempat</h2>
          <p>
            Masuk untuk melihat status toko dan mengatur produk yang tampil ke
            pembeli.
          </p>
        </aside>

        <main className="auth-main">
          <div className="auth-card">
            <h1>Masuk</h1>
            <p className="muted">Gunakan email dan kata sandi akun Anda.</p>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  required
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="password">Kata sandi</label>
                <input
                  id="password"
                  required
                  type="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <button className="btn btn-navy btn-block" type="submit" disabled={loading}>
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>

            <p className="muted" style={{ marginTop: 20 }}>
              Sudah masuk? <a href="/admin">Panel admin</a> · <a href="/dashboard-toko">Dashboard toko</a>
            </p>
            <p className="muted"><a href="/lupa-kata-sandi">Lupa kata sandi?</a></p>
            <p className="muted"><a href="/kirim-ulang">Kirim ulang email konfirmasi</a></p>
            <p className="muted">
              Belum punya akun? <a href="/daftar">Daftar pembeli</a> · <a href="/daftar-toko">Daftarkan toko</a>
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
