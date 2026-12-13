# Status fondasi dan pengujian

## Yang terverifikasi

- `npm test`: tes unit biaya, nilai awal pengaturan, otorisasi cron, dan tanda
  webhook menggunakan data palsu lokal; tidak melakukan pembayaran.
- Pada e-Beez: RLS anonim dan pemilik dua toko diuji dalam transaksi rollback;
  limit produk Gratis dan penambahan Premium diuji secara berurutan dengan rollback.
  Migrasi 012 diterapkan pada e-Beez untuk mengunci baris toko sebelum hitung
  limit; **uji dua koneksi bersamaan masih diperlukan**.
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
3. Uji konkurensi dua koneksi, backup dan restore, aksesibilitas dan performa
   pada HP/jaringan riil, monitoring dan alert operasional.
4. Transaksi membutuhkan uji sandbox gateway, idempotensi, retry, rekonsiliasi,
   ledger/settlement, rollback stok, pembatalan, refund dan perlindungan privasi.
5. Update Next.js dan Supabase ini perlu uji regresi browser dan penyebaran preview;
   tidak boleh menyimpulkan bahwa lulus build berarti aplikasi produksi aman.

Jangan aktifkan checkout, pembayaran atau kurir sebelum validasi tersebut selesai.
Jangan menyimpan kredensial, data pribadi, atau output database mentah di repo.
