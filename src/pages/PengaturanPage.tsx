import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { Brain, ChevronRight, Download, Info, Monitor, Moon, Sun, Trash2, Upload } from 'lucide-react';
import { APP_DEVELOPER, APP_VERSION } from '../config/skdConfig';
import { repo, validateQuestionArrayJson } from '../db/repository';
import { exportJsonFile } from '../engine/fileExport';
import { useThemeStore } from '../hooks/useTheme';
import { useToastStore } from '../hooks/useToast';
import type { FontSizeScale, Question, ThemePreference } from '../types';
import { CustomQuestionForm } from '../components/CustomQuestionForm';
import { ReminderSettingsSection } from '../components/ReminderSettingsSection';
import { UpdateCheckerSection } from '../components/UpdateCheckerSection';

export function PengaturanPage() {
  const { theme, fontSize, setTheme, setFontSize } = useThemeStore();
  const pushToast = useToastStore((s) => s.pushToast);

  const [customQuestions, setCustomQuestions] = useState<Question[]>([]);
  const [importStrategy, setImportStrategy] = useState<'merge' | 'replace'>('merge');
  const [importError, setImportError] = useState<string | null>(null);
  const [questionImportError, setQuestionImportError] = useState<string | null>(null);

  // Konfirmasi ganda reset data
  const [resetStep, setResetStep] = useState<0 | 1>(0);
  const [resetConfirmText, setResetConfirmText] = useState('');

  const loadCustomQuestions = useCallback(async () => {
    setCustomQuestions(await repo.listCustomQuestions());
  }, []);

  useEffect(() => {
    void loadCustomQuestions();
  }, [loadCustomQuestions]);

  const handleSaveCustomQuestion = async (q: Question) => {
    await repo.saveCustomQuestion(q);
    await loadCustomQuestions();
    pushToast('Soal kustom berhasil disimpan dan ikut teracak pada latihan/tryout.', 'success');
  };

  const handleDeleteCustomQuestion = async (id: string) => {
    await repo.deleteCustomQuestion(id);
    await loadCustomQuestions();
    pushToast('Soal kustom dihapus.', 'info');
  };

  const handleImportQuestionsFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setQuestionImportError(null);

    const text = await file.text();
    const res = validateQuestionArrayJson(text);
    if (!res.ok || !res.data) {
      setQuestionImportError(res.errors.join(' '));
      pushToast('Impor soal ditolak karena format tidak valid.', 'error');
      return;
    }

    await repo.saveCustomQuestionsBulk(res.data);
    await loadCustomQuestions();
    pushToast(`Berhasil mengimpor ${res.data.length} soal kustom.`, 'success');
  };

  const handleExportBackup = async () => {
    const payload = await repo.exportBackup();
    const fileName = `hampns-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const jsonText = JSON.stringify(payload, null, 2);
    const res = await exportJsonFile(fileName, jsonText);
    if (res.cancelled) return;
    if (!res.ok) {
      pushToast(res.error ?? 'Gagal mengekspor file backup JSON.', 'error');
      return;
    }
    if (res.method === 'android') {
      pushToast(`Backup JSON tersimpan di ${res.location}.`, 'success');
    } else if (res.method === 'electron') {
      pushToast(`Backup JSON tersimpan di ${res.location}.`, 'success');
    } else if (res.method === 'clipboard') {
      pushToast('Backup JSON disalin ke clipboard.', 'info');
    } else {
      pushToast('File backup JSON berhasil diunduh.', 'success');
    }
  };

  const handleImportBackupFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError(null);

    const text = await file.text();
    const res = await repo.importBackup(text, importStrategy);
    if (!res.ok) {
      setImportError(res.errors.join(' '));
      pushToast('Impor backup gagal. Data lama tetap aman.', 'error');
      return;
    }

    await loadCustomQuestions();
    pushToast('Data backup berhasil dipulihkan!', 'success');
  };

  const handleExecuteReset = async () => {
    if (resetConfirmText.trim().toUpperCase() !== 'RESET') return;
    await repo.resetAllData();
    await loadCustomQuestions();
    setResetStep(0);
    setResetConfirmText('');
    pushToast('Seluruh data lokal berhasil direset.', 'warning');
  };

  const themeOptions: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Terang', icon: Sun },
    { value: 'dark', label: 'Gelap', icon: Moon },
    { value: 'system', label: 'Sistem', icon: Monitor },
  ];

  const fontOptions: { value: FontSizeScale; label: string }[] = [
    { value: 'small', label: 'Kecil' },
    { value: 'medium', label: 'Sedang' },
    { value: 'large', label: 'Besar' },
  ];

  return (
    <div className="space-y-5">
      {/* Pintasan Tes IQ Standar di bagian paling atas Pengaturan */}
      <Link
        to="/tes-iq"
        className="group flex items-center justify-between gap-3 rounded-[22px] bg-gradient-to-r from-[#0B57D0] to-[#237BFF] p-5 text-white shadow-[0_14px_34px_rgba(11,87,208,0.28)] transition hover:brightness-105 active:scale-[0.99] sm:rounded-[20px] sm:p-6"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
            <Brain className="h-6 w-6 text-white" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[16px] font-bold leading-snug text-white sm:text-[18px]">
              Tes IQ Standar &amp; Sertifikat JPG
            </p>
            <p className="mt-0.5 text-xs text-white/85">
              Ukur skor IQ 4 domain kognitif · Simpan JPG &amp; bagikan ke sosmed
            </p>
          </div>
        </div>
        <ChevronRight
          className="h-5 w-5 shrink-0 text-white/90 transition group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>

      <section className="rounded-[22px] bg-surface p-5 shadow-card sm:rounded-[20px] sm:p-6">
        <h1 className="text-[20px] font-bold tracking-[-0.02em] text-ink sm:text-[24px]">Pengaturan</h1>
        <p className="mt-1 text-[13px] text-muted">
          Sesuaikan tampilan, ukuran huruf soal, pengingat alarm, cek update GitHub, dan backup data lokal.
        </p>
      </section>

      {/* Tema & Ukuran Font (Full Capsule Segmented Controls) */}
      <section className="rounded-[22px] bg-surface p-5 shadow-card sm:rounded-[20px] sm:p-6">
        <h2 className="text-[16px] font-semibold text-ink">Tampilan &amp; Kenyamanan Baca</h2>

        <div className="mt-4 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-subtle">Tema Tampilan</p>
            <div
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-elevated p-1.5"
              role="radiogroup"
              aria-label="Pilih tema tampilan"
            >
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={opt.label}
                    title={opt.label}
                    onClick={() => setTheme(opt.value)}
                    className={`inline-flex h-11 w-12 items-center justify-center rounded-full transition active:scale-95 ${
                      active
                        ? 'bg-accent text-accent-ink shadow-card'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-subtle">Ukuran Font Soal</p>
            <div
              className="mt-2 inline-flex flex-wrap gap-1.5 rounded-full bg-elevated p-1"
              role="radiogroup"
              aria-label="Pilih ukuran font soal"
            >
              {fontOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={fontSize === opt.value}
                  onClick={() => setFontSize(opt.value)}
                  className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition active:scale-[0.97] sm:text-sm ${
                    fontSize === opt.value
                      ? 'bg-accent text-accent-ink shadow-card'
                      : 'text-ink hover:text-accent'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="question-prose mt-3 rounded-[16px] bg-elevated p-3.5 text-ink">
              Pratinjau teks soal: Setiap peserta seleksi SKD CPNS mengerjakan 110 soal dalam waktu 100 menit secara teliti.
            </p>
          </div>
        </div>
      </section>

      {/* Pengingat & Alarm Belajar */}
      <ReminderSettingsSection />

      {/* Cek Update dari GitHub */}
      <UpdateCheckerSection />

      {/* Bank Soal Kustom */}
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-ink">Bank Soal Kustom</h2>
            <p className="text-xs text-muted">
              Tambahkan soal sendiri atau impor file .json agar langsung ikut teracak di Mode Belajar dan Tryout.
            </p>
          </div>

          <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-accent bg-accent-soft px-3.5 py-2 text-xs font-semibold text-accent">
            <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Impor Soal (.json)</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleImportQuestionsFile(e)}
              className="sr-only"
              aria-label="Impor file soal JSON"
            />
          </label>
        </div>

        {questionImportError && (
          <div role="alert" className="mt-3 rounded-xl border border-danger bg-danger-soft p-3 text-xs text-danger">
            {questionImportError}
          </div>
        )}

        <div className="mt-4 border-t border-border pt-4">
          <CustomQuestionForm onSaved={handleSaveCustomQuestion} />
        </div>

        <div className="mt-5 border-t border-border pt-4">
          <h3 className="text-sm font-bold text-ink">
            Soal Kustom Tersimpan ({customQuestions.length})
          </h3>
          {customQuestions.length === 0 ? (
            <p className="mt-1 text-xs text-muted">Belum ada soal kustom yang ditambahkan.</p>
          ) : (
            <ul className="mt-2.5 space-y-2">
              {customQuestions.map((q) => (
                <li
                  key={q.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-border bg-elevated/50 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <span className="rounded bg-surface px-1.5 py-0.5 text-[11px] font-bold text-accent">
                      {q.subtest} · {q.category}
                    </span>
                    <p className="mt-1 break-words text-xs text-ink sm:text-sm">{q.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCustomQuestion(q.id)}
                    aria-label={`Hapus soal kustom ${q.id}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-danger hover:border-danger"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-2xl border border-border bg-surface p-4 shadow-card sm:p-6">
        <h2 className="text-base font-bold text-ink">Backup & Restore Data Lokal</h2>
        <p className="mt-1 text-xs text-muted">
          Mencakup seluruh riwayat tryout, bookmark soal, statistik belajar, progres baca dan bookmark materi, serta soal kustom.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleExportBackup()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Ekspor Backup (.json)</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="backup-strategy" className="text-xs font-semibold text-muted">
              Mode impor:
            </label>
            <select
              id="backup-strategy"
              value={importStrategy}
              onChange={(e) => setImportStrategy(e.target.value as 'merge' | 'replace')}
              className="min-h-[44px] rounded-xl border border-border bg-canvas px-3 py-2 text-xs font-semibold text-ink"
            >
              <option value="merge">Gabungkan dengan data sekarang</option>
              <option value="replace">Timpa seluruh data lama</option>
            </select>

            <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-elevated px-3.5 py-2 text-xs font-semibold text-ink hover:border-accent">
              <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Impor Backup (.json)</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleImportBackupFile(e)}
                className="sr-only"
                aria-label="Impor file backup JSON"
              />
            </label>
          </div>
        </div>

        {importError && (
          <div role="alert" className="mt-3 rounded-xl border border-danger bg-danger-soft p-3 text-xs text-danger">
            {importError}
          </div>
        )}
      </section>

      {/* Reset Data (Konfirmasi Ganda) */}
      <section className="rounded-2xl border border-danger/50 bg-surface p-4 shadow-card sm:p-6">
        <h2 className="text-base font-bold text-danger">Reset Semua Data Lokal</h2>
        <p className="mt-1 text-xs text-muted">
          Menghapus seluruh riwayat tryout, bookmark, statistik soal, progres materi, dan soal kustom dari perangkat ini.
        </p>

        {resetStep === 0 ? (
          <button
            type="button"
            onClick={() => setResetStep(1)}
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-danger bg-danger-soft px-4 py-2 text-sm font-semibold text-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Reset Semua Data</span>
          </button>
        ) : (
          <div className="mt-3 space-y-3 rounded-xl border border-danger bg-danger-soft/60 p-4">
            <label htmlFor="reset-confirm-input" className="block text-xs font-bold text-danger">
              Konfirmasi ganda: ketik RESET untuk menghapus seluruh data secara permanen.
            </label>
            <input
              id="reset-confirm-input"
              type="text"
              value={resetConfirmText}
              onChange={(e) => setResetConfirmText(e.target.value)}
              placeholder="Ketik RESET"
              className="min-h-[44px] w-full max-w-xs rounded-xl border border-danger bg-surface px-3 py-2 font-mono text-sm text-ink"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setResetStep(0);
                  setResetConfirmText('');
                }}
                className="min-h-[44px] rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-ink"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={resetConfirmText.trim().toUpperCase() !== 'RESET'}
                onClick={() => void handleExecuteReset()}
                className="min-h-[44px] rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white disabled:opacity-45"
              >
                Hapus Permanen Sekarang
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Info Aplikasi & Catatan Resmi */}
      <section className="rounded-[22px] bg-surface p-5 shadow-card sm:rounded-[20px] sm:p-6">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <div className="min-w-0 space-y-1 text-xs leading-relaxed text-muted">
            <p className="font-bold text-ink">HamPNS v{APP_VERSION}</p>
            <p className="font-semibold text-ink">Pengembang {APP_DEVELOPER}</p>
            <p>
              Seluruh bank soal awal dan rangkuman materi adalah bahan latihan mandiri buatan untuk persiapan belajar SKD CPNS. Selalu cocokkan ketentuan resmi seleksi terbaru dengan pengumuman BKN dan KemenPANRB.
            </p>
            <p>
              Seluruh data disimpan secara lokal (IndexedDB) tanpa server eksternal dan dapat dijalankan offline.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
