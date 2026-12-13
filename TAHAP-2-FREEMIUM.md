# Tahap 2: Freemium dan persiapan pesanan COD

## Lingkup dan status

Kedua jalur berjalan bertahap. Ini belum persetujuan peluncuran.

- **Freemium:** katalog gratis, batas produk, Premium manual, banner dan persetujuan admin perlu uji browser menyeluruh. Tab Pengaturan menyediakan bagian rekening berlabel; ketiga nilai tetap disimpan masing-masing. Rekening tujuan dapat dilihat pemilik toko, jangan masukkan data rahasia. Rekening dummy hanya untuk pengujian, jangan lakukan transfer.
- **Pesanan:** tahap awal yang direncanakan adalah COD dan pengantaran oleh toko sendiri. Checkout, pembayaran online, komisi, wallet, dan kurir tetap mati pada database e-Beez saat pemeriksaan. Tidak mengaktifkan fitur di produksi hanya karena komponen UI ada.

## Hasil peninjauan awal

- `create_guest_order` memeriksa `feature.web_orders` di database, memvalidasi toko dan produk, menghitung harga di server, serta mengunci baris produk saat mengurangi stok. Pemeriksaan langsung sebagai `anon` dengan fitur mati ditolak; skrip `tests/pesanan-dinonaktifkan.sql` mengulangi uji tanpa membuat pesanan.
- Belum ada bukti bahwa pembatalan, pengembalian stok, persaingan stok antar transaksi, retry/duplikasi, ongkir, akses lintas pengguna, dan transisi status aman dalam semua kondisi. Pembatasan percobaan berdasarkan nomor telepon yang diberikan pengguna tidak memverifikasi identitas atau mencegah otomatisasi; perlu perlindungan anti-abuse dan uji privasi.
- Kode pesanan enam karakter dan nomor telepon digunakan untuk mengakses rincian pesanan. Sebelum dibuka, evaluasi tebakan berulang, pembatasan percobaan server, mekanisme akses yang lebih kuat, serta kebocoran informasi dan data pribadi. Jangan memperlakukan kode tersebut sebagai bukti autentikasi kuat.

## Kriteria sebelum membuka pilot COD

1. Database uji terpisah yang benar-benar terverifikasi, skema dasar bisa direkonstruksi, backup dan restore diuji. Jangan reset database e-Beez.
2. Alur browser akun toko, produk dan foto, pengajuan Premium dan banner, upload bukti privat, persetujuan/penolakan admin, kedaluwarsa serta akses lintas toko lulus.
3. Uji COD: jumlah dan harga dikalkulasi server, stok terbatas saat transaksi paralel, duplikasi dan retry, pembatalan dan pengembalian stok tepat sekali, toko tutup, validasi ongkir, otorisasi dan status. Uji perlindungan data pembeli dan penyalahgunaan akses.
4. Monitoring dan prosedur pemulihan teruji. Uji di preview yang mengarah ke database uji, lalu minta persetujuan terpisah sebelum menghidupkan `feature.web_orders`.
5. Gateway, komisi, kurir dan wallet membutuhkan desain serta pengujian tersendiri; tetap dinonaktifkan selama pilot COD.
