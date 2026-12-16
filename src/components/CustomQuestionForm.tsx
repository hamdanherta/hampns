import { useState, type FormEvent } from 'react';
import { PlusCircle } from 'lucide-react';
import { CATEGORIES } from '../config/skdConfig';
import { validateQuestionObject } from '../db/repository';
import type { OptionId, Question, Subtest } from '../types';

const OPTION_IDS: readonly OptionId[] = ['A', 'B', 'C', 'D', 'E'];

interface CustomQuestionFormProps {
  onSaved: (question: Question) => Promise<void> | void;
}

export function CustomQuestionForm({ onSaved }: CustomQuestionFormProps) {
  const [subtest, setSubtest] = useState<Subtest>('TWK');
  const defaultCat = CATEGORIES.find((c) => c.subtest === 'TWK')?.name ?? 'Nasionalisme';
  const [category, setCategory] = useState<string>(defaultCat);
  const [body, setBody] = useState('');
  const [optionTexts, setOptionTexts] = useState<Record<OptionId, string>>({
    A: '',
    B: '',
    C: '',
    D: '',
    E: '',
  });
  const [tkpWeights, setTkpWeights] = useState<Record<OptionId, number>>({
    A: 5,
    B: 4,
    C: 3,
    D: 2,
    E: 1,
  });
  const [correctId, setCorrectId] = useState<OptionId>('A');
  const [explanationText, setExplanationText] = useState('');
  const [quickTip, setQuickTip] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const categoriesForSubtest = CATEGORIES.filter((c) => c.subtest === subtest);

  const handleSubtestChange = (next: Subtest) => {
    setSubtest(next);
    const first = CATEGORIES.find((c) => c.subtest === next)?.name ?? '';
    setCategory(first);
    setErrors([]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const matchedCat = CATEGORIES.find(
      (c) => c.subtest === subtest && c.name === category,
    );

    const payload = {
      subtest,
      category,
      body,
      options: OPTION_IDS.map((id) => ({
        id,
        text: optionTexts[id],
        weight: subtest === 'TKP' ? tkpWeights[id] : undefined,
      })),
      correctId: subtest === 'TKP' ? undefined : correctId,
      explanation: explanationText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      quickTip: quickTip.trim() || undefined,
      materiSlug: matchedCat?.slug,
    };

    const result = validateQuestionObject(payload);
    if (!result.ok || !result.data) {
      setErrors(result.errors);
      return;
    }

    setErrors([]);
    await onSaved(result.data);
    setBody('');
    setOptionTexts({ A: '', B: '', C: '', D: '', E: '' });
    setExplanationText('');
    setQuickTip('');
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-danger bg-danger-soft p-3 text-xs text-danger"
        >
          <p className="font-bold">Periksa isian berikut:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {errors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="cq-subtest" className="block text-xs font-bold text-ink">
            Subtes
          </label>
          <select
            id="cq-subtest"
            value={subtest}
            onChange={(e) => handleSubtestChange(e.target.value as Subtest)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
          >
            <option value="TWK">TWK</option>
            <option value="TIU">TIU</option>
            <option value="TKP">TKP</option>
          </select>
        </div>

        <div>
          <label htmlFor="cq-category" className="block text-xs font-bold text-ink">
            Kategori
          </label>
          <select
            id="cq-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
          >
            {categoriesForSubtest.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="cq-body" className="block text-xs font-bold text-ink">
          Teks Soal (mendukung LaTeX dengan tanda $...$)
        </label>
        <textarea
          id="cq-body"
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tulis pertanyaan soal di sini..."
          className="mt-1 w-full rounded-xl border border-border bg-canvas p-3 text-sm text-ink"
        />
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-bold text-ink">
          Pilihan Jawaban A sampai E {subtest === 'TKP' ? '(wajib memiliki bobot lengkap 1-5)' : ''}
        </p>
        {OPTION_IDS.map((id) => (
          <div key={id} className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={`cq-opt-${id}`}
              className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg bg-elevated font-mono text-xs font-bold text-ink"
            >
              {id}
            </label>
            <input
              id={`cq-opt-${id}`}
              type="text"
              value={optionTexts[id]}
              onChange={(e) => setOptionTexts((prev) => ({ ...prev, [id]: e.target.value }))}
              placeholder={`Isi pilihan ${id}`}
              className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
            />
            {subtest === 'TKP' && (
              <div className="flex items-center gap-1.5">
                <label htmlFor={`cq-weight-${id}`} className="text-xs text-muted">
                  Bobot
                </label>
                <input
                  id={`cq-weight-${id}`}
                  type="number"
                  min={1}
                  max={5}
                  value={tkpWeights[id]}
                  onChange={(e) =>
                    setTkpWeights((prev) => ({ ...prev, [id]: Number(e.target.value) }))
                  }
                  className="min-h-[44px] w-16 rounded-xl border border-border bg-canvas px-2 py-1 text-center font-mono text-sm text-ink"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {subtest !== 'TKP' && (
        <div>
          <label htmlFor="cq-correct" className="block text-xs font-bold text-ink">
            Kunci Jawaban Benar
          </label>
          <select
            id="cq-correct"
            value={correctId}
            onChange={(e) => setCorrectId(e.target.value as OptionId)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink sm:w-44"
          >
            {OPTION_IDS.map((id) => (
              <option key={id} value={id}>
                Opsi {id}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="cq-explanation" className="block text-xs font-bold text-ink">
          Pembahasan (pisahkan langkah dengan baris baru)
        </label>
        <textarea
          id="cq-explanation"
          rows={3}
          value={explanationText}
          onChange={(e) => setExplanationText(e.target.value)}
          placeholder="Langkah 1...&#10;Langkah 2..."
          className="mt-1 w-full rounded-xl border border-border bg-canvas p-3 text-sm text-ink"
        />
      </div>

      <div>
        <label htmlFor="cq-tip" className="block text-xs font-bold text-ink">
          Trik Cepat (opsional)
        </label>
        <input
          id="cq-tip"
          type="text"
          value={quickTip}
          onChange={(e) => setQuickTip(e.target.value)}
          placeholder="Ringkasan trik cepat menjawab soal ini"
          className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink"
        />
      </div>

      <button
        type="submit"
        className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition active:scale-[0.98]"
      >
        <PlusCircle className="h-4 w-4" aria-hidden="true" />
        <span>Simpan Soal Kustom</span>
      </button>
    </form>
  );
}

