import { beforeEach, describe, expect, it } from 'vitest';
import {
  db,
  deleteClassConfig,
  initializeClasses,
  loadDailyLog,
  loadDailyLogsForDates,
  saveClassConfig,
  saveDailyLog,
} from './storageService';

describe('storageService', () => {
  beforeEach(async () => {
    await db.classes.clear();
    await db.dailyLogs.clear();
  });

  it('seeds Kindy 5 on initial load and persists class updates', async () => {
    const classes = await initializeClasses();
    expect(classes).toHaveLength(1);
    expect(classes[0].className).toBe('Kindy 5');
    expect(classes[0].students).toHaveLength(23);

    const updated = await saveClassConfig({
      ...classes[0],
      className: 'Kindy 5A',
    });
    expect(updated.className).toBe('Kindy 5A');
  });

  it('saves and batch-loads daily logs and cascades class deletion', async () => {
    const [cls] = await initializeClasses();
    await saveDailyLog(cls.id, '2026-11-30', {
      'k5-01': {
        studentId: 'k5-01',
        dropOffTime: '07h45',
        pickUpTime: '16h30',
        note: '',
      },
    });

    const loaded = await loadDailyLog(cls.id, '2026-11-30');
    expect(loaded?.entries['k5-01'].pickUpTime).toBe('16h30');

    const rangeMap = await loadDailyLogsForDates(cls.id, ['2026-11-30', '2026-12-01']);
    expect(Object.keys(rangeMap)).toEqual(['2026-11-30']);

    await deleteClassConfig(cls.id);
    expect(await loadDailyLog(cls.id, '2026-11-30')).toBeUndefined();
  });
});
