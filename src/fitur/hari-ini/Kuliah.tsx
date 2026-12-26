import { useData } from '../../data/PenyediaData';
import { hariKe, jadwalPada, keadaanKelas, namaHari, tampilJam, type Kelas } from '../../data/waktu';
import { Bagian, gayaWarna } from '../../ui/Halaman';
import { stikerDari } from '../../data/stiker';
import { Stiker } from '../../ui/gambar/Stiker';
import { TautanTombol } from '../../ui/Tombol';
import { kuliahBerikutnya } from './pilih';

/** Jadwal hari ini, atau kuliah berikutnya kalau hari ini libur. */
export function Kuliah({ sekarang }: { sekarang: Date }) {
  const { matkul } = useData();
  const hariIni = jadwalPada(matkul, hariKe(sekarang));

  return (
    <Bagian judul="Kuliah">
      {hariIni.length > 0 ? (
        <ol className="space-y-3">
          {hariIni.map((kelas) => (
            <BarisKelas key={kunci(kelas)} {...kelas} keadaan={keadaanKelas(kelas.jadwal, sekarang)} />
          ))}
        </ol>
      ) : (
        <TanpaKuliah sekarang={sekarang} />
      )}
    </Bagian>
  );
}

const kunci = ({ matkul, jadwal }: Kelas) => `${matkul.id}-${matkul.jadwal.indexOf(jadwal)}`;

function TanpaKuliah({ sekarang }: { sekarang: Date }) {
  const { matkul } = useData();
  const berikutnya = kuliahBerikutnya(matkul, sekarang);
  if (!berikutnya) {
    return (
      <>
        <p className="mb-3">Jadwal kuliahmu belum diisi. Isi hari dan jamnya di halaman mata kuliah, nanti muncul di sini.</p>
        <TautanTombol href="#/matkul">Buka Mata Kuliah</TautanTombol>
      </>
    );
  }
  const hari = namaHari(berikutnya.jadwal.hari);
  return (
    <>
      <p className="mb-3">
        Tidak ada kuliah hari ini. Berikutnya {berikutnya.jarak === 1 ? `besok, ${hari}` : `hari ${hari}`}:
      </p>
      <ol>
        <BarisKelas {...berikutnya} keadaan="nanti" />
      </ol>
    </>
  );
}

type Isi = Kelas & { keadaan: ReturnType<typeof keadaanKelas> };

/** Jam di kiri, matkul di atas warnanya di kanan. Kelas yang sudah selesai warnanya menipis, tulisannya tidak. */
function BarisKelas({ matkul, jadwal, keadaan }: Isi) {
  const selesai = keadaan === 'selesai';
  return (
    <li className={`muncul grid grid-cols-[minmax(3.25rem,max-content)_minmax(0,1fr)] gap-2.5 ${selesai ? 'text-redup' : ''}`}>
      <p className="pt-2 tabular-nums">
        <time dateTime={jadwal.mulai} className={`block text-besar ${selesai ? 'font-medium' : 'font-bold'}`}>
          {tampilJam(jadwal.mulai)}
        </time>
        <span className="sr-only">sampai</span>
        <time dateTime={jadwal.selesai} className="block text-kecil text-redup">
          {tampilJam(jadwal.selesai)}
        </time>
      </p>
      <a
        href={`#/matkul/${matkul.id}`}
        style={gayaWarna(matkul.warna)}
        className={`liat group relative block min-w-0 rounded-besar py-3 pr-20 pl-4 transition-[translate] hover:-translate-y-0.5 active:translate-y-0.5 ${selesai ? 'pudar' : ''}`}
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className={`min-w-0 leading-snug group-hover:underline ${selesai ? 'font-semibold' : 'font-bold'}`}>
            {matkul.nama}
          </span>
          {selesai && <span className="shrink-0 text-kecil">Selesai</span>}
        </span>
        <Stiker
          nama={stikerDari(matkul)}
          className={`tempel absolute right-3 rotate-6 ${selesai ? 'top-1/2 -mt-6 size-12 opacity-55' : '-top-2 size-16'}`}
        />
        {(jadwal.ruang || matkul.dosen) && (
          <span className="mt-0.5 flex flex-wrap gap-x-3 text-kecil">
            {jadwal.ruang && <span className="font-semibold">{jadwal.ruang}</span>}
            {matkul.dosen && <span>{matkul.dosen}</span>}
          </span>
        )}
        {keadaan === 'berlangsung' && (
          <span className="mt-1 block text-kecil font-semibold">
            Sedang berlangsung sampai {tampilJam(jadwal.selesai)}
          </span>
        )}
      </a>
    </li>
  );
}
