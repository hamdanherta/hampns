import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FinishConfirmDialog } from '../../src/components/FinishConfirmDialog';
import { NavPanel } from '../../src/components/NavPanel';
import { TWK_BANK } from '../../src/data';

describe('Komponen Tryout CAT (NavPanel & FinishConfirmDialog)', () => {
  it('NavPanel menampilkan status terjawab/ragu/kosong/aktif dan memindahkan nomor saat diklik', async () => {
    const user = userEvent.setup();
    const qs = TWK_BANK.slice(0, 4);
    const onSelectIndex = vi.fn();

    render(
      <NavPanel
        questions={qs}
        answers={{ [qs[0]!.id]: 'A', [qs[1]!.id]: null, [qs[2]!.id]: 'B', [qs[3]!.id]: null }}
        flagged={[qs[2]!.id]}
        currentIndex={1}
        onSelectIndex={onSelectIndex}
      />,
    );

    expect(screen.getByLabelText(/soal nomor 1.*terjawab/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/soal nomor 2.*sedang dibuka/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/soal nomor 3.*ragu-ragu/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/soal nomor 4.*belum dijawab/i)).toBeInTheDocument();

    await user.click(screen.getByLabelText(/soal nomor 3/i));
    expect(onSelectIndex).toHaveBeenCalledWith(2);
  });

  it('FinishConfirmDialog menampilkan jumlah soal kosong yang benar dan tombol aksi berfungsi', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();

    render(
      <FinishConfirmDialog
        isOpen
        totalQuestions={110}
        answeredCount={95}
        flaggedCount={4}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );

    expect(screen.getByText(/15 soal belum dijawab/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /kumpulkan sekarang/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

