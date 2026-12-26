import { useState } from 'react';
import { tambahTautan } from '../../data/matkul';
import { useData } from '../../data/PenyediaData';
import type { Matkul } from '../../data/tipe';
import { namaHari } from '../../data/waktu';
import { DialogLink } from '../../ui/DialogLink';
import { Bagian } from '../../ui/Halaman';
import { useTulis } from '../../ui/Kabar';
import { DaftarTautan } from '../../ui/Tautan';
import { TautanTombol, Tombol } from '../../ui/Tombol';
import { rentangJam, urutkanJadwal } from './jadwal';

export function JadwalDanLink({ matkul }: { matkul: Matkul }) {
  const { uid } = useData();
  const tulis = useTulis();
  const [menambah, setMenambah] = useState(false);
  return (
    <>
      <Bagian judul="Jadwal" kartu>
        {matkul.jadwal.length > 0 ? (
          <ul className="divide-y divide-garis">
            {urutkanJadwal(matkul.jadwal).map((jadwal, nomor) => (
              <li key={nomor} className="grid grid-cols-[4rem_6.5rem_1fr] gap-x-3 py-2.5">
                <span className="font-semibold">{namaHari(jadwal.hari)}</span>
                <span className="tabular-nums">{rentangJam(jadwal)}</span>
                <span className="min-w-0 text-redup">{jadwal.ruang}</span>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="text-redup">Belum ada jadwal. Kalau diisi, kelasnya muncul di Hari Ini.</p>
            <TautanTombol href={`#/matkul/${matkul.id}/ubah`} className="mt-3">
              Isi jadwal
            </TautanTombol>
          </>
        )}
      </Bagian>
      <Bagian
        judul="Link"
        kartu
        aksi={
          <Tombol ikon="tambah" onClick={() => setMenambah(true)}>
            Tambah link
          </Tombol>
        }
      >
        {matkul.link.length > 0 ? (
          <DaftarTautan link={matkul.link} />
        ) : (
          <p className="text-redup">
            Belum ada link. Simpan yang sering kamu buka, misalnya Google Classroom atau grup WhatsApp kelas.
          </p>
        )}
      </Bagian>
      {menambah && (
        <DialogLink
          tutup={() => setMenambah(false)}
          simpan={(tautan) => tulis(tambahTautan(uid, matkul.id, tautan))}
        />
      )}
    </>
  );
}
