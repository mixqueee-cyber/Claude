import { kunciTanggal } from '../../data/tanggal';
import type { CSSProperties } from 'react';
import { useData } from '../../data/PenyediaData';
import { stikerDari } from '../../data/stiker';
import type { Tugas } from '../../data/tipe';
import { hariKe, hariPendek, keadaanKelas, namaHari, tampilJam } from '../../data/waktu';
import { Adegan } from '../../ui/gambar/Adegan';
import { Stiker } from '../../ui/gambar/Stiker';
import { gayaWarna, Kosong } from '../../ui/Halaman';
import { penggal } from '../../ui/suku';
import { TautanTombol } from '../../ui/Tombol';
import { hariTampil, mingguDari, rentangKisi, susunHari, tugasPerTanggal, type Kotak } from './susun';

/** Seluruh kuliah dalam satu minggu, digambar sesuai jamnya. Semua hari muat di layar HP tanpa digeser. */
export function Mingguan({ sekarang }: { sekarang: Date }) {
  const { matkul, tugas } = useData();

  if (!matkul.some(({ jadwal }) => jadwal.length > 0)) {
    return (
      <Kosong
        gambar={<Adegan nama="santai" />}
        aksi={<TautanTombol href="#/matkul">{matkul.length > 0 ? 'Buka Mata Kuliah' : 'Tambah mata kuliah'}</TautanTombol>}
      >
        Jadwalmu masih kosong. Isi hari dan jam kuliah di halaman mata kuliah, nanti minggumu tergambar di sini.
      </Kosong>
    );
  }

  const hari = hariTampil(matkul);
  const kisi = rentangKisi(matkul);
  const minggu = mingguDari(sekarang);
  const deadline = tugasPerTanggal(tugas.filter(({ status }) => status !== 'dikumpulkan'));
  const hariIni = hariKe(sekarang);
  const jam = Array.from({ length: kisi.selesai - kisi.mulai + 1 }, (_, nomor) => kisi.mulai + nomor);
  const jamSekarang = sekarang.getHours() + sekarang.getMinutes() / 60;

  return (
    <div
      className="grid gap-x-0.75 [--jam:3.5rem] md:gap-x-2 md:[--jam:4rem]"
      style={{ gridTemplateColumns: `1.5rem repeat(${hari.length}, minmax(0, 1fr))` }}
    >
      <span />
      {hari.map((satu) => {
        const tanggal = minggu[satu - 1]!;
        return (
          <h2 key={satu} className="flex flex-col items-center pb-2 text-center text-kecil">
            <span className="sr-only">{namaHari(satu)}</span>
            <span aria-hidden="true" className={satu === hariIni ? 'font-bold' : 'text-redup'}>
              {hariPendek(satu)}
            </span>
            <span
              className={`mt-0.5 grid size-8 place-items-center rounded-full text-bagian font-bold tabular-nums ${
                satu === hariIni ? 'bg-tinta text-kertas' : ''
              }`}
            >
              {tanggal.getDate()}
            </span>
            <TandaDeadline tugas={deadline.get(kunciTanggal(tanggal)) ?? []} />
          </h2>
        );
      })}

      <div aria-hidden="true" className="relative" style={{ height: `calc(var(--jam) * ${jam.length - 1})` }}>
        {jam.map((satu, nomor) => (
          <span
            key={satu}
            className="absolute right-1 -translate-y-1/2 text-kecil text-redup tabular-nums"
            style={{ top: `calc(var(--jam) * ${nomor})` }}
          >
            {satu}
          </span>
        ))}
      </div>

      {hari.map((satu, nomorHari) => (
        <ol
          key={satu}
          aria-label={namaHari(satu)}
          className={`relative border-t border-garis bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(var(--jam)-1px),var(--color-garis)_calc(var(--jam)-1px),var(--color-garis)_var(--jam))] ${
            satu === hariIni ? 'before:absolute before:inset-0 before:bg-nangka/35' : ''
          }`}
        >
          {satu === hariIni && jamSekarang > kisi.mulai && jamSekarang < kisi.selesai && (
            <GarisSekarang atas={jamSekarang - kisi.mulai} />
          )}
          {susunHari(matkul, satu, kisi.mulai).map((kotak, nomor) => (
            <KotakKelas
              key={`${kotak.matkul.id}-${nomor}`}
              kotak={kotak}
              berlangsung={satu === hariIni && keadaanKelas(kotak.jadwal, sekarang) === 'berlangsung'}
              tunda={nomorHari * 60 + nomor * 40}
            />
          ))}
        </ol>
      ))}
    </div>
  );
}

/** Garisnya di belakang kotak kuliah supaya tidak mencoret tulisan. Titiknya di depan. */
function GarisSekarang({ atas }: { atas: number }) {
  const top = `calc(var(--jam) * ${atas})`;
  return (
    <>
      <li aria-hidden="true" className="absolute inset-x-0 h-0.5 bg-tinta" style={{ top }} />
      <li
        aria-hidden="true"
        className="pointer-events-none absolute -left-1 z-1 -mt-1 size-2.5 rounded-full bg-tinta after:absolute after:inset-0 after:animate-ping after:rounded-full after:bg-tinta after:[animation-iteration-count:6]"
        style={{ top }}
      />
    </>
  );
}

function KotakKelas({ kotak, berlangsung, tunda }: { kotak: Kotak; berlangsung: boolean; tunda: number }) {
  const { matkul, jadwal, atas, tinggi, lajur, jumlahLajur } = kotak;
  const letak: CSSProperties = {
    ...gayaWarna(matkul.warna),
    top: `calc(var(--jam) * ${atas})`,
    height: `calc(var(--jam) * ${tinggi} - 3px)`,
    left: `${(lajur / jumlahLajur) * 100}%`,
    width: `calc(${100 / jumlahLajur}% - ${jumlahLajur > 1 ? 2 : 0}px)`,
  };
  const keterangan = [matkul.nama, `${tampilJam(jadwal.mulai)} sampai ${tampilJam(jadwal.selesai)}`, jadwal.ruang]
    .filter(Boolean)
    .join(', ');
  return (
    <li className="absolute" style={letak}>
      <a
        href={`#/matkul/${matkul.id}`}
        title={keterangan}
        style={{ animationDelay: `${tunda}ms` }}
        className={`tumbuh group relative flex h-full flex-col liat overflow-hidden rounded-[11px] px-0.75 md:rounded-sedang py-1 md:p-2 ${
          berlangsung ? 'outline-[2.5px] -outline-offset-1 outline-tinta' : ''
        }`}
      >
        <span className="sr-only">{keterangan}</span>
        <span aria-hidden="true" className="flex flex-col">
          <span className="text-[0.75rem]/[1.12] font-bold hyphens-manual font-stretch-[75%] group-hover:underline md:text-isi md:leading-tight md:font-stretch-[95%]">
            {penggal(matkul.nama)}
          </span>
          <span className="mt-0.5 text-[0.75rem]/[1.15] tabular-nums font-stretch-[78%] md:text-kecil md:font-stretch-[100%]">
            {tampilJam(jadwal.mulai)}
            <span className="max-md:hidden">–{tampilJam(jadwal.selesai)}</span>
          </span>
          {jadwal.ruang && (
            <span className="text-[0.75rem]/[1.15] font-stretch-[78%] max-md:line-clamp-2 md:text-kecil md:font-stretch-[100%]">
              {jadwal.ruang}
            </span>
          )}
        </span>
        {tinggi >= 1.5 && (
          <Stiker nama={stikerDari(matkul)} className="absolute right-1 bottom-1 hidden size-11 rotate-6 lg:block" />
        )}
      </a>
    </li>
  );
}

/** Titik di bawah tanggal, satu untuk setiap tugas yang harus dikumpulkan hari itu. */
function TandaDeadline({ tugas }: { tugas: Tugas[] }) {
  const { matkul } = useData();
  return (
    <span className="mt-1 flex h-2 gap-0.5">
      {tugas.length > 0 && <span className="sr-only">, {tugas.length} deadline</span>}
      {tugas.slice(0, 4).map(({ id, matkulId }) => (
        <span
          key={id}
          aria-hidden="true"
          className="size-2 rounded-full bg-(--w) inset-ring-[1.5px] inset-ring-tinta"
          style={gayaWarna(matkul.find((satu) => satu.id === matkulId)?.warna)}
        />
      ))}
    </span>
  );
}
