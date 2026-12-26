# CariDut

Aplikasi pribadi untuk kuliah sehari-hari: menyimpan link tugas, deadline, jadwal kelas, dan catatan. Jalan di HP Android dan laptop, tersinkron lewat cloud, dan tetap bisa dipakai tanpa internet.

- **Hari Ini:** kuliah dan tugas yang perlu dikerjakan sekarang, dan pantauan beberapa minggu.
- **Jadwal:** kuliah seminggu penuh dan kalender deadline.
- **Harian:** kebiasaan yang memberi makan makhluk aneh dari telur misterius.
- **Tugas:** deadline, status, checklist, link, dan catatan, disaring per matkul.
- **Mata Kuliah:** jadwal, link, dan catatan untuk tiap matkul.
- **Kotak Masuk:** simpan link dulu, rapikan belakangan. Di HP bisa lewat menu Bagikan.
- **Pengingat di HP:** H-3, H-1, dan 3 jam sebelum deadline, ditambah ringkasan pagi.

## Memasang dan memperbarui

- [HP Android](docs/pasang-android.md)
- [Laptop Windows](docs/pasang-laptop.md)

Versi baru dipasang langsung di atas yang lama, datanya tetap ada. HP dan laptop memakai akun yang sama.

## Kalau lupa password atau ganti HP

- **Lupa password:** buka [Firebase](https://console.firebase.google.com) → Authentication → Users, klik titik tiga di sebelah emailmu, lalu pilih **Reset password**. Link untuk menggantinya dikirim ke email itu.
- **Ganti HP atau laptop:** pasang CariDut di perangkat baru, lalu masuk. Semua yang sudah tersinkron muncul lagi.
- **Sebelum menghapus aplikasi:** pastikan tidak ada tulisan "Menunggu internet". Yang belum terkirim hanya ada di perangkat itu.

## Mengembangkan

Butuh Node.js 24 dan Java 25. Cloud-nya tiruan, jadi data asli tidak tersentuh.

```
npm install
npm run dev              # jalankan di browser, akun uji dibuat otomatis
npm run build:pratinjau  # satu file HTML dengan data contoh, untuk melihat tampilannya
npm test                 # tes unit dan aturan akses
npm run e2e              # tes alur di browser
npm run typecheck        # cek tipe
npm run build:android    # hasilkan APK, lihat docs/pasang-android.md
npm run build:desktop    # hasilkan installer, lihat docs/pasang-laptop.md
```

Rencana dan alasan di balik pilihannya ada di [SPEC.md](SPEC.md), aturan tampilannya di [docs/desain.md](docs/desain.md).
