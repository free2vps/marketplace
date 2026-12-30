# Profil dan alamat pembeli

## Desain

Pola mengacu pada [Medusa Next.js Starter: pendaftaran](https://github.com/medusajs/nextjs-starter-medusa/blob/9818886f06e493cb2249733d114d339aa216ef00/src/modules/account/components/register/index.tsx) dan [buku alamat](https://github.com/medusajs/nextjs-starter-medusa/blob/9818886f06e493cb2249733d114d339aa216ef00/src/modules/account/components/address-book/index.tsx); implementasi sendiri tanpa menyalin kode. Medusa memisahkan pendaftaran akun dari pengelolaan alamat. e-Beez menyediakan satu alamat utama terlebih dahulu: nama, telepon, alamat/patokan, desa, kecamatan, kabupaten/kota, provinsi dan kode pos. Hanya nama wajib; pelanggan dapat melengkapi alamat setelah konfirmasi email. Pengguna lama memakai nama metadata Auth sebagai nilai awal, bukan menimpa profil yang sudah disimpan.

`buyer_profiles` menyimpan data terstruktur, bukan metadata Auth atau localStorage. RLS dirancang untuk hanya mengizinkan pemilik membaca, menambah dan memperbarui profil. Tidak ada akses untuk anonim/toko/admin melalui fitur ini. Email tetap di Auth; perubahan nama profil tidak mengubah metadata Auth. Alamat kosong dapat disimpan untuk menghapus data alamat. Kode pos opsional harus 5 angka. Profil tidak dipakai checkout, perhitungan ongkir, Maps atau riwayat pesanan. Ini belum setara buku alamat Medusa yang mendukung banyak alamat.

## Status migrasi dan batas pengujian

Dengan persetujuan pengguna, migrasi `supabase/014_profil_pembeli.sql` telah diterapkan ke proyek utama e-Beez sebagai `profil_pembeli`, versi `20261230061918`. Tabel baru kosong; RLS aktif, terdapat tiga kebijakan, dan hak select anonim tidak ada. Tes SQL transaksi rollback dengan dua akun dummy lulus untuk pembacaan dan perubahan lintas pengguna, upsert sendiri, serta perubahan pemilik. Sebelumnya migrasi dan tes yang sama juga lulus pada PGlite lokal. Uji tersebut bukan uji API atau browser; database pengujian terisolasi dan backup–restore belum terverifikasi.

Aplikasi masih dalam PR draft, belum di-merge atau di-deploy. Sebelum peluncuran, uji autentikasi dan penyimpanan profil melalui browser/API menggunakan dua akun dummy, termasuk konfirmasi email, kesalahan sesi, dan privasi lintas akun. Susun kebijakan privasi dan prosedur penghapusan akun/data sebelum menerima data nyata. Tidak ada akses hapus profil lewat API pada tahap ini; penghapusan akun melalui prosedur terpisah menghapus row via cascade.

Unit test hanya mengecek helper dan mock. Konfirmasi email, SMTP, fitur pesanan dan pembayaran tidak diubah. Pembatasan satu toko per pengguna juga belum atomik. Jangan menyatakan sistem siap produksi hanya karena build lulus.
