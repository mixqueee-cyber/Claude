import type { KeyboardEvent } from 'react';

export type Tab<Id extends string> = { id: Id; judul: string; jumlah?: number };

type Isi<Id extends string> = {
  nama: string;
  tab: readonly Tab<Id>[];
  aktif: Id;
  pilih: (id: Id) => void;
};

/** Tab map yang menyatu dengan lembaran di bawahnya. Bungkus isi lembaran dengan `PanelTab`. */
export function BarisTab<Id extends string>({ nama, tab, aktif, pilih }: Isi<Id>) {
  function geser(event: KeyboardEvent<HTMLDivElement>) {
    const arah = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!arah) return;
    event.preventDefault();
    const tujuan = tab[(tab.findIndex(({ id }) => id === aktif) + arah + tab.length) % tab.length]!;
    pilih(tujuan.id);
    document.getElementById(`tab-${tujuan.id}`)?.focus();
  }

  return (
    <div role="tablist" aria-label={nama} onKeyDown={geser} className="flex gap-0.5">
      {tab.map(({ id, judul, jumlah }) => {
        const dipilih = id === aktif;
        return (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={dipilih}
            aria-controls="panel-tab"
            tabIndex={dipilih ? 0 : -1}
            onClick={() => pilih(id)}
            className={`min-h-12 rounded-t-besar px-3.5 whitespace-nowrap transition-[background-color,translate] md:px-5 ${
              dipilih ? 'bg-lembar font-bold text-tinta shadow-[0_-8px_16px_-10px_rgb(34_38_80/0.35)]' : 'translate-y-1 bg-kertas/40 font-semibold text-(--tinta-pita) hover:translate-y-0.5 hover:bg-kertas/55 in-data-gelap:bg-kertas/20'
            }`}
          >
            {judul}
            {jumlah !== undefined && jumlah > 0 && <span className="ml-1.5 font-medium tabular-nums">{jumlah}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function PanelTab({ aktif, children }: { aktif: string; children: React.ReactNode }) {
  return (
    <div key={aktif} className="muncul" id="panel-tab" role="tabpanel" aria-labelledby={`tab-${aktif}`}>
      {children}
    </div>
  );
}
