import { useId } from 'react';
import type { SvgFigureCell, SvgFillKind, SvgPrimitive, SvgSpec } from '../types';

function renderShapePath(prim: SvgPrimitive, patternId: string, clipHalfId: string) {
  const { shape, x, y, size, rotation = 0, fill = 'none', strokeWidth = 4 } = prim;
  const r = size;
  const fillAttr: Record<SvgFillKind, string> = {
    none: 'none',
    solid: 'currentColor',
    striped: `url(#${patternId})`,
    half: 'none',
  };

  let shapeEl: React.ReactNode = null;
  if (shape === 'circle') {
    shapeEl = <circle cx={0} cy={0} r={r} />;
  } else if (shape === 'square') {
    shapeEl = <rect x={-r * 0.85} y={-r * 0.85} width={r * 1.7} height={r * 1.7} rx={3} />;
  } else if (shape === 'triangle') {
    shapeEl = <polygon points={`0,${-r} ${r * 0.9},${r * 0.8} ${-r * 0.9},${r * 0.8}`} />;
  } else if (shape === 'diamond') {
    shapeEl = <polygon points={`0,${-r} ${r * 0.85},0 0,${r} ${-r * 0.85},0`} />;
  } else if (shape === 'pentagon') {
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = ((i * 72 - 90) * Math.PI) / 180;
      return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
    }).join(' ');
    shapeEl = <polygon points={pts} />;
  } else if (shape === 'hexagon') {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = ((i * 60 - 90) * Math.PI) / 180;
      return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
    }).join(' ');
    shapeEl = <polygon points={pts} />;
  } else if (shape === 'arrow') {
    shapeEl = (
      <polygon
        points={`0,${-r} ${r * 0.72},${-r * 0.15} ${r * 0.3},${-r * 0.15} ${r * 0.3},${r * 0.9} ${-r * 0.3},${r * 0.9} ${-r * 0.3},${-r * 0.15} ${-r * 0.72},${-r * 0.15}`}
      />
    );
  } else if (shape === 'cross') {
    const w = r * 0.32;
    shapeEl = (
      <polygon
        points={`${-w},${-r} ${w},${-r} ${w},${-w} ${r},${-w} ${r},${w} ${w},${w} ${w},${r} ${-w},${r} ${-w},${w} ${-r},${w} ${-r},${-w} ${-w},${-w}`}
      />
    );
  } else {
    // star
    const pts = Array.from({ length: 10 }, (_, i) => {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = ((i * 36 - 90) * Math.PI) / 180;
      return `${(Math.cos(a) * rad).toFixed(1)},${(Math.sin(a) * rad).toFixed(1)}`;
    }).join(' ');
    shapeEl = <polygon points={pts} />;
  }

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation})`}>
      {fill === 'half' && (
        <g clipPath={`url(#${clipHalfId})`} fill="currentColor" stroke="none">
          {shapeEl}
        </g>
      )}
      <g
        fill={fillAttr[fill]}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {shapeEl}
      </g>
    </g>
  );
}

interface SvgCellViewProps {
  cell: SvgFigureCell;
  className?: string;
}

export function SvgCellView({ cell, className = '' }: SvgCellViewProps) {
  const uid = useId().replace(/:/g, '');
  const patternId = `stripe-${uid}`;
  const clipHalfId = `half-${uid}`;
  const totalDots = cell.primitives.reduce((acc, p) => acc + (p.dotCount ?? 0), 0);

  return (
    <div
      className={`relative flex aspect-square w-full flex-col items-center justify-center rounded-xl border border-border bg-surface p-1.5 text-ink ${
        cell.missing ? 'border-dashed border-accent bg-accent-soft/60 text-accent' : ''
      } ${className}`}
    >
      {cell.label && (
        <span className="absolute left-1.5 top-1 font-mono text-[10px] font-bold text-muted">
          {cell.label}
        </span>
      )}
      <svg
        viewBox="0 0 100 100"
        className="h-auto w-full max-w-full"
        role="img"
        aria-label={cell.missing ? 'Kotak pertanyaan tanda tanya' : `Figur ${cell.label ?? ''}`.trim()}
      >
        <defs>
          <pattern id={patternId} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeWidth="3" />
          </pattern>
          <clipPath id={clipHalfId}>
            <rect x="-50" y="-50" width="50" height="100" />
          </clipPath>
        </defs>

        {cell.missing ? (
          <text
            x="50"
            y="62"
            textAnchor="middle"
            fill="currentColor"
            fontSize="42"
            fontWeight="700"
            fontFamily="monospace"
          >
            ?
          </text>
        ) : (
          <>
            {cell.primitives.map((prim, idx) => (
              <g key={idx}>{renderShapePath(prim, patternId, clipHalfId)}</g>
            ))}
            {totalDots > 0 &&
              Array.from({ length: totalDots }, (_, idx) => {
                const spacing = 12;
                const startX = 50 - ((totalDots - 1) * spacing) / 2;
                return <circle key={idx} cx={startX + idx * spacing} cy={90} r={3.6} fill="currentColor" />;
              })}
          </>
        )}
      </svg>
    </div>
  );
}

interface SvgFigureProps {
  spec: SvgSpec;
}

export function SvgFigure({ spec }: SvgFigureProps) {
  if (spec.kind === 'matrix') {
    const cols = spec.cols ?? 3;
    return (
      <div className="my-3 w-full max-w-full rounded-xl border border-border bg-elevated/40 p-2.5 sm:p-3">
        {spec.caption && <p className="mb-2 text-xs font-semibold text-muted">{spec.caption}</p>}
        <div
          className="mx-auto grid w-full max-w-[300px] gap-1.5 sm:max-w-[340px] sm:gap-2"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {spec.cells.map((cell, idx) => (
            <SvgCellView key={idx} cell={cell} />
          ))}
        </div>
      </div>
    );
  }

  if (spec.kind === 'analogy') {
    return (
      <div className="my-3 w-full max-w-full rounded-xl border border-border bg-elevated/40 p-2.5 sm:p-3">
        {spec.caption && <p className="mb-2 text-xs font-semibold text-muted">{spec.caption}</p>}
        <div className="mx-auto grid max-w-lg grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] sm:gap-2">
          <SvgCellView cell={spec.cells[0]!} />
          <span className="text-center font-mono text-sm font-bold text-muted">:</span>
          <SvgCellView cell={spec.cells[1]!} />
          <span className="col-span-3 text-center font-mono text-xs font-bold text-accent sm:col-span-1 sm:text-sm">
            =
          </span>
          <SvgCellView cell={spec.cells[2]!} />
          <span className="text-center font-mono text-sm font-bold text-muted">:</span>
          <SvgCellView cell={spec.cells[3]!} />
        </div>
      </div>
    );
  }

  // Serial / Ketidaksamaan (4 atau 5 kotak)
  const gridColsClass = spec.cells.length >= 5 ? 'grid-cols-5' : 'grid-cols-4';
  return (
    <div className="my-3 w-full max-w-full rounded-xl border border-border bg-elevated/40 p-2.5 sm:p-3">
      {spec.caption && <p className="mb-2 text-xs font-semibold text-muted">{spec.caption}</p>}
      <div className={`mx-auto grid max-w-lg ${gridColsClass} gap-1.5 sm:gap-2.5`}>
        {spec.cells.map((cell, idx) => (
          <SvgCellView key={idx} cell={cell} />
        ))}
      </div>
    </div>
  );
}

