import Markdown from 'react-markdown';
import { bacaLink } from '../data/link';

/** Menampilkan catatan Markdown. HTML di dalamnya tampil sebagai teks biasa dan tidak pernah dijalankan. */
export function Catatan({ isi }: { isi: string }) {
  return (
    <div className="catatan max-w-prose">
      <Markdown
        disallowedElements={['img']}
        // Alamatnya diperiksa di bawah dengan aturan yang sama seperti semua link lain.
        urlTransform={(alamat) => alamat}
        components={{
          h1: 'h3',
          h2: 'h3',
          a: ({ href, children }) => {
            const hasil = bacaLink(href ?? '');
            if (!('url' in hasil)) return children;
            return (
              <a href={hasil.url} target="_blank" rel="noreferrer">
                {children}
              </a>
            );
          },
        }}
      >
        {isi}
      </Markdown>
    </div>
  );
}
