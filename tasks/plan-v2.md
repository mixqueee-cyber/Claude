# Rencana CariDut V2: Harian, Dashboard, Google Calendar

Status: **Fase 1 dan 2 selesai, termasuk perombakan tampilan, makhluk yang lebih aneh, dan pengingat kebiasaan. Menunggu penilaianmu di pratinjau.** Ditulis 26 Desember 2026.

## Keputusan

- **Hewan:** telur misterius berisi makhluk aneh yang diracik acak dari bagian-bagian (badan, tanduk, sayap, ekor, mata, corak, warna), dengan unsur naga lebih sering. Menggantikan usulan kucing, kelinci, dan kapibara.
- **Kotak Masuk** pindah menjadi ikon di kanan atas.
- **Google Calendar dibatalkan.** Kalender CariDut berdiri sendiri, dan tujuan akhirnya tetap aplikasi (APK dan installer). Fase 3 di bawah disimpan sebagai catatan kalau suatu saat dibutuhkan.

## Ringkasan

Tiga permintaan ini saling menyambung: kebiasaan harian menghasilkan data, dashboard menampilkannya, dan Google Calendar menjadi jalur pengingatnya. Karena itu urutannya Harian, lalu Dashboard, lalu Google Calendar.

## Susunan menu

Menu bawah HP paling banyak lima. Usulannya:

| Menu | Isi |
|---|---|
| **Hari Ini** | Dashboard. Dua tab: "Hari ini" dan "Pantauan" |
| **Jadwal** | Seminggu dan kalender, ditambah acara dari Google |
| **Harian** | Kebiasaan dan hewan peliharaan |
| **Tugas** | Tetap |
| **Mata Kuliah** | Tetap |

Kotak Masuk pindah menjadi ikon di kanan atas dengan jumlah link yang menunggu, dan tetap muncul di Hari Ini.

## Fase 1: Harian dan hewan

### Kebiasaan
- Diatur sendiri: nama, stiker, hari berlaku, waktu (pagi, siang, malam), dan bobot (ringan, sedang, berat).
- Dua jenis: sekali centang ("Baca 10 menit") atau dihitung ("Minum 8 gelas").
- Harinya berganti pukul 03.00, supaya yang begadang tidak kehilangan catatan hari itu.

### Hewan
- Pilih satu dari tiga telur di awal. Isinya baru ketahuan setelah menetas. Telur lain dibeli dengan koin, atau ditinggalkan makhluk yang sudah dewasa.
- Peluang: 68% biasa, 25% langka, 7% ajaib. Setelah empat telur biasa berturut-turut, berikutnya pasti istimewa.
- Tumbuh lewat lima tahap: telur (level 1), bayi (2), remaja (5), dewasa (10), bermahkota (20).
- Setiap kebiasaan memberi **makanan** (menaikkan level) dan **koin** (membeli topi, kacamata, dan hiasan kamar).
- Tugas kuliah ikut memberi: satu langkah checklist sedikit, mengumpulkan sebelum deadline lebih banyak.
- **Tidak ada hukuman.** Hewannya tidak mati dan levelnya tidak turun. Kalau lama tidak dibuka, ia tidur dan menunggu.
- Rentetan hari (streak) punya satu jatah libur per minggu, jadi sakit sehari tidak menghapus semuanya.
- Dut tetap ada sebagai pemandu. Hewan adalah milik pengguna.

### Laju level
Naik dari level *n* butuh 40 + 20*n* makanan. Dengan kebiasaan yang menghasilkan 50 makanan sehari: level 5 sekitar seminggu, level 10 sekitar 25 hari, level 20 sekitar 3 bulan, kira-kira satu semester.

### Data
| Koleksi | Isi |
|---|---|
| `rutinitas` | nama, stiker, hari, waktu, jenis, target, bobot, diarsipkan |
| `harian/{tanggal}` | per kebiasaan: jumlah, makanan, koin; bonus dari tugas |
| `hewan` | jenis, nama, hiasan yang dipakai, daftar belanja |

- **Level dihitung dari catatan harian, tidak disimpan sebagai angka.** Dua perangkat yang offline tidak bisa menggandakan atau menghapus level, dan membatalkan centang selalu benar.
- Makanan dicatat saat didapat, jadi mengubah bobot atau menghapus kebiasaan tidak mengubah masa lalu.
- Tugas mulai mencatat `dikumpulkanPada`. Dashboard membutuhkannya, dan tanggal itu tidak bisa direkonstruksi belakangan, jadi harus masuk sejak fase ini.

### Selesai kalau
- Kebiasaan bisa dibuat, dicentang, dibatalkan, dan diarsipkan, termasuk saat offline.
- Mencentang yang sama di HP dan laptop hanya dihitung sekali.
- Hewan bertambah level dan berganti bentuk, dengan perayaan yang bisa dimatikan perangkat.

## Fase 2: Dashboard

**Tab "Hari ini":** hewan dan kemajuan kebiasaan, kuliah, tugas mendesak, link yang menunggu.

**Tab "Pantauan":**
- Kebiasaan: peta warna lima minggu dan rentetan hari.
- Tugas: yang dikumpulkan per minggu, dan berapa yang tepat waktu.
- Beban 14 hari ke depan: jumlah deadline per hari, supaya minggu yang padat terlihat lebih awal.
- Per matkul: tugas aktif dan kemajuan checklist-nya.

Setiap grafik punya satu kalimat kesimpulan, misalnya "Kamis depan paling padat, 3 deadline".

**Selesai kalau** semua angka cocok dengan datanya, dan keadaan "data belum cukup" punya tampilan sendiri.

## Fase 3: Website dan Google Calendar (dibatalkan)

### Kenapa website lebih dulu
Google menolak login dari WebView di dalam aplikasi, seperti yang dipakai APK sekarang ([sumber](https://developers.googleblog.com/2021/06/upcoming-security-changes-to-googles-oauth-2.0-authorization-endpoint.html)). Di APK dan di aplikasi laptop, login Google harus dibuat terpisah. Di website cukup satu kali untuk keduanya. Website juga bisa dipasang ke layar utama HP dan laptop, tidak perlu mengunduh exe, dan selalu versi terbaru.

Hosting-nya Firebase, paket gratis: 10 GB penyimpanan dan 360 MB transfer per hari ([sumber](https://firebase.google.com/pricing)). Aplikasinya kurang dari 1 MB.

**Yang hilang:** website tidak bisa menjadwalkan notifikasi sendiri saat tertutup ([fiturnya belum dirilis Chrome](https://developer.chrome.com/docs/web-platform/notification-triggers)). Gantinya adalah pengingat dari Google Calendar.

### Yang disinkronkan
| Arah | Isi |
|---|---|
| CariDut → Google | Deadline dan jadwal kuliah, ke kalender terpisah bernama "CariDut", lengkap dengan pengingat H-3, H-1, dan 3 jam |
| Google → CariDut | Acara lain tampil di Jadwal, hanya untuk dilihat |

Kalender terpisah berarti bisa disembunyikan atau dihapus tanpa menyentuh acara pribadi. Mengubah acara Google dari CariDut tidak termasuk di tahap ini.

Jadwal kuliah berulang butuh tanggal awal dan akhir semester, jadi ada pengaturan baru untuk itu.

### Izin
- Pakai **mode pribadi** Google: hanya akun pembuatnya yang bisa memakai, tanpa verifikasi, tanpa layar peringatan, dan tanpa batas 7 hari ([sumber](https://support.google.com/cloud/answer/15549945#user-type-personal)). Akun pembuatnya harus akun yang kalendernya dipakai, dan pilihan ini tidak bisa diubah belakangan.
- Izin yang diminta: membuat dan mengelola kalender buatan CariDut (`calendar.app.created`), dan melihat acara (`calendar.events.readonly`).
- Gratis. Paket standar tidak pernah menagih, juga setelah aturan baru April 2027 ([sumber](https://developers.google.com/workspace/guides/quota-usage-tiers)).

### Risiko, diuji paling awal di fase ini
1. **Izin di website berumur pendek** dan harus diperbarui lewat ketukan pengguna ([sumber](https://developers.google.com/identity/oauth2/web/guides/use-token-model)). Artinya sinkron berjalan saat CariDut dibuka, bukan di belakang layar. Perlu dibuktikan seberapa sering ketukannya diminta.
2. **Pengingat Google Calendar di Xiaomi** juga bisa tertahan penghemat baterai. Diuji di HP sungguhan sebelum pengingat lama dilepas.
3. **Acara ganda** kalau dua perangkat menyinkronkan bersamaan. Dicegah dengan id acara yang diturunkan dari id tugas.

### Selesai kalau
- Tugas yang ditambah, digeser, atau dikumpulkan di CariDut berubah di Google Calendar pada sinkron berikutnya, tanpa ganda.
- Memutus sambungan menawarkan untuk menghapus kalender "CariDut".
- CariDut tetap berfungsi penuh tanpa menyambungkan Google.

## Yang harus kamu lakukan sendiri (Fase 3 saja)
1. Buat sambungan pribadi di Google dengan akun yang kalendernya dipakai. Langkahnya kutulis saat sampai di sana.
2. Izinkan CariDut saat pertama kali menyambungkan.
3. Uji pengingatnya di HP.

## Tidak dikerjakan di V2
- Bermain dengan hewan teman, papan peringkat, dan membeli dengan uang sungguhan.
- Kehadiran, nilai, dan IPK. Bisa menyusul, dan tempatnya nanti di Pantauan.
