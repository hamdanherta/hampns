import type {
  Attempt,
  BackupPayload,
  BookmarkRecord,
  DailyParticipantRecord,
  MateriProgressRecord,
  Option,
  OptionId,
  Question,
  QuestionStat,
  ReminderSchedule,
  Subtest,
} from '../types';
import { isDailyRecordExpired } from '../engine/dailyLeaderboard';
import { db, type HamPNSDB } from './database';

const VALID_SUBTESTS: readonly Subtest[] = ['TWK', 'TIU', 'TKP'];
const VALID_OPTION_IDS: readonly OptionId[] = ['A', 'B', 'C', 'D', 'E'];

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors: string[];
}

export function validateQuestionObject(input: unknown, indexLabel?: string): ValidationResult<Question> {
  const prefix = indexLabel ? `${indexLabel}: ` : '';
  const errors: string[] = [];

  if (!input || typeof input !== 'object') {
    return { ok: false, errors: [`${prefix}Format soal harus berupa objek JSON.`] };
  }

  const obj = input as Record<string, unknown>;
  const subtest = obj.subtest as Subtest;
  if (!VALID_SUBTESTS.includes(subtest)) {
    errors.push(`${prefix}Subtes tidak valid (harus TWK, TIU, atau TKP).`);
  }

  const category = typeof obj.category === 'string' ? obj.category.trim() : '';
  if (!category) {
    errors.push(`${prefix}Kategori wajib diisi.`);
  }

  const body = typeof obj.body === 'string' ? obj.body.trim() : '';
  if (!body) {
    errors.push(`${prefix}Teks soal wajib diisi.`);
  }

  if (!Array.isArray(obj.options) || obj.options.length !== 5) {
    errors.push(`${prefix}Pilihan jawaban harus berjumlah tepat 5 (A sampai E).`);
  } else {
    const seenIds = new Set<string>();
    const tkpWeights: number[] = [];
    for (let i = 0; i < obj.options.length; i++) {
      const opt = obj.options[i] as Record<string, unknown>;
      const id = opt?.id as OptionId;
      const text = typeof opt?.text === 'string' ? opt.text.trim() : '';
      if (!VALID_OPTION_IDS.includes(id) || seenIds.has(id)) {
        errors.push(`${prefix}ID opsi ke-${i + 1} harus unik antara A sampai E.`);
      } else {
        seenIds.add(id);
      }
      if (!text && !opt?.svg) {
        errors.push(`${prefix}Teks opsi ${id || i + 1} wajib diisi.`);
      }
      if (subtest === 'TKP') {
        const w = Number(opt?.weight);
        if (!Number.isInteger(w) || w < 1 || w > 5) {
          errors.push(`${prefix}Bobot TKP opsi ${id || i + 1} harus bilangan bulat 1 sampai 5.`);
        } else {
          tkpWeights.push(w);
        }
      }
    }
    if (subtest === 'TKP' && tkpWeights.length === 5) {
      const sorted = [...tkpWeights].sort((a, b) => a - b);
      if (sorted.join(',') !== '1,2,3,4,5') {
        errors.push(`${prefix}Soal TKP harus memiliki bobot lengkap 1, 2, 3, 4, dan 5.`);
      }
    }
  }

  if (subtest === 'TWK' || subtest === 'TIU') {
    const correctId = obj.correctId as OptionId;
    if (!VALID_OPTION_IDS.includes(correctId)) {
      errors.push(`${prefix}Kunci jawaban (correctId) harus salah satu dari A sampai E.`);
    }
  }

  const explanationRaw = obj.explanation;
  const explanation = Array.isArray(explanationRaw)
    ? explanationRaw.map((s) => String(s).trim()).filter(Boolean)
    : typeof explanationRaw === 'string' && explanationRaw.trim()
      ? [explanationRaw.trim()]
      : [];

  if (explanation.length === 0) {
    errors.push(`${prefix}Pembahasan minimal berisi 1 langkah penjelasan.`);
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const normalizedOptions: Option[] = (obj.options as Record<string, unknown>[]).map((opt) => ({
    id: opt.id as OptionId,
    text: String(opt.text ?? '').trim(),
    weight: subtest === 'TKP' ? Number(opt.weight) : undefined,
    reason: typeof opt.reason === 'string' && opt.reason.trim() ? opt.reason.trim() : undefined,
  }));

  const id =
    typeof obj.id === 'string' && obj.id.trim()
      ? obj.id.trim()
      : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const sanitized: Question = {
    id,
    subtest,
    category,
    body,
    table: Array.isArray(obj.table) ? (obj.table as (string | number)[][]) : undefined,
    options: normalizedOptions,
    correctId: subtest === 'TKP' ? undefined : (obj.correctId as OptionId),
    explanation,
    quickTip: typeof obj.quickTip === 'string' && obj.quickTip.trim() ? obj.quickTip.trim() : undefined,
    materiSlug:
      typeof obj.materiSlug === 'string' && obj.materiSlug.trim() ? obj.materiSlug.trim() : undefined,
    source: 'custom',
  };

  return { ok: true, data: sanitized, errors: [] };
}

export function validateQuestionArrayJson(rawJson: string): ValidationResult<Question[]> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errors: ['File bukan JSON valid. Periksa tanda koma atau tanda kutip.'] };
  }

  const items = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { questions?: unknown[] }).questions)
      ? (parsed as { questions: unknown[] }).questions
      : null;

  if (!items || items.length === 0) {
    return {
      ok: false,
      errors: ['JSON harus berupa array soal ([...]) atau objek dengan properti "questions" yang tidak kosong.'],
    };
  }

  const validQuestions: Question[] = [];
  const errors: string[] = [];

  items.forEach((item, idx) => {
    const res = validateQuestionObject(item, `Soal #${idx + 1}`);
    if (res.ok && res.data) {
      validQuestions.push(res.data);
    } else {
      errors.push(...res.errors);
    }
  });

  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, data: validQuestions, errors: [] };
}

export function validateBackupJson(rawJson: string): ValidationResult<BackupPayload> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, errors: ['File backup bukan JSON valid.'] };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errors: ['Struktur backup harus berupa objek JSON.'] };
  }

  const obj = parsed as Record<string, unknown>;
  const errors: string[] = [];

  if (obj.app !== 'HamPNS') {
    errors.push('File bukan backup resmi dari aplikasi HamPNS.');
  }
  if (typeof obj.version !== 'number') {
    errors.push('Nomor versi backup tidak ditemukan.');
  }
  if (!Array.isArray(obj.attempts)) errors.push('Properti "attempts" harus berupa array.');
  if (!Array.isArray(obj.bookmarks)) errors.push('Properti "bookmarks" harus berupa array.');
  if (!Array.isArray(obj.questionStats)) errors.push('Properti "questionStats" harus berupa array.');
  if (!Array.isArray(obj.customQuestions)) errors.push('Properti "customQuestions" harus berupa array.');
  if (!Array.isArray(obj.materiProgress)) errors.push('Properti "materiProgress" harus berupa array.');

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      version: obj.version as number,
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
      app: 'HamPNS',
      attempts: obj.attempts as Attempt[],
      bookmarks: obj.bookmarks as BookmarkRecord[],
      questionStats: obj.questionStats as QuestionStat[],
      customQuestions: obj.customQuestions as Question[],
      materiProgress: obj.materiProgress as MateriProgressRecord[],
      reminders: Array.isArray(obj.reminders) ? (obj.reminders as ReminderSchedule[]) : [],
      dailyParticipants: Array.isArray(obj.dailyParticipants)
        ? (obj.dailyParticipants as DailyParticipantRecord[])
        : [],
    },
    errors: [],
  };
}

export function createRepository(database: HamPNSDB = db) {
  return {
    // --- Attempts ---
    async saveAttempt(attempt: Attempt): Promise<void> {
      await database.attempts.put(attempt);
    },

    async getAttempt(id: string): Promise<Attempt | undefined> {
      return database.attempts.get(id);
    },

    async getInProgressAttempt(): Promise<Attempt | undefined> {
      const list = await database.attempts.where('status').equals('in_progress').toArray();
      if (list.length === 0) return undefined;
      return list.sort((a, b) => b.startedAt - a.startedAt)[0];
    },

    async listCompletedAttempts(): Promise<Attempt[]> {
      const list = await database.attempts.where('status').equals('completed').toArray();
      return list.sort((a, b) => b.startedAt - a.startedAt);
    },

    async deleteAttempt(id: string): Promise<void> {
      await database.attempts.delete(id);
    },

    async clearCompletedAttempts(): Promise<void> {
      await database.attempts.where('status').equals('completed').delete();
    },

    // --- Bookmarks ---
    async toggleBookmark(question: Question): Promise<boolean> {
      const existing = await database.bookmarks.get(question.id);
      if (existing) {
        await database.bookmarks.delete(question.id);
        return false;
      }
      await database.bookmarks.put({
        questionId: question.id,
        subtest: question.subtest,
        category: question.category,
        savedAt: Date.now(),
        question,
      });
      return true;
    },

    async isBookmarked(questionId: string): Promise<boolean> {
      return Boolean(await database.bookmarks.get(questionId));
    },

    async listBookmarks(): Promise<BookmarkRecord[]> {
      const list = await database.bookmarks.toArray();
      return list.sort((a, b) => b.savedAt - a.savedAt);
    },

    // --- Question Stats ---
    async recordQuestionOutcome(question: Question, isCorrect: boolean): Promise<void> {
      const existing = await database.questionStats.get(question.id);
      const next: QuestionStat = {
        questionId: question.id,
        subtest: question.subtest,
        category: question.category,
        seenCount: (existing?.seenCount ?? 0) + 1,
        wrongCount: (existing?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
        correctCount: (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
        lastSeenAt: Date.now(),
        lastCorrect: isCorrect,
        snapshot: isCorrect ? existing?.snapshot : question,
      };
      await database.questionStats.put(next);
    },

    async getAllQuestionStats(): Promise<QuestionStat[]> {
      return database.questionStats.toArray();
    },

    async getQuestionStatsMap(): Promise<Map<string, QuestionStat>> {
      const stats = await database.questionStats.toArray();
      return new Map(stats.map((s) => [s.questionId, s]));
    },

    async listWrongQuestions(): Promise<QuestionStat[]> {
      const stats = await database.questionStats.toArray();
      return stats
        .filter((s) => s.wrongCount > 0 && !s.lastCorrect && s.snapshot)
        .sort((a, b) => b.lastSeenAt - a.lastSeenAt);
    },

    // --- Custom Questions ---
    async saveCustomQuestion(question: Question): Promise<void> {
      await database.customQuestions.put({ ...question, source: 'custom' });
    },

    async saveCustomQuestionsBulk(questions: Question[]): Promise<void> {
      await database.customQuestions.bulkPut(questions.map((q) => ({ ...q, source: 'custom' })));
    },

    async listCustomQuestions(): Promise<Question[]> {
      return database.customQuestions.toArray();
    },

    async deleteCustomQuestion(id: string): Promise<void> {
      await database.customQuestions.delete(id);
    },

    // --- Materi Progress ---
    async getMateriProgress(slug: string): Promise<MateriProgressRecord | undefined> {
      return database.materiProgress.get(slug);
    },

    async listMateriProgress(): Promise<MateriProgressRecord[]> {
      return database.materiProgress.toArray();
    },

    async setMateriProgress(
      slug: string,
      patch: Partial<Pick<MateriProgressRecord, 'isRead' | 'isBookmarked'>>,
    ): Promise<MateriProgressRecord> {
      const existing = await database.materiProgress.get(slug);
      const next: MateriProgressRecord = {
        slug,
        isRead: patch.isRead ?? existing?.isRead ?? false,
        isBookmarked: patch.isBookmarked ?? existing?.isBookmarked ?? false,
        updatedAt: Date.now(),
      };
      await database.materiProgress.put(next);
      return next;
    },

    // --- Reminders ---
    async listReminders(): Promise<ReminderSchedule[]> {
      const list = await database.reminders.toArray();
      return list.sort((a, b) => a.time.localeCompare(b.time));
    },

    async saveReminder(reminder: ReminderSchedule): Promise<void> {
      await database.reminders.put(reminder);
    },

    async deleteReminder(id: string): Promise<void> {
      await database.reminders.delete(id);
    },

    // --- Daily Participants (Klasemen & Tren Harian, auto-reset tiap 24 jam / ganti hari) ---
    async recordDailyParticipant(record: DailyParticipantRecord): Promise<void> {
      await database.dailyParticipants.put(record);
    },

    async pruneExpiredDailyParticipants(now: number = Date.now()): Promise<number> {
      const all = await database.dailyParticipants.toArray();
      const expiredIds = all.filter((r) => isDailyRecordExpired(r, now)).map((r) => r.id);
      if (expiredIds.length > 0) {
        await database.dailyParticipants.bulkDelete(expiredIds);
      }
      return expiredIds.length;
    },

    async listTodayParticipants(now: number = Date.now()): Promise<DailyParticipantRecord[]> {
      await this.pruneExpiredDailyParticipants(now);
      const active = await database.dailyParticipants.toArray();
      return active
        .filter((r) => !isDailyRecordExpired(r, now))
        .sort((a, b) => a.recordedAt - b.recordedAt);
    },

    // --- Backup & Restore ---
    async exportBackup(): Promise<BackupPayload> {
      const [
        attempts,
        bookmarks,
        questionStats,
        customQuestions,
        materiProgress,
        reminders,
        dailyParticipants,
      ] = await Promise.all([
        database.attempts.toArray(),
        database.bookmarks.toArray(),
        database.questionStats.toArray(),
        database.customQuestions.toArray(),
        database.materiProgress.toArray(),
        database.reminders.toArray(),
        database.dailyParticipants.toArray(),
      ]);

      return {
        version: 3,
        exportedAt: new Date().toISOString(),
        app: 'HamPNS',
        attempts,
        bookmarks,
        questionStats,
        customQuestions,
        materiProgress,
        reminders,
        dailyParticipants,
      };
    },

    async importBackup(
      rawJson: string,
      strategy: 'merge' | 'replace' = 'merge',
    ): Promise<ValidationResult<{ importedCounts: Record<string, number> }>> {
      const validated = validateBackupJson(rawJson);
      if (!validated.ok || !validated.data) {
        return { ok: false, errors: validated.errors };
      }
      const payload = validated.data;
      const incomingReminders = payload.reminders ?? [];
      const incomingDaily = (payload.dailyParticipants ?? []).filter(
        (r) => !isDailyRecordExpired(r),
      );

      await database.transaction(
        'rw',
        [
          database.attempts,
          database.bookmarks,
          database.questionStats,
          database.customQuestions,
          database.materiProgress,
          database.reminders,
          database.dailyParticipants,
        ],
        async () => {
          if (strategy === 'replace') {
            await Promise.all([
              database.attempts.clear(),
              database.bookmarks.clear(),
              database.questionStats.clear(),
              database.customQuestions.clear(),
              database.materiProgress.clear(),
              database.reminders.clear(),
              database.dailyParticipants.clear(),
            ]);
          }
          if (payload.attempts.length > 0) await database.attempts.bulkPut(payload.attempts);
          if (payload.bookmarks.length > 0) await database.bookmarks.bulkPut(payload.bookmarks);
          if (payload.questionStats.length > 0) {
            await database.questionStats.bulkPut(payload.questionStats);
          }
          if (payload.customQuestions.length > 0) {
            await database.customQuestions.bulkPut(payload.customQuestions);
          }
          if (payload.materiProgress.length > 0) {
            await database.materiProgress.bulkPut(payload.materiProgress);
          }
          if (incomingReminders.length > 0) {
            await database.reminders.bulkPut(incomingReminders);
          }
          if (incomingDaily.length > 0) {
            await database.dailyParticipants.bulkPut(incomingDaily);
          }
        },
      );

      return {
        ok: true,
        data: {
          importedCounts: {
            attempts: payload.attempts.length,
            bookmarks: payload.bookmarks.length,
            questionStats: payload.questionStats.length,
            customQuestions: payload.customQuestions.length,
            materiProgress: payload.materiProgress.length,
            reminders: incomingReminders.length,
          },
        },
        errors: [],
      };
    },

    async resetAllData(): Promise<void> {
      await database.transaction(
        'rw',
        [
          database.attempts,
          database.bookmarks,
          database.questionStats,
          database.customQuestions,
          database.materiProgress,
          database.reminders,
          database.dailyParticipants,
        ],
        async () => {
          await Promise.all([
            database.attempts.clear(),
            database.bookmarks.clear(),
            database.questionStats.clear(),
            database.customQuestions.clear(),
            database.materiProgress.clear(),
            database.reminders.clear(),
            database.dailyParticipants.clear(),
          ]);
        },
      );
    },
  };
}

export const repo = createRepository(db);

