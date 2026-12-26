# Memasang CariDut di HP Android

Butuh Android 8.0 ke atas. Contoh di bawah memakai Xiaomi (HyperOS atau MIUI); nama menunya bisa sedikit berbeda.

## Sebelum memasang

Dua hal di [Firebase](https://console.firebase.google.com), cukup sekali:

1. **Pasang aturan akses.** Buka **Firestore Database → Rules**, ganti seluruh isinya dengan isi `firestore.rules` dari repo ini, lalu klik **Publish**. Tanpa ini kamu bisa masuk, tetapi muncul "Datamu belum bisa dibuka".
2. **Tutup pendaftaran akun.** Buka **Authentication → Settings → User actions**, matikan izin membuat akun. Orang lain memang tidak bisa membaca datamu, tetapi tanpa ini mereka bisa membuat akun sendiri dan ikut menghabiskan jatah gratismu.

## Memasang

1. Unduh file `CariDut-….apk` ke HP, lalu buka dari aplikasi Pengelola File.
2. Kalau muncul "Izinkan dari sumber ini", nyalakan untuk Pengelola File, lalu kembali dan ketuk **Pasang**.
3. Tunggu pemeriksaan keamanan Xiaomi selesai, lalu buka aplikasinya dan masuk dengan email dan password yang kamu buat di Firebase.

### Kalau muncul "HP ini perlu diperbarui dulu"

Perbarui **Android System WebView** dan **Google Chrome** di Play Store, tutup CariDut dari daftar aplikasi terakhir, lalu buka lagi. CariDut butuh WebView versi 111 ke atas.

### Kalau ditolak karena pengembangnya belum terverifikasi

Sejak 30 September 2026 Google menerapkan verifikasi pengembang di Indonesia. Ada tiga jalan:

- **Pengaturan lanjutan di HP.** Cukup sekali: nyalakan mode pengembang, ikuti pemeriksaannya, nyalakan ulang HP, **tunggu satu hari**, lalu pilih izinkan seterusnya.
- **Kabel USB dari laptop (ADB).** Nyalakan "USB debugging" dan "Pasang melalui USB" di Opsi pengembang, lalu jalankan `adb install CariDut-….apk`.
- **Akun pengembang terbatas** dari Google: gratis, tanpa KTP, sampai 50 perangkat. Butuh verifikasi dua langkah dan profil pembayaran Google.

Sumber: [verifikasi pengembang](https://developer.android.com/developer-verification/guides) dan [pengaturan lanjutan](https://developer.android.com/blog/posts/android-developer-verification-balancing-openness-and-choice-with-safety/).

## Memperbarui

Pasang APK baru langsung di atas yang lama. **Jangan hapus aplikasinya dulu**, karena link yang belum terkirim ke cloud akan ikut hilang.

## Uji pertama

- [ ] Bisa masuk dengan akunmu.
- [ ] Nyalakan mode pesawat, simpan satu link. Muncul tulisan "Menunggu internet".
- [ ] Tutup aplikasi dari daftar aplikasi terakhir, buka lagi. Link tadi masih ada.
- [ ] Matikan mode pesawat. Tulisan "Menunggu internet" hilang.
- [ ] Tombol kembali HP berpindah ke halaman sebelumnya, bukan langsung menutup aplikasi.

## Supaya pengingat sampai

Pengingat dipasang di HP ini sendiri sebagai alarm, tanpa internet. Penghemat baterai Xiaomi bisa menahannya, jadi atur lima hal ini sekali saja. Nama menu di HyperOS dan MIUI bisa sedikit berbeda dari yang ditulis di sini.

1. **Izin notifikasi.** Di CariDut, buka Pengaturan, lalu ketuk **Izinkan notifikasi**.
2. **Mulai otomatis (Autostart).** Tekan lama ikon CariDut → Info aplikasi → nyalakan **Mulai otomatis**. Tanpa ini, HP bisa menahan CariDut memasang ulang pengingatnya setelah dinyalakan ulang.
3. **Baterai tanpa batasan.** Info aplikasi → Penghemat baterai → pilih yang tidak membatasi (**No restrictions**).
4. **Kunci di daftar aplikasi terakhir.** Buka daftar aplikasi terakhir, tekan lama CariDut, lalu ketuk gambar gembok. Aplikasi yang dikunci tidak ikut ditutup saat daftarnya dibersihkan.
5. **Cara muncul.** Info aplikasi → Notifikasi → pastikan suara, notifikasi mengambang, dan layar kunci menyala.

Periksa lagi setelah HP mendapat pembaruan sistem, karena pengaturan ini bisa kembali ke semula.

### Yang sudah pasti

- **Hentikan paksa** (Info aplikasi → Paksa berhenti) menghapus semua pengingat. Tidak ada yang muncul sampai CariDut dibuka lagi. Begitu dibuka, semuanya dipasang ulang.
- **HP dimatikan lalu dinyalakan** tidak menghapus pengingat yang belum waktunya: aplikasi memasangnya ulang setelah layar dibuka pertama kali, asalkan Mulai otomatis menyala. Pengingat yang waktunya lewat saat HP mati **tidak menyusul**.
- **Perubahan dari laptop** (tugas baru, deadline digeser, tugas dikumpulkan) baru berlaku untuk pengingat setelah CariDut di HP dibuka.
- Hanya 100 pengingat terdekat yang dipasang. Sisanya menyusul setiap kali aplikasi dibuka.

### Yang harus diuji di HP ini

Di Android biasa, menggeser aplikasi keluar dari daftar aplikasi terakhir tidak menghapus pengingat. Di Xiaomi belum tentu: beberapa versi memperlakukannya seperti hentikan paksa. Cara mengetahuinya hanya dengan mencoba.

- [ ] Ketuk **Kirim pengingat uji** di Pengaturan, lalu kunci layar. Catat jam muncul ketiganya. Jam seharusnya tertulis di notifikasinya.
- [ ] Ulangi, tetapi geser CariDut keluar dari daftar aplikasi terakhir setelah mengetuknya.
- [ ] Ulangi, tetapi nyalakan ulang HP setelah mengetuknya, tanpa membuka CariDut.
- [ ] Ketuk satu notifikasi saat aplikasinya tertutup. CariDut terbuka di halaman yang sesuai.

| Uji | 5 menit | 1 jam | 8 jam |
|---|---|---|---|
| Layar dikunci | | | |
| Digeser keluar | | | |
| Dinyalakan ulang | | | |

Kalau yang digeser keluar tidak muncul, tutup CariDut dengan tombol beranda saja, jangan digeser.

Sumber: [aplikasi yang dihentikan paksa](https://developer.android.com/about/versions/15/behavior-changes-all#enhanced-stop-states) dan [pengaturan Xiaomi](https://dontkillmyapp.com/xiaomi).

## Menyimpan link dari aplikasi lain

- **Bagikan:** di aplikasi lain, ketuk Bagikan → **CariDut**.
- **Salin:** salin link atau pesannya, lalu buka CariDut. Android bisa menampilkan pesan bahwa CariDut membaca papan klip. Yang diambil hanya link; isi lainnya diabaikan dan tidak disimpan.

## Membuat APK

Butuh Node.js 24, JDK 21, dan Android SDK 37.

1. Isi `.env.production.local` dengan `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, dan `VITE_FIREBASE_APP_ID` dari Firebase → Project settings.
2. Siapkan file kunci `caridut-kunci.json`, di luar repo.
3. Jalankan:

```
CARIDUT_KUNCI=/lokasi/caridut-kunci.json ANDROID_HOME=/lokasi/android-sdk npm run build:android
```

Hasilnya ada di folder `apk/`. Naikkan `version` di `package.json` setiap membuat versi baru.

### File kunci

`caridut-kunci.json` membuktikan bahwa pembaruan berasal dari pembuat yang sama. Kalau hilang, versi baru tidak bisa dipasang di atas versi lama. Simpan cadangannya di tempat pribadi, jangan dibagikan, dan jangan diunggah ke GitHub.
