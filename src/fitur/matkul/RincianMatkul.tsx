import { useState, type ReactNode } from 'react';
import { simpanMatkul, ubahMatkul } from '../../data/matkul';
import { useData } from '../../data/PenyediaData';
import type { Matkul, Tugas } from '../../data/tipe';
import { urutkanTugas, useSekarang } from '../../data/waktu';
import { gantiKe } from '../../halaman';
import { BarisTab, PanelTab } from '../../ui/BarisTab';
import { Halaman, Kosong } from '../../ui/Halaman';
import { useTulis } from '../../ui/Kabar';
import { TautanIkon } from '../../ui/Tombol';
import { BarisTugas } from '../../ui/Tugas';
import { CatatanMatkul } from './CatatanMatkul';
import { JadwalDanLink } from './JadwalDanLink';
import { pulangKe } from './riwayat';

type IdTab = 'tugas' | 'jadwal' | 'catatan';

type Isi = {
  matkul: Matkul;
  tab: string | null;
  /** Diisi kalau matkulnya sudah tidak ada. Ditampilkan begitu tidak ada ketikan yang bisa hilang. */
  terhapus?: ReactNode;
};

export function RincianMatkul({ matkul, tab, terhapus }: Isi) {
  const { uid, tugas } = useData();
  const tulis = useTulis();
  // Disimpan di sini, bukan di tab Catatan, supaya ketikannya bertahan saat melihat tab lain.
  const [draf, setDraf] = useState<string>();

  const { id, belumTerkirim: _, ...isi } = matkul;
  const milik = tugas.filter(({ matkulId }) => matkulId === id);
  const aktif = urutkanTugas(milik.filter(({ status }) => status !== 'dikumpulkan'));
  const dikumpulkan = urutkanTugas(milik.filter(({ status }) => status === 'dikumpulkan')).toReversed();

  const pilihanTab = [
    { id: 'tugas', judul: 'Tugas', jumlah: aktif.length },
    { id: 'jadwal', judul: 'Jadwal dan link' },
    { id: 'catatan', judul: 'Catatan' },
  ] as const satisfies { id: IdTab; judul: string; jumlah?: number }[];
  const tabAktif = pilihanTab.find((satu) => satu.id === tab)?.id ?? 'tugas';

  function simpanCatatan(catatan: string) {
    tulis(terhapus ? simpanMatkul(uid, id, { ...isi, catatan }) : ubahMatkul(uid, id, { catatan }));
    setDraf(undefined);
  }

  if (terhapus && draf === undefined) return terhapus;

  return (
    <Halaman
      judul={matkul.nama || 'Tanpa nama'}
      keterangan={[matkul.dosen, matkul.semester].filter(Boolean).join(' · ')}
      warna={matkul.warna}
      kembali={{ nama: 'Mata Kuliah', ke: () => pulangKe('#/matkul') }}
      aksi={<TautanIkon ikon="ubah" nama="Ubah matkul" href={`#/matkul/${id}/ubah`} />}
      utama={tabAktif === 'tugas' ? { teks: 'Tugas', href: `#/tugas/baru?matkul=${id}` } : undefined}
      tab={
        <BarisTab
          nama="Isi matkul"
          tab={pilihanTab}
          aktif={tabAktif}
          pilih={(baru) => gantiKe(`#/matkul/${id}?tab=${baru}`)}
        />
      }
    >
      <PanelTab aktif={tabAktif}>
        {tabAktif === 'tugas' && <TugasMatkul aktif={aktif} dikumpulkan={dikumpulkan} />}
        {tabAktif === 'jadwal' && <JadwalDanLink matkul={matkul} />}
        {tabAktif === 'catatan' && (
          <CatatanMatkul isi={matkul.catatan} draf={draf} ubahDraf={setDraf} simpan={simpanCatatan} />
        )}
      </PanelTab>
    </Halaman>
  );
}

function TugasMatkul({ aktif, dikumpulkan }: { aktif: Tugas[]; dikumpulkan: Tugas[] }) {
  const sekarang = useSekarang();
  const baris = (satu: Tugas) => <BarisTugas key={satu.id} tugas={satu} sekarang={sekarang} denganMatkul={false} />;

  return (
    <>
      {aktif.length > 0 ? (
        <ul aria-label="Belum dikumpulkan" className="-mt-2">
          {aktif.map(baris)}
        </ul>
      ) : (
        <Kosong>
          {dikumpulkan.length > 0
            ? 'Semua tugas matkul ini sudah dikumpulkan.'
            : 'Belum ada tugas untuk matkul ini. Begitu dosen memberi tugas, catat dengan tombol Tugas.'}
        </Kosong>
      )}
      {dikumpulkan.length > 0 && (
        <section className="mt-7">
          <h2 className="text-kecil font-semibold text-redup">Sudah dikumpulkan</h2>
          <ul>{dikumpulkan.map(baris)}</ul>
        </section>
      )}
    </>
  );
}
