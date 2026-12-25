import { onAuthStateChanged, type User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth } from '../../data/firebase';

/** `undefined` selama akun tersimpan masih dibaca, `null` kalau belum masuk. */
export function useAkun(): User | null | undefined {
  const [akun, setAkun] = useState<User | null>();
  useEffect(() => onAuthStateChanged(auth, setAkun), []);
  return akun;
}
