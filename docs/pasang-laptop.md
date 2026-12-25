# Memasang CariDut di laptop

Butuh Windows 10 atau 11 (64-bit). Nama tombol Windows di bawah ditulis dalam bahasa Inggris; kalau Windows-mu berbahasa Indonesia, cari padanannya.

## Memasang

1. Unduh file `CariDut-Setup-….exe`. Kalau browser menahannya karena jarang diunduh, pilih **Keep**.
2. Buka filenya. Windows menampilkan "Windows protected your PC", karena aplikasi ini tidak punya sertifikat berbayar. Klik **More info**, lalu **Run anyway**.
3. Ikuti langkahnya sampai selesai. CariDut dipasang untuk akunmu saja, jadi tidak meminta password administrator.
4. Buka CariDut dan masuk dengan email dan password yang sama seperti di HP. Masuk pertama kali butuh internet.

Lewati peringatan itu hanya untuk file yang kamu buat sendiri atau kamu tahu asalnya.

### Kalau tidak ada tombol "Run anyway"

Kemungkinan Smart App Control di Windows 11 sedang menyala. Fitur ini menolak aplikasi tanpa sertifikat, dan tidak bisa dikecualikan untuk satu aplikasi. Cek di Windows Security → App & browser control → Smart App Control.

Mematikannya berlaku untuk semua aplikasi, jadi pertimbangkan dulu. Di versi Windows yang lebih lama, menyalakannya lagi bisa mengharuskan pasang ulang Windows. Kalau tidak mau mematikannya, laptop itu belum bisa memakai CariDut.

Sumber: [tanya jawab Smart App Control](https://support.microsoft.com/en-us/topic/what-is-smart-app-control-285ea03d-fa88-4d56-882e-6698afdb7003).

## Memperbarui

Jalankan installer baru langsung di atas yang lama. Login dan link yang belum terkirim tetap ada. Kalau CariDut masih terbuka, installer akan menawarkan untuk menutupnya.

## Menghapus

Buka Settings → Apps → Installed apps → CariDut → Uninstall.

Datanya sengaja tidak ikut dihapus, termasuk login dan link yang belum terkirim, supaya aman kalau dipasang lagi. Kalau laptopnya mau dipindahtangankan, pilih **Keluar** di CariDut dulu, lalu hapus juga folder `%APPDATA%\caridut`.

## Uji pertama

- [ ] Bisa masuk dengan akunmu.
- [ ] Link yang disimpan di HP muncul di laptop dalam 10 detik.
- [ ] Matikan Wi-Fi, simpan satu link. Muncul tulisan "Menunggu internet".
- [ ] Tutup CariDut, buka lagi. Link tadi masih ada.
- [ ] Nyalakan Wi-Fi. Tulisan "Menunggu internet" hilang.
- [ ] Mengklik link membukanya di browser, bukan di dalam CariDut.

## Membuat installer

Butuh Node.js 24. Cara termudah adalah membuatnya di Windows. Dari Linux juga butuh Wine yang bisa menjalankan program 32-bit (di Ubuntu: `wine` dan `wine32:i386`).

1. Isi `.env.production.local` seperti di [pasang-android.md](pasang-android.md#membuat-apk).
2. Jalankan:

```
npm install
npm run build:desktop
```

Hasilnya ada di folder `installer/`. Naikkan `version` di `package.json` setiap membuat versi baru.

### Mengetes

Tes ini mengemas aplikasi untuk Linux dengan pengaturan yang sama, lalu menjalankannya di layar tiruan dan memutus internetnya. Butuh Linux, Java, dan `xvfb`:

```
npx firebase emulators:exec --project demo-caridut --only auth,firestore "xvfb-run -a playwright test -c desktop/uji"
```
