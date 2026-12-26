# Daftar Tugas: CariDut V1

Urutan, alasan, dan risikonya ada di [plan.md](plan.md). Tugas dianggap selesai kalau semua kotaknya tercentang, tes lulus, dan sudah di-commit.

## Fase A: Bukti bahwa ini bisa jalan

### Tugas 1: Kerangka proyek dan navigasi 4 halaman
- [x] Hari Ini, Tugas, Mata Kuliah, dan Kotak Masuk bisa dibuka; menu di bawah untuk HP, di samping untuk laptop
- [x] Semua perintah web di SPEC (`dev`, `test`, `e2e`, `typecheck`, `build`) berjalan
- [x] Cek: tes alur membuka keempat halaman pada lebar 375 px dan 1280 px

Bergantung: – · Ukuran: M · File: konfigurasi proyek, `src/App.tsx`, `src/ui/Navigasi.tsx`, `e2e/navigasi.spec.ts`

### Tugas 2: Login dan aturan akses data
- [x] Bisa masuk dan keluar dengan email dan password; tetap masuk setelah aplikasi ditutup
- [x] Pengguna lain dan pengguna tanpa login ditolak membaca maupun menulis
- [x] Cek: uji aturan akses di emulator, plus tes alur login

Bergantung: 1 · Ukuran: M · File: `src/data/firebase.ts`, `src/fitur/akun/`, `firestore.rules`, `tests/aturan.test.ts`

### Tugas 3: Kotak Masuk, termasuk offline
- [x] Tempel link lalu simpan; tampil dengan waktu simpannya, bisa dibuka dan dihapus
- [x] Selain `http` dan `https` ditolak dengan pesan yang jelas
- [x] Link yang disimpan saat offline tetap ada setelah aplikasi dibuka ulang, dan terkirim saat online
- [x] Cek: tes unit pengenalan link, tes alur dengan jaringan dimatikan lalu dinyalakan

Bergantung: 2 · Ukuran: M · File: `src/data/kotakMasuk.ts`, `src/data/link.ts`, `src/fitur/kotak-masuk/`, tesnya

### Tugas 4: APK pertama terpasang di HP
- [x] APK bertanda tangan dengan kunci tetap berhasil dibuat
- [ ] APK kedua bisa dipasang menimpa yang pertama tanpa menghapus aplikasi
- [ ] Terhubung ke proyek Firebase asli; pendaftaran akun baru sudah ditutup
- [ ] Cek di HP: login, simpan link dalam mode pesawat, tutup aplikasi, buka lagi, lalu online

Bergantung: 3 · Ukuran: M · File: `capacitor.config.ts`, `android/`, `.github/workflows/android.yml`, `docs/pasang-android.md`
Perlu kamu: proyek Firebase, GitHub Secrets, HP

### Tugas 5: Uji pengingat saat aplikasi tertutup
- [ ] Tombol uji sementara menjadwalkan notifikasi 5 menit, 1 jam, dan 8 jam ke depan
- [ ] Ketiganya muncul saat aplikasi ditutup; selisih waktunya dicatat
- [ ] Setelah HP dimatikan dan dinyalakan lagi, notifikasi yang tersisa tetap muncul
- [ ] Cek di HP: hasil dan pengaturan hemat daya yang dibutuhkan ditulis di `docs/pasang-android.md`

Bergantung: 4 · Ukuran: S · File: `src/perangkat/notifikasi.ts`, `docs/pasang-android.md`
Perlu kamu: HP

### Tugas 6: Aplikasi laptop pertama terpasang
- [x] Installer berhasil dibuat
- [x] Link di aplikasi terbuka di browser, bukan di dalam aplikasi (diuji di versi Linux)
- [x] Data tetap ada saat dibuka offline (diuji di versi Linux)
- [ ] Cek di laptop: link dari HP muncul dalam 10 detik

Bergantung: 3 · Ukuran: M · File: `desktop/main.ts`, `desktop/electron-builder.yml`, `.github/workflows/desktop.yml`, `docs/pasang-laptop.md`
Perlu kamu: laptop

### ✅ Titik cek A
- [ ] Simpan di HP saat offline, lalu muncul di laptop setelah online
- [ ] Hasil uji pengingat cukup bisa diandalkan
- [ ] Kamu setuju lanjut. Kalau ada yang gagal, rencana diubah dulu di sini

## Fase B: Isi utama

### Tugas 7: Arah desain
- [x] Contoh tampilan dengan data kuliah yang realistis, versi HP dan laptop. Arahnya dipilihkan Claude atas permintaanmu
- [x] Pilihanmu dicatat sebagai warna, font, jarak, dan bentuk komponen di `src/ui/`
- [x] Cek: kontras teks minimal 4.5:1, dan lolos pemeriksaan `no-ai-design-slop`

Bergantung: 3 · Ukuran: S · File: `src/ui/tema.css`, `docs/desain.md`
Perlu kamu: memilih satu contoh

### Tugas 8: Mata kuliah: tambah, ubah, hapus
- [x] Nama wajib; dosen, warna, dan semester opsional
- [x] Menghapus matkul yang masih punya tugas meminta konfirmasi, dan tugasnya tidak ikut hilang
- [x] Cek: tes unit penyimpanan dan tes alur tambah, ubah, hapus

Bergantung: 7 · Ukuran: M · File: `src/data/matkul.ts`, `src/fitur/matkul/`, tesnya

### Tugas 9: Mata kuliah: jadwal, link, catatan
- [x] Satu matkul bisa punya beberapa jadwal (hari, jam mulai dan selesai, ruang)
- [x] Bisa menambah link berlabel dan catatan Markdown
- [x] Cek: tes unit jadwal (jam selesai harus setelah jam mulai) dan HTML di catatan tidak dijalankan

Bergantung: 8 · Ukuran: M · File: `src/data/jadwal.ts`, `src/ui/DaftarLink.tsx`, `src/ui/Catatan.tsx`, `src/fitur/matkul/`

### Tugas 10: Tugas: tambah, ubah, hapus, ganti status
- [x] Judul wajib; matkul, deadline, link, dan catatan opsional
- [x] Status bisa diganti dengan satu ketukan dari daftar
- [x] Cek: tes unit dan tes alur, termasuk tugas tanpa deadline

Bergantung: 8 · Ukuran: M · File: `src/data/tugas.ts`, `src/fitur/tugas/`, tesnya

### Tugas 11: Daftar tugas: saring dan urutkan
- [x] Saring per status dan matkul; saringan tetap saat kembali ke halaman
- [x] Deadline terdekat di atas, yang terlambat ditandai, tanpa deadline di bawah
- [x] Cek: tes unit pengurutan dan penyaringan, termasuk batas hari dan zona waktu

Bergantung: 10 · Ukuran: S · File: `src/fitur/tugas/daftar.ts`, `src/fitur/tugas/DaftarTugas.tsx`

### Tugas 12: Rapikan Kotak Masuk
- [x] Link bisa dipindah ke tugas, matkul, atau dijadikan tugas baru
- [x] Link pindah sekaligus hilang dari Kotak Masuk, tidak pernah ganda atau lenyap saat offline
- [x] Cek: tes alur ketiga tujuan, termasuk saat offline

Bergantung: 9, 10 · Ukuran: S · File: `src/data/pindahkan.ts`, `src/fitur/kotak-masuk/Pindahkan.tsx`

### ✅ Titik cek B
- [ ] Kamu memasukkan matkul dan tugas aslimu, lalu memakainya beberapa hari
- [ ] Hal yang mengganggu dicatat. Perbaikan masuk rencana, ide baru masuk daftar V2

## Fase C: Yang membuatnya lebih enak dari Notion

### Tugas 13: Simpan lewat menu Share
- [x] CariDut muncul di menu Share Android untuk teks dan link
- [x] Link diambil dari teks yang bercampur kalimat lain
- [ ] Cek: tes unit pengambilan link; di HP, dari Share sampai tersimpan sekitar 5 detik, termasuk saat aplikasi tertutup

Bergantung: 4 · Ukuran: S · File: `src/perangkat/share.ts`, `AndroidManifest.xml`
Perlu kamu: hasil cek "Bagikan" di WhatsApp

### Tugas 14: Tawaran simpan link yang baru disalin
- [x] Membuka aplikasi setelah menyalin link memunculkan "Simpan link ini?"
- [x] Link yang sudah ditolak atau disimpan tidak ditawarkan lagi; isi selain link diabaikan dan tidak disimpan
- [ ] Cek: tes unit aturan penawaran; di HP, dari menyalin sampai tersimpan sekitar 5 detik

Bergantung: 4 · Ukuran: S · File: `src/perangkat/clipboard.ts`, `src/fitur/kotak-masuk/TawaranSimpan.tsx`

### Tugas 15: Pengingat deadline
- [x] Pengingat H-3, H-1, dan 3 jam sebelumnya; yang waktunya sudah lewat dilewati
- [x] Mengubah deadline memperbarui pengingat; tugas dikumpulkan atau dihapus membatalkannya
- [x] Mengetuk notifikasi membuka tugasnya; tombol uji dari Tugas 5 tetap ada di Pengaturan
- [ ] Cek: tes unit jadwal dan pembatalan; di HP dengan deadline yang dekat

Bergantung: 5, 10 · Ukuran: M · File: `src/fitur/tugas/pengingat.ts`, `src/perangkat/notifikasi.ts`, tesnya

### Tugas 16: Ringkasan pagi
- [x] Satu notifikasi setiap pagi, jamnya bisa diatur dan bisa dimatikan
- [x] Isinya tidak menyebut jumlah tugas yang mungkin sudah basi, cukup ajakan membuka aplikasi
- [ ] Cek: tes unit penjadwalan; di HP selama 2 pagi

Bergantung: 15 · Ukuran: S · File: `src/fitur/pengaturan/`, `src/perangkat/notifikasi.ts`

### Tugas 17: Halaman Hari Ini
- [x] Menampilkan kuliah hari ini, tugas terlambat, deadline 7 hari ke depan, dan jumlah isi Kotak Masuk
- [x] Status tugas bisa diganti langsung dari sini
- [x] Cek: tes unit pemilihan isi (pergantian hari dan minggu) dan tes alur

Bergantung: 9, 11 · Ukuran: M · File: `src/fitur/hari-ini/`, tesnya

### Tugas 18: Pencarian
- [x] Mencari di judul tugas, nama matkul, label dan alamat link, serta catatan
- [x] Tetap berfungsi saat offline
- [x] Cek: tes unit pencarian dan tes alur membuka hasil

Bergantung: 9, 11 · Ukuran: S · File: `src/fitur/cari/cari.ts`, `src/fitur/cari/Cari.tsx`

### ✅ Titik cek C
- [ ] Simpan link sekitar 5 detik, diukur di HP kamu
- [ ] Minimal satu deadline asli diingatkan pada H-3, H-1, dan 3 jam sebelumnya

## Fase D: Siap dipakai

### Tugas 19: Keadaan kosong, gagal, dan aksesibilitas
- [x] Setiap halaman punya tampilan kosong, memuat, dan gagal yang memberi tahu langkah berikutnya
- [ ] Status offline dan "belum tersinkron" terlihat (yang belum tersinkron sudah; offline tanpa perubahan belum ditandai)
- [ ] Bisa dipakai dengan keyboard; target sentuh minimal 44 px; animasi mengikuti pengaturan perangkat
- [ ] Cek: pemeriksaan aksesibilitas otomatis tanpa temuan serius (sudah, axe-core di semua halaman, kosong dan terisi), ditambah cek manual di HP

Bergantung: 12–18 · Ukuran: M · File: `src/ui/`, halaman yang bermasalah

### Tugas 20: Rilis V1
- [ ] Semua kriteria berhasil di SPEC dicek satu per satu dengan buktinya
- [ ] APK dan installer versi 1.0.0 terpasang di perangkatmu, menimpa versi uji tanpa kehilangan data
- [x] README menjelaskan cara memasang, memperbarui, dan memulihkan akun

Bergantung: 6, 19 · Ukuran: S · File: `README.md`, nomor versi

### Tambahan setelah kamu melihat pratinjau
- [x] Jadwal seminggu dan kalender deadline
- [x] Checklist langkah di dalam tugas
- [x] Gambar (Dut dan stiker matkul) dan gerak
- [ ] Kamu setuju dengan tampilan dan isinya. Setelah itu baru dibungkus lagi menjadi aplikasi atau website

### ✅ Titik cek D
- [ ] Kamu menyatakan V1 selesai. Daftar V2 disusun dari pemakaian nyata
