import type { TableHighlight } from '../types';

interface MatrixTableProps {
  table: (string | number)[][];
  highlight?: TableHighlight;
  showHighlight?: boolean;
}

/**
 * Menampilkan tabel/matriks deret angka (3x3, 3x4, dst.) dengan wrapper scroll internal
 * agar tetap muat rapi di lebar layar 320 px tanpa overflow halaman.
 */
export function MatrixTable({ table, highlight, showHighlight = false }: MatrixTableProps) {
  if (!table || table.length === 0) return null;

  const isCellHighlighted = (r: number, c: number): boolean => {
    if (!showHighlight || !highlight) return false;
    if (highlight.cells?.some(([hr, hc]) => hr === r && hc === c)) return true;
    const rowMatch = highlight.rows?.includes(r) ?? false;
    const colMatch = highlight.cols?.includes(c) ?? false;
    if (highlight.rows && highlight.cols) return rowMatch && colMatch;
    return rowMatch || colMatch;
  };

  return (
    <div className="my-3 w-full max-w-full overflow-x-auto rounded-xl border border-border bg-elevated/50 p-2">
      <table className="w-full min-w-0 border-collapse text-center font-mono text-xs sm:text-sm">
        <tbody>
          {table.map((row, rIdx) => {
            const isHeader = rIdx === 0;
            return (
              <tr key={rIdx} className={isHeader ? 'bg-elevated' : ''}>
                {row.map((cell, cIdx) => {
                  const text = String(cell);
                  const isMissing = text.trim() === '?' || text.trim().toUpperCase() === 'X';
                  const highlighted = isCellHighlighted(rIdx, cIdx);
                  const CellTag = isHeader ? 'th' : 'td';

                  return (
                    <CellTag
                      key={cIdx}
                      className={`border border-border px-1.5 py-2 tabular-nums transition-colors sm:px-3 sm:py-2.5 ${
                        isHeader ? 'font-sans text-[11px] font-bold text-muted sm:text-xs' : 'font-semibold text-ink'
                      } ${
                        isMissing
                          ? 'bg-accent-soft font-bold text-accent ring-1 ring-inset ring-accent'
                          : highlighted
                            ? 'bg-ok-soft text-ok'
                            : ''
                      }`}
                    >
                      {text}
                    </CellTag>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

