import { useState, type ReactNode } from 'react';
import { simpanMatkul } from '../../data/matkul';
import { useData } from '../../data/PenyediaData';
import { tulisPerubahan } from '../../data/perubahan';
import type { Matkul, Tugas } from '../../data/tipe';
import { urutkanTugas, useSekarang } from '../../data/waktu';
import { gantiKe } from '../../halaman';
import { BarisGeser } from '../../ui/BarisGeser';
import { BarisTab, PanelTab } from '../../ui/BarisTab';
import { Halaman, Kosong } from '../../ui/Halaman';
import { stikerDari } from '../../data/stiker';
import { Adegan } from '../../ui/gambar/Adegan';
import { StikerPita } from '../../ui/gambar/Stiker';
import { useKabar, useTulis } from '../../ui/Kabar';
import { useKetikan } from '../../ui/ketikan';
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
  const [catatanAwal, setCatatanAwal] = useState('');
  const kabari = useKabar();
  useKetikan(draf !== undefined);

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

  function ubahDraf(baru: string | undefined) {
    if (draf === undefined) setCatatanAwal(isi.catatan);
    setDraf(baru);
  }

  function simpanCatatan(catatan: string) {
    if (terhapus) tulis(simpanMatkul(uid, id, { ...isi, catatan }));
    else {
      const awal = { ...isi, catatan: catatanAwal };
      const baru = { ...isi, catatan };
      tulis(tulisPerubahan(uid, 'matkul', id, { awal, baru, kini: isi, pulihkan: () => simpanMatkul(uid, id, baru) }));
      if (isi.catatan !== catatanAwal && !catatan.includes(isi.catatan)) {
        kabari({ teks: 'Catatan ini juga diubah di perangkat lain. Kedua versinya disimpan.' });
      }
    }
    setDraf(undefined);
  }

  if (terhapus && draf === undefined) return terhapus;

  return (
    <Halaman
      judul={matkul.nama || 'Tanpa nama'}
      keterangan={[matkul.dosen, matkul.semester].filter(Boolean).join(' · ')}
      warna={matkul.warna}
      stiker={<StikerPita nama={stikerDari(matkul)} />}
      kembali={{ nama: 'Mata Kuliah', ke: () => pulangKe('#/matkul') }}
      aksi={<TautanIkon ikon="ubah" nama="Ubah matkul" href={`#/matkul/${id}/ubah`} />}
      utama={tabAktif === 'tugas' ? { teks: 'Tugas', href: `#/tugas/baru?matkul=${id}` } : undefined}
      tab={
        <BarisGeser aktif={tabAktif} className="-mr-4 md:mr-0 [&_[role=tab]]:-outline-offset-4">
          <BarisTab
            nama="Isi matkul"
            tab={pilihanTab}
            aktif={tabAktif}
            pilih={(baru) => gantiKe(`#/matkul/${id}?tab=${baru}`)}
          />
        </BarisGeser>
      }
    >
      <PanelTab aktif={tabAktif}>
        {tabAktif === 'tugas' && <TugasMatkul aktif={aktif} dikumpulkan={dikumpulkan} />}
        {tabAktif === 'jadwal' && <JadwalDanLink matkul={matkul} />}
        {tabAktif === 'catatan' && (
          <CatatanMatkul isi={matkul.catatan} draf={draf} ubahDraf={ubahDraf} simpan={simpanCatatan} />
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
        <Kosong gambar={<Adegan nama={dikumpulkan.length > 0 ? 'beres' : 'santai'} />}>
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
