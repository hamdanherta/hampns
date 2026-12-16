import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Eye,
  Infinity as InfinityIcon,
  RotateCcw,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_GROUPS,
  getCategoryBySlug,
  type CategoryMeta,
} from '../config/skdConfig';
import { getStaticQuestionsByCategory } from '../data';
import { getMateriBySlug } from '../data/materi';
import { repo } from '../db/repository';
import { shuffleQuestionOptions } from '../engine/randomizer';
import { createRng } from '../engine/seededRandom';
import { generateQuestionByKey } from '../generators';
import { useToastStore } from '../hooks/useToast';
import type { MateriProgressRecord, OptionId, Question } from '../types';
import { MateriDrawer } from '../components/MateriDrawer';
import { QuestionCard } from '../components/QuestionCard';
import { getCategoryIcon, getSubtestAccentClasses } from '../config/categoryVisuals';

type SpecialMode = 'bookmarks' | 'wrong';

export function BelajarPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const pushToast = useToastStore((s) => s.pushToast);

  const [bookmarkCount, setBookmarkCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [groupFilter, setGroupFilter] = useState<string>('ALL');

  // State sesi belajar aktif
  const [activeCategory, setActiveCategory] = useState<CategoryMeta | null>(null);
  const [specialMode, setSpecialMode] = useState<SpecialMode | null>(null);
  const [queue, setQueue] = useState<Question[]>([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedId, setSelectedId] = useState<OptionId | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  // Drawer rangkuman materi
  const [drawerSlug, setDrawerSlug] = useState<string | null>(null);
  const [drawerProgress, setDrawerProgress] = useState<MateriProgressRecord | undefined>(undefined);

  const refreshCounts = useCallback(async () => {
    const [bms, wrongs] = await Promise.all([repo.listBookmarks(), repo.listWrongQuestions()]);
    setBookmarkCount(bms.length);
    setWrongCount(wrongs.length);
  }, []);

  useEffect(() => {
    void refreshCounts();
  }, [refreshCounts]);

  const loadQuestionIntoSession = useCallback(async (q: Question) => {
    setCurrentQuestion(q);
    setSelectedId(null);
    setRevealed(false);
    setIsBookmarked(await repo.isBookmarked(q.id));
  }, []);

  const startCategorySession = useCallback(
    async (cat: CategoryMeta) => {
      setActiveCategory(cat);
      setSpecialMode(null);
      setSessionCount(1);

      if (cat.generatorKey) {
        const q = generateQuestionByKey(cat.generatorKey);
        setQueue([]);
        setQueueIndex(0);
        await loadQuestionIntoSession(q);
        return;
      }

      const [customs, statsMap] = await Promise.all([
        repo.listCustomQuestions(),
        repo.getQuestionStatsMap(),
      ]);
      const bankPool = getStaticQuestionsByCategory(cat.subtest, cat.name);
      const customPool = customs.filter(
        (q) => q.subtest === cat.subtest && q.category.toLowerCase() === cat.name.toLowerCase(),
      );
      const combined = [...bankPool, ...customPool];

      const rng = createRng();
      const sorted = [...combined].sort((a, b) => {
        const sa = statsMap.get(a.id);
        const sb = statsMap.get(b.id);
        const tierA = !sa ? 0 : sa.wrongCount > 0 && !sa.lastCorrect ? 1 : 2;
        const tierB = !sb ? 0 : sb.wrongCount > 0 && !sb.lastCorrect ? 1 : 2;
        if (tierA !== tierB) return tierA - tierB;
        return rng() - 0.5;
      });
      const prepared = sorted.map((q) => shuffleQuestionOptions(q, createRng()));
      setQueue(prepared);
      setQueueIndex(0);
      if (prepared[0]) {
        await loadQuestionIntoSession(prepared[0]);
      } else {
        setCurrentQuestion(null);
      }
    },
    [loadQuestionIntoSession],
  );

  const startSpecialSession = useCallback(
    async (mode: SpecialMode) => {
      setActiveCategory(null);
      setSpecialMode(mode);
      setSessionCount(1);

      const items: Question[] =
        mode === 'bookmarks'
          ? (await repo.listBookmarks()).map((b) => b.question)
          : (await repo.listWrongQuestions())
              .map((w) => w.snapshot)
              .filter((q): q is Question => Boolean(q));

      setQueue(items);
      setQueueIndex(0);
      if (items[0]) {
        await loadQuestionIntoSession(items[0]);
      } else {
        setCurrentQuestion(null);
      }
    },
    [loadQuestionIntoSession],
  );

  useEffect(() => {
    if (!slug) {
      setActiveCategory(null);
      setSpecialMode(null);
      setCurrentQuestion(null);
      return;
    }
    if (slug === 'bookmark') {
      void startSpecialSession('bookmarks');
      return;
    }
    if (slug === 'pernah-salah') {
      void startSpecialSession('wrong');
      return;
    }
    const found = getCategoryBySlug(slug);
    if (found) {
      void startCategorySession(found);
    }
  }, [slug, startCategorySession, startSpecialSession]);

  const handleSelectAnswer = async (optId: OptionId) => {
    if (!currentQuestion) return;
    setSelectedId(optId);
    setRevealed(true);

    const isCorrect =
      currentQuestion.subtest === 'TKP'
        ? (currentQuestion.options.find((o) => o.id === optId)?.weight ?? 0) === 5
        : optId === currentQuestion.correctId;

    await repo.recordQuestionOutcome(currentQuestion, isCorrect);
    void refreshCounts();
  };

  const handleNextQuestion = async () => {
    if (activeCategory?.generatorKey) {
      const nextQ = generateQuestionByKey(activeCategory.generatorKey);
      setSessionCount((c) => c + 1);
      await loadQuestionIntoSession(nextQ);
      return;
    }

    if (queue.length === 0) return;
    const nextIdx = (queueIndex + 1) % queue.length;
    setQueueIndex(nextIdx);
    setSessionCount((c) => c + 1);
    const baseQ = queue[nextIdx]!;
    const readyQ = specialMode ? baseQ : shuffleQuestionOptions(baseQ, createRng());
    await loadQuestionIntoSession(readyQ);
  };

  const handleToggleBookmark = async () => {
    if (!currentQuestion) return;
    const saved = await repo.toggleBookmark(currentQuestion);
    setIsBookmarked(saved);
    pushToast(saved ? 'Soal disimpan ke daftar bookmark.' : 'Soal dihapus dari bookmark.', 'info');
    void refreshCounts();
  };

  const handleOpenMateri = async (materiSlug: string) => {
    const prog = await repo.getMateriProgress(materiSlug);
    setDrawerProgress(prog);
    setDrawerSlug(materiSlug);
  };

  const handleToggleMateriRead = async (mSlug: string) => {
    const next = await repo.setMateriProgress(mSlug, { isRead: !drawerProgress?.isRead });
    setDrawerProgress(next);
  };

  const handleToggleMateriBookmark = async (mSlug: string) => {
    const next = await repo.setMateriProgress(mSlug, {
      isBookmarked: !drawerProgress?.isBookmarked,
    });
    setDrawerProgress(next);
  };

  // --- TAMPILAN PILIH KATEGORI ---
  if (!activeCategory && !specialMode) {
    const visibleGroups =
      groupFilter === 'ALL'
        ? CATEGORY_GROUPS
        : CATEGORY_GROUPS.filter((g) => g === groupFilter);

    return (
      <div className="space-y-5">
        <section className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <BookOpen className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  Mode Belajar Per Kategori
                </h1>
                <p className="text-xs text-muted">Tanpa timer · Langsung pembahasan</p>
              </div>
            </div>
          </div>

          {/* Pintasan Khusus: Bookmark & Soal Pernah Salah */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => navigate('/belajar/bookmark')}
              className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-border bg-elevated/70 px-3.5 py-2.5 text-left transition hover:border-warn active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warn-soft text-warn">
                  <Bookmark className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="block truncate text-sm font-bold text-ink">
                    Soal Ditandai (Bookmark)
                  </span>
                  <span className="block truncate text-xs text-muted">Ulang soal pilihan</span>
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-surface px-2.5 py-1 font-mono text-xs font-bold text-ink">
                {bookmarkCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/belajar/pernah-salah')}
              className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-border bg-elevated/70 px-3.5 py-2.5 text-left transition hover:border-danger active:scale-[0.99]"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
                  <RotateCcw className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="block truncate text-sm font-bold text-ink">
                    Soal Pernah Salah
                  </span>
                  <span className="block truncate text-xs text-muted">Perbaiki kelemahan</span>
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-surface px-2.5 py-1 font-mono text-xs font-bold text-ink">
                {wrongCount}
              </span>
            </button>
          </div>

          {/* Filter Subtes Visual */}
          <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Filter subtes belajar">
            {['ALL', ...CATEGORY_GROUPS].map((grp) => {
              const active = groupFilter === grp;
              return (
                <button
                  key={grp}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGroupFilter(grp)}
                  className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-border bg-elevated text-ink hover:border-accent'
                  }`}
                >
                  {grp === 'ALL' ? 'Semua (21)' : grp}
                </button>
              );
            })}
          </div>
        </section>

        {visibleGroups.map((group) => {
          const items = CATEGORIES.filter((c) => c.group === group);
          return (
            <section key={group} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted">{group}</h2>
                <span className="font-mono text-xs text-muted">{items.length} topik</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((cat) => {
                  const Icon = getCategoryIcon(cat.slug);
                  const style = getSubtestAccentClasses(cat.subtest);
                  const staticCount = getStaticQuestionsByCategory(cat.subtest, cat.name).length;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => navigate(`/belajar/${cat.slug}`)}
                      className="flex min-h-[72px] items-center gap-3.5 rounded-2xl border border-border bg-surface p-3.5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-accent active:scale-[0.99]"
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block break-words text-sm font-bold text-ink">
                          {cat.name}
                        </span>
                        <div className="mt-1 flex items-center gap-1.5">
                          {cat.generatorKey ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-bold text-accent">
                              <InfinityIcon className="h-3 w-3" aria-hidden="true" />
                              <span>Acak</span>
                            </span>
                          ) : (
                            <span className="rounded-md bg-elevated px-2 py-0.5 font-mono text-[11px] font-semibold text-muted">
                              {staticCount} soal
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  // --- TAMPILAN SESI BELAJAR AKTIF ---
  const sessionTitle = activeCategory
    ? `${activeCategory.group}: ${activeCategory.name}`
    : specialMode === 'bookmarks'
      ? 'Latihan Ulang Soal Ditandai (Bookmark)'
      : 'Latihan Ulang Soal Pernah Salah';

  const currentMateriSlug = currentQuestion?.materiSlug ?? activeCategory?.slug;
  const drawerEntry = drawerSlug ? getMateriBySlug(drawerSlug) ?? null : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/belajar')}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-ink hover:border-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Pilih Kategori</span>
        </button>

        {currentMateriSlug && (
          <button
            type="button"
            onClick={() => void handleOpenMateri(currentMateriSlug)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-accent bg-accent-soft px-3.5 py-2 text-sm font-semibold text-accent transition active:scale-[0.98]"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Lihat Rangkuman</span>
          </button>
        )}
      </div>

      <div>
        <h1 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{sessionTitle}</h1>
        <p className="text-xs text-muted">
          {activeCategory?.generatorKey
            ? `Soal latihan ke-${sessionCount} (mode generator tanpa batas)`
            : queue.length > 0
              ? `Soal ${queueIndex + 1} dari ${queue.length}`
              : 'Belum ada soal di daftar ini.'}
        </p>
      </div>

      {!currentQuestion ? (
        <section className="rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
          <p className="text-sm font-semibold text-ink">
            {specialMode === 'bookmarks'
              ? 'Belum ada soal yang kamu tandai (bookmark).'
              : 'Belum ada catatan soal yang pernah salah.'}
          </p>
          <p className="mt-1 text-xs text-muted">
            Mulai latihan pada salah satu kategori atau kerjakan tryout terlebih dahulu, lalu tandai soal sulit untuk diulang di sini.
          </p>
          <button
            type="button"
            onClick={() => navigate('/belajar')}
            className="mt-4 min-h-[44px] rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            Kembali ke Daftar Kategori
          </button>
        </section>
      ) : (
        <>
          <QuestionCard
            question={currentQuestion}
            questionNumber={sessionCount}
            selectedId={selectedId}
            onSelect={(id) => void handleSelectAnswer(id)}
            showExplanation={revealed}
            isBookmarked={isBookmarked}
            onToggleBookmark={() => void handleToggleBookmark()}
            allowMateriLink
            onOpenMateriDrawer={(mSlug) => void handleOpenMateri(mSlug)}
          />

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {!revealed ? (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-accent"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                <span>Intip Pembahasan</span>
              </button>
            ) : (
              <span className="text-xs font-medium text-muted">
                Pembahasan ditampilkan. Kamu dapat lanjut ke soal berikutnya.
              </span>
            )}

            <button
              type="button"
              onClick={() => void handleNextQuestion()}
              className="ml-auto inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition active:scale-[0.98]"
            >
              <span>Soal Berikutnya</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}

      <MateriDrawer
        entry={drawerEntry}
        progress={drawerProgress}
        onClose={() => setDrawerSlug(null)}
        onToggleRead={(mSlug) => void handleToggleMateriRead(mSlug)}
        onToggleBookmark={(mSlug) => void handleToggleMateriBookmark(mSlug)}
      />
    </div>
  );
}
