import { useState } from 'react';
import { hapusMatkul } from '../../data/matkul';
import { useData } from '../../data/PenyediaData';
import type { Matkul } from '../../data/tipe';
import { Dialog } from '../../ui/Dialog';
import { useKabar, useTulis } from '../../ui/Kabar';
import { Tombol } from '../../ui/Tombol';
import { tinggalkanMatkul } from './riwayat';

export function HapusMatkul({ matkul }: { matkul: Matkul }) {
  const { uid, tugas } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const [bertanya, setBertanya] = useState(false);
  const jumlah = tugas.filter(({ matkulId }) => matkulId === matkul.id).length;

  function hapus() {
    tinggalkanMatkul(matkul.id);
    tulis(hapusMatkul(uid, matkul.id, tugas));
    kabari({ teks: `${matkul.nama} dihapus.` });
  }

  return (
    <>
      <Tombol ikon="hapus" onClick={() => setBertanya(true)}>
        Hapus matkul
      </Tombol>
      {bertanya && (
        <Dialog judul={`Hapus ${matkul.nama}?`} tutup={() => setBertanya(false)}>
          <p>Jadwal, link, dan catatannya ikut terhapus dan tidak bisa dikembalikan.</p>
          <p className="mt-2 font-semibold">
            {jumlah > 0
              ? `${jumlah} tugasnya tetap tersimpan, tetapi jadi tanpa matkul.`
              : 'Tidak ada tugas di matkul ini.'}
          </p>
          {/* Dengan method="dialog", kedua tombol langsung menutup dialog. */}
          <form method="dialog" className="mt-5 flex gap-2">
            <Tombol type="submit" ragam="bahaya" onClick={hapus} className="flex-1">
              Hapus matkul
            </Tombol>
            <Tombol type="submit" className="flex-1">
              Batal
            </Tombol>
          </form>
        </Dialog>
      )}
    </>
  );
}
