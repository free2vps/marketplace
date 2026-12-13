# Status fondasi dan pengujian

## Yang terverifikasi

- `npm test`: tes unit biaya, nilai awal pengaturan, otorisasi cron, dan tanda
  webhook menggunakan data palsu lokal; tidak melakukan pembayaran.
- Pada e-Beez: RLS anonim dan pemilik dua toko diuji dalam transaksi rollback;
  limit produk Gratis dan penambahan Premium diuji secara berurutan dengan rollback.
  Migrasi 012 diterapkan pada e-Beez untuk mengunci baris toko sebelum hitung
  limit. Uji dua transaksi paralel berhasil: satu transaksi mencapai batas,
  transaksi lain ditolak; produk uji dibersihkan dan jumlah kembali seperti semula.
- Pengajuan dan persetujuan Premium, larangan persetujuan oleh non-admin, dan
  penolakan persetujuan ulang lulus uji SQL rollback (`tests/premium-dummy.sql`).
  Simulasi identitas JWT bukan tes login Auth atau upload bukti.
- Pemesanan banner, pembuatan tagihan dan persetujuan admin lulus uji SQL
  dalam transaksi rollback; file gambar dan bukti tidak diuji.
- Pemesanan web, QRIS, wallet, kurir dan komisi masih nonaktif saat diperiksa.
- Trigger `orders_on_status_change` di database memanggil `settle_order` ketika
  pesanan selesai dan fitur wallet aktif. Keberadaan trigger tidak membuktikan
  settlement atau pencatatan uang benar.

## Kriteria yang belum dipenuhi

1. Skema dasar (001–006) tidak tersedia di repo. Ambil skema tanpa data atau
   rahasia dari database aktif dan verifikasi rekonstruksi pada database terpisah.
2. Uji integrasi akun admin, pembeli, toko dan kurir dengan fixture terisolasi:
   registrasi dan pemulihan akun, produk, transfer Premium, banner, persetujuan
   admin, storage, batas dan kedaluwarsa paket, dan akses lintas pengguna.
3. Uji backup dan restore, aksesibilitas dan performa
   pada HP/jaringan riil, monitoring dan alert operasional.
4. Transaksi membutuhkan uji sandbox gateway, idempotensi, retry, rekonsiliasi,
   ledger/settlement, rollback stok, pembatalan, refund dan perlindungan privasi.
5. Update Next.js dan Supabase ini perlu uji regresi browser dan penyebaran preview;
   tidak boleh menyimpulkan bahwa lulus build berarti aplikasi produksi aman.

Jangan aktifkan checkout, pembayaran atau kurir sebelum validasi tersebut selesai.
Jangan menyimpan kredensial, data pribadi, atau output database mentah di repo.

## Status akses infrastruktur

Konektor Supabase belum memberikan database pengujian terpisah yang dapat
diverifikasi: hasil pembuatan branch mengembalikan referensi proyek induk dan
`is_default=true`, sementara daftar branch kosong. Jangan lakukan restore/reset
sampai lingkungan terpisah jelas. Konektor tidak menyediakan ekspor backup atau
akses PostgreSQL langsung; backup/restore belum diuji. Akses Vercel ke proyek
marketplace ditolak, sehingga preview dan monitoring belum diverifikasi.

### Perbaikan akses foto produk dan banner

Migrasi `013_perbaiki_folder_storage.sql` memperbaiki referensi nama objek pada kebijakan unggah dan hapus bucket produk serta banner; RLS tetap aktif. Migrasi telah diterapkan pada database e-Beez yang terhubung, yang belum terbukti terisolasi dari produksi. Uji SQL dalam transaksi yang dibatalkan membuktikan pemilik dapat memasukkan metadata objek di folder toko sendiri dan tidak dapat memasukkan ke folder toko lain untuk kedua bucket. Ini bukan uji unggah file melalui Storage API atau browser. Uji penghapusan langsung melalui SQL ditolak oleh proteksi Supabase, sehingga hapus melalui Storage API masih perlu diuji. `tests/storage-rls-dummy.sql` memuat uji insert untuk database dummy.
