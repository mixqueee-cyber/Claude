import { useRef, useState, type SubmitEvent } from 'react';
import { flushSync } from 'react-dom';
import { batalkanPindah, hapusLink, kembalikanLink, pindahkanKe, simpanLink } from '../../data/kotakMasuk';
import { bacaLink, cariLink } from '../../data/link';
import { namaLink } from '../../data/namaLink';
import { useData } from '../../data/PenyediaData';
import type { LinkMasuk } from '../../data/tipe';
import { useSekarang } from '../../data/waktu';
import { kembali } from '../../halaman';
import { Adegan } from '../../ui/gambar/Adegan';
import { Halaman, Kosong } from '../../ui/Halaman';
import { useKabar, useTulis } from '../../ui/Kabar';
import { ISIAN, Kolom } from '../../ui/Kolom';
import { TautanIkon, Tombol, TombolIkon } from '../../ui/Tombol';
import { Rapikan, type Tujuan } from './Rapikan';
import { alamatRapi, kalimatDari, usulNama, waktuSimpan } from './teksLink';

export function KotakMasuk() {
  const { uid, kotakMasuk } = useData();
  const tulis = useTulis();
  const kabari = useKabar();
  const [idDirapikan, setIdDirapikan] = useState<string>();
  const dirapikan = kotakMasuk.find(({ id }) => id === idDirapikan);

  /** Barisnya sebentar lagi hilang, jadi fokus keyboard dipindah ke baris sebelahnya lebih dulu. */
  function fokusTetangga(id: string) {
    const nomor = kotakMasuk.findIndex((satu) => satu.id === id);
    const tetangga = kotakMasuk[nomor + 1] ?? kotakMasuk[nomor - 1];
    if (tetangga) document.getElementById(`rapikan-${tetangga.id}`)?.focus({ preventScroll: true });
  }

  function hapus(link: LinkMasuk) {
    tulis(hapusLink(uid, link.id));
    fokusTetangga(link.id);
    kabari({
      teks: 'Link dihapus.',
      aksi: { label: 'Urungkan', lakukan: () => tulis(kembalikanLink(uid, link)) },
    });
  }

  function pindah(link: LinkMasuk, tujuan: Tujuan, label: string) {
    const tautan = { label, url: link.url };
    // Link yang persis sama tidak ditulis dua kali, dan saat diurungkan yang lama tidak boleh ikut hilang.
    const sudahAda = tujuan.link.some((satu) => satu.label === label && satu.url === link.url);
    tulis(pindahkanKe(uid, link, tujuan, tautan));
    flushSync(() => setIdDirapikan(undefined));
    fokusTetangga(link.id);
    kabari({
      teks: `Link dipindah ke ${tujuan.nama}.`,
      aksi: {
        label: 'Urungkan',
        lakukan: () => tulis(sudahAda ? kembalikanLink(uid, link) : batalkanPindah(uid, link, tujuan, tautan)),
      },
    });
  }

  return (
    <Halaman
      judul="Kotak Masuk"
      warna="langit"
      pemandangan="kotak-masuk"
      kembali={{ nama: 'Kembali', ke: () => kembali('#/hari-ini') }}
      aksi={
        <>
          <TautanIkon ikon="cari" nama="Cari" href="#/cari" />
          <TautanIkon ikon="pengaturan" nama="Pengaturan" href="#/pengaturan" />
        </>
      }
      gambar={<Adegan nama="kotak-masuk" />}
      keterangan={kotakMasuk.length > 0 ? `${kotakMasuk.length} link menunggu dirapikan` : 'Semua link sudah rapi'}
    >
      <FormLink simpan={(url, teks) => tulis(simpanLink(uid, url, teks))} />
      {kotakMasuk.length === 0 ? (
        <Kosong gambar={<Adegan nama="beres" />}>Kotak Masuk kosong. Tempel link tugas atau materi di atas, rapikan belakangan.</Kosong>
      ) : (
        <ul aria-label="Link tersimpan" className="kartu mt-6 divide-y divide-garis px-4 py-1">
          {kotakMasuk.map((link) => (
            <BarisLink
              key={link.id}
              link={link}
              rapikan={() => setIdDirapikan(link.id)}
              hapus={() => hapus(link)}
            />
          ))}
        </ul>
      )}
      {dirapikan && (
        <Rapikan
          key={dirapikan.id}
          link={dirapikan}
          tutup={() => setIdDirapikan(undefined)}
          pindah={(tujuan, label) => pindah(dirapikan, tujuan, label)}
        />
      )}
    </Halaman>
  );
}

function FormLink({ simpan }: { simpan: (url: string, teks: string) => void }) {
  const [isi, setIsi] = useState('');
  const [galat, setGalat] = useState<string>();
  const refIsian = useRef<HTMLInputElement>(null);

  function kirim(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    refIsian.current?.focus();
    const hasil = bacaLink(isi);
    // Pesan WhatsApp yang ditempel utuh juga diterima, link-nya dicari sendiri.
    const url = 'url' in hasil ? hasil.url : cariLink(isi);
    if (!url) {
      setGalat('galat' in hasil ? hasil.galat : undefined);
      return;
    }
    simpan(url, isi);
    setIsi('');
    setGalat(undefined);
  }

  return (
    <form onSubmit={kirim} noValidate>
      <Kolom label="Link" galat={galat}>
        {(atribut) => (
          <div className="flex gap-2">
            <input
              {...atribut}
              ref={refIsian}
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Tempel link di sini"
              value={isi}
              onChange={(event) => setIsi(event.target.value)}
              className={`${ISIAN} min-w-0 flex-1`}
            />
            <Tombol type="submit" ragam="utama">
              Simpan
            </Tombol>
          </div>
        )}
      </Kolom>
    </form>
  );
}

function BarisLink({ link, rapikan, hapus }: { link: LinkMasuk; rapikan: () => void; hapus: () => void }) {
  const sekarang = useSekarang();
  const nama = namaLink(link.url);
  const alamat = alamatRapi(link.url);
  const kalimat = kalimatDari(link.teks);
  const sebutan = usulNama(link);

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 pt-2 pb-1.5 md:pb-3">
      <div className="col-span-2 md:col-span-1">
        <a href={link.url} target="_blank" rel="noreferrer" className="group flex min-h-11 flex-col justify-center py-1">
          <span className="font-semibold underline decoration-garis decoration-2 underline-offset-4 group-hover:decoration-tinta">
            {nama}
          </span>
          {alamat !== nama && <span className="truncate text-kecil text-redup">{alamat}</span>}
        </a>
        {kalimat && <p className="line-clamp-3">{kalimat}</p>}
      </div>
      <p className="text-kecil text-redup">
        <time dateTime={link.disimpanPada.toISOString()}>{waktuSimpan(link.disimpanPada, sekarang)}</time>
        {link.belumTerkirim && <span className="block">Menunggu internet</span>}
      </p>
      <div className="mt-1 flex items-center gap-1 md:col-start-2 md:mt-0 md:row-span-2 md:row-start-1">
        <Tombol id={`rapikan-${link.id}`} aria-label={`Rapikan ${sebutan}`} onClick={rapikan}>
          Rapikan
        </Tombol>
        <TombolIkon ikon="hapus" nama={`Hapus ${sebutan}`} className="-mr-2" onClick={hapus} />
      </div>
    </li>
  );
}
