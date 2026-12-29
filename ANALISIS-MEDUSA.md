# Analisis teknis awal: Medusa untuk e-Beez

## Kesimpulan sementara

Medusa dan plugin marketplace adalah kandidat untuk dievaluasi, bukan pengganti
siap pakai yang telah tervalidasi. Bukti konsep terisolasi disiapkan di
`poc/medusa`, tetapi belum dapat dijalankan karena Docker dan PostgreSQL tidak
tersedia pada lingkungan ini. **Belum ada bukti alur dua toko, COD, isolasi
akses, atau migrasi berhasil.** Jangan ubah layanan produksi berdasarkan ini.

## Pemetaan kebutuhan

| Kebutuhan e-Beez | Kandidat | Status dan celah |
| --- | --- | --- |
| Produk, stok, keranjang, pesanan | Modul inti Medusa | Tersedia sebagai kapabilitas platform; kecocokan alur dan keamanan stok harus diuji. |
| Multi-toko, admin dan penjual | Plugin Tech-Labi | README menyatakan ada toko, pemisahan entitas dan admin; isolasi akses dan keamanan impersonasi belum diverifikasi. |
| Gratis 10 produk, Premium manual, banner | Pengembangan tambahan | Belum terbukti disediakan; aturan limit atomik, bukti privat, persetujuan, kedaluwarsa dan banner perlu desain dan tes. |
| Katalog dan WhatsApp | Pertahankan/adaptasi Next.js | Memerlukan adapter API dan pengujian; tidak otomatis memakai model Supabase yang ada. |
| COD dan pengantaran toko | Medusa + penyesuaian | Aturan lokal, ongkir, retry, pembatalan, stok dan privasi perlu dibuktikan; checkout tetap mati. |
| Email, akun, foto | Integrasi dan migrasi | Supabase Auth/Storage tidak otomatis terintegrasi. Perlu rencana identitas, kepemilikan, SMTP, file dan otorisasi. |

## Arsitektur dan biaya

Arsitektur uji: browser lokal → Medusa dan plugin → PostgreSQL khusus POC.
Aplikasi Next.js dan Supabase e-Beez tidak dihubungkan. Pemakaian nyata memerlukan
keputusan apakah Medusa menjadi sumber data produk/pesanan, bagaimana identitas
Supabase dipetakan, dan bagaimana mencegah aturan akses ganda atau tidak konsisten.
Backend Node dan PostgreSQL memerlukan hosting tersendiri; kebutuhan worker,
Redis, penyimpanan, cadangan, pengiriman email, biaya dan kompatibilitas Vercel
harus dihitung untuk arsitektur yang dipilih. Belum ada estimasi harga terverifikasi.

## Lisensi dan risiko

- [Medusa](https://github.com/medusajs/medusa/blob/develop/LICENSE): lisensi
  repositori menyatakan MIT kecuali materi Enterprise yang diatur terpisah;
  periksa lisensi paket/versi dan kewajiban pemberitahuan sebelum distribusi.
- [Plugin Tech-Labi](https://github.com/Tech-Labi/medusa-marketplace-plugin):
  Apache-2.0 menurut repo; periksa NOTICE dan lisensi dependensi.
- Demo [upstream](https://github.com/Tech-Labi/medusa2-marketplace-demo) adalah
  demo pihak ketiga, bukan bukti kesiapan produksi. README plugin menjelaskan
  impersonasi admin dan endpoint super admin dengan API key; audit otorisasi,
  keamanan endpoint, pengelolaan rahasia dan jejak audit sangat penting.
- Versi demo yang dibekukan lebih lama dari versi plugin terkini yang terlihat
  saat peninjauan; kompatibilitas upgrade dan kerentanan belum diuji.

## Keputusan setelah uji

Bandingkan waktu/biaya dari dua jalur: (A) memperkuat sistem sekarang dengan
komponen seperlunya, (B) memakai Medusa dan migrasi bertahap. Pilih B hanya jika
uji dua toko dan COD lulus, biaya operasional dapat diterima, dan rencana migrasi,
rollback serta pemulihan terbukti. Terlepas dari pilihan, SMTP, pengujian browser,
backup/restore dan pemantauan tetap diperlukan. Rincian dan langkah tes di
`poc/medusa/README.md`.
