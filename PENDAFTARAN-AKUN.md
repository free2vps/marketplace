# Model pendaftaran akun dan toko

Peninjauan [Medusa Next.js Starter](https://github.com/medusajs/nextjs-starter-medusa/tree/9818886f06e493cb2249733d114d339aa216ef00): formulir pelanggan memisahkan pendaftaran dan masuk, mengumpulkan nama, email serta kata sandi dan menyediakan navigasi akun. Diadaptasi sebagai pola, tanpa menyalin kode atau memasang Medusa. Repo upstream MIT.

## Alur e-Beez

- Pembeli mengisi nama, email dan kata sandi; konfirmasi email mengarah ke halaman akun. Nama berada di metadata profil Auth yang dapat diubah pengguna dan tidak boleh digunakan sebagai dasar hak akses. Riwayat pesanan dan alamat belum ada.
- Penjual membuat akun terlebih dahulu, lalu setelah konfirmasi/masuk mengisi profil toko. Tidak menyimpan formulir toko sebelum konfirmasi, sehingga tidak meminta pengguna mengisi dua kali. Pengguna yang sudah masuk dapat membuka toko dari akun; kepemilikan toko tetap berdasarkan ID Auth dan RLS, bukan metadata.
- Konfirmasi dapat dibuka pada browser/perangkat lain. Jika sesi tidak terbentuk, halaman menyediakan masuk dan kirim ulang. Pengiriman ulang tunduk pada batas Supabase/Brevo dan pesan dibuat generik untuk mengurangi pengungkapan keberadaan akun.
- Login mengarahkan admin ke panel admin, pemilik toko ke dashboard dan akun lain ke halaman akun; tujuan eksplisit toko/pembeli tetap dipertahankan. Ini hanya navigasi, bukan otorisasi.

## Batas dan pengujian

Belum ada uji browser end-to-end atau konfirmasi nyata untuk implementasi baru. Uji di lingkungan database dan email terisolasi terlebih dahulu: pembeli baru, toko baru, akun sudah ada, pengguna masuk, konfirmasi lintas browser, tautan kedaluwarsa, kirim ulang dan rate limit, penolakan RLS serta dua permintaan pembuatan toko bersamaan. Pastikan redirect `/konfirmasi` termasuk allowlist Supabase, dan uji pada domain yang sama. Jangan menggunakan akun admin untuk membuat toko tanpa sengaja.

Pengecekan toko existing pada klien bukan constraint atomik; pembatasan satu toko per pemilik perlu migrasi database dan uji terisolasi. Nama metadata bukan identitas terverifikasi. Belum ada pemulihan kata sandi, akun pembeli lengkap, dan kontrol anti-abuse menyeluruh. Tidak ada perubahan schema, checkout, pembayaran, dan saklar fitur dalam perubahan ini.
