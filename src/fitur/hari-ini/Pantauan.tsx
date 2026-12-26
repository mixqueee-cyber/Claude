import { useId, useState, type ReactNode } from 'react';
import { hariHarian, rentetan } from '../../data/harian';
import { useData } from '../../data/PenyediaData';
import { stikerDari } from '../../data/stiker';
import { hariKe, hariPendek, namaHari, tanggalPendek } from '../../data/waktu';
import { Kemajuan } from '../../ui/DaftarLangkah';
import { Adegan } from '../../ui/gambar/Adegan';
import { Stiker } from '../../ui/gambar/Stiker';
import { Bagian, gayaWarna, Kosong } from '../../ui/Halaman';
import { TautanTombol } from '../../ui/Tombol';
import {
  bebanKeDepan,
  petaKebiasaan,
  ringkasMatkul,
  simpulanBeban,
  simpulanKebiasaan,
  simpulanTugas,
  tugasPerMinggu,
  type Beban,
  type Minggu,
  type Sel,
} from './pantau';

/** Pola beberapa minggu, bukan hanya hari ini. Setiap grafik dibuka dengan kesimpulannya. */
export function Pantauan({ sekarang }: { sekarang: Date }) {
  const { tugas, matkul, rutinitas, harian } = useData();

  if (tugas.length === 0 && rutinitas.length === 0) {
    return (
      <Kosong gambar={<Adegan nama="santai" />} aksi={<TautanTombol href="#/tugas/baru">Catat tugas pertama</TautanTombol>}>
        Belum ada yang bisa dipantau. Setelah kamu mencatat tugas dan kebiasaan, polanya muncul di sini.
      </Kosong>
    );
  }

  const hariIni = hariHarian(sekarang);
  const beban = bebanKeDepan(tugas, sekarang);
  const minggu = tugasPerMinggu(tugas, sekarang);
  const peta = petaKebiasaan(rutinitas, harian, hariIni);
  const perMatkul = ringkasMatkul(matkul, tugas);
  const beruntun = rutinitas
    .filter(({ arsip }) => !arsip)
    .map((satu) => ({ nama: satu.nama, jumlah: rentetan(satu, harian, hariIni) }))
    .toSorted((a, b) => b.jumlah - a.jumlah)[0];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 lg:grid-cols-2">
      <Bagian judul="Dua minggu ke depan" kartu>
        <Simpulan>{simpulanBeban(beban, sekarang)}</Simpulan>
        <GrafikBeban beban={beban} sekarang={sekarang} />
      </Bagian>

      <Bagian judul="Kebiasaan lima minggu terakhir" kartu>
        <Simpulan>
          {simpulanKebiasaan(peta)}
          {beruntun && beruntun.jumlah > 2 && ` Terpanjang: ${beruntun.nama}, ${beruntun.jumlah} hari beruntun.`}
        </Simpulan>
        <PetaKebiasaan peta={peta} sekarang={sekarang} />
      </Bagian>

      <Bagian judul="Tugas yang dikumpulkan" kartu>
        <Simpulan>{simpulanTugas(minggu)}</Simpulan>
        <GrafikTugas minggu={minggu} sekarang={sekarang} />
      </Bagian>

      <Bagian judul="Per mata kuliah" kartu>
        {perMatkul.length > 0 ? (
          <ul>
            {perMatkul.map(({ matkul: satu, aktif, selesai, semua }) => (
              <li key={satu.id} className="border-b border-garis last:border-0">
                <a href={`#/matkul/${satu.id}`} className="group flex min-h-15 items-center gap-3 py-2">
                  <span style={gayaWarna(satu.warna)} className="liat grid size-13 shrink-0 place-items-center rounded-sedang">
                    <Stiker nama={stikerDari(satu)} className="size-10" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold group-hover:underline">{satu.nama}</span>
                    {semua > 0 && <Kemajuan selesai={selesai} semua={semua} className="text-kecil text-redup" />}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">{aktif} tugas</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-redup">Tidak ada tugas matkul yang menunggu.</p>
        )}
      </Bagian>
    </div>
  );
}

const Simpulan = ({ children }: { children: ReactNode }) => <p className="mb-4 max-w-md">{children}</p>;

/**
 * Yang sedang ditunjuk di sebuah grafik. Di HP tidak ada kursor, jadi keterangannya tampil di satu baris tetap
 * di bawah grafik, bukan melayang di dekat jari yang menutupinya.
 */
function useSorot<T>(awal: T) {
  const [sorot, setSorot] = useState(awal);
  return [sorot, (nilai: T) => ({ onPointerEnter: () => setSorot(nilai), onFocus: () => setSorot(nilai), onClick: () => setSorot(nilai) })] as const;
}

const Keterangan = ({ children }: { children: ReactNode }) => (
  <p role="status" className="mt-3 min-h-11 text-kecil">
    {children}
  </p>
);

const tanggalSebut = (tanggal: Date, sekarang: Date) => `${namaHari(hariKe(tanggal))}, ${tanggalPendek(tanggal, sekarang)}`;

const TINGGI = 112;

function GrafikBeban({ beban, sekarang }: { beban: Beban[]; sekarang: Date }) {
  const terbanyak = Math.max(1, ...beban.map(({ tugas }) => tugas.length));
  const puncak = beban.findIndex(({ tugas }) => tugas.length === terbanyak);
  const [sorot, pasang] = useSorot(Math.max(0, puncak));
  const dipilih = beban[sorot]!;
  return (
    <div>
      {/* Melebar sampai dekat tepi kartu, supaya empat belas batangnya masih cukup lebar untuk jari. */}
      <div className="-mx-3 flex items-end border-b border-garis sm:mx-0">
        {beban.map(({ tanggal, tugas }, nomor) => (
          <button
            key={nomor}
            type="button"
            aria-label={`${tanggalSebut(tanggal, sekarang)}: ${tugas.length} deadline`}
            className="group flex min-w-0 flex-1 flex-col items-center justify-end"
            style={{ height: TINGGI + 22 }}
            {...pasang(nomor)}
          >
            {tugas.length > 0 && (nomor === sorot || tugas.length === terbanyak) && (
              <span aria-hidden="true" className="pb-0.5 text-kecil font-bold tabular-nums">
                {tugas.length}
              </span>
            )}
            <span
              aria-hidden="true"
              className={`tumbuh-naik w-3/5 max-w-6 rounded-t-kecil ${nomor === sorot ? 'bg-tinta' : 'bg-(--grafik-utama) group-hover:bg-tinta'}`}
              style={{ height: tugas.length > 0 ? (tugas.length / terbanyak) * TINGGI : 0, animationDelay: `${nomor * 22}ms` }}
            />
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="-mx-3 flex sm:mx-0 pt-1 text-[0.75rem]/tight text-redup font-stretch-[85%] tabular-nums">
        {beban.map(({ tanggal }, nomor) => (
          <span key={nomor} className={`min-w-0 flex-1 text-center ${nomor === sorot ? 'font-bold text-tinta' : ''}`}>
            {hariPendek(hariKe(tanggal))}
            <br />
            {tanggal.getDate()}
          </span>
        ))}
      </div>
      <Keterangan>
        <strong className="font-semibold">{tanggalSebut(dipilih.tanggal, sekarang)}:</strong>{' '}
        {dipilih.tugas.length === 0
          ? 'tidak ada deadline.'
          : dipilih.tugas.map((satu, nomor) => (
              <span key={satu.id}>
                {nomor > 0 && ', '}
                <a href={`#/tugas/${satu.id}`} className="underline decoration-garis decoration-2 underline-offset-3 hover:decoration-tinta">
                  {satu.judul}
                </a>
              </span>
            ))}
      </Keterangan>
    </div>
  );
}

function GrafikTugas({ minggu, sekarang }: { minggu: Minggu[]; sekarang: Date }) {
  const terbanyak = Math.max(1, ...minggu.map(({ tepat, telat }) => tepat + telat));
  const [sorot, pasang] = useSorot(minggu.length - 1);
  const dipilih = minggu[sorot]!;
  const sebutan = (nomor: number) =>
    nomor === minggu.length - 1 ? 'Minggu ini' : nomor === minggu.length - 2 ? 'Minggu lalu' : `Mulai ${tanggalPendek(minggu[nomor]!.mulai, sekarang)}`;
  const tinggi = (jumlah: number) => (jumlah / terbanyak) * TINGGI;
  return (
    <div className="max-w-md">
      <ul className="mb-2 flex gap-4 text-kecil">
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] bg-(--grafik-utama)" /> Tepat waktu
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] bg-bahaya" /> Telat
        </li>
      </ul>
      <div className="flex items-end border-b border-garis">
        {minggu.map(({ tepat, telat }, nomor) => (
          <button
            key={nomor}
            type="button"
            aria-label={`${sebutan(nomor)}: ${tepat} tepat waktu, ${telat} telat`}
            className="group flex min-w-0 flex-1 flex-col items-center justify-end"
            style={{ height: TINGGI + 22 }}
            {...pasang(nomor)}
          >
            {tepat + telat > 0 && (
              <span aria-hidden="true" className={`pb-0.5 text-kecil tabular-nums ${nomor === sorot ? 'font-bold' : ''}`}>
                {tepat + telat}
              </span>
            )}
            <span aria-hidden="true" className="tumbuh-naik flex w-6 flex-col gap-0.5" style={{ animationDelay: `${nomor * 40}ms` }}>
              {telat > 0 && <span className="rounded-t-kecil bg-bahaya" style={{ height: tinggi(telat) }} />}
              {tepat > 0 && (
                <span className={`bg-(--grafik-utama) ${telat > 0 ? '' : 'rounded-t-kecil'}`} style={{ height: tinggi(tepat) }} />
              )}
            </span>
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="flex pt-1 text-[0.75rem]/tight text-redup font-stretch-[88%] tabular-nums">
        {minggu.map(({ mulai }, nomor) => (
          <span key={nomor} className={`min-w-0 flex-1 text-center ${nomor === sorot ? 'font-bold text-tinta' : ''}`}>
            {nomor === minggu.length - 1 ? 'Minggu ini' : tanggalPendek(mulai, sekarang)}
          </span>
        ))}
      </div>
      <Keterangan>
        <strong className="font-semibold">{sebutan(sorot)}:</strong>{' '}
        {dipilih.tepat + dipilih.telat === 0 ? 'tidak ada yang dikumpulkan.' : `${dipilih.tepat} tepat waktu, ${dipilih.telat} telat.`}
      </Keterangan>
    </div>
  );
}

const warnaSel = ({ selesai, semua, keadaan }: Sel) => {
  if (keadaan === 'nanti') return 'bg-transparent';
  if (keadaan === 'kosong' || selesai === 0) return 'bg-abu inset-ring inset-ring-garis';
  const bagian = selesai / semua;
  if (bagian === 1) return 'bg-(--grafik-4)';
  return bagian > 0.66 ? 'bg-(--grafik-3)' : bagian > 0.33 ? 'bg-(--grafik-2)' : 'bg-(--grafik-1)';
};

function PetaKebiasaan({ peta, sekarang }: { peta: Sel[][]; sekarang: Date }) {
  const id = useId();
  const terisi = peta.flat().filter(({ keadaan }) => keadaan !== 'nanti');
  const [sorot, pasang] = useSorot<Sel>(terisi.at(-1)!);
  // Sorotan disimpan sebagai tanggal supaya angkanya ikut berubah saat kebiasaan dicentang.
  const dipilih = terisi.find(({ tanggal }) => tanggal.getTime() === sorot.tanggal.getTime()) ?? terisi.at(-1)!;
  const sebut = ({ selesai, semua, keadaan }: Sel) => (keadaan === 'ada' ? `${selesai} dari ${semua} beres` : 'tidak ada catatan');
  return (
    <div className="max-w-sm">
      <div aria-hidden="true" className="mb-1 grid grid-cols-7 gap-1 text-center text-kecil text-redup">
        {([1, 2, 3, 4, 5, 6, 7] as const).map((hari) => (
          <span key={hari}>{hariPendek(hari)}</span>
        ))}
      </div>
      <div role="group" aria-labelledby={id} className="grid grid-cols-7 gap-1">
        {peta.flat().map((sel, nomor) =>
          sel.keadaan === 'nanti' ? (
            <span key={nomor} />
          ) : (
            <button
              key={nomor}
              type="button"
              aria-label={`${tanggalSebut(sel.tanggal, sekarang)}: ${sebut(sel)}`}
              className={`muncul aspect-[4/3] min-h-8 rounded-kecil outline-offset-1 ${warnaSel(sel)} ${sel === dipilih ? 'outline-[2.5px] outline-tinta' : ''}`}
              {...pasang(sel)}
            />
          ),
        )}
      </div>
      <p id={id} className="mt-2.5 flex items-center gap-1 text-kecil text-redup">
        Sedikit
        {['bg-abu inset-ring inset-ring-garis', 'bg-(--grafik-1)', 'bg-(--grafik-2)', 'bg-(--grafik-3)', 'bg-(--grafik-4)'].map((kelas) => (
          <span key={kelas} aria-hidden="true" className={`h-3 w-4 rounded-[3px] ${kelas}`} />
        ))}
        Semua beres
      </p>
      <Keterangan>
        <strong className="font-semibold">{tanggalSebut(dipilih.tanggal, sekarang)}:</strong> {sebut(dipilih)}.
      </Keterangan>
    </div>
  );
}
