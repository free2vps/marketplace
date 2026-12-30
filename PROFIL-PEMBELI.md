# Profil dan alamat pembeli

## Desain

Pola mengacu pada [Medusa Next.js Starter: pendaftaran](https://github.com/medusajs/nextjs-starter-medusa/blob/9818886f06e493cb2249733d114d339aa216ef00/src/modules/account/components/register/index.tsx) dan [buku alamat](https://github.com/medusajs/nextjs-starter-medusa/blob/9818886f06e493cb2249733d114d339aa216ef00/src/modules/account/components/address-book/index.tsx); implementasi sendiri tanpa menyalin kode. Medusa memisahkan pendaftaran akun dari pengelolaan alamat. e-Beez menyediakan satu alamat utama terlebih dahulu: nama, telepon, alamat/patokan, desa, kecamatan, kabupaten/kota, provinsi dan kode pos. Hanya nama wajib; pelanggan dapat melengkapi alamat setelah konfirmasi email. Pengguna lama memakai nama metadata Auth sebagai nilai awal, bukan menimpa profil yang sudah disimpan.

`buyer_profiles` menyimpan data terstruktur, bukan metadata Auth atau localStorage. RLS dirancang untuk hanya mengizinkan pemilik membaca, menambah dan memperbarui profil. Tidak ada akses untuk anonim/toko/admin melalui fitur ini. Email tetap di Auth; perubahan nama profil tidak mengubah metadata Auth. Alamat kosong dapat disimpan untuk menghapus data alamat. Kode pos opsional harus 5 angka. Profil tidak dipakai checkout, perhitungan ongkir, Maps atau riwayat pesanan. Ini belum setara buku alamat Medusa yang mendukung banyak alamat.

## PENTING: belum siap diterapkan di produksi

Migrasi `supabase/014_profil_pembeli.sql` **belum diterapkan** dan belum diuji pada PostgreSQL/Supabase nyata. Jangan merge/deploy aplikasi tanpa tabelnya: halaman akun akan menampilkan error dan tidak mengizinkan penyimpanan. Uji migrasi dan rollback di database yang benar-benar terisolasi, bukan e-Beez saat ini. Siapkan dua akun Auth dummy lalu jalankan `tests/buyer-profile-rls.sql` (transaksi rollback). Uji anonim, dua akun, upsert berulang, ID diubah, pembacaan lintas pengguna, dan autentikasi browser serta data yang sudah ada. Uji juga backup–restore dan susun kebijakan privasi serta penghapusan akun/data sebelum data nyata diterima. Tidak ada akses hapus profil lewat API pada tahap ini; penghapusan akun harus melalui prosedur terpisah dan menghapus row via cascade.

Unit test hanya mengecek helper dan mock, bukan RLS. Konfirmasi email, SMTP, fitur pesanan dan pembayaran tidak diubah. Pembatasan satu toko per pengguna juga belum atomik. Jangan menyatakan sistem siap produksi hanya karena build lulus.
