import Markdown from 'react-markdown';

/** Menampilkan catatan Markdown. HTML di dalamnya tampil sebagai teks biasa dan tidak pernah dijalankan. */
export function Catatan({ isi }: { isi: string }) {
  return (
    <div className="catatan max-w-prose">
      <Markdown
        disallowedElements={['img']}
        components={{
          h1: 'h3',
          h2: 'h3',
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {isi}
      </Markdown>
    </div>
  );
}
