# Validasi sebelum peluncuran terbatas

## Status yang diketahui

- Vercel produksi untuk merge PR #12 (`d75999fc65acf002dd09b2e9519d24ba296c165b`) berstatus READY/PROMOTED saat diperiksa. Domain `e-beez.hivecomp.my.id` terverifikasi untuk proyek marketplace.
- Supabase e-Beez: DB, Auth, REST dan Storage sehat saat diperiksa; bukan jaminan transaksi. `buyer_profiles` RLS aktif dan anonim tidak memiliki hak SELECT. Uji SQL simulasi identitas dua akun dengan rollback lulus; bukan uji API/browser.
- Pengguna melaporkan telah mencoba daftar dan konfirmasi pembeli, alamat, akun toko dan foto, dan masuk kembali. Detail perangkat, identitas dan hasil setiap langkah belum dicatat secara independen.
- `feature.web_orders`, `feature.online_payment`, `feature.wallet`, `feature.courier`, `feature.commission`, `feature.notifications` false saat diperiksa. Jangan diaktifkan tanpa persetujuan dan validasi.

## Pemulihan kata sandi

Perubahan pada branch ini menambahkan permintaan email dan halaman kata sandi baru. Sebelum deploy pastikan URL `https://e-beez.hivecomp.my.id/atur-ulang-kata-sandi` diizinkan pada redirect URL Supabase Auth; jangan mengganti atau menghapus allowlist yang ada. Verifikasi juga template email Supabase/Brevo mengarahkan ke RedirectTo sesuai konfigurasi. Jangan menyimpan atau membagikan tautan, token atau kata sandi.

Uji di lingkungan yang benar-benar terisolasi atau dengan akun dummy yang disetujui: email ada/tidak ada (pesan tidak mengungkap akun), rate limit, email sampai, tautan benar di browser, kata sandi baru dapat login, yang lama ditolak, tautan usang/digunakan ulang, perbedaan kata sandi dan kegagalan koneksi. Uji juga dua tab dan perangkat lain; link Supabase bisa membutuhkan pengaturan template/flow yang berbeda. Pastikan reset untuk pemilik toko tidak mempengaruhi akun lain dan keputusan mengenai penghentian sesi perangkat lain telah diuji. Unit test saja tidak menguji Supabase/email/browser. Event recovery disimpan hanya dalam memori tab; jika halaman dimuat ulang atau event terlewat, minta tautan baru.

## Akses API dan storage

Gunakan dua akun dummy dan token sesi masing-masing secara privat, bukan service role dan bukan nilai di Git/chat. Untuk profil pembeli: A membuat/membaca/mengubah profil A; B tidak dapat melihat atau mengubah profil A melalui API, termasuk pemalsuan user_id; anonim tidak dapat membaca. Ulangi untuk B dan catat status respons tanpa data pribadi. Uji upload dan hapus foto toko A melalui Storage API; toko B tidak boleh mengubah/menghapus objek A. Pastikan juga dashboard dan data sensitif lain tidak bocor ke anonim. Uji hanya dengan file dummy dan jangan mengubah data asli.

## Backup dan pemulihan

Belum ada bukti backup lengkap atau restore. Siapkan tujuan penyimpanan terenkripsi, hak akses terbatas dan retensi. Catat skema, data aplikasi, konfigurasi/RLS, pengguna Auth dan objek Storage secara terpisah; backup metadata storage bukan backup isi file. Konfirmasikan apa yang disertakan atau dikecualikan oleh metode dan paket Supabase yang tersedia. Simpan rahasia di pengelola rahasia, bukan dalam repo atau laporan.

Pulihkan hanya ke proyek/database baru yang identitasnya diverifikasi berbeda dari e-Beez. Jangan reset atau restore ke parent/branch yang masih menunjuk proyek utama. Bandingkan tabel, hitungan yang tidak mengungkap data pribadi, kebijakan, migrasi, akun uji dan file dummy; uji login serta pemulihan produk dan ukur durasi. Rekam tanggal, cakupan, target, hasil dan pihak penanggung jawab. Jangan menganggap instruksi ini bukti backup berhasil. Skema dasar 001–006 belum tersedia lengkap di repo.

## Monitoring dan keputusan

Pastikan alert yang benar-benar diterima operator untuk uptime, error aplikasi, kapasitas database/storage, kegagalan email dan backup; tetapkan penanggung jawab serta cara rollback deployment. Jangan mengklaim monitoring ada hanya karena layanan sehat. Pemulihan password baru, akses antar-akun via API, storage lintas toko, backup–restore dan alert perlu bukti sebelum undangan terbatas. Checkout memerlukan desain dan pengujian terpisah (stok, idempotensi, hak akses, privasi dan penyelesaian pembayaran), lalu persetujuan eksplisit pengguna.
