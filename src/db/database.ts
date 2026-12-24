import Dexie, { type EntityTable } from 'dexie';
import type {
  Attempt,
  BookmarkRecord,
  DailyParticipantRecord,
  MateriProgressRecord,
  Question,
  QuestionStat,
  ReminderSchedule,
} from '../types';

export class HamPNSDB extends Dexie {
  attempts!: EntityTable<Attempt, 'id'>;
  bookmarks!: EntityTable<BookmarkRecord, 'questionId'>;
  questionStats!: EntityTable<QuestionStat, 'questionId'>;
  customQuestions!: EntityTable<Question, 'id'>;
  materiProgress!: EntityTable<MateriProgressRecord, 'slug'>;
  reminders!: EntityTable<ReminderSchedule, 'id'>;
  dailyParticipants!: EntityTable<DailyParticipantRecord, 'id'>;

  constructor(name = 'HamPNSDB') {
    super(name);
    this.version(1).stores({
      attempts: 'id, mode, status, startedAt',
      bookmarks: 'questionId, subtest, category, savedAt',
      questionStats: 'questionId, subtest, category, lastSeenAt, wrongCount',
      customQuestions: 'id, subtest, category',
      materiProgress: 'slug, isRead, isBookmarked, updatedAt',
    });
    this.version(2).stores({
      attempts: 'id, mode, status, startedAt',
      bookmarks: 'questionId, subtest, category, savedAt',
      questionStats: 'questionId, subtest, category, lastSeenAt, wrongCount',
      customQuestions: 'id, subtest, category',
      materiProgress: 'slug, isRead, isBookmarked, updatedAt',
      reminders: 'id, time, enabled, mode',
    });
    this.version(3).stores({
      attempts: 'id, mode, status, startedAt',
      bookmarks: 'questionId, subtest, category, savedAt',
      questionStats: 'questionId, subtest, category, lastSeenAt, wrongCount',
      customQuestions: 'id, subtest, category',
      materiProgress: 'slug, isRead, isBookmarked, updatedAt',
      reminders: 'id, time, enabled, mode',
      dailyParticipants: 'id, dayKey, normalizedName, recordedAt, attemptId',
    });
  }
}

export const db = new HamPNSDB();
