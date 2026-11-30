/** Hook managing saved classes list, weekly 5-day data loading, and DOCX export. */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createDefaultKindy5Class } from '../data/sampleClassK5';
import { exportRegisterToDocx } from '../services/docxExporter';
import {
  deleteClassConfig,
  getActiveClassId,
  initializeClasses,
  loadDailyLogsForDates,
  saveClassConfig,
  saveDailyLog,
  setActiveClassId,
} from '../services/storageService';
import type {
  ClassConfig,
  DailyEntry,
  DateSelection,
  DaySheetPayload,
  DocxExportOptions,
  FormLayoutMode,
  StudentRecord,
} from '../types';
import { formatDateKey, generateConsecutiveDates } from '../utils/dateUtils';
import { WEEKLY_DAY_COUNT, computeA4LayoutMetrics } from '../utils/layoutMetrics';
import { useDailyAttendance } from './useDailyAttendance';
import { useOnlineStatus } from './useOnlineStatus';

export interface StatusNotice {
  type: 'success' | 'error' | 'info';
  text: string;
}

function buildWeeklyDays(
  dateSelection: DateSelection,
  dateKey: string,
  entries: Record<string, DailyEntry>,
  savedLogs: Record<string, Record<string, DailyEntry>>,
): DaySheetPayload[] {
  const isBlank =
    dateSelection.mode === 'blank' ||
    (!dateSelection.day.trim() && !dateSelection.month.trim());

  if (isBlank) {
    return Array.from({ length: WEEKLY_DAY_COUNT }, (_, idx) => ({
      dateSelection,
      entries: idx === 0 ? entries : {},
    }));
  }

  return generateConsecutiveDates(dateSelection, WEEKLY_DAY_COUNT).map((d) => {
    const key = formatDateKey(d);
    return {
      dateSelection: d,
      entries: key === dateKey ? entries : (savedLogs[key] ?? {}),
    };
  });
}

function useClassRegistry(showNotice: (t: StatusNotice['type'], m: string) => void) {
  const [classes, setClasses] = useState<ClassConfig[]>([]);
  const [activeClassId, setActiveId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    initializeClasses()
      .then((loaded) => {
        if (!mounted) return;
        setClasses(loaded);
        const savedId = getActiveClassId();
        setActiveId(loaded.find((c) => c.id === savedId)?.id ?? loaded[0]?.id ?? '');
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const activeClass = useMemo(
    () => classes.find((c) => c.id === activeClassId) ?? classes[0] ?? null,
    [classes, activeClassId],
  );

  const selectClass = useCallback((id: string) => {
    setActiveId(id);
    setActiveClassId(id);
  }, []);

  const updateActiveClass = useCallback(
    (updater: (prev: ClassConfig) => ClassConfig) => {
      setClasses((list) => list.map((c) => (c.id === activeClassId ? updater(c) : c)));
    },
    [activeClassId],
  );

  const createNewClass = useCallback(async () => {
    const nextClass: ClassConfig = {
      ...createDefaultKindy5Class(),
      id: `class-${crypto.randomUUID().slice(0, 8)}`,
      className: `Lớp mới ${classes.length + 1}`,
      students: [],
      updatedAt: new Date().toISOString(),
    };
    await saveClassConfig(nextClass);
    setClasses((prev) => [...prev, nextClass]);
    selectClass(nextClass.id);
    showNotice('success', `Đã tạo lớp "${nextClass.className}".`);
  }, [classes.length, selectClass, showNotice]);

  const removeClass = useCallback(
    async (classId: string) => {
      if (classes.length <= 1) {
        showNotice('info', 'Cần giữ lại ít nhất 1 lớp trong hệ thống.');
        return;
      }
      await deleteClassConfig(classId);
      const remaining = classes.filter((c) => c.id !== classId);
      setClasses(remaining);
      if (remaining[0]) selectClass(remaining[0].id);
      showNotice('info', 'Đã xóa lớp và dữ liệu điểm danh liên quan.');
    },
    [classes, selectClass, showNotice],
  );

  return {
    classes,
    setClasses,
    activeClass,
    isLoading,
    selectClass,
    updateActiveClass,
    createNewClass,
    removeClass,
  };
}

export function useRegisterWorkspace() {
  const [isExporting, setIsExporting] = useState(false);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const [savedWeekLogs, setSavedWeekLogs] = useState<
    Record<string, Record<string, DailyEntry>>
  >({});
  const isOnline = useOnlineStatus();
  const showNotice = useCallback(
    (type: StatusNotice['type'], text: string) => setNotice({ type, text }),
    [],
  );
  const registry = useClassRegistry(showNotice);
  const attendance = useDailyAttendance(registry.activeClass);

  useEffect(() => {
    const cls = registry.activeClass;
    if (!cls) return;
    let active = true;
    const keys = generateConsecutiveDates(attendance.dateSelection, WEEKLY_DAY_COUNT).map(
      formatDateKey,
    );
    loadDailyLogsForDates(cls.id, keys).then((records) => {
      if (!active) return;
      const mapped: Record<string, Record<string, DailyEntry>> = {};
      for (const [k, rec] of Object.entries(records)) mapped[k] = rec.entries;
      setSavedWeekLogs(mapped);
    });
    return () => {
      active = false;
    };
  }, [registry.activeClass, attendance.dateSelection]);

  const weeklyDays = useMemo(
    () =>
      buildWeeklyDays(
        attendance.dateSelection,
        attendance.dateKey,
        attendance.entries,
        savedWeekLogs,
      ),
    [attendance.dateSelection, attendance.dateKey, attendance.entries, savedWeekLogs],
  );

  const formMode: FormLayoutMode = registry.activeClass?.formMode ?? 'weekly';

  const setFormMode = useCallback(
    (mode: FormLayoutMode) =>
      registry.updateActiveClass((cls) => ({ ...cls, formMode: mode })),
    [registry],
  );

  const metrics = useMemo(
    () =>
      computeA4LayoutMetrics(
        registry.activeClass?.students.length ?? 0,
        registry.activeClass?.spareRows ?? 3,
        formMode,
      ),
    [registry.activeClass?.students.length, registry.activeClass?.spareRows, formMode],
  );

  const saveCurrentState = useCallback(async () => {
    if (!registry.activeClass) return;
    const saved = await saveClassConfig(registry.activeClass);
    await saveDailyLog(registry.activeClass.id, attendance.dateKey, attendance.entries);
    registry.setClasses((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
    showNotice('success', `Đã lưu cấu hình & sổ ngày ${attendance.dateKey}.`);
  }, [registry, attendance.dateKey, attendance.entries, showNotice]);

  const updateStudent = useCallback(
    (id: string, patch: Partial<StudentRecord>) =>
      registry.updateActiveClass((cls) => ({
        ...cls,
        students: cls.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      })),
    [registry],
  );

  const addEmptyStudent = useCallback(() => {
    const student: StudentRecord = {
      id: crypto.randomUUID(),
      rawName: 'Học sinh mới',
      nickname: '',
    };
    registry.updateActiveClass((cls) => ({
      ...cls,
      students: [...cls.students, student],
    }));
  }, [registry]);

  const removeStudent = useCallback(
    (id: string) =>
      registry.updateActiveClass((cls) => ({
        ...cls,
        students: cls.students.filter((s) => s.id !== id),
      })),
    [registry],
  );

  const replaceStudents = useCallback(
    async (students: StudentRecord[]) => {
      if (!registry.activeClass) return;
      const updated = await saveClassConfig({ ...registry.activeClass, students });
      registry.setClasses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      showNotice('success', `Đã nhập ${students.length} học sinh từ file Excel.`);
    },
    [registry, showNotice],
  );

  const handleExportDocx = useCallback(
    async (options: DocxExportOptions) => {
      if (!registry.activeClass) return;
      setIsExporting(true);
      try {
        await saveClassConfig(registry.activeClass);
        await saveDailyLog(
          registry.activeClass.id,
          attendance.dateKey,
          attendance.entries,
        );
        const filename = await exportRegisterToDocx(
          registry.activeClass,
          weeklyDays,
          options,
        );
        showNotice('success', `Đã xuất file Word: ${filename}`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Lỗi không xác định';
        showNotice('error', `Xuất DOCX thất bại: ${msg}`);
      } finally {
        setIsExporting(false);
      }
    },
    [
      registry.activeClass,
      attendance.dateKey,
      attendance.entries,
      weeklyDays,
      showNotice,
    ],
  );

  return {
    ...registry,
    ...attendance,
    formMode,
    setFormMode,
    weeklyDays,
    metrics,
    isExporting,
    isOnline,
    notice,
    dismissNotice: () => setNotice(null),
    saveCurrentState,
    updateStudent,
    addEmptyStudent,
    removeStudent,
    replaceStudents,
    handleExportDocx,
  };
}
