/** Hook managing daily attendance entries, time quick-fills, and date state. */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadDailyLog } from '../services/storageService';
import type { ClassConfig, DailyEntry, DateSelection } from '../types';
import {
  formatCurrentTimeVi,
  formatDateKey,
  getBlankDateSelection,
  getTodayDateSelection,
} from '../utils/dateUtils';

export function useDailyAttendance(activeClass: ClassConfig | null) {
  const [dateSelection, setDateSelection] = useState<DateSelection>(() =>
    getBlankDateSelection(String(new Date().getFullYear())),
  );
  const [entries, setEntries] = useState<Record<string, DailyEntry>>({});
  const dateKey = useMemo(() => formatDateKey(dateSelection), [dateSelection]);

  useEffect(() => {
    if (!activeClass) return;
    let active = true;
    loadDailyLog(activeClass.id, dateKey).then((record) => {
      if (active) setEntries(record?.entries ?? {});
    });
    return () => {
      active = false;
    };
  }, [activeClass, dateKey]);

  const applyTodayDate = useCallback(() => setDateSelection(getTodayDateSelection()), []);

  const applyBlankDate = useCallback(() => {
    setDateSelection((prev) => getBlankDateSelection(prev.year || '2026'));
  }, []);

  const updateEntry = useCallback((studentId: string, patch: Partial<DailyEntry>) => {
    setEntries((prev) => {
      const current = prev[studentId] ?? {
        studentId,
        dropOffTime: '',
        pickUpTime: '',
        note: '',
      };
      return { ...prev, [studentId]: { ...current, ...patch } };
    });
  }, []);

  const fillNowForField = useCallback(
    (studentId: string, field: 'dropOffTime' | 'pickUpTime') => {
      updateEntry(studentId, { [field]: formatCurrentTimeVi() });
    },
    [updateEntry],
  );

  return {
    dateSelection,
    setDateSelection,
    dateKey,
    entries,
    applyTodayDate,
    applyBlankDate,
    updateEntry,
    fillNowForField,
  };
}
