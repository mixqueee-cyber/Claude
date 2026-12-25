# Desain CariDut

**Satu gagasan: aplikasi ini adalah map kuliah.** Setiap mata kuliah adalah map dengan warnanya sendiri, tab map dipakai untuk memilih, dan isi selalu di atas lembaran putih. Semua hiasan yang tidak membantu gagasan itu dibuang.

## Aturan

1. **Pita atas = tempat kamu berada.** Hari Ini kuning, Tugas merah muda, Mata Kuliah hijau, Kotak Masuk biru. Saat membuka sebuah matkul atau tugasnya, pita memakai warna matkul itu. Cari dan Pengaturan netral.
2. **Warna di lembaran = mata kuliah.** Tidak ada warna pastel yang dipakai sebagai hiasan di dalam lembaran.
3. **Hanya satu warna keras: `bahaya`.** Dipakai untuk tugas yang terlambat dan tindakan menghapus.
4. **Tinta biru tua** untuk semua teks dan satu tombol utama per layar.
5. **Keadaan tidak boleh hanya dibedakan warna.** Status tugas berbentuk lingkaran kosong, setengah, dan penuh; pilihan aktif memakai garis tebal.
6. **Datar.** Tanpa bayangan, gradien, efek kaca, dan emoji. Garis tipis memisahkan baris; kotak hanya dipakai kalau isinya memang satu benda, seperti map.

## Huruf

Anek Latin, satu keluarga untuk semua peran. Lebarnya yang membedakan: judul melebar dan sangat tebal, isi normal. Fontnya dibungkus di aplikasi supaya tetap tampil saat offline (lisensi OFL di `src/ui/huruf/`).

| Peran | Kelas |
|---|---|
| Judul halaman | diatur `Halaman` |
| Nama map, judul dialog | `text-besar font-extrabold font-stretch-[112%]` |
| Judul bagian | diatur `Bagian` |
| Isi | `text-isi` (bawaan) |
| Keterangan | `text-kecil text-redup` |

Angka jam dan tanggal yang berjajar memakai `tabular-nums`. Jam ditulis `23.59`, bukan `23:59`.

## Warna

Nilainya di `src/gaya.css`. Warna, bayangan, dan ukuran bawaan Tailwind sengaja dimatikan, jadi kelas seperti `bg-gray-100` atau `shadow-lg` memang tidak ada.

Warna matkul: jambu, pepaya, nangka, melon, pandan, langit, telang, ubi. Untuk memakainya: `style={gayaWarna(matkul.warna)}` lalu `bg-(--w)`.

## Bentuk dan jarak

- Sudut: `rounded-kecil` untuk label, `rounded-sedang` untuk tombol dan isian, `rounded-besar` untuk map dan tab.
- Semua yang bisa diketuk minimal 44 × 44 px.
- Jarak antarbagian lebih besar daripada jarak di dalam bagian.

## Komponen yang sudah ada

Pakai ini dulu sebelum membuat yang baru: `Halaman`, `Bagian`, `Kosong`, `BarisTab` + `PanelTab`, `Tombol`, `TautanTombol`, `TombolIkon`, `TautanIkon`, `Kolom` + `ISIAN`, `Dialog`, `useKabar`, `useTulis`, `LabelMatkul`, `PilihMatkul`, `chip`, `BarisTugas`, `TombolStatus`, `LabelWaktu`, `DaftarTautan`, `EditorTautan`, `Catatan`, `Ikon`.

## Kata-kata

- Bahasa Indonesia sehari-hari, seperti bicara ke teman sekelas. Sapa dengan "kamu".
- Tombol memakai kata kerja yang tepat: "Simpan tugas", bukan "Submit" atau "OK".
- Layar kosong menjelaskan langkah berikutnya. Pesan gagal menjelaskan cara memperbaikinya.
- Menghapus tugas atau link langsung dikerjakan dan bisa diurungkan. Menghapus matkul bertanya dulu, karena dampaknya ke tugas lain.

## Gerak

Hanya untuk menjelaskan perubahan: dialog naik dari bawah, pemberitahuan muncul, warna pita berganti. Semuanya singkat dan mati kalau perangkat meminta gerak dikurangi.
