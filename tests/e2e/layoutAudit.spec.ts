import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const WIDTHS = [320, 360, 390, 412, 768, 1024, 1440] as const;
const THEMES = ['light', 'dark'] as const;

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'tests/screenshots');

const ROUTES = [
  { name: 'dashboard', path: '/' },
  { name: 'belajar-list', path: '/belajar' },
  { name: 'belajar-matriks', path: '/belajar/tiu-deret-matriks' },
  { name: 'belajar-figural', path: '/belajar/tiu-figural-matriks' },
  { name: 'materi-matriks', path: '/materi/tiu-deret-matriks' },
  { name: 'tryout-lobby', path: '/tryout' },
  { name: 'riwayat', path: '/riwayat' },
  { name: 'pengaturan', path: '/pengaturan' },
] as const;

test.describe('Audit Tata Letak Anti Keluar Container (Bagian 10.4)', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  // Jalankan pada project desktop-chrome dengan perubahan viewport eksplisit 320..1440 px
  // agar tidak terduplikasi 3x di semua project Playwright.
  test('tidak ada scroll horizontal dan elemen keluar viewport pada 320-1440px (terang & malam)', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chrome', 'Audit multi-viewport dijalankan sekali pada project utama.');
    test.setTimeout(180_000);

    for (const theme of THEMES) {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: width < 768 ? 700 : 900 });

        for (const route of ROUTES) {
          await page.goto(route.path);
          await page.evaluate((t) => {
            window.localStorage.setItem('hampns-theme', t);
            document.documentElement.classList.toggle('dark', t === 'dark');
          }, theme);
          await page.waitForTimeout(80);

          const overflowCheck = await page.evaluate(() => {
            const docW = document.documentElement.scrollWidth;
            const winW = window.innerWidth;
            return { docW, winW, hasHorizontalScroll: docW > winW + 1 };
          });

          expect(
            overflowCheck.hasHorizontalScroll,
            `Overflow horizontal terdeteksi di ${route.name} (${width}px, ${theme}): scrollWidth=${overflowCheck.docW} > innerWidth=${overflowCheck.winW}`,
          ).toBe(false);

          // Simpan screenshot representatif untuk lebar kunci (320, 390, 768, 1440) pada kedua tema.
          if (width === 320 || width === 390 || width === 768 || width === 1440) {
            await page.screenshot({
              path: path.join(SCREENSHOT_DIR, `${route.name}_${width}px_${theme}.png`),
              fullPage: false,
            });
          }
        }
      }
    }

    // Uji state aktif Tryout CAT (panel navigasi terbuka & dialog konfirmasi) pada 320px & 1440px (light & dark).
    for (const theme of THEMES) {
      for (const width of [320, 1440]) {
        await page.setViewportSize({ width, height: width === 320 ? 640 : 900 });
        await page.goto('/tryout');
        await page.evaluate((t) => {
          window.localStorage.setItem('hampns-theme', t);
          document.documentElement.classList.toggle('dark', t === 'dark');
        }, theme);

        // Batalkan sesi sebelumnya jika ada lalu mulai mini tryout
        const cancelBtn = page.getByRole('button', { name: /batalkan/i });
        if (await cancelBtn.isVisible().catch(() => false)) {
          await cancelBtn.click();
        }
        await page.getByRole('button', { name: /mulai mini tryout/i }).click();
        await expect(page.getByTestId('exam-timer')).toBeVisible();

        const examOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        );
        expect(examOverflow, `Overflow di layar Tryout aktif (${width}px, ${theme})`).toBe(false);

        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `tryout-aktif_${width}px_${theme}.png`),
          fullPage: false,
        });

        // Di mobile 320px, cek drawer panel nomor soal tidak melebihi viewport dan tombol tutup terlihat.
        if (width === 320) {
          await page.getByRole('button', { name: /buka panel nomor soal/i }).click();
          const closeDrawerBtn = page.getByRole('button', { name: /tutup panel nomor soal/i });
          await expect(closeDrawerBtn).toBeVisible();
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, `tryout-drawer_${width}px_${theme}.png`),
            fullPage: false,
          });
          await closeDrawerBtn.click();
        }

        // Cek dialog konfirmasi selesai tidak melebihi viewport.
        await page.getByRole('button', { name: /^selesai$/i }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const dialogRect = await page.getByRole('dialog').locator('> div').boundingBox();
        expect(dialogRect).not.toBeNull();
        expect(dialogRect!.height).toBeLessThanOrEqual(width === 320 ? 640 : 900);
        await page.getByRole('button', { name: /periksa lagi/i }).click();
      }
    }
  });
});

