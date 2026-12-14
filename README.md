# Marketplace UMKM Taliwang

## Menjalankan di lokal

1. `npm install`
2. Salin `.env.local.example` jadi `.env.local`, isi dengan URL & anon key dari Supabase.
3. Pertahankan konfirmasi email aktif. Setelah mendaftar dan mengonfirmasi email,
   masuk lalu lengkapi kembali data toko di `/daftar-toko` bila profil belum dibuat.
   Data toko tidak disimpan sebelum ada sesi aktif. Uji dengan email dan browser nyata.
4. `npm run dev`
5. Buka http://localhost:3000

## Halaman yang tersedia

- `/` — daftar toko aktif
- `/daftar-toko` — form pendaftaran akun dan profil toko setelah sesi aktif
- `/masuk-toko` — login toko
- `/dashboard-toko` — dashboard toko (terproteksi, redirect ke /masuk-toko kalau belum login)

## Deploy

Project ini dideploy otomatis ke Vercel setiap kali ada push ke branch `main` di GitHub.

## Pengujian dan keamanan

Gunakan Node.js 22 dan `npm ci`, kemudian `npm test`. Tes unit tidak memerlukan
kredensial dan tidak menghubungi gateway. `npm audit --omit=dev` memeriksa advisori
terkini; PostCSS dipaksa ke versi yang telah diperbaiki melalui overrides dan
perlu diuji lagi setiap kali Next.js diperbarui.

`tests/rls-dummy.sql` adalah uji manual dengan ROLLBACK untuk database khusus
dummy dengan seed yang sesuai, **bukan** pengganti tes end-to-end atau pengujian
keamanan lengkap. Lihat `FONDASI-PENGUJIAN.md` untuk batasan dan pekerjaan lanjut.
