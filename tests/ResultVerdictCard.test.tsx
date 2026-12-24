import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResultVerdictCard } from '../src/components/ResultVerdictCard';

const subtests = [
  { label: 'TWK', val: 100, max: 150, pg: 65, passed: true },
  { label: 'TIU', val: 90, max: 175, pg: 80, passed: true },
  { label: 'TKP', val: 170, max: 225, pg: 166, passed: true },
];

describe('ResultVerdictCard', () => {
  it('menampilkan kartu hijau saat lolos', () => {
    render(<ResultVerdictCard passed total={360} maxTotal={550} modeLabel="Tryout Penuh SKD" subtests={subtests} />);
    expect(screen.getByRole('status', { name: 'Lolos passing grade' })).toHaveClass('verdict-pass');
    expect(screen.getByText('LOLOS PASSING GRADE')).toBeInTheDocument();
  });

  it('menampilkan kartu merah saat belum lolos', () => {
    const failed = subtests.map((s, i) => (i === 1 ? { ...s, val: 50, passed: false } : s));
    render(<ResultVerdictCard passed={false} total={320} maxTotal={550} modeLabel="Mini Tryout SKD" subtests={failed} />);
    expect(screen.getByRole('status', { name: 'Belum lolos passing grade' })).toHaveClass('verdict-fail');
    expect(screen.getByText('BELUM LOLOS')).toBeInTheDocument();
    expect(screen.getAllByText(/✗/)).toHaveLength(1);
  });
});
