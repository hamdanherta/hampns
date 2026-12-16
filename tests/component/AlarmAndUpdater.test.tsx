import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AlarmModal } from '../../src/components/AlarmModal';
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
        tag_name: 'v1.3.0',
        name: 'HamPNS v1.3.0',
        body: 'Update soal terbaru.',
        html_url: 'https://github.com/hamdanherta/hampns/releases/tag/v1.3.0',
        assets: [
          {
            name: 'HamPNS-v1.3.0.apk',
            browser_download_url:
              'https://github.com/hamdanherta/hampns/releases/download/v1.3.0/HamPNS-v1.3.0.apk',
            size: 6_291_456,
          },
        ],
      }),
    })) as unknown as typeof fetch;

    render(<UpdateCheckerSection fetcher={mockFetch} />);

    await user.click(screen.getByRole('button', { name: /cek update sekarang/i }));
    expect(
      await screen.findByRole('button', { name: /download & install apk v1\.3\.0/i }),
    ).toBeInTheDocument();
  });
});

