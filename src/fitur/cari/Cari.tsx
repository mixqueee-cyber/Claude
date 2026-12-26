import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useData } from '../../data/PenyediaData';
import type { Matkul, Tugas } from '../../data/tipe';
import { useSekarang } from '../../data/waktu';
import { gantiKe, kembali, type Rute } from '../../halaman';
import { Adegan } from '../../ui/gambar/Adegan';
import { Bagian, gayaWarna, Halaman } from '../../ui/Halaman';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { LabelMatkul } from '../../ui/Matkul';
import { TombolIkon } from '../../ui/Tombol';
import { LabelWaktu, TombolStatus } from '../../ui/Tugas';
import { alamatRapi, cari, pecahKata, ringkas, tandai, type Cocok, type LinkHasil, type Medan } from './cari';

export function Cari({ param }: Rute) {
  const data = useData();
  const isian = useRef<HTMLInputElement>(null);
  const [ketikan, setKetikan] = useState(() => param.get('q') ?? '');
  const kata = pecahKata(ketikan);
  const hasil = cari(kata, data);
  const jumlah = hasil.tugas.length + hasil.matkul.length + hasil.link.length;

  // Berjalan sesudah Halaman memberi fokus ke judul. Saat kembali dari sebuah hasil, fokus dibiarkan di judul
  // supaya keyboard HP tidak muncul lagi dan menutupi daftarnya.
  useLayoutEffect(() => {
    if (!isian.current?.value) isian.current?.focus();
  }, []);

  function ubah(baru: string) {
    setKetikan(baru);
    gantiKe(baru ? `#/cari?q=${encodeURIComponent(baru)}` : '#/cari');
  }

  return (
    <Halaman judul="Cari" kembali={{ nama: 'Kembali', ke: () => kembali('#/hari-ini') }} aksi={<></>}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          isian.current?.blur();
        }}
      >
        <Kolom label="Mau cari apa?">
          {(atribut) => (
            <div className="relative">
              <input
                {...atribut}
                ref={isian}
                type="search"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                value={ketikan}
                onChange={(event) => ubah(event.target.value)}
                className={`${ISIAN} pr-11 [&::-webkit-search-cancel-button]:hidden`}
              />
              {ketikan && (
                <TombolIkon
                  ikon="tutup"
                  nama="Hapus ketikan"
                  className="absolute inset-y-0 right-0"
                  onClick={() => {
                    ubah('');
                    isian.current?.focus();
                  }}
                />
              )}
            </div>
          )}
        </Kolom>
      </form>
      <p role="status" className="mt-2 mb-4 min-h-5 text-kecil text-redup">
        {kata.length > 0 && (jumlah > 0 ? `${jumlah} hasil` : `Tidak ada yang cocok dengan “${ketikan.trim()}”.`)}
      </p>

      {jumlah === 0 && (
        <div className="mb-4 w-44 border-b-[3px] border-garis">
          <Adegan nama="cari" />
        </div>
      )}
      {kata.length === 0 ? (
        <p className="max-w-md">
          Yang dicari: judul tugas, nama matkul dan dosen, nama dan alamat link, langkah, juga isi catatan. Boleh beberapa kata
          sekaligus, misalnya “makalah etika”.
        </p>
      ) : jumlah === 0 ? (
        <p className="max-w-md">
          {kata.length > 1
            ? 'Semua katanya harus ada di satu tugas, matkul, atau link yang sama. Coba hapus salah satu katanya.'
            : 'Coba potongan katanya saja, misalnya “stat” untuk Statistika.'}
        </p>
      ) : (
        <>
          <Kelompok judul="Tugas" isi={hasil.tugas} className="kartu px-3 py-1">
            {({ isi, alasan }) => <HasilTugas key={isi.id} tugas={isi} alasan={alasan} kata={kata} />}
          </Kelompok>
          <Kelompok judul="Mata kuliah" isi={hasil.matkul} className="space-y-3">
            {({ isi, alasan }) => <HasilMatkul key={isi.id} matkul={isi} alasan={alasan} kata={kata} />}
          </Kelompok>
          <Kelompok judul="Link" isi={hasil.link} className="kartu divide-y divide-garis px-4 py-1">
            {({ isi, alasan }) => <HasilLink key={isi.kunci} link={isi} alasan={alasan} kata={kata} />}
          </Kelompok>
        </>
      )}
    </Halaman>
  );
}

type IsiKelompok<T> = {
  judul: string;
  isi: Cocok<T>[];
  className?: string;
  children: (satu: Cocok<T>) => ReactNode;
};

function Kelompok<T>({ judul, isi, className, children }: IsiKelompok<T>) {
  if (isi.length === 0) return null;
  return (
    <Bagian judul={judul}>
      <ul className={className}>{isi.map(children)}</ul>
    </Bagian>
  );
}

type Baris = { alasan: Medan[]; kata: string[] };

/** Susunannya mengikuti BarisTugas, ditambah tanda pada kata yang cocok dan alasannya. */
function HasilTugas({ tugas, alasan, kata }: Baris & { tugas: Tugas }) {
  const { matkul } = useData();
  const sekarang = useSekarang();
  const milik = matkul.find(({ id }) => id === tugas.matkulId);
  return (
    <li className="-ml-1.5 flex items-center gap-1 border-b border-garis last:border-0">
      <TombolStatus tugas={tugas} />
      <a href={`#/tugas/${tugas.id}`} className="group flex min-w-0 flex-1 items-center gap-3 py-2.5">
        <span className="min-w-0 flex-1">
          <span
            className={`block leading-snug font-semibold group-hover:underline ${
              tugas.status === 'dikumpulkan' ? 'text-redup' : ''
            }`}
          >
            <Sorot teks={tugas.judul} kata={kata} />
          </span>
          {milik && (
            <span className="mt-0.5 flex">
              <LabelMatkul matkul={milik} />
            </span>
          )}
          <span className="text-kecil text-redup">
            <Alasan alasan={alasan} kata={kata} />
          </span>
        </span>
        <LabelWaktu tugas={tugas} sekarang={sekarang} />
      </a>
    </li>
  );
}

function HasilMatkul({ matkul, alasan, kata }: Baris & { matkul: Matkul }) {
  return (
    <li>
      <a
        href={`#/matkul/${matkul.id}`}
        style={gayaWarna(matkul.warna)}
        className="group flex min-h-11 flex-col justify-center liat rounded-besar px-4 pt-2.5 pb-3 text-kecil"
      >
        <span className="text-isi leading-snug font-bold group-hover:underline">
          <Sorot teks={matkul.nama} kata={kata} />
        </span>
        <Alasan alasan={alasan} kata={kata} />
      </a>
    </li>
  );
}

/** Terbuka di browser, bukan di dalam aplikasi. Alamatnya selalu tampil, jadi tidak perlu ditulis sebagai alasan. */
function HasilLink({ link: { nama, url, tugas, matkul }, alasan, kata }: Baris & { link: LinkHasil }) {
  return (
    <li>
      <a href={url} target="_blank" rel="noreferrer" className="group block py-2.5 text-kecil text-redup">
        <span className="block text-isi font-semibold text-tinta underline decoration-garis decoration-2 underline-offset-4 group-hover:decoration-tinta">
          <Sorot teks={nama} kata={kata} />
        </span>
        <span className="block truncate">
          <Sorot teks={ringkas(alamatRapi(url), kata, 45)} kata={kata} />
        </span>
        <Alasan alasan={alasan.filter(({ sumber }) => sumber !== 'Alamat')} kata={kata} />
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          {tugas && (
            <span>
              Tugas: <Sorot teks={tugas.judul} kata={kata} />
            </span>
          )}
          {matkul && <LabelMatkul matkul={matkul} />}
          {!tugas && !matkul && 'Kotak Masuk'}
        </span>
      </a>
    </li>
  );
}

/** Tempat ditemukannya kata yang tidak ada di judul, misalnya "Catatan: format APA". */
function Alasan({ alasan, kata }: Baris) {
  return alasan.map(({ sumber, teks }) => (
    <span key={`${sumber}-${teks}`} className={`mt-0.5 block ${sumber === 'Link' ? 'truncate' : ''}`}>
      {sumber}: <Sorot teks={ringkas(teks, kata, sumber === 'Link' ? 45 : 90)} kata={kata} />
    </span>
  ));
}

function Sorot({ teks, kata }: { teks: string; kata: string[] }) {
  return tandai(teks, kata).map((satu, nomor) =>
    satu.cocok ? (
      <mark key={nomor} className="bg-garis pb-0.5 text-tinta">
        {satu.teks}
      </mark>
    ) : (
      satu.teks
    ),
  );
}
