# Spec: CariDut — V1

> Status: **disetujui**. Rencana pengerjaan: [tasks/plan.md](tasks/plan.md).

## Tujuan

Satu tempat untuk tugas, link, deadline, dan catatan kuliah, dipakai oleh satu orang di HP Android dan laptop.

Masalah yang diselesaikan:

1. **Link tercecer** di grup WhatsApp, Google Classroom, dan web kampus.
2. **Deadline terlewat** karena lupa atau baru ingat mepet waktu.
3. **Status tidak jelas**: mana yang belum, sedang, dan sudah dikumpulkan.

## Kriteria berhasil

- [ ] Link dari HP tersimpan dalam sekitar 5 detik, termasuk saat offline.
- [ ] Link yang disimpan di HP muncul di laptop dalam 10 detik saat keduanya online.
- [ ] Semua halaman bisa dibuka dan diubah saat offline, lalu tersinkron sendiri saat online.
- [ ] Setiap tugas yang punya deadline mendapat pengingat H-3, H-1, dan 3 jam sebelumnya di HP.
- [ ] Tugas yang sudah dikumpulkan tidak lagi mengirim pengingat.
- [ ] Aplikasi terpasang lewat APK di Android dan installer di laptop, tanpa Play Store.
- [ ] Orang lain tidak bisa membaca atau mengubah data, walaupun punya aplikasinya.

## Halaman

| Halaman | Isi | Aksi utama |
|---|---|---|
| **Hari Ini** (pembuka), tab Hari ini | Kuliah hari ini, tugas terlambat, deadline 7 hari ke depan, jumlah isi Kotak Masuk | Tandai status, buka tugas |
| **Hari Ini**, tab Pantauan | Beban dua minggu ke depan, peta kebiasaan lima minggu, tugas tepat waktu per minggu, dan ringkasan per matkul | Buka tugas atau matkul |
| **Harian** | Kebiasaan yang diatur sendiri, makhluk yang tumbuh dari kebiasaan dan tugas, kandang, telur, dan hiasan | Centang kebiasaan |
| **Jadwal** | Kuliah seminggu digambar sesuai jamnya, dan kalender deadline sebulan | Buka matkul, tambah tugas di sebuah tanggal |
| **Tugas** | Semua tugas, disaring per status dan matkul, diurutkan dari deadline terdekat | Tambah, ubah, cari tugas |
| **Mata Kuliah** | Per matkul: jadwal, dosen, link penting, tugas, catatan | Tambah link atau tugas |
| **Kotak Masuk** (ikon di kanan atas) | Link yang disimpan cepat dan belum dirapikan | Pindahkan ke tugas atau matkul |

Di dalam tugas ada checklist langkah. Mencentang langkah pertama mengubah statusnya menjadi "Dikerjakan".

Pencarian mencakup judul tugas, langkahnya, nama matkul, label dan alamat link, serta isi catatan.

## Alur penting

**Simpan link dari HP** (dua jalur, karena jalur 1 belum dipastikan untuk pesan teks WhatsApp):

1. Menu Share di aplikasi lain → pilih CariDut. Link langsung tersimpan dan bisa diurungkan.
2. Salin link → buka CariDut → muncul tawaran "Simpan link ini?" → Simpan.

Keduanya masuk ke Kotak Masuk tanpa wajib mengisi apa pun. Memilih matkul atau tugas bersifat opsional.

**Pengingat** dijadwalkan di HP itu sendiri, tanpa server:

- Dijadwalkan ulang setiap kali aplikasi di HP dibuka atau data tugas berubah.
- Ada satu notifikasi ringkasan setiap pagi yang mengajak membuka aplikasi.
- **Batasan yang diterima:** perubahan dari laptop, baik tugas baru, deadline yang digeser, maupun tugas yang dikumpulkan, baru memengaruhi pengingat setelah aplikasi di HP dibuka.

## Data

Semua data berada di bawah `users/{uid}/`.

| Koleksi | Isi |
|---|---|
| `matkul` | nama, dosen, warna, stiker (kosong berarti mengikuti nama), semester, jadwal (hari, mulai, selesai, ruang), daftar link, catatan |
| `tugas` | judul, matkulId (boleh kosong), deadline (boleh kosong), status, langkah (map per id: teks, selesai, urutan), dikumpulkanPada, daftar link, catatan |
| `kotakMasuk` | url, teks asli, waktu disimpan |
| `rutinitas` | kebiasaan: nama, stiker, hari, waktu, bobot, target, jam pengingat (boleh kosong), arsip, urutan |
| `harian/{tanggal}` | per kebiasaan: jumlah, makanan, koin, dan makhluk yang memakannya; bonus dari tugas |
| `makhluk` | benih yang menentukan wujudnya, nama, menetas, kapan dipilih, harga, hiasan |
| `hiasan` | hiasan yang sudah dibeli |

Level dan koin dihitung dari `harian`, tidak pernah disimpan sebagai angka. Harinya berganti pukul 03.00.

- Status tugas: `belum`, `dikerjakan`, `dikumpulkan`.
- Setiap link punya `label` dan `url`. Hanya `http` dan `https` yang diterima.
- Catatan berupa teks Markdown sederhana.
- File tidak diunggah. Simpan link-nya saja, misalnya ke Google Drive.

## Teknologi

Versi dicek di npm pada 23 Desember 2026. Membutuhkan Node.js 24 ke atas, dan HP minimal Android 8.0. Cara membuat APK dan installer ada di folder docs/

| Bagian | Pilihan | Alasan |
|---|---|---|
| Tampilan | React 19, TypeScript 7, Vite 8, Tailwind CSS 4 | Satu kode untuk HP dan laptop |
| Android | Capacitor 9 + `@capacitor/local-notifications` | Menghasilkan APK, pengingat tanpa server |
| Menu Share | `@capgo/capacitor-share-target` | Mendukung Capacitor 9 |
| Laptop | Electron + electron-builder | Tidak perlu bahasa pemrograman kedua. Kekurangannya, ukuran aplikasi besar |
| Cloud | Firebase paket Spark: Firestore + Authentication (email dan password) | Gratis, ada mode offline bawaan |

**Kenapa Firebase, bukan Supabase:** proyek gratis Supabase dijeda setelah 1 minggu tidak aktif, jadi bisa mati saat libur semester. Kuota gratis Firestore: 1 GiB data, 50.000 baca/hari, 20.000 tulis/hari. Perkiraan pemakaian: 150 dokumen × 30 kali buka = 4.500 baca/hari, sekitar 9% dari kuota.

## Perintah (dibuat pada tugas pertama)

```
npm run dev              # jalankan di browser
npm test                 # tes unit dan aturan keamanan
npm run e2e              # tes alur di browser
npm run typecheck        # cek tipe
npm run build            # build web
npm run build:android    # hasilkan APK
npm run build:desktop    # hasilkan installer laptop
```

## Struktur folder

```
src/fitur/{hari-ini,tugas,matkul,kotak-masuk}/   tampilan dan logika per fitur
src/data/                                        akses Firestore
src/perangkat/                                   notifikasi, share, clipboard
src/ui/                                          komponen bersama
android/                                         proyek Capacitor
desktop/                                         proyek Electron
firestore.rules                                  aturan akses data
e2e/                                             tes alur
```

## Gaya kode

Istilah kuliah memakai bahasa Indonesia, istilah teknis tetap Inggris. Logika dipisah dari tampilan supaya bisa dites.

```ts
export function jadwalPengingat(tugas: Tugas, sekarang: Date): Date[] {
  if (!tugas.deadline || tugas.status === 'dikumpulkan') return [];
  const deadline = tugas.deadline.getTime();
  return [72 * JAM, 24 * JAM, 3 * JAM]
    .map((jeda) => new Date(deadline - jeda))
    .filter((waktu) => waktu > sekarang);
}
```

## Pengujian

- **Unit (Vitest):** jadwal pengingat, urutan dan saringan tugas, pengenalan link, pencarian.
- **Aturan keamanan (emulator Firebase):** pengguna lain dan pengguna tanpa login harus ditolak.
- **Alur (Playwright):** tambah tugas, rapikan Kotak Masuk, ubah data saat offline lalu online.
- **Manual di HP asli:** pasang APK, menu Share, notifikasi saat aplikasi tertutup dan mode hemat daya.

## Batasan kerja

- **Selalu:** tes lulus sebelum commit, validasi semua link, tampilan lolos kontras 4.5:1 dan target sentuh minimal 44 px.
- **Tanya dulu:** mengubah bentuk data, menambah dependensi, mengubah aturan akses, apa pun yang bisa menimbulkan biaya.
- **Jangan:** menyimpan password atau kunci tanda tangan APK di repo, menghubungkan akun penagihan ke Firebase, membuka akses data tanpa login.

## Risiko, diuji paling awal

1. **Mode offline Firestore di Android dan Electron.** Dokumentasinya hanya menyebut Chrome, Safari, dan Firefox. Keduanya berbasis Chromium sehingga kemungkinan besar jalan, tetapi harus dibuktikan.
2. **Notifikasi telat** karena mode hemat daya. Diuji di HP yang benar-benar dipakai.
3. **Pemasangan APK di Indonesia** membutuhkan langkah tambahan sejak verifikasi pengembang Android berlaku pada 30 September 2026.
4. **Peringatan Windows** saat memasang aplikasi yang tidak ditandatangani.

## Tidak dikerjakan di V1

- Hitung IPK dan absensi: berguna, tetapi tidak menyelesaikan tiga masalah utama.
- Tugas kelompok dan berbagi data: mengubah model akses secara mendasar.
- Sinkron otomatis Google Classroom: butuh izin tambahan dan bergantung pada kampus.
- Editor blok dan database bebas ala Notion: besar, dan Notion sudah melakukannya.
- Unggah file: cukup simpan link.
- iPhone.

## Pertanyaan terbuka

1. Apakah menu Bagikan muncul saat menekan lama pesan teks berisi link di WhatsApp? Jika tidak, jalur salin link menjadi jalur utama.
2. Apakah laptopnya Windows? Spec ini menganggap ya.
3. Merek dan versi Android HP-nya apa? Ini memengaruhi pengaturan hemat daya.
