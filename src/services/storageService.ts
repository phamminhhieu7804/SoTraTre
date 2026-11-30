/** Client-side IndexedDB persistence layer powered by Dexie.js. */

import Dexie, { type Table } from 'dexie';
import { createDefaultKindy5Class } from '../data/sampleClassK5';
import type { ClassConfig, DailyLogRecord } from '../types';

const ACTIVE_CLASS_KEY = 'so_tra_tre_active_class_id';

class SoTraTreDatabase extends Dexie {
  classes!: Table<ClassConfig, string>;
  dailyLogs!: Table<DailyLogRecord, string>;

  constructor() {
    super('SoTraTreDB');
    this.version(1).stores({
      classes: 'id, className, updatedAt',
      dailyLogs: 'id, classId, dateKey, updatedAt',
    });
  }
}

export const db = new SoTraTreDatabase();

/** Reads the last active class ID from localStorage. */
export function getActiveClassId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_CLASS_KEY);
  } catch {
    return null;
  }
}

/** Saves the active class ID to localStorage. */
export function setActiveClassId(classId: string): void {
  try {
    window.localStorage.setItem(ACTIVE_CLASS_KEY, classId);
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

/** Initializes IndexedDB and seeds a default Kindy 5 class on first run. */
export async function initializeClasses(): Promise<ClassConfig[]> {
  const existing = await db.classes.toArray();
  if (existing.length > 0) {
    return existing.sort((a, b) => a.className.localeCompare(b.className, 'vi'));
  }

  const starter = createDefaultKindy5Class();
  await db.classes.put(starter);
  setActiveClassId(starter.id);
  return [starter];
}

/** Persists a class configuration and student roster. */
export async function saveClassConfig(config: ClassConfig): Promise<ClassConfig> {
  const next: ClassConfig = {
    ...config,
    updatedAt: new Date().toISOString(),
  };
  await db.classes.put(next);
  return next;
}

/** Deletes a class and its associated daily pickup logs. */
export async function deleteClassConfig(classId: string): Promise<void> {
  await db.transaction('rw', db.classes, db.dailyLogs, async () => {
    await db.classes.delete(classId);
    await db.dailyLogs.where('classId').equals(classId).delete();
  });
}

/** Loads the saved daily log for a given class and dateKey (`YYYY-MM-DD` or `blank`). */
export async function loadDailyLog(
  classId: string,
  dateKey: string,
): Promise<DailyLogRecord | undefined> {
  const id = `${classId}__${dateKey}`;
  return db.dailyLogs.get(id);
}

/** Saves or updates a daily pickup/drop-off log. */
export async function saveDailyLog(
  classId: string,
  dateKey: string,
  entries: DailyLogRecord['entries'],
): Promise<DailyLogRecord> {
  const record: DailyLogRecord = {
    id: `${classId}__${dateKey}`,
    classId,
    dateKey,
    entries,
    updatedAt: new Date().toISOString(),
  };
  await db.dailyLogs.put(record);
  return record;
}

/** Batch-loads saved logs for multiple dates (used for multi-day DOCX export). */
export async function loadDailyLogsForDates(
  classId: string,
  dateKeys: string[],
): Promise<Record<string, DailyLogRecord>> {
  const ids = dateKeys.map((k) => `${classId}__${k}`);
  const rows = await db.dailyLogs.bulkGet(ids);
  const result: Record<string, DailyLogRecord> = {};
  for (const row of rows) {
    if (row) result[row.dateKey] = row;
  }
  return result;
}
