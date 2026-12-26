import { signOut } from 'firebase/auth';
import { auth } from '../../data/firebase';
import { terapkanRencana } from '../../perangkat/notifikasi';

/** Pengingat di HP ini ikut dibatalkan, karena tugasnya milik akun yang keluar. */
export async function keluar(): Promise<void> {
  await terapkanRencana([]).catch(() => {});
  await signOut(auth);
}
