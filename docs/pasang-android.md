# Memasang CariDut di HP Android

Butuh Android 8.0 ke atas. Contoh di bawah memakai Xiaomi (HyperOS atau MIUI); nama menunya bisa sedikit berbeda.

## Memasang

1. Unduh file `CariDut-….apk` ke HP, lalu buka dari aplikasi Pengelola File.
2. Kalau muncul "Izinkan dari sumber ini", nyalakan untuk Pengelola File, lalu kembali dan ketuk **Pasang**.
3. Tunggu pemeriksaan keamanan Xiaomi selesai, lalu buka aplikasinya dan masuk dengan email dan password yang kamu buat di Firebase.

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
