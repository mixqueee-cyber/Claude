type BedaDaftar = { buang: unknown[]; tambah: unknown[] };
type Beda = { kolom: Record<string, unknown>; daftar: Record<string, BedaDaftar> };

const sama = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Beda antara isi saat form dibuka dan isi yang disimpan. Yang tidak disentuh pengguna tidak ikut. */
export function bandingkan<T extends object>(awal: T, baru: T): Beda {
  const beda: Beda = { kolom: {}, daftar: {} };
  for (const kunci of Object.keys(baru) as (keyof T & string)[]) {
    const [lama, kini]: unknown[] = [awal[kunci], baru[kunci]];
    if (sama(lama, kini)) continue;
    if (Array.isArray(lama) && Array.isArray(kini)) {
      beda.daftar[kunci] = {
        buang: lama.filter((satu) => !kini.some((lain) => sama(satu, lain))),
        tambah: kini.filter((satu) => !lama.some((lain) => sama(satu, lain))),
      };
    } else {
      beda.kolom[kunci] = kini;
    }
  }
  return beda;
}

/** Catatan yang sempat berubah di perangkat lain tidak ditimpa: kedua versinya disimpan. */
export function gabungCatatan(awal: string, ketikan: string, kini: string): string {
  if (kini === awal || ketikan.includes(kini)) return ketikan;
  return `${ketikan}\n\n**Versi dari perangkat lain:**\n\n${kini}`;
}

export const adaPerubahan = <T extends object>(awal: T, baru: T) => !sama(awal, baru);
