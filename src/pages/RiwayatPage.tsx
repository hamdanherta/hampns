import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, History, Trash2, User, XCircle } from 'lucide-react';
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
import { repo } from '../db/repository';
import { useThemeStore } from '../hooks/useTheme';
import { useToastStore } from '../hooks/useToast';
import type { Attempt, QuestionStat } from '../types';
import { DailyLeaderboardSection } from '../components/DailyLeaderboardSection';
import { EmptyTrendGraphic } from '../components/VisualMotifs';

export function RiwayatPage() {
  const isDark = useThemeStore((s) => s.isDark);
  const pushToast = useToastStore((s) => s.pushToast);

  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [stats, setStats] = useState<QuestionStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<string | 'ALL' | null>(null);

  const loadData = useCallback(async () => {
    const [att, st] = await Promise.all([
      repo.listCompletedAttempts(),
      repo.getAllQuestionStats(),
    ]);
    setAttempts(att);
    setStats(st);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget === 'ALL') {
      await repo.clearCompletedAttempts();
      pushToast('Seluruh riwayat tryout telah dihapus.', 'info');
    } else {
      await repo.deleteAttempt(deleteTarget);
      pushToast('Satu riwayat tryout telah dihapus.', 'info');
    }
    setDeleteTarget(null);
    await loadData();
  };

  const categoryAccuracy = useMemo(() => {
    const map = new Map<
      string,
      { subtest: string; category: string; seen: number; correct: number }
    >();
    for (const s of stats) {
      const key = `${s.subtest}::${s.category}`;
      const cur = map.get(key) ?? {
        subtest: s.subtest,
        category: s.category,
        seen: 0,
        correct: 0,
      };
      cur.seen += s.seenCount;
      cur.correct += s.correctCount;
      map.set(key, cur);
    }
    return Array.from(map.values())
      .map((item) => ({
        ...item,
        pct: item.seen > 0 ? Math.round((item.correct / item.seen) * 100) : 0,
      }))
      .sort((a, b) => a.pct - b.pct);
  }, [stats]);

  const chartData = useMemo(
    () =>
      [...attempts].reverse().map((a, idx) => ({
        name: `#${idx + 1}`,
        Total: a.score?.total ?? 0,
        TWK: a.score?.twk ?? 0,
        TIU: a.score?.tiu ?? 0,
        TKP: a.score?.tkp ?? 0,
      })),
    [attempts],
  );

  const axisColor = isDark ? '#94A3B8' : '#475569';
  const gridColor = isDark ? '#2B3854' : '#CBD5E1';

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] bg-surface p-4 shadow-card sm:rounded-[20px] sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-accent-soft text-accent">
            <History className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-[20px] font-bold tracking-[-0.02em] text-ink sm:text-[24px]">
              Riwayat &amp; Statistik Tryout
            </h1>
            <p className="tabular-nums text-[13px] text-muted">
              {attempts.length} sesi selesai · Grafik &amp; akurasi per topik
            </p>
          </div>
        </div>

        {attempts.length > 0 && (
          <button
            type="button"
            onClick={() => setDeleteTarget('ALL')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-danger-soft px-4 py-2 text-xs font-semibold text-danger transition active:scale-95"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Hapus Semua Riwayat</span>
          </button>
        )}
      </section>

      {/* Klasemen, Grafik Perbandingan & Tren Per Peserta Hari Ini */}
      <DailyLeaderboardSection />

      {/* Grafik Progres */}
      {chartData.length > 0 && (
        <section className="rounded-[22px] bg-surface p-4 shadow-card sm:rounded-[20px] sm:p-6">
          <h2 className="text-[16px] font-semibold text-ink">Grafik Perkembangan Skor Subtes</h2>
          <div className="mt-3 h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="name" stroke={axisColor} fontSize={12} />
                <YAxis stroke={axisColor} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#121827' : '#FFFFFF',
                    borderColor: gridColor,
                    borderRadius: '14px',
                    color: isDark ? '#F1F5F9' : '#0F1D3A',
                  }}
                />
                <Line type="monotone" dataKey="Total" stroke="#0B57D0" strokeWidth={3} />
                <Line type="monotone" dataKey="TWK" stroke="#F59E0B" strokeWidth={2} />
                <Line type="monotone" dataKey="TIU" stroke="#EC4899" strokeWidth={2} />
                <Line type="monotone" dataKey="TKP" stroke={isDark ? '#A3E635' : '#0B6E4F'} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* Daftar Riwayat */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-ink">Daftar Sesi Tryout</h2>

        {loading ? (
          <div className="rounded-2xl border border-border bg-surface p-5 text-sm text-muted">
            Memuat riwayat tryout...
          </div>
        ) : attempts.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
            <EmptyTrendGraphic />
            <p className="mt-3 text-sm font-bold text-ink">Belum ada riwayat tryout selesai.</p>
            <Link
              to="/tryout"
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-accent px-5 py-2 text-sm font-bold text-accent-ink"
            >
              Mulai Tryout Sekarang
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {attempts.map((att) => {
              const s = att.score;
              const elapsedMin = Math.max(
                1,
                Math.round(((att.endedAt ?? att.startedAt) - att.startedAt) / 60000),
              );
              return (
                <article
                  key={att.id}
                  className="rounded-2xl border border-border bg-surface p-4 shadow-card"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-elevated px-2 py-0.5 text-xs font-bold text-ink">
                          {SKD_CONFIG[att.mode].label}
                        </span>
                        {att.participantName && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 text-xs font-bold text-accent">
                            <User className="h-3 w-3" aria-hidden="true" />
                            <span>{att.participantName}</span>
                          </span>
                        )}
                        {s && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold ${
                              s.passed ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger'
                            }`}
                          >
                            {s.passed ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{s.passed ? 'Lolos PG' : 'Belum Lolos PG'}</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-muted">
                        {new Date(att.startedAt).toLocaleString('id-ID')} | Durasi {elapsedMin} menit
                      </p>
                      {s && (
                        <p className="mt-2 font-mono text-xs font-semibold text-ink sm:text-sm">
                          TWK {s.twk} | TIU {s.tiu} | TKP {s.tkp} |{' '}
                          <span className="text-accent">
                            Total {s.total}/{s.maxTotal}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/hasil/${att.id}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>Buka Detail</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(att.id)}
                        aria-label={`Hapus riwayat ${new Date(att.startedAt).toLocaleString('id-ID')}`}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border bg-elevated px-3 py-2 text-xs font-semibold text-danger hover:border-danger"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Statistik Akurasi Per Kategori */}
      {categoryAccuracy.length > 0 && (
        <section className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
          <h2 className="text-base font-bold text-ink">Statistik Akurasi Akumulatif Per Kategori</h2>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {categoryAccuracy.map((item) => (
              <div
                key={`${item.subtest}-${item.category}`}
                className="rounded-xl border border-border bg-elevated/50 p-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-bold text-ink">
                    [{item.subtest}] {item.category}
                  </span>
                  <span className="shrink-0 font-mono font-bold text-accent">
                    {item.pct}% ({item.correct}/{item.seen})
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    className={`h-full rounded-full ${
                      item.pct >= 70 ? 'bg-ok' : item.pct >= 50 ? 'bg-warn' : 'bg-danger'
                    }`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Dialog Konfirmasi Hapus */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="del-riwayat-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 shadow-lift"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="del-riwayat-title" className="text-base font-bold text-ink">
              {deleteTarget === 'ALL' ? 'Hapus Semua Riwayat?' : 'Hapus Riwayat Ini?'}
            </h2>
            <p className="mt-2 text-sm text-muted">
              Tindakan ini tidak dapat dibatalkan kecuali kamu sudah membuat file backup sebelumnya.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] rounded-xl border border-border bg-elevated px-4 py-2 text-sm font-semibold text-ink"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                className="min-h-[44px] rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
