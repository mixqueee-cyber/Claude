import { useRef, type KeyboardEvent } from 'react';
import { useData } from '../../data/PenyediaData';
import { kunciTanggal } from '../../data/tanggal';
import type { Hari, Tugas } from '../../data/tipe';
import { hariPendek, NAMA_HARI } from '../../data/waktu';
import { gantiKe } from '../../halaman';
import { gayaWarna } from '../../ui/Halaman';
import { TautanTombol, Tombol, TombolIkon } from '../../ui/Tombol';
import { BarisTugas } from '../../ui/Tugas';
import { bacaTanggal, geserHari, kisiBulan, tugasPerTanggal } from './susun';

const BULAN = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' });
const LENGKAP = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const TANGGAL = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });

const TAMPIL_DI_KOTAK = 2;

/** Deadline sebulan. Mengetuk tanggal menampilkan tugasnya di bawah atau di samping kalender. */
export function Kalender({ sekarang, param }: { sekarang: Date; param: URLSearchParams }) {
  const { tugas } = useData();
  const dipilih = bacaTanggal(param.get('tanggal')) ?? sekarang;
  const kunciDipilih = kunciTanggal(dipilih);
  const kunciHariIni = kunciTanggal(sekarang);
  const perTanggal = tugasPerTanggal(tugas);
  const refKisi = useRef<HTMLDivElement>(null);
  const nomorBulan = dipilih.getFullYear() * 12 + dipilih.getMonth();
  const arah = useArah(nomorBulan);

  const pilih = (tanggal: Date) => gantiKe(`#/jadwal?tab=kalender&tanggal=${kunciTanggal(tanggal)}`);

  /** Pindah bulan tetap di tanggal yang sama, atau tanggal terakhir kalau bulannya lebih pendek. */
  function geserBulan(geser: number) {
    const akhir = new Date(dipilih.getFullYear(), dipilih.getMonth() + geser + 1, 0);
    pilih(new Date(akhir.getFullYear(), akhir.getMonth(), Math.min(dipilih.getDate(), akhir.getDate())));
  }

  function pakaiPanah(event: KeyboardEvent) {
    const geser = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (!geser) return;
    event.preventDefault();
    const tujuan = geserHari(dipilih, geser);
    pilih(tujuan);
    requestAnimationFrame(() =>
      refKisi.current?.querySelector<HTMLElement>(`[data-tanggal="${kunciTanggal(tujuan)}"]`)?.focus(),
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <section aria-label="Kalender">
        <div className="mb-2 flex items-center gap-1">
          <h2 aria-live="polite" className="mr-auto text-besar font-extrabold font-stretch-[112%]">
            {BULAN.format(dipilih)}
          </h2>
          {kunciDipilih !== kunciHariIni && (
            <Tombol ragam="teks" onClick={() => pilih(sekarang)}>
              Hari ini
            </Tombol>
          )}
          <TombolIkon ikon="kembali" nama="Bulan sebelumnya" onClick={() => geserBulan(-1)} />
          <TombolIkon ikon="lanjut" nama="Bulan berikutnya" onClick={() => geserBulan(1)} />
        </div>
        <div aria-hidden="true" className="grid grid-cols-7 gap-1 pb-1 text-center text-kecil text-redup">
          {NAMA_HARI.map((nama, nomor) => (
            <span key={nama}>{hariPendek((nomor + 1) as Hari)}</span>
          ))}
        </div>
        <div
          key={nomorBulan}
          ref={refKisi}
          onKeyDown={pakaiPanah}
          className={`grid grid-cols-7 gap-1.5 ${arah > 0 ? 'dari-kanan' : arah < 0 ? 'dari-kiri' : ''}`}
        >
          {kisiBulan(dipilih)
            .flat()
            .map((tanggal) => {
              const kunci = kunciTanggal(tanggal);
              return (
                <KotakTanggal
                  key={kunci}
                  tanggal={tanggal}
                  tugas={perTanggal.get(kunci) ?? []}
                  hariIni={kunci === kunciHariIni}
                  dipilih={kunci === kunciDipilih}
                  bulanLain={tanggal.getMonth() !== dipilih.getMonth()}
                  pilih={() => pilih(tanggal)}
                />
              );
            })}
        </div>
      </section>
      <TugasTanggal key={kunciDipilih} tanggal={dipilih} tugas={perTanggal.get(kunciDipilih) ?? []} sekarang={sekarang} />
    </div>
  );
}

type IsiKotak = {
  tanggal: Date;
  tugas: Tugas[];
  hariIni: boolean;
  dipilih: boolean;
  bulanLain: boolean;
  pilih: () => void;
};

function KotakTanggal({ tanggal, tugas, hariIni, dipilih, bulanLain, pilih }: IsiKotak) {
  const { matkul } = useData();
  const belum = tugas.filter(({ status }) => status !== 'dikumpulkan').length;
  const warna = (satu: Tugas) => gayaWarna(matkul.find(({ id }) => id === satu.matkulId)?.warna);
  const keterangan = [
    LENGKAP.format(tanggal),
    hariIni && 'hari ini',
    tugas.length > 0 && `${tugas.length} deadline${belum < tugas.length ? `, ${tugas.length - belum} sudah dikumpulkan` : ''}`,
  ];

  return (
    <button
      type="button"
      data-tanggal={kunciTanggal(tanggal)}
      aria-pressed={dipilih}
      tabIndex={dipilih ? 0 : -1}
      onClick={pilih}
      className={`flex min-h-14 min-w-0 flex-col items-stretch gap-1 rounded-sedang p-1 text-left transition-[translate] lg:min-h-26 lg:p-1.5 ${
        dipilih ? 'liat [--w:var(--color-ubi)] [--wp:var(--pekat-ubi)]' : bulanLain ? 'bg-abu/60 text-redup' : 'kartu rounded-sedang! hover:-translate-y-0.5'
      }`}
    >
      <span className="sr-only">{keterangan.filter(Boolean).join(', ')}</span>
      <span aria-hidden="true" className="contents">
        <span
          className={`grid size-6 place-items-center self-center rounded-full text-kecil font-semibold tabular-nums lg:self-start ${
            hariIni ? 'bg-tinta text-kertas' : ''
          }`}
        >
          {tanggal.getDate()}
        </span>
        {/* Di HP cukup batang warnanya, judulnya muncul di daftar setelah tanggalnya diketuk. */}
        <span className="flex flex-col gap-0.5 lg:hidden">
          {tugas.slice(0, 3).map((satu) => (
            <span
              key={satu.id}
              style={warna(satu)}
              className={`h-1.5 rounded-full bg-(--w) inset-ring inset-ring-tinta/45 ${satu.status === 'dikumpulkan' ? 'opacity-40' : ''}`}
            />
          ))}
        </span>
        <span className="hidden flex-col gap-1 lg:flex">
          {tugas.slice(0, TAMPIL_DI_KOTAK).map((satu) => (
            <span
              key={satu.id}
              style={warna(satu)}
              className={`truncate rounded-kecil px-1.5 py-0.5 text-kecil/tight font-medium font-stretch-[88%] ${
                satu.status === 'dikumpulkan' ? 'bg-(--w)/50 text-redup line-through' : 'bg-linear-to-b from-(--w) to-(--wp) text-tinta'
              }`}
            >
              {satu.judul}
            </span>
          ))}
          {tugas.length > TAMPIL_DI_KOTAK && (
            <span className="px-1 text-kecil text-redup">+{tugas.length - TAMPIL_DI_KOTAK} lagi</span>
          )}
        </span>
      </span>
    </button>
  );
}

function TugasTanggal({ tanggal, tugas, sekarang }: { tanggal: Date; tugas: Tugas[]; sekarang: Date }) {
  return (
    <section aria-label="Tugas di tanggal ini" className="muncul">
      <h2 className="mb-1.5 text-bagian font-bold font-stretch-[108%]">{TANGGAL.format(tanggal)}</h2>
      {tugas.length > 0 ? (
        <ul className="mb-4">
          {tugas.map((satu) => (
            <BarisTugas key={satu.id} tugas={satu} sekarang={sekarang} />
          ))}
        </ul>
      ) : (
        <p className="mb-4 text-redup">Tidak ada deadline di tanggal ini.</p>
      )}
      <TautanTombol ikon="tambah" href={`#/tugas/baru?tanggal=${kunciTanggal(tanggal)}`}>
        Tugas di tanggal ini
      </TautanTombol>
    </section>
  );
}

/** Arah perpindahan terakhir: 1 maju, -1 mundur, 0 belum berpindah. */
function useArah(nilai: number): number {
  const ref = useRef({ nilai, arah: 0 });
  if (ref.current.nilai !== nilai) ref.current = { nilai, arah: Math.sign(nilai - ref.current.nilai) };
  return ref.current.arah;
}
