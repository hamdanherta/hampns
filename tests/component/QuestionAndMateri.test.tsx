import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { MatrixTable } from '../../src/components/MatrixTable';
import { QuestionCard } from '../../src/components/QuestionCard';
import { SvgFigure } from '../../src/components/SvgFigure';
import { generateDeretMatriks, generateFiguralMatriks } from '../../src/generators';
import { MateriPage } from '../../src/pages/MateriPage';

describe('Komponen Soal, Matriks, Figural SVG, dan Halaman Materi', () => {
  it('QuestionCard: pilih jawaban, ganti jawaban, dan tampilkan pembahasan', async () => {
    const user = userEvent.setup();
    const q = generateDeretMatriks('comp-test-1');
    const onSelect = vi.fn();

    const { rerender } = render(
      <MemoryRouter>
        <QuestionCard
          question={q}
          questionNumber={1}
          selectedId={null}
          onSelect={onSelect}
          showExplanation={false}
        />
      </MemoryRouter>,
    );

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(5);
    await user.click(radios[0]!);
    expect(onSelect).toHaveBeenCalledWith('A');

    await user.click(radios[1]!);
    expect(onSelect).toHaveBeenCalledWith('B');

    rerender(
      <MemoryRouter>
        <QuestionCard
          question={q}
          questionNumber={1}
          selectedId="B"
          onSelect={onSelect}
          showExplanation
          allowMateriLink
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('region', { name: /pembahasan soal/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /materi terkait/i })).toHaveAttribute(
      'href',
      '/materi/tiu-deret-matriks',
    );
  });

  it('MatrixTable dan SvgFigure merender berbagai ukuran data dengan benar', () => {
    render(
      <MatrixTable
        table={[
          ['Baris', 'Pola I', 'Pola II', 'Pola III', 'Pola IV'],
          ['Baris 1', 3, 5, 7, 9],
          ['Baris 2', 4, 6, 8, 10],
          ['Hasil', 14, 22, 30, '?'],
        ]}
        highlight={{ cols: [4], rows: [1, 2, 3], cells: [[3, 4]] }}
        showHighlight
      />,
    );
    expect(screen.getByText('Pola IV')).toBeInTheDocument();
    expect(screen.getByText('?')).toBeInTheDocument();

    const figQ = generateFiguralMatriks('svg-test-1');
    const { container } = render(<SvgFigure spec={figQ.svg!} />);
    expect(container.querySelectorAll('svg')).toHaveLength(9);
  });

  it('MateriPage: accordion buka-tutup, flip kartu rumus cepat, tandai dibaca, bookmark, dan tautan latihan', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/materi/tiu-deret-matriks']}>
        <MateriPage />
      </MemoryRouter>,
    );

    // Cari materi "Deret Tabel & Matriks"
    const searchInput = screen.getByLabelText(/cari materi/i);
    await user.type(searchInput, 'Deret Tabel');

    const headerBtn = screen.getByRole('button', { name: /deret tabel & matriks/i });
    expect(headerBtn).toBeInTheDocument();
    if (headerBtn.getAttribute('aria-expanded') === 'false') {
      await user.click(headerBtn);
    }

    // Flip kartu rumus cepat
    const formulaBtn = screen.getByRole('button', { name: /pola operasi baris/i });
    expect(formulaBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(formulaBtn);
    expect(formulaBtn).toHaveAttribute('aria-expanded', 'true');

    // Tandai sudah dibaca & bookmark
    const readBtn = screen.getByRole('button', { name: /tandai sudah dibaca/i });
    await user.click(readBtn);
    await waitFor(() => {
      expect(readBtn).toHaveAttribute('aria-pressed', 'true');
    });

    const bmBtn = screen.getByRole('button', { name: /bookmark materi/i });
    await user.click(bmBtn);
    await waitFor(() => {
      expect(bmBtn).toHaveAttribute('aria-pressed', 'true');
    });

    // Tautan latihan kategori ini
    const practiceLink = screen.getByRole('link', { name: /latihan kategori ini/i });
    expect(practiceLink).toHaveAttribute('href', '/belajar/tiu-deret-matriks');
  });
});
