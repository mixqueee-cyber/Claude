import { createServer, request } from 'node:http';
import type { AddressInfo, Socket } from 'node:net';

/** Proxy kecil di antara aplikasi dan emulator, supaya internetnya bisa diputus sejak aplikasi belum dibuka. */
export async function buatJaringan() {
  let tersambung = true;
  const soket = new Set<Socket>();

  const proxy = createServer((minta, jawab) => {
    const terusan = request(minta.url!, { method: minta.method, headers: minta.headers }, (balasan) => {
      jawab.writeHead(balasan.statusCode!, balasan.headers);
      balasan.pipe(jawab);
    });
    terusan.on('error', () => jawab.destroy());
    jawab.on('close', () => terusan.destroy());
    minta.pipe(terusan);
  });
  proxy.on('connection', (satu) => {
    if (!tersambung) return satu.destroy();
    soket.add(satu);
    satu.on('close', () => soket.delete(satu));
  });
  await new Promise<void>((siap) => proxy.listen(0, '127.0.0.1', siap));

  const putuskan = () => {
    tersambung = false;
    soket.forEach((satu) => satu.destroy());
  };
  return {
    port: (proxy.address() as AddressInfo).port,
    putuskan,
    sambungkan: () => {
      tersambung = true;
    },
    tutup: () => {
      putuskan();
      proxy.close();
    },
  };
}
