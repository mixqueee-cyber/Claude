import type { Data } from '../../data/PenyediaData';
import { namaLink } from '../../data/namaLink';
import type { Matkul, Tautan, Tugas } from '../../data/tipe';
import { urutkanTugas } from '../../data/waktu';

/** Bagian lain dari sebuah hasil, selain judulnya, yang ikut dicari. */
export type Medan = { sumber: 'Dosen' | 'Langkah' | 'Link' | 'Catatan' | 'Alamat' | 'Teks asli'; teks: string };

/** `alasan` berisi tempat ditemukannya kata yang tidak ada di judul. */
export type Cocok<T> = { isi: T; alasan: Medan[] };

/** Link beserta pemiliknya. Tanpa tugas dan tanpa matkul berarti masih di Kotak Masuk. */
export type LinkHasil = { kunci: string; nama: string; url: string; tugas?: Tugas; matkul?: Matkul };

export type Hasil = { tugas: Cocok<Tugas>[]; matkul: Cocok<Matkul>[]; link: Cocok<LinkHasil>[] };

/** Huruf besar dan aksen tidak dibedakan. */
const ratakan = (teks: string) => teks.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Alamat tanpa awalannya. Teks yang berisi beberapa link juga bisa. */
export const alamatRapi = (teks: string) => teks.replace(/https?:\/\/(www\.)?/g, '');

/** Awalan alamat dibuang supaya link yang ditempel utuh tetap ketemu, tanpa "http" cocok dengan semua link. */
export function pecahKata(ketikan: string): string[] {
  const kata = ratakan(ketikan)
    .split(/\s+/)
    .map((satu) => satu.replace(/^(https?:\/\/)?(www\.)?/, ''));
  return [...new Set(kata.filter(Boolean))];
}

type Calon<T> = {
  isi: T;
  judul: string;
  medan: Medan[];
  /** Nama pemilik yang tampil di barisnya. Melengkapi kata lain, tetapi tidak cukup sendirian. */
  pemilik?: string;
  /** Sudah dikumpulkan, jadi ditaruh di bawah yang masih aktif. */
  selesai?: boolean;
};

function periksa(kata: string[], { judul, medan, pemilik = '' }: Calon<unknown>) {
  const diJudul = ratakan(judul);
  let sisa = kata.filter((satu) => !diJudul.includes(satu));
  const jumlahDiJudul = kata.length - sisa.length;

  const alasan = medan.filter(({ teks }) => {
    const rata = ratakan(teks);
    const belum = sisa.filter((satu) => !rata.includes(satu));
    const membantu = belum.length < sisa.length;
    sisa = belum;
    return membantu;
  });

  const diPemilik = ratakan(pemilik);
  const lengkap = sisa.every((satu) => diPemilik.includes(satu));
  return lengkap && jumlahDiJudul + alasan.length > 0 ? { jumlahDiJudul, alasan } : null;
}

/** Yang judulnya paling cocok dulu, lalu yang masih aktif. Selebihnya mengikuti urutan asalnya. */
function saring<T>(kata: string[], calon: Calon<T>[]): Cocok<T>[] {
  return calon
    .flatMap((satu) => {
      const hasil = periksa(kata, satu);
      return hasil ? [{ ...hasil, isi: satu.isi, selesai: Number(satu.selesai ?? false) }] : [];
    })
    .toSorted((a, b) => b.jumlahDiJudul - a.jumlahDiJudul || a.selesai - b.selesai)
    .map(({ isi, alasan }) => ({ isi, alasan }));
}

const namaTautan = ({ label, url }: Tautan) => label || namaLink(url);

const medanLink = (link: Tautan[]): Medan[] =>
  link.flatMap((satu) => [
    { sumber: 'Link', teks: namaTautan(satu) },
    { sumber: 'Link', teks: alamatRapi(satu.url) },
  ]);

/** Satu baris catatan menjadi satu medan, tanpa tanda Markdown, supaya potongannya enak dibaca. */
const medanCatatan = (catatan: string): Medan[] =>
  catatan
    .split('\n')
    .map((baris) =>
      baris
        .replace(/^\s*([-*+>]|#{1,6})\s+/, '')
        .replace(/\[([^\]]*)\]\(([^)\s]*)\)/g, '$1 $2')
        .replace(/\*\*|__|`/g, '')
        .trim(),
    )
    .filter(Boolean)
    .map((teks) => ({ sumber: 'Catatan', teks }));

/** Setiap kata harus ada di hasil yang sama. Hanya memakai data di perangkat, jadi tetap jalan saat offline. */
export function cari(kata: string[], { matkul, tugas, kotakMasuk }: Pick<Data, 'matkul' | 'tugas' | 'kotakMasuk'>): Hasil {
  if (kata.length === 0) return { tugas: [], matkul: [], link: [] };
  const terurut = urutkanTugas(tugas);
  const matkulDari = (satu: Tugas) => matkul.find(({ id }) => id === satu.matkulId);
  const calonLink = (link: Tautan, kunci: string, pemilik: Pick<LinkHasil, 'tugas' | 'matkul'>): Calon<LinkHasil> => ({
    isi: { kunci, nama: namaTautan(link), url: link.url, ...pemilik },
    judul: namaTautan(link),
    medan: [{ sumber: 'Alamat', teks: alamatRapi(link.url) }],
    pemilik: `${pemilik.tugas?.judul ?? ''} ${pemilik.matkul?.nama ?? ''}`,
    selesai: pemilik.tugas?.status === 'dikumpulkan',
  });

  return {
    tugas: saring(
      kata,
      terurut.map((satu) => ({
        isi: satu,
        judul: satu.judul,
        medan: [
          ...satu.langkah.map(({ teks }) => ({ sumber: 'Langkah' as const, teks })),
          ...medanLink(satu.link),
          ...medanCatatan(satu.catatan),
        ],
        pemilik: matkulDari(satu)?.nama,
        selesai: satu.status === 'dikumpulkan',
      })),
    ),
    matkul: saring(
      kata,
      matkul.map((satu) => ({
        isi: satu,
        judul: satu.nama,
        medan: [{ sumber: 'Dosen', teks: satu.dosen }, ...medanLink(satu.link), ...medanCatatan(satu.catatan)],
      })),
    ),
    link: saring(kata, [
      ...terurut.flatMap((satu) =>
        satu.link.map((link, nomor) =>
          calonLink(link, `tugas-${satu.id}-${nomor}`, { tugas: satu, matkul: matkulDari(satu) }),
        ),
      ),
      ...matkul.flatMap((satu) =>
        satu.link.map((link, nomor) => calonLink(link, `matkul-${satu.id}-${nomor}`, { matkul: satu })),
      ),
      ...kotakMasuk.map(({ id, url, teks }) => {
        const calon = calonLink({ label: '', url }, `masuk-${id}`, {});
        return { ...calon, medan: [...calon.medan, { sumber: 'Teks asli' as const, teks: alamatRapi(teks) }] };
      }),
    ]),
  };
}

export type Potongan = { teks: string; cocok: boolean };

/** Membagi teks menjadi bagian yang cocok dan yang tidak, tanpa mengubah tulisannya. */
export function tandai(teks: string, kata: string[]): Potongan[] {
  // Membuang aksen bisa mengubah panjang teks, jadi letak setiap huruf di teks asli ikut dicatat.
  let rata = '';
  const letak: number[] = [];
  let posisi = 0;
  for (const huruf of teks) {
    const hasil = ratakan(huruf);
    for (let i = 0; i < hasil.length; i++) letak.push(posisi);
    rata += hasil;
    posisi += huruf.length;
  }
  letak.push(teks.length);

  const kena = new Array<boolean>(teks.length).fill(false);
  for (const satu of kata) {
    for (let di = rata.indexOf(satu); di !== -1; di = rata.indexOf(satu, di + satu.length)) {
      kena.fill(true, letak[di], letak[di + satu.length]);
    }
  }

  const potongan: Potongan[] = [];
  for (let awal = 0, akhir = 0; awal < teks.length; awal = akhir) {
    while (akhir < teks.length && kena[akhir] === kena[awal]) akhir++;
    potongan.push({ teks: teks.slice(awal, akhir), cocok: kena[awal]! });
  }
  return potongan;
}

const SEBELUM = 24;

/** Memendekkan teks panjang di sekitar kata pertama yang cocok, sebisanya di batas kata. */
export function ringkas(teks: string, kata: string[], panjang: number): string {
  if (teks.length <= panjang) return teks;
  const [pertama, ...sisanya] = tandai(teks, kata);
  const letak = pertama && !pertama.cocok && sisanya.length > 0 ? pertama.teks.length : 0;

  let awal = Math.max(0, Math.min(letak - SEBELUM, teks.length - panjang));
  const spasiAwal = teks.indexOf(' ', awal);
  if (awal > 0 && spasiAwal !== -1 && spasiAwal < letak) awal = spasiAwal + 1;

  let akhir = Math.min(teks.length, awal + panjang);
  const spasiAkhir = teks.lastIndexOf(' ', akhir);
  if (akhir < teks.length && spasiAkhir > letak + SEBELUM) akhir = spasiAkhir;

  return `${awal > 0 ? '…' : ''}${teks.slice(awal, akhir)}${akhir < teks.length ? '…' : ''}`;
}
