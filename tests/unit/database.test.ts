import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HamPNSDB } from '../../src/db/database';
import { createRepository, validateQuestionArrayJson } from '../../src/db/repository';
import type { Attempt, Question } from '../../src/types';

const sampleQuestion: Question = {
  id: 'q-gen-1',
  subtest: 'TIU',
  category: 'Deret Tabel & Matriks',
  body: 'Tentukan nilai X pada matriks berikut.',
  table: [
    [5, 4, 23],
    [7, 3, 24],
    [6, 5, '?'],
  ],
  options: [
    { id: 'A', text: '30' },
    { id: 'B', text: '33' },
    { id: 'C', text: '35' },
    { id: 'D', text: '38' },
    { id: 'E', text: '40' },
  ],
  correctId: 'B',
  explanation: ['(Kolom 1 x Kolom 2) + 3 = Kolom 3', '(6 x 5) + 3 = 33'],
  source: 'generated',
};

describe('Database IndexedDB (Dexie + fake-indexeddb)', () => {
  let testDb: HamPNSDB;
  let repository: ReturnType<typeof createRepository>;

  beforeEach(() => {
    testDb = new HamPNSDB(`HamPNSTest_${Date.now()}_${Math.random().toString(36).slice(2)}`);
    repository = createRepository(testDb);
  });

  afterEach(async () => {
    await testDb.delete();
  });

  it('menyimpan dan memulihkan attempt in_progress lengkap dengan snapshot soal generator', async () => {
    const attempt: Attempt = {
      id: 'att-1',
      mode: 'mini',
      status: 'in_progress',
      startedAt: Date.now(),
      durationMs: 30 * 60 * 1000,
      remainingMs: 25 * 60 * 1000,
      questions: [sampleQuestion],
      answers: { 'q-gen-1': 'B' },
      flagged: ['q-gen-1'],
      currentIndex: 0,
    };

    await repository.saveAttempt(attempt);
    const restored = await repository.getInProgressAttempt();
    expect(restored).toBeDefined();
    expect(restored?.questions[0]?.table).toEqual(sampleQuestion.table);
    expect(restored?.answers['q-gen-1']).toBe('B');
    expect(restored?.remainingMs).toBe(25 * 60 * 1000);
  });

  it('mendukung CRUD bookmark, statistik soal, progres materi, dan soal kustom', async () => {
    const added = await repository.toggleBookmark(sampleQuestion);
    expect(added).toBe(true);
    expect(await repository.isBookmarked(sampleQuestion.id)).toBe(true);

    await repository.recordQuestionOutcome(sampleQuestion, false);
    const wrongList = await repository.listWrongQuestions();
    expect(wrongList).toHaveLength(1);
    expect(wrongList[0]?.wrongCount).toBe(1);

    await repository.setMateriProgress('tiu-deret-matriks', { isRead: true, isBookmarked: true });
    const progress = await repository.getMateriProgress('tiu-deret-matriks');
    expect(progress?.isRead).toBe(true);
    expect(progress?.isBookmarked).toBe(true);

    await repository.saveCustomQuestion({ ...sampleQuestion, id: 'custom-1', source: 'custom' });
    expect(await repository.listCustomQuestions()).toHaveLength(1);
    await repository.deleteCustomQuestion('custom-1');
    expect(await repository.listCustomQuestions()).toHaveLength(0);
  });

  it('ekspor lalu impor backup menghasilkan data identik', async () => {
    await repository.toggleBookmark(sampleQuestion);
    await repository.recordQuestionOutcome(sampleQuestion, true);
    await repository.setMateriProgress('twk-integritas', { isRead: true });
    await repository.saveCustomQuestion({ ...sampleQuestion, id: 'c-9', source: 'custom' });
    await repository.saveAttempt({
      id: 'att-done',
      mode: 'full',
      status: 'completed',
      startedAt: 1000,
      endedAt: 2000,
      durationMs: 6000000,
      questions: [sampleQuestion],
      answers: { 'q-gen-1': 'B' },
      flagged: [],
    });

    const exported = await repository.exportBackup();
    const raw = JSON.stringify(exported);

    await repository.resetAllData();
    expect(await repository.listBookmarks()).toHaveLength(0);
    expect(await repository.listCompletedAttempts()).toHaveLength(0);

    const res = await repository.importBackup(raw, 'replace');
    expect(res.ok).toBe(true);
    expect(await repository.listBookmarks()).toHaveLength(1);
    expect(await repository.listCompletedAttempts()).toHaveLength(1);
    expect(await repository.listCustomQuestions()).toHaveLength(1);
    expect((await repository.getMateriProgress('twk-integritas'))?.isRead).toBe(true);
  });

  it('menolak JSON backup dan impor soal rusak tanpa merusak data lama', async () => {
    await repository.toggleBookmark(sampleQuestion);

    const badBackup = await repository.importBackup('{ rusak banget', 'replace');
    expect(badBackup.ok).toBe(false);
    expect(badBackup.errors.length).toBeGreaterThan(0);
    // Data lama tidak boleh terhapus.
    expect(await repository.listBookmarks()).toHaveLength(1);

    const badSchema = await repository.importBackup(JSON.stringify({ app: 'Lain', version: 1 }), 'replace');
    expect(badSchema.ok).toBe(false);
    expect(await repository.listBookmarks()).toHaveLength(1);

    const badQuestions = validateQuestionArrayJson(
      JSON.stringify([{ subtest: 'TKP', category: 'TIK', body: 'Halo', options: [{ id: 'A', text: '1', weight: 5 }] }]),
    );
    expect(badQuestions.ok).toBe(false);
  });
});

