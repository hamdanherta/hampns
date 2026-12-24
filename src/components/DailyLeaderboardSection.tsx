import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Minus,
  TrendingDown,
  TrendingUp,
  Trophy,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { repo } from '../db/repository';
import {
  computeDailyStandings,
  formatCountdownToMidnight,
  getTodayDayKey,
} from '../engine/dailyLeaderboard';
import { useThemeStore } from '../hooks/useTheme';
import type { DailyParticipantRecord } from '../types';

interface DailyLeaderboardSectionProps {
  compact?: boolean;
}

export function DailyLeaderboardSection({ compact = false }: DailyLeaderboardSectionProps) {
  const isDark = useThemeStore((s) => s.isDark);
  const [records, setRecords] = useState<DailyParticipantRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNormName, setSelectedNormName] = useState<string | null>(null);
  const [resetCountdown, setResetCountdown] = useState(() => formatCountdownToMidnight());
  const [dayKey, setDayKey] = useState(() => getTodayDayKey());

  const refreshDaily = useCallback(async () => {
    const now = Date.now();
    const list = await repo.listTodayParticipants(now);
    setRecords(list);
    setDayKey(getTodayDayKey(now));
    setResetCountdown(formatCountdownToMidnight(now));
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshDaily();
    const interval = window.setInterval(() => {
      void refreshDaily();
    }, 60_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void refreshDaily();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refreshDaily]);

  const standings = useMemo(() => computeDailyStandings(records), [records]);

  const activeParticipant = useMemo(() => {
    if (standings.length === 0) return null;
    if (selectedNormName) {
      const found = standings.find((s) => s.normalizedName === selectedNormName);
      if (found) return found;
    }
    return standings[0] ?? null;
  }, [standings, selectedNormName]);

  const compareChartData = useMemo(
    () =>
      standings.slice(0, 10).map((row) => ({
        name: row.name.length > 12 ? `${row.name.slice(0, 11)}…` : row.name,
        fullName: row.name,
        Terbaik: row.bestScore,
        'Rata-rata': row.avgScore,
      })),
    [standings],
  );

  const personTrendData = useMemo(() => {
    if (!activeParticipant) return [];
    return activeParticipant.entries.map((entry, idx) => ({
      sesi: `Sesi ${idx + 1}`,
      waktu: new Date(entry.recordedAt).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      Total: entry.total,
      TWK: entry.twk,
      TIU: entry.tiu,
      TKP: entry.tkp,
    }));
  }, [activeParticipant]);

  const axisColor = isDark ? '#94A3B8' : '#475569';
  const gridColor = isDark ? '#2B3854' : '#CBD5E1';
  const tooltipStyle = {
    backgroundColor: isDark ? '#121827' : '#FFFFFF',
    borderColor: gridColor,
    borderRadius: '14px',
    color: isDark ? '#F1F5F9' : '#0F1D3A',
    fontSize: '12px',
  };

  return (
    <section
      aria-label="Klasemen dan grafik peserta harian"
      className="space-y-4 rounded-[22px] bg-surface p-4 shadow-card sm:rounded-[20px] sm:p-6"
    >
      {/* Header + Auto-Reset Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-accent-soft text-accent">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-ink sm:text-[18px]">
              Klasemen &amp; Tren Peserta Hari Ini
            </h2>
            <p className="text-xs text-muted">
              Tanggal {dayKey} · Otomatis reset saat ganti hari ({resetCountdown})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-elevated px-3 py-1.5 text-xs font-semibold text-ink">
            <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span className="tabular-nums">{standings.length} peserta</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">Reset {resetCountdown}</span>
          </span>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-elevated/60 p-4 text-xs text-muted">
          Memuat klasemen harian...
        </div>
      ) : standings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-elevated/40 p-5 text-center">
          <p className="text-sm font-semibold text-ink">Belum ada peserta tryout hari ini</p>
          <p className="mt-1 text-xs text-muted">
            Mulai Tryout Penuh atau Mini Tryout, masukkan namamu, lalu skor, klasemen, dan grafik tren akan muncul di sini dan otomatis reset setiap 24 jam / ganti hari.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* 1. Klasemen Harian */}
          <div className="space-y-2">
            {standings.map((row) => {
              const isSelected = activeParticipant?.normalizedName === row.normalizedName;
              const rankBadgeClass =
                row.rank === 1
                  ? 'bg-amber-400/20 text-amber-600 dark:text-amber-300'
                  : row.rank === 2
                    ? 'bg-slate-400/20 text-slate-600 dark:text-slate-300'
                    : row.rank === 3
                      ? 'bg-orange-400/20 text-orange-600 dark:text-orange-300'
                      : 'bg-elevated text-muted';

              return (
                <button
                  key={row.normalizedName}
                  type="button"
                  onClick={() => setSelectedNormName(row.normalizedName)}
                  className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-accent bg-accent-soft/45 shadow-card'
                      : 'border-border bg-elevated/40 hover:border-accent/50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-black ${rankBadgeClass}`}
                    >
                      {row.rank === 1 ? (
                        <Crown className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        `#${row.rank}`
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-bold text-ink">{row.name}</span>
                        <span
                          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            row.bestPassed ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger'
                          }`}
                        >
                          {row.bestPassed ? (
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-3 w-3" aria-hidden="true" />
                          )}
                          {row.bestPassed ? 'Lolos' : 'Belum'}
                        </span>
                      </div>
                      <p className="tabular-nums mt-0.5 text-[11px] text-muted">
                        {row.attemptCount}x tryout · Rata-rata {row.avgScore} · Terakhir {row.latestScore}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {row.attemptCount >= 2 && (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                          row.trendDirection === 'up'
                            ? 'bg-ok-soft text-ok'
                            : row.trendDirection === 'down'
                              ? 'bg-danger-soft text-danger'
                              : 'bg-elevated text-muted'
                        }`}
                      >
                        {row.trendDirection === 'up' && <TrendingUp className="h-3 w-3" />}
                        {row.trendDirection === 'down' && <TrendingDown className="h-3 w-3" />}
                        {row.trendDirection === 'flat' && <Minus className="h-3 w-3" />}
                        {row.trendDelta > 0 ? `+${row.trendDelta}` : row.trendDelta}
                      </span>
                    )}
                    <div className="text-right">
                      <span className="block font-mono text-lg font-black tabular-nums text-accent">
                        {row.bestScore}
                      </span>
                      <span className="block text-[10px] font-semibold text-muted">Terbaik</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2. Grafik Perbandingan Antar Peserta Hari Ini */}
          {!compact && compareChartData.length > 0 && (
            <div className="rounded-2xl border border-border bg-elevated/35 p-4">
              <h3 className="text-sm font-bold text-ink">Grafik Perbandingan Peserta Hari Ini</h3>
              <p className="mt-0.5 text-xs text-muted">
                Perbandingan skor terbaik dan rata-rata setiap peserta hari ini.
              </p>
              <div className="mt-3 h-56 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={compareChartData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis dataKey="name" stroke={axisColor} fontSize={11} />
                    <YAxis stroke={axisColor} fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Terbaik" fill="#0B57D0" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="Rata-rata" fill="#10B981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* 3. Grafik & Tren Per Orang */}
          {activeParticipant && (
            <div className="rounded-2xl border border-border bg-elevated/35 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <User className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-ink">
                      Grafik &amp; Tren: {activeParticipant.name}
                    </h3>
                    <p className="text-[11px] text-muted">
                      {activeParticipant.attemptCount} sesi hari ini · Klik nama pada klasemen untuk ganti peserta
                    </p>
                  </div>
                </div>

                {standings.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {standings.map((s) => (
                      <button
                        key={s.normalizedName}
                        type="button"
                        onClick={() => setSelectedNormName(s.normalizedName)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          activeParticipant.normalizedName === s.normalizedName
                            ? 'bg-accent text-accent-ink'
                            : 'bg-surface text-muted hover:text-ink'
                        }`}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-3 h-56 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={personTrendData}
                    margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis dataKey="sesi" stroke={axisColor} fontSize={11} />
                    <YAxis stroke={axisColor} fontSize={11} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="Total"
                      stroke="#0B57D0"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                    <Line type="monotone" dataKey="TWK" stroke="#F59E0B" strokeWidth={2} />
                    <Line type="monotone" dataKey="TIU" stroke="#EC4899" strokeWidth={2} />
                    <Line
                      type="monotone"
                      dataKey="TKP"
                      stroke={isDark ? '#A3E635' : '#0B6E4F'}
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
