import { useState } from 'react';
import { namaLink } from '../../data/namaLink';
import { useData } from '../../data/PenyediaData';
import type { LinkMasuk, Matkul, Tautan, Tugas } from '../../data/tipe';
import { urutkanTugas, useSekarang } from '../../data/waktu';
import { BarisTab, PanelTab } from '../../ui/BarisTab';
import { Dialog } from '../../ui/Dialog';
import { gayaWarna } from '../../ui/Halaman';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { LabelMatkul } from '../../ui/Matkul';
import { TautanTombol } from '../../ui/Tombol';
import { LabelWaktu } from '../../ui/Tugas';
import { alamatRapi, kalimatDari, usulNama } from './teksLink';

export type Tujuan = { koleksi: 'tugas' | 'matkul'; id: string; nama: string; link: Tautan[] };

const TAB = [
  { id: 'tugas', judul: 'Tugas' },
  { id: 'matkul', judul: 'Mata kuliah' },
] as const;

type Isi = { link: LinkMasuk; tutup: () => void; pindah: (tujuan: Tujuan, label: string) => void };

/** Memindahkan satu link keluar dari Kotak Masuk. Mengetuk tujuannya langsung memindahkan, tanpa tombol simpan. */
export function Rapikan({ link, tutup, pindah }: Isi) {
  const { matkul, tugas } = useData();
  const [usul] = useState(() => usulNama(link));
  const [nama, setNama] = useState(usul);
  const [tab, setTab] = useState<(typeof TAB)[number]['id']>('tugas');
  const kalimat = kalimatDari(link.teks);
  const label = nama.trim() || namaLink(link.url);

  return (
    <Dialog judul="Rapikan link" tutup={tutup}>
      <Kolom label="Nama link">
        {(atribut) => (
          <>
            <input
              {...atribut}
              type="text"
              autoComplete="off"
              enterKeyHint="next"
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              onKeyDown={(event) => {
                // Menutup keyboard HP yang menghalangi pilihan di bawahnya.
                if (event.key === 'Enter') document.getElementById(`tab-${tab}`)?.focus();
              }}
              className={ISIAN}
            />
            <p className="mt-1 truncate text-kecil text-redup">{alamatRapi(link.url)}</p>
          </>
        )}
      </Kolom>
      {kalimat.length > usul.length && (
        <details className="mt-1">
          <summary className="flex min-h-11 cursor-pointer items-center text-kecil font-semibold underline decoration-garis decoration-2 underline-offset-4">
            Baca teks lengkapnya
          </summary>
          <p className="pb-2 whitespace-pre-line">{link.teks}</p>
        </details>
      )}
      <div className="-mx-4 mt-4 bg-abu px-4 pt-3 md:-mx-6 md:px-6">
        <p className="mb-1.5 font-semibold">Pindahkan ke</p>
        <div className="-ml-1">
          <BarisTab nama="Pindahkan ke" tab={TAB} aktif={tab} pilih={setTab} />
        </div>
      </div>
      <PanelTab aktif={tab}>
        <div className="min-h-72 pt-3">
          {tab === 'tugas' ? (
            <PilihTugas
              baru={`#/tugas/baru?dari=${encodeURIComponent(link.id)}`}
              tugas={urutkanTugas(tugas.filter(({ status }) => status !== 'dikumpulkan'))}
              matkul={matkul}
              pilih={({ id, judul, link: isi }) => pindah({ koleksi: 'tugas', id, nama: judul, link: isi }, label)}
            />
          ) : (
            <PilihMap
              matkul={matkul}
              pilih={(satu) => pindah({ koleksi: 'matkul', id: satu.id, nama: satu.nama, link: satu.link }, label)}
            />
          )}
        </div>
      </PanelTab>
    </Dialog>
  );
}

type PilihanTugas = { baru: string; tugas: Tugas[]; matkul: Matkul[]; pilih: (tugas: Tugas) => void };

function PilihTugas({ baru, tugas, matkul, pilih }: PilihanTugas) {
  const [cari, setCari] = useState('');
  const sekarang = useSekarang();
  const kata = cari.trim().toLowerCase();
  const semua = tugas.map((satu) => ({ satu, milik: matkul.find(({ id }) => id === satu.matkulId) }));
  const cocok = semua.filter(({ satu, milik }) => `${satu.judul} ${milik?.nama ?? ''}`.toLowerCase().includes(kata));

  return (
    <>
      <TautanTombol ikon="tambah" href={baru} className="w-full">
        Tugas baru
      </TautanTombol>
      {tugas.length > 8 && (
        <div className="mt-3">
          <Kolom label="Cari tugas">
            {(atribut) => (
              <input
                {...atribut}
                type="text"
                inputMode="search"
                autoComplete="off"
                value={cari}
                onChange={(event) => setCari(event.target.value)}
                className={ISIAN}
              />
            )}
          </Kolom>
        </div>
      )}
      <p role="status" className="mt-3 text-redup empty:hidden">
        {tugas.length === 0
          ? 'Belum ada tugas lain yang perlu dikerjakan.'
          : cocok.length === 0 && `Tidak ada tugas yang cocok dengan “${cari.trim()}”.`}
      </p>
      <ul aria-label="Pindahkan ke tugas" className="mt-1 divide-y divide-garis">
        {cocok.map(({ satu, milik }) => (
          <li key={satu.id}>
            <button
              type="button"
              onClick={() => pilih(satu)}
              className="group flex min-h-13 w-full items-center gap-3 py-2 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-semibold group-hover:underline">{satu.judul}</span>
                {milik && (
                  <span className="mt-0.5 flex">
                    <LabelMatkul matkul={milik} />
                  </span>
                )}
              </span>
              <LabelWaktu tugas={satu} sekarang={sekarang} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function PilihMap({ matkul, pilih }: { matkul: Matkul[]; pilih: (matkul: Matkul) => void }) {
  if (matkul.length === 0) {
    return (
      <p className="text-redup">
        Belum ada mata kuliah. Tambahkan dulu di halaman{' '}
        <a href="#/matkul" className="font-semibold text-tinta underline underline-offset-4">
          Mata Kuliah
        </a>
        .
      </p>
    );
  }
  return (
    <ul aria-label="Pindahkan ke mata kuliah" className="space-y-2">
      {matkul.map((satu) => (
        <li key={satu.id}>
          <button
            type="button"
            style={gayaWarna(satu.warna)}
            onClick={() => pilih(satu)}
            className="min-h-12 w-full tombol warna rounded-besar px-4 py-2 text-left leading-snug font-bold hover:underline"
          >
            {satu.nama}
          </button>
        </li>
      ))}
    </ul>
  );
}
