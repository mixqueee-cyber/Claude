import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

const JALUR = 'users/pemilik/kotakMasuk/satu';
let lingkungan: RulesTestEnvironment;

beforeAll(async () => {
  lingkungan = await initializeTestEnvironment({
    projectId: 'demo-kuliahku',
    firestore: { host: '127.0.0.1', port: 8080, rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await lingkungan.clearFirestore();
  await lingkungan.withSecurityRulesDisabled(async (konteks) => {
    await setDoc(doc(konteks.firestore(), JALUR), { url: 'https://contoh.id/' });
  });
});

afterAll(() => lingkungan?.cleanup());

test('pemilik bisa membaca, menulis, dan menghapus datanya', async () => {
  const db = lingkungan.authenticatedContext('pemilik').firestore();
  const isi = await assertSucceeds(getDoc(doc(db, JALUR)));
  expect(isi.data()).toEqual({ url: 'https://contoh.id/' });
  await assertSucceeds(getDocs(collection(db, 'users/pemilik/kotakMasuk')));
  await assertSucceeds(setDoc(doc(db, 'users/pemilik/tugas/baru'), { judul: 'Makalah' }));
  await assertSucceeds(deleteDoc(doc(db, JALUR)));
});

describe.each([
  ['pengguna lain', () => lingkungan.authenticatedContext('orang-lain').firestore()],
  ['tanpa login', () => lingkungan.unauthenticatedContext().firestore()],
])('%s', (_nama, buka) => {
  test('tidak bisa membaca', async () => {
    await assertFails(getDoc(doc(buka(), JALUR)));
    await assertFails(getDocs(collection(buka(), 'users/pemilik/kotakMasuk')));
  });

  test('tidak bisa menulis atau menghapus', async () => {
    await assertFails(setDoc(doc(buka(), JALUR), { url: 'https://jahat.id/' }));
    await assertFails(setDoc(doc(buka(), 'users/pemilik/tugas/baru'), { judul: 'x' }));
    await assertFails(deleteDoc(doc(buka(), JALUR)));
  });
});

test('data di luar folder pengguna tertutup untuk semua orang', async () => {
  const db = lingkungan.authenticatedContext('pemilik').firestore();
  await assertFails(setDoc(doc(db, 'lain/satu'), { isi: 'x' }));
  await assertFails(getDoc(doc(db, 'lain/satu')));
});
