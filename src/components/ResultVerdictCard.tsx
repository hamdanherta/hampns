import { useEffect, useState } from 'react';

export interface VerdictSubtest {
  label: string;
  val: number;
  max: number;
  pg: number;
  passed: boolean;
}

interface Props {
  passed: boolean;
  total: number;
  maxTotal: number;
  modeLabel: string;
  participantName?: string;
  subtests: VerdictSubtest[];
}

function useCountUp(target: number, durationMs = 1100): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return value;
}

const SPARKS = [
  { left: '8%', delay: '0s', size: 10 },
  { left: '22%', delay: '0.6s', size: 7 },
  { left: '38%', delay: '0.2s', size: 12 },
  { left: '56%', delay: '0.9s', size: 8 },
  { left: '72%', delay: '0.4s', size: 11 },
  { left: '88%', delay: '0.75s', size: 7 },
];

export function ResultVerdictCard({
  passed,
  total,
  maxTotal,
  modeLabel,
  participantName,
  subtests,
}: Props) {
  const shown = useCountUp(total);
  const tone = passed
    ? 'from-emerald-600 to-green-500 shadow-[0_18px_48px_rgba(5,150,105,0.35)]'
    : 'from-red-700 to-rose-500 shadow-[0_18px_48px_rgba(220,38,38,0.35)]';

  return (
    <section
      role="status"
      aria-live="polite"
      aria-label={passed ? 'Lolos passing grade' : 'Belum lolos passing grade'}
      className={`verdict-card ${passed ? 'verdict-pass' : 'verdict-fail'} relative overflow-hidden rounded-3xl bg-gradient-to-br ${tone} p-5 text-white sm:p-7`}
    >
      {passed && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {SPARKS.map((s, i) => (
            <span
              key={i}
              className="verdict-spark absolute bottom-0 rounded-full bg-white/80"
              style={{ left: s.left, width: s.size, height: s.size, animationDelay: s.delay }}
            />
          ))}
        </div>
      )}
      <div className="verdict-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3" aria-hidden="true" />

      <div className="relative flex items-center gap-4">
        <div className="verdict-icon flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 sm:h-20 sm:w-20">
          <svg viewBox="0 0 48 48" className="h-10 w-10 sm:h-12 sm:w-12" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {passed ? (
              <path className="verdict-draw" pathLength={1} d="M11 25 L21 35 L38 14" />
            ) : (
              <>
                <path className="verdict-draw" pathLength={1} d="M13 13 L35 35" />
                <path className="verdict-draw verdict-draw-2" pathLength={1} d="M35 13 L13 35" />
              </>
            )}
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/80">
            {participantName ? `${modeLabel} · ${participantName}` : modeLabel}
          </p>
          <h1 className="text-2xl font-black leading-tight tracking-tight sm:text-3xl">
            {passed ? 'LOLOS PASSING GRADE' : 'BELUM LOLOS'}
          </h1>
          <p className="mt-0.5 text-sm text-white/90">
            {passed ? 'Semua subtes memenuhi ambang batas. Pertahankan!' : 'Ada subtes di bawah ambang batas. Terus berlatih!'}
          </p>
        </div>
      </div>

      <div className="relative mt-5 flex items-baseline gap-2">
        <span className="font-mono text-5xl font-black tabular-nums sm:text-6xl">{shown}</span>
        <span className="font-mono text-lg font-semibold text-white/80">/ {maxTotal}</span>
      </div>

      <div className="relative mt-4 grid grid-cols-3 gap-2.5">
        {subtests.map((s, i) => (
          <div
            key={s.label}
            className="verdict-chip rounded-2xl bg-white/95 p-2.5 text-center"
            style={{ animationDelay: `${0.35 + i * 0.12}s` }}
          >
            <span className="block text-[11px] font-bold tracking-wider text-slate-500">{s.label}</span>
            <span className={`block font-mono text-lg font-black tabular-nums ${s.passed ? 'text-emerald-700' : 'text-red-700'}`}>
              {s.val}
            </span>
            <span className={`block text-[10px] font-bold ${s.passed ? 'text-emerald-700' : 'text-red-700'}`}>
              {s.passed ? '✓' : '✗'} PG {s.pg}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
