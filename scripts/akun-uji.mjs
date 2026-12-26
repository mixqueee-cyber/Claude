// Membuat akun di emulator Auth. Tidak pernah menyentuh proyek Firebase asli.
import { pathToFileURL } from 'node:url';

const PORT = process.env.VITE_PORT_AUTH ?? '9099';
const ALAMAT = `http://127.0.0.1:${PORT}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`;

/**
 * @param {string} email
 * @param {string} password
 * @returns {Promise<string>} uid akun yang dibuat
 */
export async function buatAkunUji(email, password) {
  const jawaban = await fetch(ALAMAT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  if (!jawaban.ok) throw new Error(`Gagal membuat akun uji: ${await jawaban.text()}`);
  return (await jawaban.json()).localId;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await buatAkunUji('uji@caridut.test', 'rahasia123');
  console.log('Akun uji: uji@caridut.test / rahasia123');
}
