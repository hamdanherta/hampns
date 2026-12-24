import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Bookmark, CheckCircle2, ChevronDown, ChevronUp, Search } from 'lucide-react';
import { CATEGORY_GROUPS } from '../config/skdConfig';
import { MATERI_LIST, searchMateri } from '../data/materi';
import { repo } from '../db/repository';
import { useToastStore } from '../hooks/useToast';
import type { MateriProgressRecord } from '../types';
import { MateriContent } from '../components/MateriContent';
import { ProgressRing } from '../components/VisualMotifs';
import { getCategoryIcon, getSubtestAccentClasses } from '../config/categoryVisuals';

type MateriFilter = 'all' | 'unread' | 'bookmarked';

export function MateriPage() {
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const pushToast = useToastStore((s) => s.pushToast);

  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<MateriFilter>('all');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(routeSlug ?? MATERI_LIST[0]?.slug ?? null);
  const [progressMap, setProgressMap] = useState<Record<string, MateriProgressRecord>>({});

  useEffect(() => {
    if (routeSlug) {
      setExpandedSlug(routeSlug);
      setQuery('');
      setGroupFilter('ALL');
      setStatusFilter('all');
    }
  }, [routeSlug]);

  useEffect(() => {
    let mounted = true;
    void repo.listMateriProgress().then((records) => {
      if (!mounted) return;
      const map: Record<string, MateriProgressRecord> = {};
      for (const rec of records) map[rec.slug] = rec;
      setProgressMap(map);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleToggleRead = async (slug: string) => {
    const current = progressMap[slug];
    const next = await repo.setMateriProgress(slug, { isRead: !current?.isRead });
    setProgressMap((prev) => ({ ...prev, [slug]: next }));
    pushToast(next.isRead ? 'Materi ditandai sudah dibaca.' : 'Tanda sudah dibaca dilepas.', 'success');
  };

  const handleToggleBookmark = async (slug: string) => {
    const current = progressMap[slug];
    const next = await repo.setMateriProgress(slug, { isBookmarked: !current?.isBookmarked });
    setProgressMap((prev) => ({ ...prev, [slug]: next }));
    pushToast(next.isBookmarked ? 'Materi ditambahkan ke bookmark.' : 'Bookmark materi dihapus.', 'info');
  };

  const filtered = useMemo(() => {
    const byQuery = searchMateri(query);
    return byQuery.filter((entry) => {
      if (groupFilter !== 'ALL' && (entry.subGroup ?? entry.subtest) !== groupFilter) {
        return false;
      }
      const prog = progressMap[entry.slug];
      if (statusFilter === 'unread' && prog?.isRead) return false;
      if (statusFilter === 'bookmarked' && !prog?.isBookmarked) return false;
      return true;
    });
  }, [query, groupFilter, statusFilter, progressMap]);

  const readCount = useMemo(
    () => MATERI_LIST.filter((m) => progressMap[m.slug]?.isRead).length,
    [progressMap],
  );
  const readPct = Math.round((readCount / MATERI_LIST.length) * 100);

  return (
    <div className="space-y-5">
      {/* Header & Progres Baca Visual */}
      <section className="rounded-[22px] bg-surface p-4 shadow-card sm:rounded-[20px] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h1 className="text-[20px] font-bold tracking-[-0.02em] text-ink sm:text-[24px]">
              Rangkuman Materi &amp; Rumus Cepat
            </h1>
            <p className="mt-0.5 text-[13px] text-muted">
              21 kategori · Flashcard rumus · Contoh &amp; tips waktu
            </p>
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl bg-elevated px-3.5 py-2">
            <ProgressRing percent={readPct} size={46} strokeWidth={5} colorClass="text-accent" label={`${readPct}%`} />
            <div className="text-left">
              <span className="tabular-nums block text-xs font-bold text-ink">
                {readCount}/{MATERI_LIST.length}
              </span>
              <span className="block text-[11px] text-muted">Dibaca</span>
            </div>
          </div>
        </div>

        {/* Pencarian & Filter */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <label htmlFor="materi-search" className="sr-only">
              Cari materi atau rumus cepat
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
              aria-hidden="true"
            />
            <input
              id="materi-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari: matriks, silogisme, KTSP, gratifikasi..."
              className="min-h-[44px] w-full rounded-full border border-border bg-canvas py-2 pl-10 pr-4 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="materi-status-filter" className="sr-only">
              Filter status baca
            </label>
            <select
              id="materi-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as MateriFilter)}
              className="min-h-[44px] w-full rounded-full border border-border bg-canvas px-4 py-2 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="all">Semua status</option>
              <option value="unread">Belum dibaca</option>
              <option value="bookmarked">Materi ditandai</option>
            </select>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5" role="tablist" aria-label="Filter kelompok subtes">
          {['ALL', ...CATEGORY_GROUPS].map((grp) => {
            const active = groupFilter === grp;
            return (
              <button
                key={grp}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setGroupFilter(grp)}
                className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-[0.97] ${
                  active
                    ? 'bg-accent text-accent-ink'
                    : 'bg-elevated text-ink hover:bg-accent-soft hover:text-accent'
                }`}
              >
                {grp === 'ALL' ? 'Semua' : grp}
              </button>
            );
          })}
        </div>
      </section>

      {/* Daftar Accordion Materi */}
      {filtered.length === 0 ? (
        <section className="rounded-[22px] bg-surface p-6 text-center shadow-card">
          <p className="text-sm font-semibold text-ink">
            Tidak ada materi yang cocok dengan pencarian atau filter saat ini.
          </p>
          <p className="mt-1 text-xs text-muted">
            Ubah kata kunci pencarian atau pilih filter "Semua Subtes" untuk menampilkan seluruh 21 kategori.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGroupFilter('ALL');
              setStatusFilter('all');
            }}
            className="mt-4 min-h-[44px] rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-ink transition hover:bg-accent-hover"
          >
            Tampilkan Semua Materi
          </button>
        </section>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => {
            const isOpen = expandedSlug === entry.slug;
            const prog = progressMap[entry.slug];
            const Icon = getCategoryIcon(entry.slug);
            const style = getSubtestAccentClasses(entry.subtest);

            return (
              <article
                key={entry.slug}
                className="overflow-hidden rounded-[20px] bg-surface shadow-card"
              >
                <button
                  type="button"
                  onClick={() => setExpandedSlug(isOpen ? null : entry.slug)}
                  aria-expanded={isOpen}
                  className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-elevated/50 sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${style.badge}`}>
                          {entry.subGroup ?? entry.subtest}
                        </span>
                        {prog?.isRead && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-ok-soft px-2 py-0.5 text-[11px] font-semibold text-ok">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Dibaca</span>
                          </span>
                        )}
                        {prog?.isBookmarked && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-warn-soft px-2 py-0.5 text-[11px] font-semibold text-warn">
                            <Bookmark className="h-3 w-3 fill-current" aria-hidden="true" />
                            <span>Ditandai</span>
                          </span>
                        )}
                      </div>
                      <h2 className="mt-0.5 break-words text-sm font-bold text-ink sm:text-base">
                        {entry.category}
                      </h2>
                    </div>
                  </div>

                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-border p-4 sm:p-5">
                    <MateriContent
                      entry={entry}
                      progress={prog}
                      onToggleRead={handleToggleRead}
                      onToggleBookmark={handleToggleBookmark}
                      showPracticeLink
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
