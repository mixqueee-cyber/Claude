export function pesanGalatMasuk(galat: unknown): string {
  const kode = typeof galat === 'object' && galat !== null && 'code' in galat ? galat.code : '';
  switch (kode) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-email':
      return 'Email atau password salah.';
    case 'auth/network-request-failed':
      return 'Tidak bisa terhubung. Masuk pertama kali butuh internet.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.';
    default:
      return 'Belum berhasil masuk. Coba lagi sebentar lagi.';
  }
}
