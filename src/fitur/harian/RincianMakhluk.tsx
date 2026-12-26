import { useState, type SubmitEvent } from 'react';
import { beliHiasan, HARGA_HIASAN, makhlukAktif, saldoKoin, tumbuh, ubahMakhluk, wujudDari } from '../../data/harian';
import { ciri, NAMA_TAHAP, namaJenis } from '../../data/makhluk';
import { useData } from '../../data/PenyediaData';
import { HIASAN, type Hiasan, type Makhluk } from '../../data/tipe';
import { kembali } from '../../halaman';
import { Adegan } from '../../ui/gambar/Adegan';
import { Bagian, Halaman, Kosong } from '../../ui/Halaman';
import { useKabar, useTulis } from '../../ui/Kabar';
import { useKetikan } from '../../ui/ketikan';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { useSekarang } from '../../data/waktu';
import { langitSekarang } from '../../ui/gambar/Pemandangan';
import { KartuMakhluk } from '../../ui/makhluk/KartuMakhluk';
import { IkonHiasan, PotretMakhluk } from '../../ui/makhluk/Makhluk';
import { Tombol } from '../../ui/Tombol';
import { namaMakhluk } from './Panggung';

const KEMBALI = { nama: 'Kandang', ke: () => kembali('#/harian?tab=kandang') };

export function RincianMakhluk({ id }: { id: string }) {
  const makhluk = useData().makhluk.find((satu) => satu.id === id);
  if (makhluk) return <Rincian makhluk={makhluk} />;
  return (
    <Halaman judul="Makhluk tidak ditemukan" warna="telang" kembali={KEMBALI}>
      <Kosong gambar={<Adegan nama="cari" />}>Mungkin alamatnya salah.</Kosong>
    </Halaman>
  );
}

function Rincian({ makhluk }: { makhluk: Makhluk }) {
  const { uid, harian, makhluk: semua } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const { level, tahap } = tumbuh(makhluk, harian);
  const wujud = wujudDari(makhluk);
  const aktif = makhlukAktif(semua)?.id === makhluk.id;

  return (
    <Halaman
      judul={namaMakhluk(makhluk)}
      warna="telang"
      kembali={KEMBALI}
      aksi={<></>}
      keterangan={makhluk.menetas ? `Level ${level}, ${NAMA_TAHAP[tahap].toLowerCase()}` : 'Isinya masih rahasia'}
      pemandangan={langitSekarang(useSekarang())}
      panggung={
        tahap === 'telur' ? (
          <PotretMakhluk makhluk={makhluk} harian={harian} className="gambar-halaman mx-auto mt-2 -mb-5 w-56 md:mx-0 md:w-64" />
        ) : (
          <KartuMakhluk
            makhluk={makhluk}
            nama={namaMakhluk(makhluk)}
            level={level}
            tahap={tahap}
            className="kartu-datang mx-auto mt-3 mb-3 w-62 text-tinta md:mx-0"
          />
        )
      }
    >
      <div className="mb-7">
        {aktif ? (
          <p className="font-semibold">Sedang kamu beri makan. Semua makanan dari kebiasaan dan tugas masuk ke sini.</p>
        ) : (
          <Tombol
            ragam="utama"
            ikon="makanan"
            onClick={() => {
              tulis(ubahMakhluk(uid, makhluk.id, { dipilihPada: new Date() }));
              kabari({ teks: `Mulai sekarang ${namaMakhluk(makhluk)} yang diberi makan.` });
            }}
          >
            Beri makan yang ini
          </Tombol>
        )}
      </div>
      {makhluk.menetas && (
        <>
          <Bagian judul="Tentangnya" kartu>
            <p>
              Jenis <strong className="font-semibold">{namaJenis(wujud)}</strong>, {wujud.kelangkaan}. {ciri(wujud)}
              {level < 10 && ' Sebagian baru terlihat setelah ia besar.'}
            </p>
          </Bagian>
          <GantiNama key={makhluk.nama} makhluk={makhluk} />
          <Hiasan makhluk={makhluk} />
        </>
      )}
    </Halaman>
  );
}

function GantiNama({ makhluk }: { makhluk: Makhluk }) {
  const { uid } = useData();
  const tulis = useTulis();
  const [nama, setNama] = useState(makhluk.nama);
  const berubah = nama.trim() !== makhluk.nama;
  useKetikan(berubah);

  function kirim(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (berubah) tulis(ubahMakhluk(uid, makhluk.id, { nama: nama.trim() }));
  }

  return (
    <form onSubmit={kirim} className="mb-7 max-w-md">
      <Kolom label="Nama panggilan">
        {(atribut) => (
          <div className="flex gap-2">
            <input
              {...atribut}
              type="text"
              autoComplete="off"
              maxLength={24}
              placeholder={namaJenis(wujudDari(makhluk))}
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              className={`${ISIAN} min-w-0 flex-1`}
            />
            <Tombol type="submit" disabled={!berubah}>
              Simpan
            </Tombol>
          </div>
        )}
      </Kolom>
    </form>
  );
}

const NAMA_HIASAN: Record<Hiasan, string> = {
  kacamata: 'Kacamata',
  pita: 'Pita',
  syal: 'Syal',
  headphone: 'Headphone',
  jubah: 'Jubah',
  toga: 'Toga wisuda',
};

function Hiasan({ makhluk }: { makhluk: Makhluk }) {
  const { uid, harian, makhluk: semua, hiasan } = useData();
  const tulis = useTulis();
  const koin = saldoKoin(harian, semua, hiasan);

  return (
    <Bagian judul="Hiasan" aksi={<span className="font-semibold tabular-nums">{koin} koin</span>}>
      <ul className="grid max-w-2xl grid-cols-3 gap-3 sm:grid-cols-6">
        {HIASAN.map((satu) => {
          const dipakai = makhluk.hiasan === satu;
          const punya = hiasan.some(({ id }) => id === satu);
          const harga = HARGA_HIASAN[satu];
          const mampu = punya || koin >= harga;
          return (
            <li key={satu}>
              <button
                type="button"
                aria-pressed={dipakai}
                disabled={!mampu}
                onClick={() =>
                  tulis(
                    punya ? ubahMakhluk(uid, makhluk.id, { hiasan: dipakai ? null : satu }) : beliHiasan(uid, satu, makhluk.id),
                  )
                }
                className={`tombol flex h-full w-full flex-col items-center rounded-besar px-1 pt-2 pb-2.5 text-center text-kecil disabled:cursor-default disabled:opacity-100 ${dipakai ? 'masuk terpilih' : ''}`}
              >
                <IkonHiasan nama={satu} className={`h-13 w-14 ${mampu ? '' : 'opacity-45'}`} />
                <span className="font-semibold">{NAMA_HIASAN[satu]}</span>
                <span className="text-redup tabular-nums">{dipakai ? 'Dipakai' : punya ? 'Pakai' : `${harga} koin`}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Bagian>
  );
}
