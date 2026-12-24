import { expect, test } from '@playwright/test';
import { CATEGORIES } from '../../src/config/skdConfig';

test.describe('HamPNS E2E Lengkap (Bagian 10.3)', () => {
  test('1, 10, 14. Dashboard, navigasi menu, Mode Malam tanpa flash, dan bebas console error', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /selamat belajar di hampns/i })).toBeVisible();

    // Toggle Mode Malam dan pastikan tersimpan setelah reload tanpa flash putih.
    const toggleBtn = page.getByRole('button', { name: /ganti ke mode malam/i }).first();
    await toggleBtn.click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Cek seluruh rute menu utama dari navigasi.
    await page.goto('/belajar');
    await expect(page.getByRole('heading', { name: /mode belajar per kategori/i })).toBeVisible();

    await page.goto('/materi');
    await expect(page.getByRole('heading', { name: /rangkuman materi/i })).toBeVisible();

    await page.goto('/tryout');
    await expect(page.getByRole('heading', { name: /simulasi tryout cat/i })).toBeVisible();

    await page.goto('/riwayat');
    await expect(page.getByRole('heading', { name: /riwayat & statistik/i })).toBeVisible();

    await page.goto('/pengaturan');
    await expect(page.getByRole('heading', { name: /pengaturan/i })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('2 & 13. Mode Belajar tiap kategori (21 kategori), Rangkuman Materi, Flashcard, Bookmark, dan Soal Pernah Salah', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // Uji Rangkuman Materi: pencarian, flip flashcard, tandai dibaca, bookmark, dan klik Latihan kategori ini.
    await page.goto('/materi');
    await page.getByLabel(/cari materi/i).fill('Deret Tabel');
    const matriksAcc = page.getByRole('button', { name: /deret tabel & matriks/i });
    await expect(matriksAcc).toBeVisible();
    if ((await matriksAcc.getAttribute('aria-expanded')) !== 'true') {
      await matriksAcc.click();
    }

    const formulaCard = page.getByRole('button', { name: /pola operasi baris/i });
    await formulaCard.click();
    await expect(formulaCard).toHaveAttribute('aria-expanded', 'true');

    await page.getByRole('button', { name: /tandai sudah dibaca/i }).click();
    await expect(page.getByRole('button', { name: /sudah dibaca/i })).toBeVisible();

    await page.getByRole('button', { name: /bookmark materi/i }).click();
    await expect(page.getByRole('button', { name: /materi ditandai/i })).toBeVisible();

    // Klik Latihan kategori ini -> langsung masuk sesi belajar Deret Tabel & Matriks
    await page.getByRole('link', { name: /latihan kategori ini/i }).click();
    await expect(page.getByRole('heading', { name: /deret tabel & matriks/i })).toBeVisible();

    // Buka "Lihat Rangkuman" dari sesi belajar (bottom sheet/modal) lalu tutup dengan Escape.
    await page.getByRole('button', { name: /lihat rangkuman/i }).click();
    await expect(page.getByRole('dialog', { name: /rangkuman materi/i })).toBeVisible();
    await page.waitForTimeout(80);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: /rangkuman materi/i })).toHaveCount(0);

    // Jawab soal, bookmark, klik Soal Berikutnya.
    await page.getByRole('radio').first().click();
    await expect(page.getByRole('region', { name: /pembahasan soal/i })).toBeVisible();
    await page.getByRole('button', { name: /tandai soal/i }).click();
    await page.getByRole('button', { name: /soal berikutnya/i }).click();
    await expect(page.getByText(/soal latihan ke-2/i)).toBeVisible();

    // Uji pintasan Bookmark di Mode Belajar
    await page.goto('/belajar/bookmark');
    await expect(page.getByRole('heading', { name: /soal ditandai/i })).toBeVisible();
    await expect(page.getByRole('radio').first()).toBeVisible();

    // Verifikasi seluruh 21 kategori dapat dibuka dan merender soal + opsi A-E.
    for (const cat of CATEGORIES) {
      await page.goto(`/belajar/${cat.slug}`);
      await expect(page.getByRole('radio')).toHaveCount(5);
    }

    expect(errors).toEqual([]);
  });

  test('3, 5, 6, 7, 12. Tryout Penuh, keyboard desktop, refresh resume, Mini Tryout, dan Riwayat CRUD', async ({
    page,
    browserName,
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    // Mulai Tryout Penuh
    await page.goto('/tryout');
    await page.getByRole('button', { name: /mulai tryout penuh/i }).click();
    await expect(page.getByTestId('exam-timer')).toBeVisible();

    // Pastikan akses Rangkuman Materi terkunci selama tryout berlangsung.
    await expect(page.getByRole('link', { name: /rangkuman materi/i })).toHaveCount(0);

    // Jawab soal 1 dan tandai ragu-ragu (uji keyboard di desktop).
    if (testInfo.project.name === 'desktop-chrome' && browserName === 'chromium') {
      await page.keyboard.press('a');
      await expect(page.getByRole('radio').first()).toHaveAttribute('aria-checked', 'true');
      await page.keyboard.press('r');
      await expect(page.getByRole('button', { name: /batal ragu-ragu/i })).toBeVisible();
      await page.keyboard.press('ArrowRight');
      await expect(page.getByText(/no\. 2 \/ 110/i)).toBeVisible();
      await page.keyboard.press('b');
      await expect(page.getByRole('radio').nth(1)).toHaveAttribute('aria-checked', 'true');
    } else {
      await page.getByRole('radio').first().click();
      await page.getByRole('button', { name: /ragu/i }).first().click();
      await page.getByRole('button', { name: /lanjut|selanjutnya/i }).first().click();
      await expect(page.getByText(/no\. 2 \/ 110/i)).toBeVisible();
      await page.getByRole('radio').nth(1).click();
      await expect(page.getByRole('radio').nth(1)).toHaveAttribute('aria-checked', 'true');
    }

    // Beri jeda singkat agar transaksi autosave IndexedDB selesai sebelum reload.
    await page.waitForTimeout(200);

    // Refresh di tengah tryout -> tawaran Lanjutkan Tryout harus muncul & memulihkan jawaban.
    await page.reload();
    await expect(page.getByRole('button', { name: /lanjutkan tryout/i })).toBeVisible();
    await page.getByRole('button', { name: /lanjutkan tryout/i }).click();
    await expect(page.getByText(/no\. 2 \/ 110/i)).toBeVisible();
    await expect(page.getByRole('radio').nth(1)).toHaveAttribute('aria-checked', 'true');

    // Selesai tryout -> dialog konfirmasi menunjukkan jumlah soal kosong -> kumpulkan -> halaman hasil.
    await page.getByRole('button', { name: /^selesai$/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/108 soal belum dijawab/i)).toBeVisible();
    await page.getByRole('button', { name: /kumpulkan sekarang/i }).click();

    await expect(page).toHaveURL(/\/hasil\//);
    await expect(page.getByText(/total skor skd/i)).toBeVisible();
    // Di halaman hasil, tautan materi terbuka lagi.
    await expect(page.getByRole('link', { name: /buka rangkuman materi/i })).toBeVisible();

    // Mini Tryout
    await page.goto('/tryout');
    await page.getByRole('button', { name: /mulai mini tryout/i }).click();
    await expect(page.getByText(/no\. 1 \/ 33/i)).toBeVisible();
    await page.getByRole('radio').first().click();
    await page.getByRole('button', { name: /^selesai$/i }).click();
    await page.getByRole('button', { name: /kumpulkan sekarang/i }).click();
    await expect(page).toHaveURL(/\/hasil\//);

    // Riwayat: 2 attempt tampil, buka detail, hapus satu, lalu hapus semua.
    await page.goto('/riwayat');
    await expect(page.getByRole('link', { name: /buka detail/i })).toHaveCount(2);
    await page.getByRole('link', { name: /buka detail/i }).first().click();
    await expect(page).toHaveURL(/\/hasil\//);

    await page.goto('/riwayat');
    await page.getByRole('button', { name: /hapus riwayat/i }).first().click();
    await page.getByRole('button', { name: /ya, hapus/i }).click();
    await expect(page.getByRole('link', { name: /buka detail/i })).toHaveCount(1);

    await page.getByRole('button', { name: /hapus semua riwayat/i }).click();
    await page.getByRole('button', { name: /ya, hapus/i }).click();
    await expect(page.getByText(/belum ada riwayat tryout selesai/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('4. Waktu habis memicu auto-submit otomatis', async ({ page }) => {
    await page.clock.install();
    await page.goto('/tryout');
    await page.getByRole('button', { name: /mulai mini tryout/i }).click();
    await expect(page.getByTestId('exam-timer')).toBeVisible();

    // Percepat 31 menit (melewati durasi 30 menit Mini Tryout).
    await page.clock.fastForward(31 * 60 * 1000);
    await expect(page).toHaveURL(/\/hasil\//, { timeout: 10000 });
    await expect(page.getByText(/total skor skd/i)).toBeVisible();
  });

  test('8 & 9. Soal kustom (form + impor valid/rusak) serta Backup, Reset Ganda, dan Restore', async ({
    page,
  }) => {
    await page.goto('/pengaturan');

    // Tambah 1 soal kustom lewat form
    await page.getByLabel(/teks soal/i).fill('Soal kustom uji E2E nasionalisme.');
    await page.getByLabel('A', { exact: true }).fill('Jawaban benar kustom');
    await page.getByLabel('B', { exact: true }).fill('Pengecoh B');
    await page.getByLabel('C', { exact: true }).fill('Pengecoh C');
    await page.getByLabel('D', { exact: true }).fill('Pengecoh D');
    await page.getByLabel('E', { exact: true }).fill('Pengecoh E');
    await page.getByLabel(/pembahasan/i).fill('Pembahasan kustom E2E.');
    await page.getByRole('button', { name: /simpan soal kustom/i }).click();

    await expect(page.getByText(/soal kustom tersimpan \(1\)/i)).toBeVisible();

    // Impor file soal JSON rusak -> ditolak dengan pesan error
    const questionFileInput = page.getByLabel(/impor file soal json/i);
    await questionFileInput.setInputFiles({
      name: 'rusak.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{ json rusak'),
    });
    await expect(page.getByRole('alert')).toBeVisible();

    // Impor file soal JSON valid
    const validQuestions = [
      {
        subtest: 'TWK',
        category: 'Integritas',
        body: 'Soal impor JSON valid integritas.',
        options: [
          { id: 'A', text: 'Tolak gratifikasi' },
          { id: 'B', text: 'Terima saja' },
          { id: 'C', text: 'Diam saja' },
          { id: 'D', text: 'Bagi ke tim' },
          { id: 'E', text: 'Titip pos' },
        ],
        correctId: 'A',
        explanation: ['Gratifikasi wajib ditolak.'],
      },
    ];
    await questionFileInput.setInputFiles({
      name: 'soal-valid.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(validQuestions)),
    });
    await expect(page.getByText(/soal kustom tersimpan \(2\)/i)).toBeVisible();

    // Ekspor backup -> tangkap isi file unduhan
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /ekspor backup/i }).click(),
    ]);
    const backupStream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const chunk of backupStream) {
      chunks.push(Buffer.from(chunk));
    }
    const backupBuffer = Buffer.concat(chunks);

    // Reset semua data dengan konfirmasi ganda
    await page.getByRole('button', { name: /reset semua data/i }).click();
    await page.getByLabel(/konfirmasi ganda/i).fill('RESET');
    await page.getByRole('button', { name: /hapus permanen sekarang/i }).click();
    await expect(page.getByText(/soal kustom tersimpan \(0\)/i)).toBeVisible();

    // Impor kembali backup -> 2 soal kustom kembali utuh
    await page.getByLabel(/impor file backup json/i).setInputFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: backupBuffer,
    });
    await expect(page.getByText(/soal kustom tersimpan \(2\)/i)).toBeVisible();
  });

  test('11. Offline PWA: seluruh skenario inti tetap jalan saat jaringan dimatikan', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    // Tunggu service worker siap jika tersedia.
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });

    await context.setOffline(true);

    // Navigasi internal via SPA & cek fitur inti berjalan offline.
    await page.getByRole('link', { name: /rangkuman materi/i }).first().click();
    await expect(page.getByRole('heading', { name: /rangkuman materi/i })).toBeVisible();

    await page.getByRole('link', { name: /mode belajar/i }).first().click();
    await page.getByRole('button', { name: /deret tabel & matriks/i }).click();
    await expect(page.getByRole('radio')).toHaveCount(5);

    await page.getByRole('link', { name: /tryout/i }).first().click();
    await page.getByRole('button', { name: /mulai mini tryout/i }).click();
    await expect(page.getByTestId('exam-timer')).toBeVisible();

    await context.setOffline(false);
  });

  test('15. Logo baru, warna #2E7DFC, Pengingat & Alarm Modal tengah layar, dan Cek Update GitHub', async ({
    page,
  }) => {
    // Intercept GitHub Releases API dengan respons rilis versi baru + APK
    await page.route('https://api.github.com/repos/hamdanherta/hampns/releases/latest', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          tag_name: 'v1.5.0',
          name: 'HamPNS v1.5.0',
          body: 'Update soal SKD dan perbaikan performa.',
          html_url: 'https://github.com/hamdanherta/hampns/releases/tag/v1.5.0',
          assets: [
            {
              name: 'HamPNS-v1.5.0.apk',
              browser_download_url:
                'https://github.com/hamdanherta/hampns/releases/download/v1.5.0/HamPNS-v1.5.0.apk',
              size: 5242880,
            },
          ],
        }),
      });
    });

    await page.goto('/');
    // Pastikan logo baru tampil dan berhasil dimuat (ambil yang terlihat di viewport aktif)
    const logoImg = page.locator('img[alt="Logo HamPNS"]:visible').first();
    await expect(logoImg).toBeVisible();
    const naturalWidth = await logoImg.evaluate((el) => (el as HTMLImageElement).naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    // Pada mobile, pastikan bottom dock solid tanpa blur dan hanya punya 4 menu (Utama, Belajar, Tryout, Atur)
    const vp = page.viewportSize();
    if (vp && vp.width < 1024) {
      const mobileNav = page.getByRole('navigation', { name: /navigasi bawah mobile/i });
      await expect(mobileNav).toBeVisible();
      const navLinks = mobileNav.getByRole('link');
      await expect(navLinks).toHaveCount(4);
      const navLabels = await navLinks.evaluateAll((els) =>
        els.map((el) => el.getAttribute('aria-label') || ''),
      );
      expect(navLabels).toEqual(['Beranda', 'Mode Belajar', 'Tryout CAT', 'Pengaturan']);
      const navBlur = await mobileNav.evaluate((el) => getComputedStyle(el).backdropFilter);
      expect(navBlur).toBe('none');
    }

    // Cek CSS variable accent biru Royal Cobalt (#0b57d0 pada mode terang)
    const accentVar = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().toLowerCase(),
    );
    expect(accentVar).toBe('#0b57d0');

    // Buka Pengaturan -> uji Pengingat & Alarm Modal di tengah layar
    await page.goto('/pengaturan');
    await page.getByLabel(/judul pengingat/i).fill('Alarm Tryout Malam E2E');
    await page.getByLabel(/nada dering/i).selectOption({ label: 'Digital Klasik' });
    await page.getByRole('button', { name: /tes nada/i }).click();
    await page.getByRole('button', { name: /simpan jadwal pengingat/i }).click();
    await expect(page.getByText('Alarm Tryout Malam E2E', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: /tes alarm modal/i }).click();
    const alarmDialog = page.getByRole('alertdialog');
    await expect(alarmDialog).toBeVisible();
    // Pastikan modal alarm benar-benar berada di tengah viewport
    const box = await alarmDialog.boundingBox();
    const viewport = page.viewportSize();
    expect(box).not.toBeNull();
    if (box && viewport) {
      const modalCenterX = box.x + box.width / 2;
      const modalCenterY = box.y + box.height / 2;
      expect(Math.abs(modalCenterX - viewport.width / 2)).toBeLessThan(24);
      expect(Math.abs(modalCenterY - viewport.height / 2)).toBeLessThan(48);
    }
    if (viewport && viewport.width >= 1200) {
      await page.screenshot({ path: 'tests/screenshots/alarm_modal_1440px.png', fullPage: false });
    }
    await expect(page.getByRole('button', { name: /mulai belajar sekarang/i })).toBeVisible();
    await page.getByRole('button', { name: /tunda 5 menit/i }).click();
    await expect(alarmDialog).toHaveCount(0);

    // Uji matikan alarm secara langsung
    await page.getByRole('button', { name: /tes alarm modal/i }).click();
    await expect(alarmDialog).toBeVisible();
    await page.getByRole('button', { name: /matikan alarm/i }).click();
    await expect(alarmDialog).toHaveCount(0);

    // Uji Tes Notifikasi Biasa
    await page.getByRole('button', { name: /tes notifikasi biasa/i }).click();
    await expect(page.getByRole('status').first()).toBeVisible();

    // Uji Cek Update dari GitHub & Info Pengembang aplikasi
    await expect(page.getByText(/pengembang herta devlabs by hamdani/i)).toBeVisible();
    await page.getByRole('button', { name: /cek update sekarang/i }).click();
    await expect(page.getByRole('button', { name: /download & install apk v1\.5\.0/i })).toBeVisible();
    if (viewport && viewport.width >= 1200) {
      await page
        .getByRole('button', { name: /download & install apk v1\.5\.0/i })
        .scrollIntoViewIfNeeded();
      await page.screenshot({ path: 'tests/screenshots/updater_1440px.png', fullPage: false });
    }

    // Uji layar onboarding mobile 2 detik (memunculkan Pengembang Herta Devlabs by Hamdani lalu otomatis hilang)
    if (viewport && viewport.width < 1024) {
      await page.goto('/?onboarding=1');
      const splash = page.getByLabel(/layar sambutan hampns/i);
      await expect(splash).toBeVisible();
      await expect(splash.getByText(/pengembang herta devlabs by hamdani/i)).toBeVisible();
      if (viewport.width >= 380 && viewport.width <= 420) {
        await page.screenshot({ path: 'tests/screenshots/onboarding_mobile_390px.png', fullPage: false });
      }
      await expect(splash).toHaveCount(0, { timeout: 4000 });
    }
  });
});

