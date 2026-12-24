import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, XCircle, BookOpen, RotateCcw } from 'lucide-react';
import { getCategoryByName, SKD_CONFIG } from '../config/skdConfig';
import { repo } from '../db/repository';
import { calculateAttemptScore, computeCategoryBreakdown } from '../engine/scoring';
import { useToastStore } from '../hooks/useToast';
import type { Attempt, Question } from '../types';
import { QuestionCard } from '../components/QuestionCard';
import { PassingGradeMeter } from '../components/VisualMotifs';
import { ResultVerdictCard } from '../components/ResultVerdictCard';

type ReviewFilter = 'all' | 'correct' | 'wrong' | 'empty' | 'flagged' | 'bookmarked';

export function HasilPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const pushToast = useToastStore((s) => s.pushToast);

  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let mounted = true;
    if (!attemptId) {
      setLoading(false);
      return;
    }
    void Promise.all([repo.getAttempt(attemptId), repo.listBookmarks()]).then(([att, bms]) => {
      if (!mounted) return;
      setAttempt(att ?? null);
      setBookmarkedIds(new Set(bms.map((b) => b.questionId)));
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [attemptId]);

  const score = useMemo(() => {
    if (!attempt) return null;
    return attempt.score ?? calculateAttemptScore(attempt.mode, attempt.questions, attempt.answers);
  }, [attempt]);

  const breakdown = useMemo(() => {
    if (!attempt) return [];
    return computeCategoryBreakdown(attempt.questions, attempt.answers);
  }, [attempt]);

  const flaggedSet = useMemo(() => new Set(attempt?.flagged ?? []), [attempt]);

  const filteredQuestions = useMemo(() => {
    if (!attempt) return [];
    return attempt.questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        const ans = attempt.answers[q.id] ?? null;
        const isCorrect =
          q.subtest === 'TKP'
            ? (q.options.find((o) => o.id === ans)?.weight ?? 0) === 5
            : ans !== null && ans === q.correctId;

        if (filter === 'correct') return isCorrect;
        if (filter === 'wrong') return ans !== null && !isCorrect;
        if (filter === 'empty') return ans === null;
        if (filter === 'flagged') return flaggedSet.has(q.id);
        if (filter === 'bookmarked') return bookmarkedIds.has(q.id);
        return true;
      });
  }, [attempt, filter, flaggedSet, bookmarkedIds]);

  const handleToggleBookmark = async (question: Question) => {
    const saved = await repo.toggleBookmark(question);
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (saved) next.add(question.id);
      else next.delete(question.id);
      return next;
    });
    pushToast(saved ? 'Soal ditandai ke bookmark.' : 'Bookmark soal dilepas.', 'info');
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-6 text-sm text-muted">
        Memuat raport hasil tryout...
      </div>
    );
  }

  if (!attempt || !score) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
        <h1 className="text-lg font-bold text-ink">Data hasil tryout tidak ditemukan</h1>
        <p className="mt-1 text-sm text-muted">
          Riwayat tryout mungkin sudah dihapus atau tautan tidak valid.
        </p>
        <Link
          to="/riwayat"
          className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
        >
          Lihat Daftar Riwayat
        </Link>
      </section>
    );
  }

  const cfg = SKD_CONFIG[attempt.mode];
  const failedSubtests: string[] = [];
  if (!score.passedTwk) failedSubtests.push(`TWK (${score.twk} < ${cfg.subtests.TWK.passingGrade})`);
  if (!score.passedTiu) failedSubtests.push(`TIU (${score.tiu} < ${cfg.subtests.TIU.passingGrade})`);
  if (!score.passedTkp) failedSubtests.push(`TKP (${score.tkp} < ${cfg.subtests.TKP.passingGrade})`);

  const subtestCards = [
    {
      label: 'TWK',
      val: score.twk,
      max: score.maxTwk,
      pg: cfg.subtests.TWK.passingGrade,
      passed: score.passedTwk,
    },
    {
      label: 'TIU',
      val: score.tiu,
      max: score.maxTiu,
      pg: cfg.subtests.TIU.passingGrade,
      passed: score.passedTiu,
    },
    {
      label: 'TKP',
      val: score.tkp,
      max: score.maxTkp,
      pg: cfg.subtests.TKP.passingGrade,
      passed: score.passedTkp,
    },
  ];

  const filterButtons: { key: ReviewFilter; label: string }[] = [
    { key: 'all', label: `Semua (${attempt.questions.length})` },
    { key: 'correct', label: 'Benar / Poin 5' },
    { key: 'wrong', label: 'Salah / < 5' },
    { key: 'empty', label: 'Kosong' },
    { key: 'flagged', label: `Ragu-ragu (${attempt.flagged.length})` },
    { key: 'bookmarked', label: 'Ditandai' },
  ];

  return (
    <div className="space-y-6">
      <ResultVerdictCard
        passed={score.passed}
        total={score.total}
        maxTotal={score.maxTotal}
        modeLabel={cfg.label}
        participantName={attempt.participantName}
        subtests={subtestCards}
      />

      {/* Raport Status Kelulusan */}
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Raport {cfg.label}
            </span>
            <h1 className="mt-1 flex items-center gap-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {score.passed ? (
                <>
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-ok" aria-hidden="true" />
                  <span className="text-ok">LOLOS PASSING GRADE</span>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6 shrink-0 text-danger" aria-hidden="true" />
                  <span className="text-danger">BELUM LOLOS PASSING GRADE</span>
                </>
              )}
            </h1>
            <p className="mt-1 text-xs text-muted">
              Dikerjakan pada {new Date(attempt.startedAt).toLocaleString('id-ID')}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-elevated px-4 py-3 text-right">
            <span className="block text-xs font-semibold text-muted">Total Skor SKD</span>
            <span className="font-mono text-2xl font-bold text-accent">
              {score.total}{' '}
              <span className="text-sm font-normal text-muted">/ {score.maxTotal}</span>
            </span>
          </div>
        </div>

        {!score.passed && failedSubtests.length > 0 && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-danger bg-danger-soft p-3 text-xs text-danger sm:text-sm"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Subtes di bawah nilai ambang batas: <strong>{failedSubtests.join(', ')}</strong>. Seluruh tiga subtes wajib memenuhi ambang batas secara bersamaan.
            </span>
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {subtestCards.map((card) => (
            <PassingGradeMeter
              key={card.label}
              label={card.label}
              score={card.val}
              maxScore={card.max}
              passingGrade={card.pg}
              passed={card.passed}
            />
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to={`/tryout?mode=${attempt.mode}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Tryout Baru (Soal Acak)</span>
          </Link>
          <Link
            to="/materi"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-elevated px-4 py-2 text-sm font-semibold text-ink hover:border-accent"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Buka Rangkuman Materi</span>
          </Link>
        </div>
      </section>

      {/* Analisis Kategori Terlemah */}
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
        <h2 className="text-base font-bold text-ink sm:text-lg">
          Analisis Performa Per Kategori (Terurut dari Terlemah)
        </h2>
        <div className="mt-3 space-y-2.5">
          {breakdown.map((item) => {
            const catMeta = getCategoryByName(item.subtest, item.category);
            return (
              <div
                key={`${item.subtest}-${item.category}`}
                className="flex flex-col gap-2 rounded-xl border border-border bg-elevated/40 p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-surface px-1.5 py-0.5 text-[11px] font-bold text-accent">
                      {item.subtest}
                    </span>
                    <span className="text-sm font-semibold text-ink">{item.category}</span>
                    <span className="font-mono text-xs text-muted">
                      ({item.earnedPoints}/{item.maxPoints} poin, {item.percentage}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface">
                    <div
                      className={`h-full rounded-full ${
                        item.percentage >= 70
                          ? 'bg-ok'
                          : item.percentage >= 50
                            ? 'bg-warn'
                            : 'bg-danger'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>

                {catMeta && (
                  <div className="flex shrink-0 gap-2">
                    <Link
                      to={`/materi/${catMeta.slug}`}
                      className="inline-flex min-h-[38px] items-center rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-accent"
                    >
                      Materi
                    </Link>
                    <Link
                      to={`/belajar/${catMeta.slug}`}
                      className="inline-flex min-h-[38px] items-center rounded-lg bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent"
                    >
                      Latihan
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Review Semua Soal & Pembahasan */}
      <section className="space-y-4">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-card">
          <h2 className="text-base font-bold text-ink sm:text-lg">Review Soal & Pembahasan</h2>
          <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Filter review soal">
            {filterButtons.map((btn) => (
              <button
                key={btn.key}
                type="button"
                role="tab"
                aria-selected={filter === btn.key}
                onClick={() => setFilter(btn.key)}
                className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  filter === btn.key
                    ? 'border-accent bg-accent text-accent-ink'
                    : 'border-border bg-elevated text-ink hover:border-accent'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-muted">
            Tidak ada soal yang cocok dengan filter ini.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map(({ q, idx }) => (
              <QuestionCard
                key={q.id}
                question={q}
                questionNumber={idx + 1}
                totalQuestions={attempt.questions.length}
                selectedId={attempt.answers[q.id] ?? null}
                showExplanation
                readOnly
                isBookmarked={bookmarkedIds.has(q.id)}
                onToggleBookmark={() => void handleToggleBookmark(q)}
                allowMateriLink
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
