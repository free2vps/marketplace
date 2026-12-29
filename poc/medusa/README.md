# Bukti konsep Medusa + marketplace (terisolasi)

**Status: disiapkan, belum dijalankan.** Lingkungan agent tidak memiliki Docker
atau PostgreSQL, sehingga build, migrasi, dashboard, dan pengujian API belum
terverifikasi. Jangan menganggap berkas ini sebagai bukti keamanan atau sistem
siap produksi. Tidak ada hubungan dengan Supabase, akun, atau data e-Beez.

## Isi dan batas isolasi

Compose membuat PostgreSQL baru di volume Docker dan backend Medusa demo pada
jaringan Compose internal. Port backend hanya dipublikasikan ke loopback mesin
lokal; database tidak dipublikasikan. Kunci dan sandi bersifat dummy dan diketahui
publik: **jangan deploy ke internet atau gunakan untuk data nyata**. Build butuh
internet ke GitHub dan registry dependensi. Jalankan hanya di komputer tepercaya;
isolasi ini tidak melindungi dari admin komputer atau container yang dikompromikan.

Dockerfile mengambil demo upstream pada commit
`bf30865c30ae8b22c8f7779200308b297c396d63`: Medusa 2.10.3 dan plugin
`@techlabi/medusa-marketplace-plugin` 0.35.0 menurut package.json demo. Ini versi
terkunci untuk percobaan, bukan rekomendasi versi produksi; demo menjalankan
postinstall patch pihak ketiga. Periksa lisensi, dependensi dan audit sebelum
pemakaian nyata. Image Docker tag belum dikunci digest-nya.

## Menjalankan di komputer dengan Docker Compose

Dari direktori ini:

```sh
docker compose up --build
```

Tunggu migrasi dan server siap; buka `http://localhost:19000/app`. Koneksi
`localhost` di sini berarti komputer yang menjalankan Docker, bukan browser jarak
jauh. Jika gagal, periksa `docker compose logs medusa db`; konfigurasi ini belum
diuji dan mungkin memerlukan penyesuaian versi atau alamat bind Medusa.

Untuk membuat super admin **dummy** di lingkungan lokal saja, sesuai pola README
plugin upstream (jangan gunakan password asli):

```sh
curl -i -X POST http://localhost:19000/stores/super \
  -H 'Content-Type: application/json' \
  -H 'Authorization: medusa-poc-superadmin-not-for-production' \
  -d '{"email":"admin@example.test","password":"Medusa-Poc-Only-123!"}'
```

Keberhasilan endpoint dan cara login belum diverifikasi untuk versi demo ini.
Jangan mempublikasikan endpoint dan API key dummy tersebut. Berhenti dengan
`docker compose down`; data dummy akan tetap ada pada volume. Jika sudah yakin
hanya ingin menghapus volume POC, `docker compose down -v` menghapus data volume
proyek Compose ini secara permanen; periksa proyek dan volume sebelum menjalankan.

## Skenario penerimaan yang harus dijalankan

1. Buat super admin dan dua toko dummy A/B; catat respons dan login tiap peran.
2. Buat produk berbeda; pastikan A tidak dapat membaca atau mengubah produk,
   pesanan, dan data pelanggan B, termasuk melalui API langsung, ID yang diganti,
   pencarian, dan akun tanpa login. Ulangi arah sebaliknya.
3. Uji katalog, harga, stok, membuat pesanan COD, status, pembatalan dan dua
   transaksi untuk stok terakhir. Periksa hasil database serta retry duplikat.
4. Catat apa yang perlu dibuat untuk paket Gratis 10 produk, Premium, banner,
   pembayaran manual dan WhatsApp; jangan mengasumsikan sudah ada.
5. Catat kebutuhan server/worker/Redis, biaya, backup/restore dan migrasi akun,
   produk, foto, peran serta RLS. Jangan membawa data produksi ke pengujian ini.

Tidak satu pun skenario di atas telah lulus pada sesi ini.
