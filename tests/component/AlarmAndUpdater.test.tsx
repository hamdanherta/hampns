import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AlarmModal } from '../../src/components/AlarmModal';
import { MobileOnboardingSplash } from '../../src/components/MobileOnboardingSplash';
import { ReminderSettingsSection } from '../../src/components/ReminderSettingsSection';
import { UpdateCheckerSection } from '../../src/components/UpdateCheckerSection';
import { useReminderStore } from '../../src/hooks/useReminderStore';

describe('Komponen Alarm Modal, Pengaturan Pengingat, dan Cek Update GitHub', () => {
  beforeEach(() => {
    useReminderStore.getState().dismissActiveAlarm();
  });

  it('AlarmModal muncul di tengah layar saat tes alarm dan bisa ditunda atau dimatikan', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ReminderSettingsSection />
        <AlarmModal />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /tes alarm modal/i }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mulai belajar sekarang/i })).toBeVisible();

    await user.click(screen.getByRole('button', { name: /tunda 5 menit/i }));
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    // Uji tambah jadwal baru
    await user.type(screen.getByLabelText(/judul pengingat/i), 'Belajar Silogisme Sore');
    await user.click(screen.getByRole('button', { name: /simpan jadwal pengingat/i }));
    expect(await screen.findByText('Belajar Silogisme Sore')).toBeInTheDocument();
  });

  it('UpdateCheckerSection menampilkan tombol Download & Install saat ada versi baru di GitHub', async () => {
    const user = userEvent.setup();
    const mockFetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        tag_name: 'v9.0.0',
        name: 'HamPNS v9.0.0',
        body: 'Update soal terbaru.',
        html_url: 'https://github.com/hamdanherta/hampns/releases/tag/v9.0.0',
        assets: [
          {
            name: 'HamPNS-v9.0.0.apk',
            browser_download_url:
              'https://github.com/hamdanherta/hampns/releases/download/v9.0.0/HamPNS-v9.0.0.apk',
            size: 6_291_456,
          },
        ],
      }),
    })) as unknown as typeof fetch;

    render(<UpdateCheckerSection fetcher={mockFetch} />);

    await user.click(screen.getByRole('button', { name: /cek update sekarang/i }));
    expect(
      await screen.findByRole('button', { name: /download & install apk v9\.0\.0/i }),
    ).toBeInTheDocument();
  });

  it('UpdateCheckerSection pada Windows Desktop (.exe) memanggil bridge downloadAndInstallUpdate', async () => {
    const user = userEvent.setup();
    const downloadMock = vi.fn(async () => ({ ok: true, filePath: 'C:\\Temp\\HamPNS-Setup-v1.5.0.exe' }));
    (window as unknown as { hampnsDesktop?: unknown }).hampnsDesktop = {
      isDesktopApp: true,
      platform: 'win32',
      getAppInfo: vi.fn(async () => ({ version: '1.1.0', platform: 'win32', isPackaged: true })),
      showNotification: vi.fn(async () => true),
      downloadAndInstallUpdate: downloadMock,
      onUpdateProgress: () => () => {},
    };

    try {
      const mockFetch = vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          tag_name: 'v1.5.0',
          name: 'HamPNS v1.5.0',
          body: 'Update desktop & mobile.',
          html_url: 'https://github.com/hamdanherta/hampns/releases/tag/v1.5.0',
          assets: [
            {
              name: 'HamPNS-Setup-v1.5.0.exe',
              browser_download_url:
                'https://github.com/hamdanherta/hampns/releases/download/v1.5.0/HamPNS-Setup-v1.5.0.exe',
              size: 83_886_080,
            },
          ],
        }),
      })) as unknown as typeof fetch;

      render(<UpdateCheckerSection fetcher={mockFetch} />);
      expect(screen.getByText(/windows desktop \(\.exe\) offline/i)).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /cek update sekarang/i }));
      const btn = await screen.findByRole('button', { name: /download & install windows v1\.5\.0/i });
      await user.click(btn);

      expect(downloadMock).toHaveBeenCalledWith(
        'https://github.com/hamdanherta/hampns/releases/download/v1.5.0/HamPNS-Setup-v1.5.0.exe',
        'HamPNS-Setup-v1.5.0.exe',
      );
    } finally {
      delete (window as unknown as { hampnsDesktop?: unknown }).hampnsDesktop;
    }
  });

  it('MobileOnboardingSplash tampil pada APK Android selama 2 detik lalu otomatis menghilang', async () => {
    vi.useFakeTimers();
    (window as unknown as { Capacitor?: { isNativePlatform: () => boolean } }).Capacitor = {
      isNativePlatform: () => true,
    };

    try {
      render(<MobileOnboardingSplash durationMs={2000} />);
      expect(screen.getByLabelText(/layar sambutan hampns/i)).toBeInTheDocument();
      expect(screen.getByText(/pengembang herta devlabs by hamdani/i)).toBeInTheDocument();

      await vi.advanceTimersByTimeAsync(1900);
      expect(screen.getByLabelText(/layar sambutan hampns/i)).toBeInTheDocument();

      await vi.advanceTimersByTimeAsync(200);
      expect(screen.queryByLabelText(/layar sambutan hampns/i)).not.toBeInTheDocument();
    } finally {
      delete (window as unknown as { Capacitor?: unknown }).Capacitor;
      vi.useRealTimers();
    }
  });
});

