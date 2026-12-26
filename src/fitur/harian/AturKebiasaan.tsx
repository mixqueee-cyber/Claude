import { arsipkanRutinitas } from '../../data/harian';
import { useData } from '../../data/PenyediaData';
import type { Rutinitas } from '../../data/tipe';
import { hariPendek, tampilJam } from '../../data/waktu';
import { kembali } from '../../halaman';
import { Stiker } from '../../ui/gambar/Stiker';
import { Bagian, Halaman, Kosong } from '../../ui/Halaman';
import { useTulis } from '../../ui/Kabar';
import { TautanIkon, Tombol } from '../../ui/Tombol';
import { NAMA_WAKTU } from './DaftarKebiasaan';

const jadwalSingkat = ({ hari, waktu, pengingat }: Rutinitas) =>
  [
    hari.length === 7 ? 'Setiap hari' : hari.map(hariPendek).join(', '),
    NAMA_WAKTU[waktu].toLowerCase(),
    pengingat && `diingatkan ${tampilJam(pengingat)}`,
  ]
    .filter(Boolean)
    .join(', ');

export function AturKebiasaan() {
  const { uid, rutinitas } = useData();
  const tulis = useTulis();
  const jalan = rutinitas.filter(({ arsip }) => !arsip);
  const arsip = rutinitas.filter((satu) => satu.arsip);

  return (
    <Halaman
      judul="Atur kebiasaan"
      warna="telang"
      kembali={{ nama: 'Harian', ke: () => kembali('#/harian') }}
      aksi={<></>}
      utama={{ teks: 'Kebiasaan', href: '#/harian/baru' }}
    >
      {jalan.length === 0 ? (
        <Kosong>Belum ada kebiasaan yang berjalan. Buat dengan tombol Kebiasaan.</Kosong>
      ) : (
        <ul className="kartu mb-8 px-4 py-1">
          {jalan.map((satu) => (
            <li key={satu.id} className="muncul flex items-center gap-3 border-b border-garis py-2 last:border-0">
              <Stiker nama={satu.stiker} className="size-11" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{satu.nama}</span>
                <span className="block text-kecil text-redup">{jadwalSingkat(satu)}</span>
              </span>
              <TautanIkon ikon="ubah" nama={`Ubah ${satu.nama}`} href={`#/harian/ubah/${satu.id}`} />
            </li>
          ))}
        </ul>
      )}
      {arsip.length > 0 && (
        <Bagian judul="Berhenti sementara" kartu>
          <ul>
            {arsip.map((satu) => (
              <li key={satu.id} className="flex items-center gap-3 border-b border-garis py-2 last:border-0">
                <span className="min-w-0 flex-1 text-redup">{satu.nama}</span>
                <Tombol onClick={() => tulis(arsipkanRutinitas(uid, satu.id, false))}>Lanjutkan</Tombol>
              </li>
            ))}
          </ul>
        </Bagian>
      )}
    </Halaman>
  );
}
