// @ts-check
// Aplikasi laptop: satu jendela yang menampilkan hasil build web. Cara membuatnya ada di docs/pasang-laptop.md.
import { join, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { app, BrowserWindow, Menu, net, protocol, session, shell } from 'electron';
import paket from '../package.json' with { type: 'json' };

const WEB = join(import.meta.dirname, '../dist');

// Login dan data offline terikat pada alamat ini. Kalau diganti, keduanya tidak terbaca lagi.
const ALAMAT = 'app://caridut/';

// `emulator` berisi alamat cloud tiruan dan hanya ditambahkan saat membuat aplikasi uji.
const CLOUD = 'emulator' in paket ? paket.emulator : 'https://*.googleapis.com';

const CSP = [
  "default-src 'self'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  `connect-src 'self' ${CLOUD}`,
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

/** @type {Parameters<Electron.Protocol['handle']>[1]} */
async function kirimBerkas({ url }) {
  const { pathname } = new URL(url);
  const berkas = join(WEB, pathname === '/' ? 'index.html' : decodeURIComponent(pathname));
  if (!berkas.startsWith(WEB + sep)) return new Response(null, { status: 404 });

  const jawaban = await net.fetch(pathToFileURL(berkas).href);
  jawaban.headers.set('Content-Security-Policy', CSP);
  return jawaban;
}

/** @param {string} url */
function bukaDiBrowser(url) {
  if (/^https?:/.test(url)) shell.openExternal(url);
}

function bukaJendela() {
  const jendela = new BrowserWindow({
    name: 'utama',
    windowStatePersistence: true,
    width: 1100,
    height: 660,
    minWidth: 360,
    minHeight: 560,
    backgroundColor: '#FCEEAA',
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  jendela.setMenuBarVisibility(false);

  jendela.webContents.setWindowOpenHandler(({ url }) => {
    bukaDiBrowser(url);
    return { action: 'deny' };
  });
  jendela.webContents.on('will-frame-navigate', (kejadian) => {
    if (kejadian.url.startsWith(ALAMAT)) return;
    kejadian.preventDefault();
    bukaDiBrowser(kejadian.url);
  });

  app.on('second-instance', () => {
    if (jendela.isMinimized()) jendela.restore();
    jendela.focus();
  });

  jendela.loadURL(ALAMAT);
}

app.setAppUserModelId('id.caridut.desktop');

if (app.requestSingleInstanceLock()) {
  app.whenReady().then(() => {
    protocol.handle('app', kirimBerkas);
    session.defaultSession.setPermissionRequestHandler((_isi, _izin, jawab) => jawab(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    // Kamus bawaannya bahasa Inggris: semua kata Indonesia akan digarisbawahi, dan filenya diunduh dari Google.
    session.defaultSession.setSpellCheckerLanguages([]);
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        { role: 'editMenu' },
        { role: 'viewMenu' },
        // Kebiasaan dari browser yang tidak ada di menu bawaan.
        {
          label: 'Lainnya',
          submenu: [
            { role: 'reload', accelerator: 'F5' },
            { role: 'zoomIn', accelerator: 'CommandOrControl+=' },
          ],
        },
      ]),
    );
    bukaJendela();
  });
} else {
  app.quit();
}
