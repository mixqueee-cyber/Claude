/** Alamat situs tanpa "www." */
export const hostRapi = (url: string) => new URL(url).host.replace(/^www\./, '');

// Yang lebih khusus ditulis lebih dulu.
const DIKENAL: readonly (readonly [awalan: string, nama: string])[] = [
  ['classroom.google.com', 'Google Classroom'],
  ['docs.google.com/document', 'Google Docs'],
  ['docs.google.com/spreadsheets', 'Google Sheets'],
  ['docs.google.com/presentation', 'Google Slides'],
  ['docs.google.com/forms', 'Google Form'],
  ['forms.gle', 'Google Form'],
  ['drive.google.com', 'Google Drive'],
  ['meet.google.com', 'Google Meet'],
  ['zoom.us', 'Zoom'],
  ['youtube.com', 'YouTube'],
  ['youtu.be', 'YouTube'],
  ['canva.com', 'Canva'],
  ['github.com', 'GitHub'],
  ['notion.so', 'Notion'],
  ['chat.whatsapp.com', 'Grup WhatsApp'],
  ['wa.me', 'WhatsApp'],
];

/** Nama yang enak dibaca untuk sebuah link, dipakai kalau pengguna tidak memberi label. */
export function namaLink(url: string): string {
  const host = hostRapi(url);
  const alamat = host + new URL(url).pathname;
  const cocok = DIKENAL.find(([awalan]) =>
    awalan.includes('/') ? alamat.startsWith(awalan) : host === awalan || host.endsWith(`.${awalan}`),
  );
  return cocok?.[1] ?? host;
}
