import { Bagian } from '../../ui/Halaman';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { Tombol } from '../../ui/Tombol';
import { Sakelar } from './Sakelar';

export type IsiPengingat = {
  /** Pengingat H-3, H-1, dan 3 jam sebelum deadline. */
  aktif: boolean;
  ringkasanPagi: boolean;
  /** "HH:mm", 24 jam. */
  jamRingkasan: string;
};

export type IzinNotifikasi = 'diizinkan' | 'ditolak' | 'belum-ditanya';

type Isi = {
  pengaturan: IsiPengingat;
  ubah: (sebagian: Partial<IsiPengingat>) => void;
  izin: IzinNotifikasi;
  mintaIzin: () => void;
  kirimUji: () => void;
};

/** Pengaturan pengingat untuk HP. Penyimpanan, izin, dan jadwalnya diurus oleh yang memanggil. */
export function PengaturanPengingat({ pengaturan, ubah, izin, mintaIzin, kirimUji }: Isi) {
  return (
    <Bagian judul="Pengingat" kartu>
      <Izin izin={izin} mintaIzin={mintaIzin} />
      <div className="mt-2 divide-y divide-garis">
        <Sakelar
          judul="Pengingat deadline"
          keterangan="Muncul H-3, H-1, dan 3 jam sebelum deadline. Berhenti kalau tugasnya sudah dikumpulkan. Perubahan dari laptop baru berlaku setelah CariDut dibuka di HP ini."
          nyala={pengaturan.aktif}
          ubah={(aktif) => ubah({ aktif })}
        />
        <div>
          <Sakelar
            judul="Ringkasan pagi"
            keterangan="Satu ajakan setiap pagi untuk melihat tugas dan jadwal hari itu."
            nyala={pengaturan.ringkasanPagi}
            ubah={(ringkasanPagi) => ubah({ ringkasanPagi })}
          />
          {pengaturan.ringkasanPagi && (
            <div className="w-40 pb-4">
              <Kolom label="Jam ringkasan">
                {(atribut) => (
                  <input
                    {...atribut}
                    type="time"
                    value={pengaturan.jamRingkasan}
                    onChange={(event) => {
                      // Kosong selama jamnya masih setengah diketik.
                      if (event.target.value) ubah({ jamRingkasan: event.target.value });
                    }}
                    className={ISIAN}
                  />
                )}
              </Kolom>
            </div>
          )}
        </div>
        <div className="py-4">
          <Tombol ikon="jam" disabled={izin !== 'diizinkan'} onClick={kirimUji}>
            Kirim pengingat uji
          </Tombol>
          <p className="mt-2 max-w-prose text-kecil text-redup">
            Tiga notifikasi uji akan muncul 5 menit, 1 jam, dan 8 jam lagi, juga saat aplikasinya ditutup. Kalau ada yang
            tidak muncul, penghemat baterai HP menahannya.
          </p>
        </div>
      </div>
    </Bagian>
  );
}

function Izin({ izin, mintaIzin }: Pick<Isi, 'izin' | 'mintaIzin'>) {
  if (izin === 'diizinkan') return <p>Notifikasi diizinkan di HP ini.</p>;
  if (izin === 'belum-ditanya') {
    return (
      <>
        <p className="mb-3">Izinkan notifikasi dulu supaya pengingat bisa muncul di HP ini.</p>
        <Tombol ragam="utama" onClick={mintaIzin}>
          Izinkan notifikasi
        </Tombol>
      </>
    );
  }
  return (
    <>
      <p className="font-semibold">Notifikasi CariDut dimatikan di HP ini, jadi pengingat tidak akan muncul.</p>
      <p className="mt-1 mb-3 max-w-prose">
        Tekan lama ikon CariDut di layar utama, buka Info aplikasi, lalu Notifikasi, dan nyalakan. Setelah itu kembali ke
        sini.
      </p>
      <Tombol onClick={mintaIzin}>Cek lagi</Tombol>
    </>
  );
}
