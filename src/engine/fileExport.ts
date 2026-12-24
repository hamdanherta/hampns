export interface FileExportResult {
  ok: boolean;
  cancelled?: boolean;
  location?: string;
  method: 'electron' | 'android' | 'web' | 'clipboard';
  error?: string;
}

interface AndroidBridge {
  saveFileToDownloads?: (fileName: string, content: string, mimeType: string) => string;
}

interface DesktopBridge {
  saveJsonFile?: (
    fileName: string,
    content: string,
  ) => Promise<{ ok: boolean; cancelled?: boolean; filePath?: string; error?: string }>;
}

/**
 * Mengekspor file JSON secara andal di 3 platform:
 * 1. Windows Desktop (Electron): dialog Save As native via IPC.
 * 2. Android APK (Capacitor WebView): native MediaStore.Downloads via HamPNSAndroid bridge.
 * 3. Browser Web: Blob anchor download + fallback Web Share / Clipboard.
 */
export async function exportJsonFile(fileName: string, content: string): Promise<FileExportResult> {
  const win = window as unknown as {
    hampnsDesktop?: DesktopBridge;
    HamPNSAndroid?: AndroidBridge;
  };

  // 1. Windows Desktop (Electron)
  if (win.hampnsDesktop?.saveJsonFile) {
    try {
      const res = await win.hampnsDesktop.saveJsonFile(fileName, content);
      if (res.cancelled) {
        return { ok: false, cancelled: true, method: 'electron' };
      }
      if (res.ok) {
        return { ok: true, location: res.filePath ?? fileName, method: 'electron' };
      }
      return { ok: false, error: res.error ?? 'Gagal menyimpan file di Windows.', method: 'electron' };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal membuka dialog simpan.',
        method: 'electron',
      };
    }
  }

  // 2. Android Native Bridge (Capacitor APK)
  if (win.HamPNSAndroid?.saveFileToDownloads) {
    try {
      const raw = win.HamPNSAndroid.saveFileToDownloads(fileName, content, 'application/json');
      const parsed = JSON.parse(raw) as { ok?: boolean; location?: string; error?: string };
      if (parsed.ok) {
        return {
          ok: true,
          location: parsed.location ?? `Download/${fileName}`,
          method: 'android',
        };
      }
      return {
        ok: false,
        error: parsed.error ?? 'Gagal menyimpan ke folder Download Android.',
        method: 'android',
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal mengakses penyimpanan Android.',
        method: 'android',
      };
    }
  }

  // 3. Web Browser (Blob Download)
  try {
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { ok: true, location: fileName, method: 'web' };
  } catch {
    // Fallback terakhir: salin ke clipboard agar data tetap bisa diamankan.
    try {
      await navigator.clipboard.writeText(content);
      return {
        ok: true,
        location: 'Clipboard',
        method: 'clipboard',
      };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal mengekspor file JSON.',
        method: 'web',
      };
    }
  }
}
