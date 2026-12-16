import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CustomQuestionForm } from '../../src/components/CustomQuestionForm';

describe('CustomQuestionForm', () => {
  it('menolak submit jika field wajib kosong', async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    render(<CustomQuestionForm onSaved={onSaved} />);

    await user.click(screen.getByRole('button', { name: /simpan soal kustom/i }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('memvalidasi soal TKP wajib memiliki 5 bobot lengkap 1 sampai 5', async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    render(<CustomQuestionForm onSaved={onSaved} />);

    await user.selectOptions(screen.getByLabelText(/^subtes$/i), 'TKP');
    await user.type(screen.getByLabelText(/teks soal/i), 'Contoh kasus pelayanan publik.');
    await user.type(screen.getByLabelText('A'), 'Opsi A');
    await user.type(screen.getByLabelText('B'), 'Opsi B');
    await user.type(screen.getByLabelText('C'), 'Opsi C');
    await user.type(screen.getByLabelText('D'), 'Opsi D');
    await user.type(screen.getByLabelText('E'), 'Opsi E');
    await user.type(screen.getByLabelText(/pembahasan/i), 'Pembahasan lengkap.');

    // Buat bobot duplikat (ubah opsi B dari 4 menjadi 5) -> harus ditolak.
    const weightB = screen.getAllByLabelText(/bobot/i)[1]!;
    await user.clear(weightB);
    await user.type(weightB, '5');

    await user.click(screen.getByRole('button', { name: /simpan soal kustom/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/bobot lengkap 1, 2, 3, 4, dan 5/i);
    expect(onSaved).not.toHaveBeenCalled();

    // Perbaiki bobot B ke 4 -> harus lolos dan memanggil onSaved.
    await user.clear(weightB);
    await user.type(weightB, '4');
    await user.click(screen.getByRole('button', { name: /simpan soal kustom/i }));
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(onSaved.mock.calls[0]![0].subtest).toBe('TKP');
  });
});

