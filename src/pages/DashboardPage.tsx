import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileText,
  History,
  Play,
  Target,
  Timer,
  WifiOff,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SKD_CONFIG } from '../config/skdConfig';
import { MATERI_LIST } from '../data/materi';
import { repo } from '../db/repository';
import { useThemeStore } from '../hooks/useTheme';
import type { Attempt } from '../types';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  EmptyTrendGraphic,
  ExamHeroIllustration,
  ProgressRing,
} from '../components/VisualMotifs';

export function DashboardPage() {
  const isDark = useThemeStore((s) => s.isDark);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [inProgress, setInProgress] = useState<Attempt | null>(null);
  const [readMateriCount, setReadMateriCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      repo.listCompletedAttempts(),
      repo.getInProgressAttempt(),
      repo.listMateriProgress(),
    ]).then(([completed, active, materiProg]) => {
      if (!mounted) return;
      setAttempts(completed);
      setInProgress(active ?? null);
      setReadMateriCount(materiProg.filter((m) => m.isRead).length);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const full = SKD_CONFIG.full;
  const mini = SKD_CONFIG.mini;

  const latestAttempt = attempts[0] ?? null;
  const avgScore = useMemo(() => {
    const scored = attempts.filter((a) => a.score);
    if (scored.length === 0) return null;
    const sum = scored.reduce((acc, a) => acc + (a.score?.total ?? 0), 0);
    return Math.round(sum / scored.length);
  }, [attempts]);

  const chartData = useMemo(() => {
    return [...attempts]
      .reverse()
      .slice(-10)
      .map((a, idx) => ({
        name: `TO ${idx + 1}`,
        Total: a.score?.total ?? 0,
        TWK: a.score?.twk ?? 0,
        TIU: a.score?.tiu ?? 0,
        TKP: a.score?.tkp ?? 0,
      }));
  }, [attempts]);

  const materiPct = Math.round((readMateriCount / MATERI_LIST.length) * 100);
  const latestPct = latestAttempt?.score
    ? Math.round((latestAttempt.score.total / latestAttempt.score.maxTotal) * 100)
    : 0;
  const axisColor = isDark ? '#94A3B8' : '#475569';
  const gridColor = isDark ? '#2B3854' : '#CBD5E1';
  const accentStroke = '#2E7DFC';
  const okStroke = isDark ? '#A3E635' : '#0B6E4F';

  return (
    <div className="space-y-5">
      {/* Hero Visual Modern */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent">
                  <Target className="h-3.5 w-3.5" aria-hidden="true" />
                  SKD CPNS 2026
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-elevated px-2.5 py-1 text-xs font-semibold text-muted">
                  <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Offline
                </span>
              </div>
              <div className="hidden sm:block lg:hidden">
                <ThemeToggle />
              </div>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Selamat belajar di HamPNS
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs font-semibold text-muted">
              <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated/60 px-2.5 py-1 text-ink">
                <ClipboardCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                {full.totalQuestions} Soal
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated/60 px-2.5 py-1 text-ink">
                <Clock className="h-3.5 w-3.5 text-ok" aria-hidden="true" />
                {full.durationMinutes} Menit
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated/60 px-2.5 py-1 text-ink">
                <Award className="h-3.5 w-3.5 text-warn" aria-hidden="true" />
                PG 65 · 80 · 166
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to="/tryout?mode=full"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-ink shadow-card transition hover:-translate-y-0.5 active:scale-[0.98] sm:flex-none"
              >
                <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tryout Penuh</span>
              </Link>

              <Link
                to="/tryout?mode=mini"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border-2 border-border bg-elevated px-4 py-2.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-accent active:scale-[0.98] sm:flex-none"
              >
                <Timer className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>Mini {mini.durationMinutes} mnt</span>
              </Link>
            </div>
          </div>

          <div className="hidden justify-center md:flex">
            <ExamHeroIllustration />
          </div>
        </div>

        {inProgress && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-accent bg-accent-soft/60 p-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-ink">
                <Play className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">
                  {SKD_CONFIG[inProgress.mode].label} tertunda
                </p>
                <p className="font-mono text-xs text-muted">
                  {Object.values(inProgress.answers).filter(Boolean).length}/{inProgress.questions.length} terjawab
                </p>
              </div>
            </div>
            <Link
              to="/tryout"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-accent-ink"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Lanjutkan Tryout</span>
            </Link>
          </div>
        )}
      </section>

      {/* Menu Visual Cepat (3 Kartu Ikon) */}
      <section aria-label="Menu utama cepat" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Link
          to="/belajar"
          className="group flex min-h-[76px] items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-accent active:scale-[0.99]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-ink">Mode Belajar</span>
            <span className="block truncate text-xs text-muted">21 kategori · Acak</span>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
        </Link>

        <Link
          to="/materi"
          className="group flex min-h-[76px] items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-accent active:scale-[0.99]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ok-soft text-ok">
            <FileText className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-ink">Rangkuman Materi</span>
            <span className="block truncate text-xs text-muted">Rumus & flashcard</span>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-ok" aria-hidden="true" />
        </Link>

        <Link
          to="/riwayat"
          className="group flex min-h-[76px] items-center gap-3.5 rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-accent active:scale-[0.99]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-warn-soft text-warn">
            <History className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-ink">Riwayat & Statistik</span>
            <span className="block truncate text-xs text-muted">
              {loading ? '...' : `${attempts.length} sesi tercatat`}
            </span>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-warn" aria-hidden="true" />
        </Link>
      </section>

      {/* Ring Progres & Tren Skor */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* Ringkasan Progres Visual */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card">
            <ProgressRing
              percent={materiPct}
              colorClass="text-ok"
              label={loading ? '..' : `${materiPct}%`}
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted">Materi Dibaca</p>
              <p className="font-mono text-xl font-bold text-ink">
                {loading ? '...' : `${readMateriCount} / ${MATERI_LIST.length}`}
              </p>
              <Link to="/materi" className="text-xs font-semibold text-accent hover:underline">
                Lanjut baca
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-card">
            <ProgressRing
              percent={latestPct}
              colorClass={latestAttempt?.score?.passed ? 'text-ok' : 'text-accent'}
              label={loading ? '..' : latestAttempt?.score ? `${latestPct}%` : '0%'}
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted">Skor Terakhir</p>
              <p className="font-mono text-xl font-bold text-ink">
                {loading
                  ? '...'
                  : latestAttempt?.score
                    ? `${latestAttempt.score.total}/${latestAttempt.score.maxTotal}`
                    : 'Belum ada'}
              </p>
              <p className="text-xs font-semibold text-muted">
                {avgScore !== null ? `Rata-rata: ${avgScore}` : 'Target PG: 311+'}
              </p>
            </div>
          </div>
        </section>

        {/* Grafik Tren Skor */}
        <section className="flex min-w-0 flex-col justify-between rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight text-ink">Tren Skor Tryout</h2>
            <Link
              to="/riwayat"
              className="inline-flex min-h-[36px] items-center text-xs font-semibold text-accent hover:underline"
            >
              Detail
            </Link>
          </div>

          {chartData.length === 0 ? (
            <div className="mt-3 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-elevated/40 px-4 py-6 text-center">
              <EmptyTrendGraphic />
              <p className="mt-3 text-sm font-bold text-ink">Grafik mulai muncul setelah 1 tryout</p>
              <Link
                to="/tryout?mode=mini"
                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-accent-ink"
              >
                <Timer className="h-4 w-4" aria-hidden="true" />
                <span>Mulai Mini Tryout Pertama</span>
              </Link>
            </div>
          ) : (
            <div className="mt-3 h-52 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 2 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#121827' : '#FFFFFF',
                      borderColor: gridColor,
                      borderRadius: '12px',
                      color: isDark ? '#F1F5F9' : '#0F172A',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="Total"
                    stroke={accentStroke}
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="TKP"
                    stroke={okStroke}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
