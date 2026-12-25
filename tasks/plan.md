# Rencana Pengerjaan: Kuliahku V1

Sumber: [SPEC.md](../SPEC.md). Rincian tiap tugas ada di [todo.md](todo.md).

## Ringkasan

Dibangun per irisan utuh: setiap tugas menghasilkan sesuatu yang bisa dicoba, bukan "semua database dulu, lalu semua tampilan". Tiga hal yang paling mungkin gagal (sinkron offline, pemasangan APK, pengingat saat aplikasi tertutup) dibuktikan di Fase A, sebelum banyak halaman dibuat.

## Keputusan teknis

- **APK dan installer dibuat di GitHub Actions.** Lingkungan kerja ini tidak bisa mengunduh Android SDK (`dl.google.com` diblokir) maupun Electron dari GitHub. Kode web, tes, dan emulator Firebase tetap dijalankan di sini.
- **Satu kunci tanda tangan APK yang tetap.** Kalau kuncinya berganti, Android menolak pembaruan dan aplikasi harus dihapus dulu. Kunci disimpan di GitHub Secrets, bukan di repo.
- **Node.js 24 ke atas**, syarat Capacitor 9 dan alat uji aturan Firebase. Emulator Firebase juga butuh Java 25. Android minimal versi 8.0.
- **Emulator Firebase dipakai selama pengembangan**, jadi Tugas 1–3 tidak menunggu proyek Firebase asli.
- **Pendaftaran akun baru ditutup** setelah akunmu dibuat. Konfigurasi Firebase ikut terbawa di dalam aplikasi, sehingga yang melindungi data adalah aturan akses, bukan kerahasiaan konfigurasi.

## Urutan

| # | Tugas | Ukuran | Bergantung pada |
|---|---|---|---|
| **Fase A** | **Bukti bahwa ini bisa jalan** | | |
| 1 | Kerangka proyek dan navigasi 4 halaman | M | – |
| 2 | Login dan aturan akses data | M | 1 |
| 3 | Kotak Masuk: simpan dan lihat link, termasuk offline | M | 2 |
| 4 | APK pertama terpasang di HP | M | 3 |
| 5 | Uji pengingat saat aplikasi tertutup | S | 4 |
| 6 | Aplikasi laptop pertama terpasang | M | 3 |
| **Fase B** | **Isi utama** | | |
| 7 | Arah desain | S | 3 |
| 8 | Mata kuliah: tambah, ubah, hapus | M | 7 |
| 9 | Mata kuliah: jadwal, link, catatan | M | 8 |
| 10 | Tugas: tambah, ubah, hapus, ganti status | M | 8 |
| 11 | Daftar tugas: saring dan urutkan | S | 10 |
| 12 | Rapikan Kotak Masuk ke tugas atau matkul | S | 9, 10 |
| **Fase C** | **Yang membuatnya lebih enak dari Notion** | | |
| 13 | Simpan lewat menu Share | S | 4 |
| 14 | Tawaran simpan link yang baru disalin | S | 4 |
| 15 | Pengingat deadline H-3, H-1, 3 jam | M | 5, 10 |
| 16 | Ringkasan pagi | S | 15 |
| 17 | Halaman Hari Ini | M | 9, 11 |
| 18 | Pencarian | S | 9, 11 |
| **Fase D** | **Siap dipakai** | | |
| 19 | Keadaan kosong, gagal, dan aksesibilitas | M | 12–18 |
| 20 | Rilis V1 | S | 6, 19 |

Ukuran: S = 1–2 file, M = 3–5 file. Setiap fase ditutup dengan titik cek, dan fase berikutnya menunggu persetujuanmu.

## Yang harus kamu lakukan sendiri

| Sebelum tugas | Yang dibutuhkan |
|---|---|
| 4 | Buat proyek Firebase gratis, tanpa menghubungkan akun penagihan. Langkahnya akan ditulis |
| 4 | Simpan kunci tanda tangan APK di GitHub Secrets dan cadangkan. Langkahnya akan ditulis |
| 4 | Merek dan versi Android HP (minimal Android 8.0) |
| 6 | Sistem operasi laptop. Rencana ini menganggap Windows |
| 7 | Pilih satu dari beberapa contoh tampilan |
| 13 | Cek apakah WhatsApp menampilkan "Bagikan" untuk pesan berisi link |

## Dependensi tambahan yang perlu disetujui

SPEC mewajibkan persetujuan untuk dependensi baru. Ini di luar yang sudah tertulis di sana:

| Paket | Untuk | Dipakai di |
|---|---|---|
| `firebase-tools`, `@firebase/rules-unit-testing` | Emulator dan uji aturan akses, tidak ikut ke aplikasi | Tugas 2 |
| `react-markdown` | Menampilkan catatan Markdown dengan aman | Tugas 9 |
| `@capacitor/clipboard` | Membaca link yang disalin | Tugas 14 |

## Risiko

| Risiko | Dampak | Penanganan |
|---|---|---|
| Mode offline Firestore gagal di APK atau Electron | Tinggi | Diuji di Tugas 4 dan 6. Jika gagal, pilihan penyimpanan dibahas ulang sebelum Fase B |
| Pengingat tidak muncul karena hemat daya | Tinggi | Diuji di Tugas 5. Jika gagal, tulis panduan pengaturan HP dan pertimbangkan alternatif |
| Workflow GitHub Actions tidak bisa dipasang atau dibaca dari lingkungan ini | Sedang | Diketahui di awal Tugas 4. Cadangan: izinkan `dl.google.com` untuk APK |
| Pemasangan APK terhambat verifikasi pengembang | Sedang | Tugas 4 mencoba pengaturan lanjutan, lalu kabel (ADB), lalu akun pelajar gratis |
| WhatsApp tidak punya "Bagikan" untuk pesan teks | Rendah | Tugas 14 menjadi jalur utama |

## Pertanyaan terbuka

1. Repo ini **publik**. Mau diubah jadi privat, atau dibiarkan? Data kuliah tidak pernah disimpan di repo, tetapi kode, spec, dan rencana ini bisa dibaca siapa saja.
2. Tiga hal yang masih ditunggu: merek dan versi Android HP, sistem operasi laptop, dan hasil cek "Bagikan" di WhatsApp.
