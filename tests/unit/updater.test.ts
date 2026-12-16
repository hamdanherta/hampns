import { describe, expect, it, vi } from 'vitest';
import { checkGithubUpdate, compareSemver } from '../../src/engine/updater';

describe('GitHub Update Checker Engine', () => {
  it('membandingkan semver secara akurat (dengan atau tanpa awalan v)', () => {
    expect(compareSemver('1.0.0', '1.0.1')).toBe(-1);
    expect(compareSemver('1.0.0', 'v1.2.0')).toBe(-1);
    expect(compareSemver('1.2.0', 'v1.2.0')).toBe(0);
    expect(compareSemver('2.0.0', '1.9.9')).toBe(1);
  });

  it('mendeteksi rilis terbaru dan URL APK dari GitHub Releases API', async () => {
    const mockFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        tag_name: 'v1.2.0',
        name: 'HamPNS v1.2.0',
        body: 'Tambah soal HOTS dan perbaikan alarm.',
        html_url: 'https://github.com/hamdanherta/hampns/releases/tag/v1.2.0',
        assets: [
          {
            name: 'HamPNS-v1.2.0.apk',
            browser_download_url:
              'https://github.com/hamdanherta/hampns/releases/download/v1.2.0/HamPNS-v1.2.0.apk',
            size: 5_242_880,
          },
          {
            name: 'HamPNS-Setup-v1.2.0.exe',
            browser_download_url:
              'https://github.com/hamdanherta/hampns/releases/download/v1.2.0/HamPNS-Setup-v1.2.0.exe',
            size: 82_000_000,
          },
        ],
      }),
    })) as unknown as typeof fetch;

    const res = await checkGithubUpdate('1.0.0', mockFetch);
    expect(res.status).toBe('update_available');
    expect(res.latestVersion).toBe('1.2.0');
    expect(res.apkDownloadUrl).toContain('HamPNS-v1.2.0.apk');
    expect(res.exeDownloadUrl).toContain('HamPNS-Setup-v1.2.0.exe');
    expect(res.releaseNotes).toContain('soal HOTS');
  });

  it('melaporkan up_to_date jika versi lokal sama dengan rilis terbaru', async () => {
    const mockFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        tag_name: 'v1.0.0',
        html_url: 'https://github.com/hamdanherta/hampns/releases/tag/v1.0.0',
        assets: [],
      }),
    })) as unknown as typeof fetch;

    const res = await checkGithubUpdate('1.0.0', mockFetch);
    expect(res.status).toBe('up_to_date');
  });

  it('menggunakan fallback package.json ketika belum ada GitHub Release (404)', async () => {
    let calls = 0;
    const mockFetch = vi.fn(async () => {
      calls++;
      if (calls === 1) {
        return { ok: false, status: 404 };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ version: '1.0.0' }),
      };
    }) as unknown as typeof fetch;

    const res = await checkGithubUpdate('1.0.0', mockFetch);
    expect(res.status).toBe('up_to_date');
    expect(calls).toBe(2);
  });

  it('menangani gagal jaringan secara aman tanpa crash', async () => {
    const mockFetch = vi.fn(async () => {
      throw new Error('Network error');
    }) as unknown as typeof fetch;

    const res = await checkGithubUpdate('1.0.0', mockFetch);
    expect(res.status).toBe('error');
  });
});

