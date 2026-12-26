import { useEffect, useState } from 'react';
import { Award, Download, Share2 } from 'lucide-react';
import { APP_DEVELOPER, APP_VERSION } from '../config/skdConfig';
import { IQ_MODE_CONFIG, type IqResult } from '../engine/iqEngine';

interface IqResultCardProps {
  result: IqResult;
  onSaveJpg: () => void;
  onShareSosmed: () => void;
  exporting?: boolean;
}

function useCountUp(target: number, durationMs = 1200): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);
  return val;
}

export function IqResultCard({
  result,
  onSaveJpg,
  onShareSosmed,
  exporting = false,
}: IqResultCardProps) {
  const shownIq = useCountUp(result.iqScore);
  const logoSrc = `${import.meta.env.BASE_URL}logo.png`;

  const pctFill = Math.max(0.15, Math.min(1, (result.iqScore - 65) / 80));
  const circumference = 2 * Math.PI * 66;
  const dashOffset = circumference * (1 - pctFill);

  const dateStr = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(result.completedAt));

  return (
    <div className="space-y-4">
      {/* Animated Certificate Card */}
      <section
        aria-label={`Hasil Skor IQ ${result.iqScore}`}
        className="iq-card relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0B57D0] via-[#0F3B96] to-[#0F1D3A] p-5 text-white shadow-[0_24px_64px_rgba(11,87,208,0.34)] sm:p-7"
      >
        {/* Animated ambient glows + sheen */}
        <span
          aria-hidden="true"
          className="motivation-orb-a pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-sky-400/25 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="motivation-orb-b pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-blue-300/20 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="verdict-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/3"
        />

        {/* Header */}
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={logoSrc}
              alt="Logo HamPNS"
              className="h-12 w-12 rounded-2xl bg-white/10 object-cover shadow-card ring-2 ring-white/25"
            />
            <div>
              <p className="text-base font-extrabold tracking-tight text-white">HamPNS</p>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">
                Sertifikat Estimasi Skor IQ
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
            <Award className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            <span>{IQ_MODE_CONFIG[result.mode].label}</span>
          </span>
        </div>

        {/* Participant Name */}
        <div className="relative mt-5 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
            Diberikan Kepada
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
            {result.participantName}
          </h2>
          <p className="mt-0.5 text-xs text-white/75">
            {dateStr} · Skala Deviasi Standar (Mean 100, SD 15)
          </p>
        </div>

        {/* Animated Circular IQ Gauge */}
        <div className="relative mx-auto mt-5 flex h-44 w-44 items-center justify-center">
          <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="iqArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="50%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#34D399" />
              </linearGradient>
            </defs>
            <circle
              cx="80"
              cy="80"
              r="66"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="12"
            />
            <circle
              cx="80"
              cy="80"
              r="66"
              fill="none"
              stroke="url(#iqArcGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/75">
              Skor IQ
            </span>
            <span className="font-mono text-5xl font-black tabular-nums leading-none text-white">
              {shownIq}
            </span>
            <span className="mt-1 text-xs font-bold text-sky-300">
              Persentil ke-{result.percentile}
            </span>
          </div>
        </div>

        {/* Classification Pill + Summary */}
        <div className="relative mt-4 text-center">
          <span className="inline-block rounded-full bg-white px-5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#0B57D0] shadow-card sm:text-sm">
            {result.classification.label}
          </span>
          <p className="mx-auto mt-2.5 max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm">
            {result.classification.summary}
          </p>
        </div>

        {/* 4 Cognitive Domains Profile */}
        <div className="relative mt-5 rounded-2xl bg-white/95 p-4 text-ink shadow-card">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-extrabold uppercase tracking-wide text-[#0F1D3A]">
              Profil 4 Domain Kognitif
            </span>
            <span className="font-mono font-bold text-[#0B57D0]">
              Benar {result.correctCount}/{result.totalQuestions} ({result.accuracyPct}%)
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {result.domains.map((d, idx) => {
              const barColors = ['bg-[#0B57D0]', 'bg-blue-600', 'bg-emerald-600', 'bg-amber-500'];
              return (
                <div
                  key={d.domain}
                  className="verdict-chip"
                  style={{ animationDelay: `${0.25 + idx * 0.1}s` }}
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0F1D3A]">
                    <span>{d.label}</span>
                    <span className="font-mono font-bold">
                      {d.pct}% ({d.correct}/{d.total})
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#E8F0FE]">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${barColors[idx] ?? 'bg-[#0B57D0]'}`}
                      style={{ width: `${Math.max(6, d.pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Official Developer Signature (TTD) Footer */}
        <div className="relative mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-white/20 pt-4">
          <div className="text-left">
            <p className="text-xs font-extrabold text-white">HamPNS v{APP_VERSION}</p>
            <p className="text-[11px] text-white/75">Latihan SKD CPNS &amp; Tes IQ Offline</p>
            <p className="text-[11px] font-bold text-sky-300">portoda.my.id</p>
          </div>

          <div className="text-right">
            <svg
              viewBox="0 0 180 42"
              className="ml-auto h-9 w-36 text-white"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M12 30 C24 4, 38 36, 52 18 C64 2, 78 34, 96 16 C112 4, 128 32, 148 12 C160 4, 168 20, 172 16"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="verdict-draw"
                pathLength={1}
              />
              <path
                d="M6 38 Q90 31 174 37"
                stroke="#7DD3FC"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <p className="text-xs font-extrabold text-white">{APP_DEVELOPER}</p>
            <p className="text-[10px] text-white/70">TTD Resmi Pengembang Aplikasi</p>
          </div>
        </div>
      </section>

      {/* Action Buttons: Save JPG & Share to Social Media */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          disabled={exporting}
          onClick={onSaveJpg}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-accent-ink shadow-lift transition hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>{exporting ? 'Menyiapkan JPG...' : 'Simpan Kartu (JPG)'}</span>
        </button>

        <button
          type="button"
          disabled={exporting}
          onClick={onShareSosmed}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-accent bg-accent-soft px-5 py-2.5 text-sm font-bold text-accent transition hover:bg-accent hover:text-accent-ink active:scale-[0.98] disabled:opacity-60"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>Bagikan ke Sosial Media</span>
        </button>
      </div>
    </div>
  );
}
