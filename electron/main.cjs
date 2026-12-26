const { app, BrowserWindow, dialog, ipcMain, Notification, protocol, shell } = require('electron');
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const APP_SCHEME = 'hampns';
const APP_HOST = 'app';
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
const ALLOWED_UPDATE_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
]);

// Pastikan origin custom stabil agar IndexedDB, localStorage, dan Web Audio bertahan antar update.
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

if (process.platform === 'win32') {
  app.setAppUserModelId('id.hampns.desktop');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

let mainWindow = null;

function getDistDir() {
  return path.resolve(__dirname, '..', 'dist');
}

function getIconPath() {
  const pngIcon = path.resolve(__dirname, '..', 'build', 'icon.png');
  if (fs.existsSync(pngIcon)) return pngIcon;
  return path.resolve(__dirname, '..', 'public', 'logo.png');
}

function registerAppProtocol() {
  const distDir = getDistDir();

  protocol.handle(APP_SCHEME, async (request) => {
    const reqUrl = new URL(request.url);
    let relPath = decodeURIComponent(reqUrl.pathname || '/');
    if (relPath === '/' || relPath === '') {
      relPath = '/index.html';
    }

    const candidate = path.resolve(distDir, `.${relPath}`);
    const safePath = candidate.startsWith(distDir) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()
      ? candidate
      : path.join(distDir, 'index.html');

    const ext = path.extname(safePath).toLowerCase();
    const mime = MIME_TYPES[ext] || 'application/octet-stream';
    const data = await fs.promises.readFile(safePath);

    return new Response(data, {
      status: 200,
      headers: {
        'Content-Type': mime,
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000',
      },
    });
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 360,
    minHeight: 620,
    title: 'HamPNS | Latihan & Simulasi Tryout SKD CPNS',
    icon: getIconPath(),
    backgroundColor: '#0B0F1A',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  void mainWindow.loadURL(`${APP_ORIGIN}/`);
}

function isAllowedUpdateUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_UPDATE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function downloadFileWithRedirects(url, destPath, onProgress, redirectsLeft = 5) {
  return new Promise((resolve, reject) => {
    if (!isAllowedUpdateUrl(url)) {
      reject(new Error('Sumber unduhan tidak diizinkan.'));
      return;
    }

    const client = url.startsWith('https:') ? https : http;
    const req = client.get(
      url,
      {
        headers: {
          'User-Agent': `HamPNS-Desktop/${app.getVersion()}`,
          Accept: 'application/octet-stream',
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        if ([301, 302, 303, 307, 308].includes(status) && res.headers.location) {
          res.resume();
          if (redirectsLeft <= 0) {
            reject(new Error('Terlalu banyak pengalihan saat mengunduh pembaruan.'));
            return;
          }
          const nextUrl = new URL(res.headers.location, url).toString();
          downloadFileWithRedirects(nextUrl, destPath, onProgress, redirectsLeft - 1)
            .then(resolve)
            .catch(reject);
          return;
        }

        if (status !== 200) {
          res.resume();
          reject(new Error(`Gagal mengunduh pembaruan (HTTP ${status}).`));
          return;
        }

        const totalBytes = Number.parseInt(res.headers['content-length'] || '0', 10) || 0;
        let receivedBytes = 0;
        const fileStream = fs.createWriteStream(destPath);

        res.on('data', (chunk) => {
          receivedBytes += chunk.length;
          const percent = totalBytes > 0 ? Math.min(100, Math.round((receivedBytes / totalBytes) * 100)) : 0;
          onProgress({ percent, receivedBytes, totalBytes });
        });

        res.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close(() => {
            onProgress({ percent: 100, receivedBytes, totalBytes: totalBytes || receivedBytes });
            resolve(destPath);
          });
        });

        fileStream.on('error', (err) => {
          fs.unlink(destPath, () => {});
          reject(err);
        });
      },
    );

    req.on('error', (err) => {
      reject(err);
    });
  });
}

function registerIpcHandlers() {
  ipcMain.handle('hampns:get-app-info', () => ({
    version: app.getVersion(),
    platform: process.platform,
    isPackaged: app.isPackaged,
    userDataPath: app.getPath('userData'),
  }));

  ipcMain.handle('hampns:save-json-file', async (_event, payload) => {
    const rawName = String(payload?.fileName || 'hampns-backup.json');
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const content = String(payload?.content ?? '');
    const defaultPath = path.join(app.getPath('downloads'), safeName);

    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow ?? undefined, {
      title: 'Simpan Backup JSON HamPNS',
      defaultPath,
      filters: [{ name: 'JSON File', extensions: ['json'] }],
    });

    if (canceled || !filePath) {
      return { ok: false, cancelled: true };
    }

    try {
      await fs.promises.writeFile(filePath, content, 'utf-8');
      return { ok: true, filePath };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal menulis file backup JSON.',
      };
    }
  });

  ipcMain.handle('hampns:save-binary-file', async (_event, payload) => {
    const rawName = String(payload?.fileName || 'hampns-iq.jpg');
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const ext = String(payload?.ext || 'jpg').replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
    const base64Data = String(payload?.base64Data ?? '');
    const defaultDir = app.getPath('pictures') || app.getPath('downloads');
    const defaultPath = path.join(defaultDir, safeName);

    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow ?? undefined, {
      title: 'Simpan Kartu Skor IQ (JPG)',
      defaultPath,
      filters: [{ name: 'JPEG Image', extensions: [ext, 'jpeg'] }],
    });

    if (canceled || !filePath) {
      return { ok: false, cancelled: true };
    }

    try {
      const buffer = Buffer.from(base64Data, 'base64');
      await fs.promises.writeFile(filePath, buffer);
      return { ok: true, filePath };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal menyimpan file gambar.',
      };
    }
  });

  ipcMain.handle('hampns:show-notification', (_event, payload) => {
    if (!Notification.isSupported()) return false;
    const title = String(payload?.title || 'HamPNS');
    const body = String(payload?.body || '');
    const notif = new Notification({
      title,
      body,
      icon: getIconPath(),
    });
    notif.on('click', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
      }
    });
    notif.show();
    return true;
  });

  ipcMain.handle('hampns:download-and-install-update', async (event, payload) => {
    const url = String(payload?.url || '');
    const rawName = String(payload?.fileName || 'HamPNS-Setup.exe');
    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const targetName = safeName.toLowerCase().endsWith('.exe') ? safeName : `${safeName}.exe`;

    if (!isAllowedUpdateUrl(url)) {
      return { ok: false, error: 'URL installer harus berasal dari rilis GitHub hamdanherta/hampns.' };
    }

    const updateDir = path.join(os.tmpdir(), 'HamPNS-Update');
    await fs.promises.mkdir(updateDir, { recursive: true });
    const destPath = path.join(updateDir, targetName);

    try {
      await downloadFileWithRedirects(url, destPath, (progress) => {
        if (!event.sender.isDestroyed()) {
          event.sender.send('hampns:update-progress', progress);
        }
      });

      const stats = await fs.promises.stat(destPath);
      if (stats.size < 1024 * 100) {
        await fs.promises.unlink(destPath).catch(() => {});
        return { ok: false, error: 'File installer yang diunduh tidak lengkap.' };
      }

      const openErr = await shell.openPath(destPath);
      if (openErr) {
        return { ok: false, error: `Installer terunduh, tetapi gagal dijalankan otomatis: ${openErr}` };
      }

      // Tutup aplikasi setelah installer terbuka agar proses pembaruan NSIS tidak terhalang file aktif.
      setTimeout(() => {
        app.quit();
      }, 900);

      return { ok: true, filePath: destPath, fileUrl: pathToFileURL(destPath).toString() };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal mengunduh pembaruan dari GitHub.',
      };
    }
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    registerAppProtocol();
    registerIpcHandlers();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}

