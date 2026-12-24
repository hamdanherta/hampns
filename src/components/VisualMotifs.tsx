/**
 * Ring progres melingkar SVG yang adaptif terhadap Mode Terang dan Mode Malam.
 */
interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  colorClass?: string;
  label: string;
  sublabel?: string;
}

export function ProgressRing({
  percent,
  size = 64,
  strokeWidth = 6,
  colorClass = 'text-accent',
  label,
  sublabel,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-accent-soft"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${colorClass} transition-all duration-300`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-xs font-bold leading-none text-ink">{label}</span>
        {sublabel && <span className="mt-0.5 text-[9px] font-semibold text-muted">{sublabel}</span>}
      </div>
    </div>
  );
}

/**
 * Ilustrasi vektor khusus HamPNS untuk Hero Beranda:
 * memvisualkan simulasi CAT (matriks angka, target lulus PG, dan timer) secara bersih tanpa teks berlebih.
 */
export function ExamHeroIllustration() {
  return (
    <svg
      viewBox="0 0 280 180"
      className="h-auto w-full max-w-[260px] select-none"
      role="img"
      aria-label="Ilustrasi simulasi CAT SKD, matriks TIU, dan target passing grade"
    >
      {/* Kartu layar CAT utama */}
      <rect
        x="8"
        y="12"
        width="264"
        height="156"
        rx="18"
        className="fill-elevated stroke-border"
        strokeWidth="1.5"
      />
      {/* Bar atas layar CAT */}
      <rect x="20" y="24" width="64" height="14" rx="7" className="fill-accent-soft" />
      <circle cx="30" cy="31" r="3" className="fill-accent" />
      <rect x="38" y="29" width="36" height="4" rx="2" className="fill-accent" />

      {/* Pill timer kanan atas */}
      <rect x="202" y="24" width="56" height="14" rx="7" className="fill-surface stroke-accent" strokeWidth="1.2" />
      <rect x="212" y="29" width="36" height="4" rx="2" className="fill-accent" />

      {/* Grid Matriks 3x3 di sisi kiri */}
      <g transform="translate(20, 48)">
        <rect x="0" y="0" width="112" height="106" rx="12" className="fill-surface stroke-border" strokeWidth="1.2" />
        {[0, 1, 2].map((row) =>
          [0, 1, 2].map((col) => {
            const isTarget = row === 2 && col === 2;
            const isHighlight = row === 2;
            return (
              <g key={`${row}-${col}`} transform={`translate(${10 + col * 32}, ${12 + row * 28})`}>
                <rect
                  width="26"
                  height="22"
                  rx="6"
                  className={
                    isTarget
                      ? 'fill-accent'
                      : isHighlight
                        ? 'fill-ok-soft stroke-ok'
                        : 'fill-elevated stroke-border'
                  }
                  strokeWidth={isTarget ? 0 : 1}
                />
                {isTarget ? (
                  <text
                    x="13"
                    y="15"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="monospace"
                    className="fill-accent-ink"
                  >
                    ?
                  </text>
                ) : (
                  <rect
                    x="6"
                    y="9"
                    width="14"
                    height="4"
                    rx="2"
                    className={isHighlight ? 'fill-ok' : 'fill-muted opacity-50'}
                  />
                )}
              </g>
            );
          }),
        )}
      </g>

      {/* Panel Target 3 Subtes (TWK, TIU, TKP) di sisi kanan */}
      <g transform="translate(144, 48)">
        <rect x="0" y="0" width="114" height="106" rx="12" className="fill-surface stroke-border" strokeWidth="1.2" />
        {/* TWK bar */}
        <text x="12" y="22" fontSize="9" fontWeight="700" className="fill-muted">TWK</text>
        <text x="102" y="22" textAnchor="end" fontSize="9" fontWeight="700" fontFamily="monospace" className="fill-ink">65+</text>
        <rect x="12" y="27" width="90" height="7" rx="3.5" className="fill-elevated" />
        <rect x="12" y="27" width="66" height="7" rx="3.5" className="fill-accent" />

        {/* TIU bar */}
        <text x="12" y="53" fontSize="9" fontWeight="700" className="fill-muted">TIU</text>
        <text x="102" y="53" textAnchor="end" fontSize="9" fontWeight="700" fontFamily="monospace" className="fill-ink">80+</text>
        <rect x="12" y="58" width="90" height="7" rx="3.5" className="fill-elevated" />
        <rect x="12" y="58" width="76" height="7" rx="3.5" className="fill-ok" />

        {/* TKP bar */}
        <text x="12" y="84" fontSize="9" fontWeight="700" className="fill-muted">TKP</text>
        <text x="102" y="84" textAnchor="end" fontSize="9" fontWeight="700" fontFamily="monospace" className="fill-ink">166+</text>
        <rect x="12" y="89" width="90" height="7" rx="3.5" className="fill-elevated" />
        <rect x="12" y="89" width="82" height="7" rx="3.5" className="fill-warn" />
      </g>
    </svg>
  );
}

/**
 * Ilustrasi mini grafik kosong saat belum ada riwayat tryout.
 */
export function EmptyTrendGraphic() {
  return (
    <svg
      viewBox="0 0 180 64"
      className="mx-auto h-14 w-auto"
      aria-hidden="true"
    >
      <line x1="12" y1="52" x2="168" y2="52" className="stroke-border" strokeWidth="1.5" strokeDasharray="4 4" />
      <line x1="12" y1="30" x2="168" y2="30" className="stroke-border opacity-60" strokeWidth="1" strokeDasharray="3 3" />
      <path
        d="M 18 46 L 54 38 L 90 42 L 126 24 L 162 16"
        fill="none"
        className="stroke-accent"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[
        [18, 46],
        [54, 38],
        [90, 42],
        [126, 24],
        [162, 16],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="4" className="fill-surface stroke-accent" strokeWidth="2.5" />
      ))}
    </svg>
  );
}

/**
 * Bar komposisi visual 3 subtes untuk kartu pilihan Tryout Penuh & Mini Tryout.
 */
interface CompositionBarProps {
  twk: number;
  tiu: number;
  tkp: number;
}

export function CompositionBar({ twk, tiu, tkp }: CompositionBarProps) {
  const total = twk + tiu + tkp;
  const pTwk = (twk / total) * 100;
  const pTiu = (tiu / total) * 100;
  const pTkp = (tkp / total) * 100;

  return (
    <div className="space-y-2">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-elevated" aria-hidden="true">
        <div className="h-full bg-accent" style={{ width: `${pTwk}%` }} />
        <div className="h-full bg-ok" style={{ width: `${pTiu}%` }} />
        <div className="h-full bg-warn" style={{ width: `${pTkp}%` }} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono text-[11px] font-bold">
        <span className="inline-flex items-center gap-1 text-ink">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          TWK {twk}
        </span>
        <span className="inline-flex items-center gap-1 text-ink">
          <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" />
          TIU {tiu}
        </span>
        <span className="inline-flex items-center gap-1 text-ink">
          <span className="h-2 w-2 rounded-full bg-warn" aria-hidden="true" />
          TKP {tkp}
        </span>
      </div>
    </div>
  );
}

/**
 * Meteran visual skor terhadap garis ambang batas (Passing Grade) pada halaman Hasil.
 */
interface PassingGradeMeterProps {
  label: string;
  score: number;
  maxScore: number;
  passingGrade: number;
  passed: boolean;
}

export function PassingGradeMeter({
  label,
  score,
  maxScore,
  passingGrade,
  passed,
}: PassingGradeMeterProps) {
  const scorePct = Math.min(100, Math.round((score / maxScore) * 100));
  const pgPct = Math.min(100, Math.round((passingGrade / maxScore) * 100));

  return (
    <div className="rounded-2xl border border-border bg-elevated/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-ink">{label}</span>
        <span
          className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
            passed ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger'
          }`}
        >
          {passed ? 'Lolos PG' : 'Gagal PG'}
        </span>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="font-mono text-2xl font-bold text-ink">
          {score}
          <span className="text-xs font-normal text-muted"> / {maxScore}</span>
        </span>
        <span className="font-mono text-xs font-semibold text-muted">PG {passingGrade}</span>
      </div>

      <div className="relative mt-3 h-3 w-full rounded-full bg-surface">
        <div
          className={`h-full rounded-full transition-all duration-300 ${passed ? 'bg-ok' : 'bg-danger'}`}
          style={{ width: `${scorePct}%` }}
        />
        {/* Garis penanda batas Passing Grade */}
        <div
          title={`Batas minimal PG ${passingGrade}`}
          className="absolute -top-1 bottom-0 h-5 w-0.5 bg-ink"
          style={{ left: `${pgPct}%` }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
