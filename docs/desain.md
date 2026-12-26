# Desain CariDut

**Satu gagasan: map kuliah di dunia tanah liat.** Setiap mata kuliah adalah map dengan warnanya sendiri, dan semua benda di aplikasi punya volume: ada sisi terang, sisi teduh, tebal, dan bayangan. Versi pertama sengaja datar, dan ternyata terasa hambar.

## Aturan

1. **Pemandangan di atas = tempat kamu berada.** Hari Ini dan Harian memakai langit yang mengikuti jam: pagi, siang, sore, malam. Jadwal ungu, Tugas merah muda, Mata Kuliah hijau, Kotak Masuk biru. Halaman sebuah matkul atau tugas memakai warna matkul itu. Cari dan Pengaturan netral.
2. **Cahaya selalu dari kiri atas.** Berlaku untuk gambar, tombol, dan kartu. Jangan membuat gradien atau bayangan dengan arah lain.
3. **Yang bisa ditekan terlihat tebal, dan amblas saat ditekan.** Yang tidak bisa ditekan tidak memakai kelas `tombol`.
4. **Warna di lembaran = mata kuliah.** Isi umum memakai kartu putih.
5. **Merah `bahaya` hanya untuk yang terlambat dan tindakan menghapus.**
6. **Keadaan tidak boleh hanya dibedakan warna.** Status tugas berbentuk lingkaran kosong, setengah, dan penuh; pilihan aktif memakai garis tebal.
7. **Tulisan harus terbaca di atas pemandangan.** Tidak ada awan, pohon, atau matahari di belakang judul. Di langit malam tulisannya putih lewat `--tinta-pita`.

## Bahan

Kelasnya di `src/gaya.css`.

| Kelas | Untuk |
|---|---|
| `liat` | benda berwarna yang bisa dibuka: map, kotak jadwal, kartu kuliah. Butuh `gayaWarna(...)` |
| `kartu` | alas putih untuk isi umum. `Bagian` punya pilihan `kartu` |
| `tombol` | semua yang ditekan. Tambahkan `utama`, `bahaya`, atau `warna`; `masuk terpilih` untuk pilihan aktif |
| `lubang` | cekungan: batang kemajuan, wadah stiker |

## Gambar

Tokohnya **Dut**, map gendut dari ikon aplikasi. Semua gambar dibuat dari kode, jadi tetap tampil saat offline dan ukurannya kecil.

- **`Pemandangan`** adalah langit dan bukit berlapis di belakang judul. Lapisannya bergeser berbeda-beda saat digulir. Bagian yang terlihat di HP hanya tengahnya.
- **`Adegan`** adalah Dut dengan satu kegiatan, berdiri di tepi lembaran. Satu halaman satu adegan, dan kegiatannya harus cocok dengan halamannya.
- **`Stiker`** menandai mata kuliah dan kebiasaan. Untuk matkul, dipilihkan dari namanya sampai pengguna memilih sendiri.
- Layar kosong selalu bergambar: `santai` kalau memang belum ada isinya, `beres` kalau semuanya sudah selesai, `cari` kalau tidak ditemukan.
- Isian memakai `var(--isi-merah)` dan seterusnya, yang sudah bergradien. Garis memakai `var(--gambar-merah)`, karena garis lurus tidak bisa memakai gradien itu.
- Gambar selalu hiasan dan tidak dibacakan pembaca layar. Semua keterangan harus tetap ada sebagai tulisan.

## Makhluk

Dirangkai di `src/ui/makhluk/Makhluk.tsx` dari benih di `src/data/makhluk.ts`. Semua badan berpusat di titik yang sama, jadi bagian baru cukup digambar sekali dan langsung cocok dengan semua badan. Menambah pilihan di **akhir** daftar pun mengubah wujud makhluk yang sudah ada, jadi jangan mengubah daftar itu setelah aplikasinya dipakai sungguhan.

Kartunya (`KartuMakhluk`) miring mengikuti jari. Kilaunya menandai kelangkaan: biasa mengilap, langka perak, ajaib pelangi. Kelangkaannya juga selalu ditulis.

## Grafik

Hanya di Pantauan. Setiap grafik dibuka dengan satu kalimat kesimpulan, dan rinciannya tampil di satu baris tetap di bawahnya saat diketuk atau ditunjuk. Warnanya `--grafik-*`, sudah diperiksa untuk buta warna. Merah `bahaya` tetap berarti telat.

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

- Sudut: `rounded-kecil` untuk label, `rounded-sedang` untuk tombol dan isian, `rounded-besar` untuk kartu dan map, `rounded-lembar` untuk lembaran.
- Semua yang bisa diketuk minimal 44 × 44 px. Batang grafik boleh lebih sempit, minimal 24 px di layar 375 px ke atas.
- Jarak antarbagian lebih besar daripada jarak di dalam bagian.

## Komponen yang sudah ada

Pakai ini dulu sebelum membuat yang baru: `Halaman`, `Bagian`, `Kosong`, `BarisTab` + `PanelTab`, `Tombol`, `TautanTombol`, `TombolIkon`, `TautanIkon`, `Kolom` + `ISIAN`, `Dialog`, `useKabar`, `useTulis`, `LabelMatkul`, `PilihMatkul`, `chip`, `BarisTugas`, `TombolStatus`, `LabelWaktu`, `DaftarTautan`, `EditorTautan`, `DaftarLangkah`, `Kemajuan`, `Adegan`, `Stiker`, `StikerPita`, `PilihStiker`, `Catatan`, `Ikon`.

## Kata-kata

- Bahasa Indonesia sehari-hari, seperti bicara ke teman sekelas. Sapa dengan "kamu".
- Tombol memakai kata kerja yang tepat: "Simpan tugas", bukan "Submit" atau "OK".
- Layar kosong menjelaskan langkah berikutnya. Pesan gagal menjelaskan cara memperbaikinya.
- Menghapus tugas atau link langsung dikerjakan dan bisa diurungkan. Menghapus matkul bertanya dulu, karena dampaknya ke tugas lain.

## Gerak

- **Saat sesuatu muncul atau berubah:** baris daftar datang berurutan, kotak jadwal tumbuh, stiker ditempel, centang tergambar, warna pita memudar. Di bawah setengah detik dan tidak pernah menunda ketukan.
- **Saat telur menetas:** layar penuh, tiga ketukan, lalu kartunya datang. Ini satu-satunya gerak yang panjang.
- **Saat kebiasaan dicentang:** makanannya jatuh dan makhluknya mengunyah. HP bergetar singkat.
- **Saat tugas dikumpulkan:** Dut melompat dengan potongan kertas di atas pemberitahuan, lalu pergi sendiri.
- **Dut, makhluk, dan awan** bergerak belasan detik lalu diam, supaya tidak menghabiskan baterai. Mengetuknya membuatnya bergerak lagi. Jangan memakai `infinite`.
- Semuanya mati kalau perangkat meminta gerak dikurangi.
