import { useId, useRef, useState, type ReactNode, type SubmitEvent } from 'react';
import { arsipkanRutinitas, hadiahRutinitas, simpanRutinitas } from '../../data/harian';
import { idBaru } from '../../data/koleksi';
import { useData } from '../../data/PenyediaData';
import { BOBOT, STIKER_HARIAN, WAKTU, type Bobot, type Hari, type IsiRutinitas, type Waktu } from '../../data/tipe';
import { hariPendek, NAMA_HARI } from '../../data/waktu';
import { kembali } from '../../halaman';
import { PilihStiker } from '../../ui/gambar/PilihStiker';
import { gayaWarna, Halaman } from '../../ui/Halaman';
import { useKabar, useTulis } from '../../ui/Kabar';
import { useKetikan } from '../../ui/ketikan';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { Tombol } from '../../ui/Tombol';
import { Sakelar } from '../pengaturan/Sakelar';
import { NAMA_WAKTU, urutanBerikutnya } from './DaftarKebiasaan';

const SEMUA_HARI: Hari[] = [1, 2, 3, 4, 5, 6, 7];
const NAMA_BOBOT: Record<Bobot, string> = { ringan: 'Ringan', sedang: 'Sedang', berat: 'Berat' };
const TARGET_TERBANYAK = 50;
const JAM_AWAL: Record<Waktu, string> = { pagi: '06:30', siang: '12:30', malam: '20:00', bebas: '19:00' };

/** Tanpa `id` berarti membuat yang baru. */
export function FormKebiasaan({ id: idLama }: { id?: string }) {
  const { uid, rutinitas } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const [lama] = useState(() => rutinitas.find((satu) => satu.id === idLama));
  const [id] = useState(() => lama?.id ?? idBaru(uid, 'rutinitas'));
  const [isi, setIsi] = useState<IsiRutinitas>(() => {
    if (!lama) {
      return {
        nama: '', stiker: 'hati', hari: SEMUA_HARI, waktu: 'bebas', bobot: 'sedang', target: 1, arsip: false, pengingat: null,
        urutan: urutanBerikutnya(rutinitas),
      };
    }
    const { id: _, belumTerkirim: __, ...sisa } = lama;
    return sisa;
  });
  const [target, setTarget] = useState(String(Math.max(2, isi.target)));
  const [dihitung, setDihitung] = useState(isi.target > 1);
  const [galat, setGalat] = useState<string>();
  const refNama = useRef<HTMLInputElement>(null);
  useKetikan();

  const ubah = (sebagian: Partial<IsiRutinitas>) => setIsi((kini) => ({ ...kini, ...sebagian }));
  const pulang = () => kembali(lama ? '#/harian/atur' : '#/harian');

  function kirim(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isi.nama.trim()) {
      setGalat('Tulis dulu kebiasaannya, misalnya Baca 10 menit.');
      refNama.current?.focus();
      return;
    }
    const jumlah = dihitung ? Math.min(TARGET_TERBANYAK, Math.max(2, Math.floor(Number(target)) || 2)) : 1;
    tulis(simpanRutinitas(uid, id, { ...isi, nama: isi.nama.trim(), target: jumlah }));
    pulang();
  }

  return (
    <Halaman
      judul={lama ? 'Ubah kebiasaan' : 'Kebiasaan baru'}
      warna="telang"
      kembali={{ nama: 'Batal', ke: pulang }}
      aksi={<></>}
    >
      <form onSubmit={kirim} noValidate className="max-w-xl space-y-6">
        <Kolom label="Kebiasaan" galat={galat}>
          {(atribut) => (
            <input
              {...atribut}
              ref={refNama}
              type="text"
              required
              autoComplete="off"
              value={isi.nama}
              onChange={(event) => {
                ubah({ nama: event.target.value });
                setGalat(undefined);
              }}
              className={ISIAN}
            />
          )}
        </Kolom>

        <div style={gayaWarna('telang')}>
          <PilihStiker pilihan={STIKER_HARIAN} nilai={isi.stiker} ubah={(stiker) => ubah({ stiker })} />
        </div>

        <fieldset className="min-w-0">
          <legend className="mb-1.5 font-semibold">Hari</legend>
          <div className="grid max-w-md grid-cols-7 gap-2">
            {SEMUA_HARI.map((hari) => {
              const aktif = isi.hari.includes(hari);
              return (
                <Pilihan
                  key={hari}
                  jenis="checkbox"
                  label={NAMA_HARI[hari - 1]!}
                  aktif={aktif}
                  pilih={() => {
                    const baru = aktif ? isi.hari.filter((satu) => satu !== hari) : [...isi.hari, hari].toSorted();
                    // Kebiasaan tanpa hari tidak akan pernah muncul, jadi hari terakhir tidak bisa dilepas.
                    if (baru.length > 0) ubah({ hari: baru });
                  }}
                >
                  {hariPendek(hari)}
                </Pilihan>
              );
            })}
          </div>
        </fieldset>

        <Kelompok judul="Waktu">
          {WAKTU.map((waktu) => (
            <Pilihan key={waktu} jenis="radio" grup="waktu" aktif={isi.waktu === waktu} pilih={() => ubah({ waktu })}>
              {NAMA_WAKTU[waktu]}
            </Pilihan>
          ))}
        </Kelompok>

        <div>
          <Kelompok judul="Cara mencatat">
            <Pilihan jenis="radio" grup="cara" aktif={!dihitung} pilih={() => setDihitung(false)}>
              Sekali centang
            </Pilihan>
            <Pilihan jenis="radio" grup="cara" aktif={dihitung} pilih={() => setDihitung(true)}>
              Dihitung
            </Pilihan>
          </Kelompok>
          {dihitung && (
            <div className="muncul mt-3 max-w-40">
              <Kolom label="Berapa kali sehari">
                {(atribut) => (
                  <input
                    {...atribut}
                    type="number"
                    inputMode="numeric"
                    min={2}
                    max={TARGET_TERBANYAK}
                    value={target}
                    onChange={(event) => setTarget(event.target.value)}
                    className={ISIAN}
                  />
                )}
              </Kolom>
            </div>
          )}
        </div>

        <Kelompok judul="Seberapa berat">
          {BOBOT.map((bobot) => (
            <Pilihan key={bobot} jenis="radio" grup="bobot" aktif={isi.bobot === bobot} pilih={() => ubah({ bobot })}>
              {NAMA_BOBOT[bobot]}
              <span className="block text-kecil font-normal text-redup">
                +{hadiahRutinitas[bobot].makanan} makanan, +{hadiahRutinitas[bobot].koin} koin
              </span>
            </Pilihan>
          ))}
        </Kelompok>

        <div className="kartu px-4">
          <Sakelar
            judul="Ingatkan aku"
            keterangan="Muncul di HP di hari kebiasaan ini, hanya kalau belum dicentang."
            nyala={isi.pengingat !== null}
            ubah={(nyala) => ubah({ pengingat: nyala ? JAM_AWAL[isi.waktu] : null })}
          />
          {isi.pengingat !== null && (
            <div className="muncul w-40 pb-4">
              <Kolom label="Jam pengingat">
                {(atribut) => (
                  <input
                    {...atribut}
                    type="time"
                    value={isi.pengingat ?? ''}
                    onChange={(event) => {
                      // Kosong selama jamnya masih setengah diketik.
                      if (event.target.value) ubah({ pengingat: event.target.value });
                    }}
                    className={ISIAN}
                  />
                )}
              </Kolom>
            </div>
          )}
        </div>

        <Tombol type="submit" ragam="utama" className="w-full md:w-auto md:px-8">
          Simpan kebiasaan
        </Tombol>
      </form>
      {lama && (
        <div className="mt-8 max-w-xl border-t border-garis pt-5">
          <p className="mb-3 text-redup">Catatan dan makanan yang sudah didapat tidak hilang, dan bisa dilanjutkan kapan saja.</p>
          <Tombol
            onClick={() => {
              tulis(arsipkanRutinitas(uid, id, true));
              kabari({
                teks: `${lama.nama} dihentikan sementara.`,
                aksi: { label: 'Urungkan', lakukan: () => tulis(arsipkanRutinitas(uid, id, false)) },
              });
              pulang();
            }}
          >
            Hentikan sementara
          </Tombol>
        </div>
      )}
    </Halaman>
  );
}

const Kelompok = ({ judul, children }: { judul: string; children: ReactNode }) => (
  <fieldset className="min-w-0">
    <legend className="mb-1.5 font-semibold">{judul}</legend>
    <div className="flex flex-wrap gap-2.5">{children}</div>
  </fieldset>
);

type IsiPilihan = { jenis: 'radio' | 'checkbox'; /** Wajib untuk radio, supaya tombol panah berfungsi. */ grup?: string; aktif: boolean; pilih: () => void; label?: string; children: ReactNode };

function Pilihan({ jenis, grup, aktif, pilih, label, children }: IsiPilihan) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={`flex min-h-11 cursor-pointer flex-col justify-center tombol rounded-sedang px-3.5 py-1.5 text-center font-semibold outline-offset-2 has-focus-visible:outline-[2.5px] has-focus-visible:outline-tinta ${
        jenis === 'checkbox' ? 'px-0! text-kecil' : ''
      } ${aktif ? 'masuk terpilih' : 'text-redup'}`}
    >
      <input id={id} type={jenis} name={grup} checked={aktif} aria-label={label} onChange={pilih} className="sr-only" />
      {children}
    </label>
  );
}
