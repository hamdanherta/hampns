import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Grid3X3,
  History,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Target,
  Timer,
  Users,
} from 'lucide-react';
import { APP_DEVELOPER, SKD_CONFIG } from '../config/skdConfig';
import { MATERI_LIST } from '../data/materi';
import { repo } from '../db/repository';
import type { Attempt } from '../types';
import { DailyMotivationCard } from '../components/DailyMotivationCard';
import { EmptyTrendGraphic, ProgressRing } from '../components/VisualMotifs';

export function DashboardPage() {
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [inProgress, setInProgress] = useState<Attempt | null>(null);
  const [readMateriCount, setReadMateriCount] = useState(0);
  const [activeReminderCount, setActiveReminderCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      repo.listCompletedAttempts(),
      repo.getInProgressAttempt(),
      repo.listMateriProgress(),
      repo.listReminders(),
    ]).then(([completed, active, materiProg, reminders]) => {
      if (!mounted) return;
      setAttempts(completed);
      setInProgress(active ?? null);
      setReadMateriCount(materiProg.filter((m) => m.isRead).length);
      setActiveReminderCount(reminders.filter((r) => r.enabled).length);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const full = SKD_CONFIG.full;
  const mini = SKD_CONFIG.mini;
  const logoSrc = `${import.meta.env.BASE_URL}logo.png`;

  const latestAttempt = attempts[0] ?? null;
  const avgScore = useMemo(() => {
    const scored = attempts.filter((a) => a.score);
    if (scored.length === 0) return null;
    const sum = scored.reduce((acc, a) => acc + (a.score?.total ?? 0), 0);
    return Math.round(sum / scored.length);
  }, [attempts]);

  const recentAttempts = useMemo(() => attempts.slice(0, 6), [attempts]);

  const mobileBarData = useMemo(() => {
    const slice = [...attempts].reverse().slice(-7);
    if (slice.length === 0) return [];
    const maxVal = Math.max(...slice.map((a) => a.score?.total ?? 0), 1);
    return slice.map((a, i) => ({
      id: a.id,
      label: `TO${i + 1}`,
      score: a.score?.total ?? 0,
      heightPct: Math.max(18, Math.round(((a.score?.total ?? 0) / maxVal) * 100)),
      isLatest: i === slice.length - 1,
    }));
  }, [attempts]);

  const materiPct = Math.round((readMateriCount / MATERI_LIST.length) * 100);

  const handleDesktopSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/materi?q=${encodeURIComponent(q)}` : '/materi');
  };

  const formatShortDate = (ts?: number) => {
    if (!ts) return '-';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ts));
    } catch {
      return '-';
    }
  };

  return (
    <>
      {/* =====================================================================
          DESKTOP & WINDOWS 3-PANE WORKSPACE (web-windows-ui-design)
          Pane 2 (Center Workspace) + Pane 3 (Right Inspector Rail)
          ===================================================================== */}
      <div className="hidden lg:grid lg:grid-cols-1 lg:gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
        {/* Pane 2 — Center Main Workspace */}
        <div className="min-w-0 space-y-5">
          {/* Top Header Row: Greeting + Full-Pill Search + Bell */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-[25px] font-bold leading-tight tracking-[-0.02em] text-ink">
                Selamat belajar di HamPNS
              </h1>
              <p className="mt-0.5 text-[13px] font-medium text-subtle">
                Persiapan SKD CPNS 2026 · 100% offline langsung di perangkat
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <form onSubmit={handleDesktopSearch} className="relative">
                <label htmlFor="desktop-workspace-search" className="sr-only">
                  Cari materi atau rumus cepat
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
                  aria-hidden="true"
                />
                <input
                  id="desktop-workspace-search"
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari materi, rumus, matriks..."
                  className="h-10 w-[260px] rounded-full border border-border bg-surface pl-10 pr-4 text-[13px] text-ink placeholder:text-subtle shadow-card transition focus:border-accent focus:outline-none"
                />
              </form>

              <Link
                to="/pengaturan"
                aria-label="Pengingat dan alarm belajar"
                className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-ink shadow-card transition hover:bg-elevated"
              >
                <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                {activeReminderCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-surface"
                  />
                )}
              </Link>
            </div>
          </header>

          {/* Kartu Motivasi Hari Ini (Biru Beranimasi) */}
          <DailyMotivationCard />

          {/* Action Toolbar Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[16px] font-semibold text-ink">Ringkasan Belajar SKD</h2>
            <div className="flex items-center gap-2.5">
              <Link
                to="/tes-iq"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-[13px] font-semibold text-ink shadow-card transition hover:border-accent hover:text-accent active:scale-[0.98]"
              >
                <Brain className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Tes IQ</span>
              </Link>

              <Link
                to="/tryout?mode=mini"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-[13px] font-semibold text-ink shadow-card transition hover:border-accent hover:text-accent active:scale-[0.98]"
              >
                <Timer className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Mini {mini.durationMinutes} mnt</span>
              </Link>

              <Link
                to="/tryout?mode=full"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-accent px-5 py-2 text-[13px] font-semibold text-accent-ink shadow-lift transition hover:bg-accent-hover active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tryout Penuh</span>
              </Link>
            </div>
          </div>

          {/* Pending Tryout Resume Banner */}
          {inProgress && (
            <section
              aria-label="Tryout tertunda"
              className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-accent-soft px-5 py-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                  <Play className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {SKD_CONFIG[inProgress.mode].label} belum selesai
                  </p>
                  <p className="tabular-nums text-xs text-muted">
                    {Object.values(inProgress.answers).filter(Boolean).length} dari{' '}
                    {inProgress.questions.length} soal terjawab
                  </p>
                </div>
              </div>
              <Link
                to="/tryout"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent-hover"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lanjutkan Tryout</span>
              </Link>
            </section>
          )}

          {/* Panel 1 — Kategori & Fokus SKD (Strict 85/15: ONLY 1 active tile in --accent) */}
          <section className="rounded-[20px] bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-semibold text-ink">Fokus Latihan SKD</h3>
              <Link
                to="/belajar"
                className="text-xs font-semibold text-accent hover:underline"
              >
                Lihat 25 kategori
              </Link>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3.5 xl:grid-cols-4">
              {/* Active Featured Tile (ONLY 1 accent-filled tile per 85/15 rule) */}
              <Link
                to="/tryout?mode=full"
                className="group flex min-h-[136px] flex-col justify-between rounded-[16px] bg-accent p-4 text-accent-ink shadow-lift transition hover:-translate-y-0.5 hover:bg-accent-hover"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-accent">
                    <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <div className="mt-4">
                  <p className="text-[14px] font-semibold leading-snug">Tryout CAT Penuh</p>
                  <p className="tabular-nums mt-0.5 text-[12px] text-white/80">
                    {full.totalQuestions} soal · {full.durationMinutes} mnt
                  </p>
                </div>
              </Link>

              {/* Sibling Tile 2: TWK (Pure White) */}
              <Link
                to="/belajar/twk-nasionalisme"
                className="group flex min-h-[136px] flex-col justify-between rounded-[16px] bg-surface p-4 shadow-lift transition hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ChevronRight className="h-4 w-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                </div>
                <div className="mt-4">
                  <p className="text-[14px] font-semibold leading-snug text-ink">TWK</p>
                  <p className="tabular-nums mt-0.5 text-[12px] text-subtle">5 topik · PG 65</p>
                </div>
              </Link>

              {/* Sibling Tile 3: TIU Matriks & Figural (Pure White) */}
              <Link
                to="/belajar/tiu-deret-matriks"
                className="group flex min-h-[136px] flex-col justify-between rounded-[16px] bg-surface p-4 shadow-lift transition hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Grid3X3 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ChevronRight className="h-4 w-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                </div>
                <div className="mt-4">
                  <p className="text-[14px] font-semibold leading-snug text-ink">TIU Matriks</p>
                  <p className="tabular-nums mt-0.5 text-[12px] text-subtle">10 generator · PG 80</p>
                </div>
              </Link>

              {/* Sibling Tile 4: TKP (Pure White) */}
              <Link
                to="/belajar/tkp-pelayanan-publik"
                className="group flex min-h-[136px] flex-col justify-between rounded-[16px] bg-surface p-4 shadow-lift transition hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ChevronRight className="h-4 w-4 text-subtle transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
                </div>
                <div className="mt-4">
                  <p className="text-[14px] font-semibold leading-snug text-ink">TKP</p>
                  <p className="tabular-nums mt-0.5 text-[12px] text-subtle">6 topik · PG 166</p>
                </div>
              </Link>
            </div>
          </section>

          {/* Panel 2 — Quick Access Strip (3-column horizontal) */}
          <section className="rounded-[20px] bg-surface p-5 shadow-card">
            <h3 className="text-[16px] font-semibold text-ink">Akses Cepat</h3>
            <div className="mt-3.5 grid grid-cols-3 gap-3.5">
              <Link
                to="/belajar"
                className="group flex items-center gap-3 rounded-[14px] bg-surface p-3.5 shadow-lift transition hover:-translate-y-0.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink">Mode Belajar</p>
                  <p className="truncate text-[12px] text-subtle">25 kategori · Acak</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-subtle transition group-hover:text-accent" aria-hidden="true" />
              </Link>

              <Link
                to="/materi"
                className="group flex items-center gap-3 rounded-[14px] bg-surface p-3.5 shadow-lift transition hover:-translate-y-0.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink">Rangkuman Materi</p>
                  <p className="truncate text-[12px] text-subtle">Rumus &amp; flashcard</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-subtle transition group-hover:text-accent" aria-hidden="true" />
              </Link>

              <Link
                to="/riwayat"
                className="group flex items-center gap-3 rounded-[14px] bg-surface p-3.5 shadow-lift transition hover:-translate-y-0.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <History className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink">Riwayat &amp; Skor</p>
                  <p className="tabular-nums truncate text-[12px] text-subtle">
                    {loading ? '...' : `${attempts.length} sesi tercatat`}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-subtle transition group-hover:text-accent" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {/* Panel 3 — Clean Data Table (Riwayat Tryout Terbaru, zero heavy grey headers) */}
          <section className="rounded-[20px] bg-surface p-5 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-semibold text-ink">Riwayat Tryout Terbaru</h3>
              <Link to="/riwayat" className="text-xs font-semibold text-accent hover:underline">
                Lihat semua
              </Link>
            </div>

            {recentAttempts.length === 0 ? (
              <div className="mt-4 flex flex-col items-center justify-center rounded-[16px] bg-elevated/70 px-6 py-8 text-center">
                <EmptyTrendGraphic />
                <p className="mt-3 text-sm font-semibold text-ink">
                  Belum ada riwayat simulasi tryout
                </p>
                <p className="mt-0.5 text-xs text-subtle">
                  Mulai satu sesi untuk mencatat skor TWK, TIU, TKP, dan grafik tren belajar Anda.
                </p>
                <Link
                  to="/tryout?mode=mini"
                  className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-accent px-5 py-2 text-xs font-semibold text-accent-ink transition hover:bg-accent-hover"
                >
                  <Timer className="h-4 w-4" aria-hidden="true" />
                  <span>Mulai Mini Tryout Pertama</span>
                </Link>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-row text-[12px] font-medium text-subtle">
                      <th className="py-2.5 pr-3 font-medium">Mode Tryout</th>
                      <th className="py-2.5 px-3 font-medium">Tanggal</th>
                      <th className="py-2.5 px-3 text-right font-medium">TWK / TIU / TKP</th>
                      <th className="py-2.5 px-3 text-right font-medium">Total</th>
                      <th className="py-2.5 pl-3 text-right font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAttempts.map((att) => (
                      <tr
                        key={att.id}
                        className="border-b border-row text-[13px] transition last:border-b-0 hover:bg-elevated"
                      >
                        <td className="py-3 pr-3 font-semibold text-ink">
                          <Link to={`/hasil/${att.id}`} className="hover:text-accent hover:underline">
                            {SKD_CONFIG[att.mode].label}
                          </Link>
                        </td>
                        <td className="tabular-nums py-3 px-3 text-muted">
                          {formatShortDate(att.endedAt ?? att.startedAt)}
                        </td>
                        <td className="tabular-nums py-3 px-3 text-right text-muted">
                          {att.score
                            ? `${att.score.twk} · ${att.score.tiu} · ${att.score.tkp}`
                            : '-'}
                        </td>
                        <td className="tabular-nums py-3 px-3 text-right font-bold text-ink">
                          {att.score ? att.score.total : '-'}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          {att.score?.passed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-0.5 text-[11px] font-semibold text-ok">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Lulus PG
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-elevated px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                              Belum PG
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Pane 3 — Right Inspector / Summary Rail */}
        <aside aria-label="Ringkasan progres SKD" className="min-w-0 space-y-5">
          {/* Inspector Card 1: Profile + Donut Ring + Compact Royal Cobalt Blue Callout */}
          <section className="rounded-[20px] bg-surface p-5 shadow-card">
            <div className="flex items-center gap-3">
              <img
                src={logoSrc}
                alt=""
                aria-hidden="true"
                width={44}
                height={44}
                className="h-11 w-11 shrink-0 rounded-full object-contain"
              />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold text-ink">Target SKD CPNS</p>
                <p className="truncate text-[12px] text-subtle">{APP_DEVELOPER}</p>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <ProgressRing
                percent={materiPct}
                size={76}
                strokeWidth={7}
                colorClass="text-accent"
                label={loading ? '..' : `${materiPct}%`}
              />
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-subtle">Progres Materi</p>
                <p className="tabular-nums text-[22px] font-bold leading-tight text-ink">
                  {loading ? '...' : `${readMateriCount} / ${MATERI_LIST.length}`}
                </p>
                <p className="mt-0.5 text-[12px] text-subtle">Topik selesai dibaca</p>
              </div>
            </div>

            {/* Compact Accent Callout Banner with pure white pill CTA */}
            <div className="mt-5 flex items-center justify-between gap-3 rounded-[14px] bg-accent p-4 text-accent-ink">
              <div className="min-w-0">
                <p className="text-[13px] font-semibold leading-snug">Uji kecepatan CAT</p>
                <p className="mt-0.5 text-[11px] text-white/80">
                  Mini {mini.totalQuestions} soal · {mini.durationMinutes} mnt
                </p>
              </div>
              <Link
                to="/tryout?mode=mini"
                className="inline-flex min-h-[36px] shrink-0 items-center rounded-full bg-white px-4 py-1.5 text-xs font-bold text-accent transition hover:bg-white/90 active:scale-95"
              >
                Mulai
              </Link>
            </div>
          </section>

          {/* Inspector Card 2: Breakdown Details (Ambang Batas & Statistik) */}
          <section className="rounded-[20px] bg-surface p-5 shadow-card">
            <h3 className="text-[15px] font-semibold text-ink">Rincian Ambang Batas</h3>
            <ul className="mt-3 divide-y divide-row">
              <li className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">TWK</p>
                    <p className="text-[11.5px] text-subtle">30 soal · 5 poin/benar</p>
                  </div>
                </div>
                <span className="tabular-nums text-[14px] font-bold text-ink">65+</span>
              </li>

              <li className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Grid3X3 className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">TIU</p>
                    <p className="text-[11.5px] text-subtle">35 soal · Verbal, Matriks, SVG</p>
                  </div>
                </div>
                <span className="tabular-nums text-[14px] font-bold text-ink">80+</span>
              </li>

              <li className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Users className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">TKP</p>
                    <p className="text-[11.5px] text-subtle">45 soal · Skala 1 sampai 5</p>
                  </div>
                </div>
                <span className="tabular-nums text-[14px] font-bold text-ink">166+</span>
              </li>

              <li className="flex items-center justify-between pt-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-elevated text-ink">
                    <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-ink">Skor Terakhir</p>
                    <p className="text-[11.5px] text-subtle">
                      {avgScore !== null ? `Rata-rata ${avgScore}` : 'Target total PG 311+'}
                    </p>
                  </div>
                </div>
                <span className="tabular-nums text-[14px] font-bold text-accent">
                  {latestAttempt?.score ? latestAttempt.score.total : '0'}
                </span>
              </li>
            </ul>
          </section>
        </aside>
      </div>

      {/* =====================================================================
          MOBILE CLEAN TACTILE MONOCHROME LAYOUT (mobile-ui-design, < 1024px)
          Airy #F4F4F6 canvas, pure white rounded-[22px] cards, Royal Cobalt Blue
          ===================================================================== */}
      <div className="space-y-3.5 lg:hidden">
        {/* Dual-Tone Greeting Header */}
        <div className="px-0.5 pt-0.5">
          <h1 className="leading-[1.2] tracking-[-0.02em] text-ink">
            <span className="block text-[21px] font-normal">Selamat belajar di</span>
            <span className="block text-[24px] font-bold">HamPNS</span>
          </h1>
        </div>

        {/* Kartu Motivasi Hari Ini (Biru Beranimasi - Mobile) */}
        <DailyMotivationCard />

        {/* Hero Progress Card (Thick Capsule Progress Bar + Paired Capsule CTAs) */}
        <section className="rounded-[24px] bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-elevated text-accent">
                <Target className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-semibold text-ink">Target SKD 2026</p>
                <p className="tabular-nums truncate text-[12px] text-muted">
                  {full.totalQuestions} Soal · {full.durationMinutes} Menit · Offline
                </p>
              </div>
            </div>
          </div>

          {/* Thick Capsule Progress Bar (mobile-ui-design signature) */}
          <div className="mt-4">
            <div className="relative flex h-11 w-full items-center overflow-hidden rounded-full bg-elevated px-1">
              <div
                className="relative flex h-9 min-w-[92px] items-center justify-between rounded-full bg-accent px-3.5 text-xs font-semibold text-accent-ink transition-all duration-300"
                style={{ width: `${Math.max(34, materiPct)}%` }}
              >
                <span className="whitespace-nowrap">Materi</span>
                <span
                  aria-hidden="true"
                  className="ml-2 h-4 w-[2px] shrink-0 rounded-full bg-white/80"
                />
              </div>
              <span className="tabular-nums ml-auto pr-3 text-xs font-bold text-ink">
                {loading ? '..' : `${materiPct}%`}
              </span>
            </div>
          </div>

          {/* Paired Capsule Action Buttons */}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <Link
              to="/tryout?mode=full"
              className="inline-flex min-h-[46px] items-center justify-center gap-1 rounded-full bg-accent px-2.5 py-2.5 text-[12px] font-semibold text-accent-ink transition active:scale-[0.97] sm:gap-1.5 sm:px-3.5 sm:text-[13px]"
            >
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Tryout Penuh</span>
            </Link>

            <Link
              to="/tryout?mode=mini"
              className="inline-flex min-h-[46px] items-center justify-center gap-1 rounded-full bg-elevated px-2.5 py-2.5 text-[12px] font-semibold text-ink transition active:scale-[0.97] sm:gap-1.5 sm:px-3.5 sm:text-[13px]"
            >
              <Timer className="h-3.5 w-3.5 shrink-0 text-accent sm:h-4 sm:w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Mini {mini.durationMinutes} mnt</span>
            </Link>
          </div>

          <Link
            to="/tes-iq"
            className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-accent/25 bg-accent-soft px-3.5 py-2 text-[12px] font-bold text-accent transition active:scale-[0.98] sm:text-[13px]"
          >
            <Brain className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Hitung Skor IQ Standar (Kartu JPG)</span>
          </Link>
        </section>

        {/* Pending Tryout Card (Mobile) */}
        {inProgress && (
          <section className="flex items-center justify-between gap-3 rounded-[22px] bg-accent-soft p-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">
                {SKD_CONFIG[inProgress.mode].label} tertunda
              </p>
              <p className="tabular-nums text-xs text-muted">
                {Object.values(inProgress.answers).filter(Boolean).length}/
                {inProgress.questions.length} terjawab
              </p>
            </div>
            <Link
              to="/tryout"
              className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition active:scale-95"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lanjut</span>
            </Link>
          </section>
        )}

        {/* 2-Column Paired KPI Comparison Cards (85/15 Rule: ONLY left card inverted!) */}
        <section aria-label="Ringkasan skor dan materi" className="grid grid-cols-2 gap-3">
          {/* Left: Inverted Royal Cobalt Blue Hero KPI Card */}
          <div className="flex flex-col justify-between rounded-[22px] bg-accent p-4 text-accent-ink shadow-lift">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[12px] font-medium text-white/80">Skor Terakhir</span>
            </div>
            <p className="tabular-nums mt-3 text-[24px] font-bold leading-none tracking-[-0.02em]">
              {loading
                ? '...'
                : latestAttempt?.score
                  ? latestAttempt.score.total
                  : 'Belum ada'}
            </p>
            <span className="mt-3 inline-flex w-fit items-center rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white">
              PG 65 · 80 · 166
            </span>
          </div>

          {/* Right: Pure White Sibling KPI Card */}
          <Link
            to="/materi"
            className="flex flex-col justify-between rounded-[22px] bg-surface p-4 text-ink shadow-card transition active:scale-[0.97]"
          >
            <span className="text-[12px] font-medium text-muted">Materi Dibaca</span>
            <p className="tabular-nums mt-3 text-[24px] font-bold leading-none tracking-[-0.02em] text-ink">
              {loading ? '...' : `${readMateriCount} / ${MATERI_LIST.length}`}
            </p>
            <span className="mt-3 inline-flex w-fit items-center rounded-full bg-elevated px-2.5 py-1 text-[11px] font-medium text-muted">
              {avgScore !== null ? `Rata ${avgScore}` : '100% Offline'}
            </span>
          </Link>
        </section>

        {/* Compact Action List ("Akses Cepat" — mobile-ui-design queue pattern) */}
        <section aria-label="Menu utama cepat" className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[15px] font-semibold text-ink">Mulai Belajar</h2>
            <Link to="/belajar" className="text-[12px] font-medium text-muted">
              Lihat semua
            </Link>
          </div>

          {/* Row 1: Primary action circle in --accent */}
          <Link
            to="/belajar"
            className="flex items-center gap-3 rounded-[20px] bg-surface p-3.5 shadow-card transition active:scale-[0.98]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-elevated text-accent">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-ink">Mode Belajar</p>
              <p className="truncate text-[12px] text-muted">25 kategori · Generator acak</p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          {/* Row 2: Secondary recessed circle */}
          <Link
            to="/materi"
            className="flex items-center gap-3 rounded-[20px] bg-surface p-3.5 shadow-card transition active:scale-[0.98]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-elevated text-ink">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-ink">Rangkuman Materi</p>
              <p className="truncate text-[12px] text-muted">Rumus cepat &amp; flashcard</p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-elevated text-ink">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>

          {/* Row 3: Secondary recessed circle */}
          <Link
            to="/riwayat"
            className="flex items-center gap-3 rounded-[20px] bg-surface p-3.5 shadow-card transition active:scale-[0.98]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-elevated text-ink">
              <History className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold text-ink">Riwayat &amp; Statistik</p>
              <p className="tabular-nums truncate text-[12px] text-muted">
                {loading ? '...' : `${attempts.length} sesi tercatat`}
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-elevated text-ink">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </section>

        {/* Mobile Capsule Bar Chart Card (mobile-ui-design vertical capsule bars) */}
        <section className="rounded-[22px] bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold text-ink">Tren Skor Tryout</h2>
              <p className="text-[12px] text-muted">
                {avgScore !== null ? `Rata-rata skor ${avgScore}` : 'Rekam perkembangan belajarmu'}
              </p>
            </div>
            <Link
              to="/riwayat"
              className="rounded-full bg-elevated px-3 py-1.5 text-[11px] font-semibold text-ink"
            >
              Detail
            </Link>
          </div>

          {mobileBarData.length === 0 ? (
            <div className="mt-3 flex flex-col items-center justify-center rounded-[18px] bg-elevated/70 px-4 py-6 text-center">
              <EmptyTrendGraphic />
              <p className="mt-2.5 text-xs font-semibold text-ink">
                Grafik muncul setelah 1 tryout
              </p>
              <Link
                to="/tryout?mode=mini"
                className="mt-3 inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition active:scale-95"
              >
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mulai Mini Tryout Pertama</span>
              </Link>
            </div>
          ) : (
            <div className="mt-4 flex h-36 items-end justify-between gap-2 px-1 pt-6">
              {mobileBarData.map((bar) => (
                <div key={bar.id} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="relative flex h-24 w-full max-w-[28px] items-end justify-center">
                    {bar.isLatest && (
                      <span className="tabular-nums absolute -top-6 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-ink">
                        {bar.score}
                      </span>
                    )}
                    <div
                      className={`w-full rounded-full transition-all ${
                        bar.isLatest ? 'bg-accent' : 'bg-elevated'
                      }`}
                      style={{ height: `${bar.heightPct}%` }}
                    />
                  </div>
                  <span
                    className={`tabular-nums text-[11px] font-medium ${
                      bar.isLatest ? 'font-bold text-ink' : 'text-subtle'
                    }`}
                  >
                    {bar.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
