// Membuat akun di emulator Auth. Tidak pernah menyentuh proyek Firebase asli.
import { pathToFileURL } from 'node:url';

const ALAMAT = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo';

/**
 * @param {string} email
 * @param {string} password
 */
export async function buatAkunUji(email, password) {
  const jawaban = await fetch(ALAMAT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  if (!jawaban.ok) throw new Error(`Gagal membuat akun uji: ${await jawaban.text()}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await buatAkunUji('uji@kuliahku.test', 'rahasia123');
  console.log('Akun uji: uji@kuliahku.test / rahasia123');
}
