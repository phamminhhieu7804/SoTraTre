/** Date formatting, time helpers, and multi-day range utilities. */

import type { DateSelection, WeeklyDayHeader } from '../types';

/** Pads a numeric string or number to 2 digits with leading zero. */
export function padTwoDigits(value: string | number): string {
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return '';
  return digits.padStart(2, '0').slice(-2);
}

/** Returns a DateSelection set to the local current date. */
export function getTodayDateSelection(now: Date = new Date()): DateSelection {
  return {
    mode: 'today',
    day: padTwoDigits(now.getDate()),
    month: padTwoDigits(now.getMonth() + 1),
    year: String(now.getFullYear()),
  };
}

/** Returns a blank DateSelection for printing pre-filled empty registers. */
export function getBlankDateSelection(year = '2026'): DateSelection {
  return {
    mode: 'blank',
    day: '',
    month: '',
    year,
  };
}

/** Builds a storage key (`YYYY-MM-DD` or `blank`) from DateSelection. */
export function formatDateKey(sel: DateSelection): string {
  if (sel.mode === 'blank') return 'blank';
  const d = padTwoDigits(sel.day) || '01';
  const m = padTwoDigits(sel.month) || '01';
  const y = sel.year.trim() || String(new Date().getFullYear());
  return `${y}-${m}-${d}`;
}

/** Formats the Vietnamese register date line for preview and DOCX. */
export function formatVietnameseDateLine(sel: DateSelection): string {
  const yearPart = sel.year.trim() || String(new Date().getFullYear());
  const dayPart = padTwoDigits(sel.day);
  const monthPart = padTwoDigits(sel.month);

  if (sel.mode === 'blank' || (!dayPart && !monthPart)) {
    return `Ngày      tháng      năm ${yearPart}`;
  }

  return `Ngày ${dayPart || '.....'} tháng ${monthPart || '.....'} năm ${yearPart}`;
}

/** Formats current time as Vietnamese school register shorthand, e.g. "16h30". */
export function formatCurrentTimeVi(now: Date = new Date()): string {
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}h${mm}`;
}

/** Generates `count` consecutive dates starting from `start`. */
export function generateConsecutiveDates(
  start: DateSelection,
  count: number,
): DateSelection[] {
  const safeCount = Math.max(1, Math.min(31, count));
  if (start.mode === 'blank') {
    return Array.from({ length: safeCount }, () => ({ ...start }));
  }

  const baseYear = Number(start.year) || new Date().getFullYear();
  const baseMonth = (Number(start.month) || 1) - 1;
  const baseDay = Number(start.day) || 1;
  const anchor = new Date(baseYear, baseMonth, baseDay);

  return Array.from({ length: safeCount }, (_, offset) => {
    const next = new Date(anchor);
    next.setDate(anchor.getDate() + offset);
    return {
      mode: 'custom' as const,
      day: padTwoDigits(next.getDate()),
      month: padTwoDigits(next.getMonth() + 1),
      year: String(next.getFullYear()),
    };
  });
}

const WEEKDAY_NAMES_VI = [
  'Chủ nhật',
  'Thứ 2',
  'Thứ 3',
  'Thứ 4',
  'Thứ 5',
  'Thứ 6',
  'Thứ 7',
];

/** Builds 5 day column headers for the weekly A4 landscape register. */
export function buildWeeklyDayHeaders(start: DateSelection): WeeklyDayHeader[] {
  const isBlank = start.mode === 'blank' || (!start.day.trim() && !start.month.trim());

  if (isBlank) {
    return ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6'].map((label, idx) => ({
      dayLabel: label,
      dateSubLabel: 'Ngày ...../.....',
      dateKey: idx === 0 ? 'blank' : `blank-${idx + 1}`,
    }));
  }

  return generateConsecutiveDates(start, 5).map((d) => {
    const dateObj = new Date(Number(d.year), Number(d.month) - 1, Number(d.day));
    return {
      dayLabel: WEEKDAY_NAMES_VI[dateObj.getDay()] ?? 'Thứ 2',
      dateSubLabel: `Ngày ${d.day}/${d.month}`,
      dateKey: formatDateKey(d),
    };
  });
}

function toAsciiSlug(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .trim();
}

/** Builds a safe, descriptive `.docx` download filename. */
export function buildExportFilename(
  className: string,
  start: DateSelection,
  multiDayCount = 1,
): string {
  const classSlug = toAsciiSlug(className) || 'Lop';
  if (start.mode === 'blank') {
    const suffix = multiDayCount > 1 ? `_MauTrong_${multiDayCount}Ngay` : '_MauTrong';
    return `SoTraTre_${classSlug}${suffix}.docx`;
  }

  const d = padTwoDigits(start.day) || '00';
  const m = padTwoDigits(start.month) || '00';
  const y = start.year.trim() || '2026';

  if (multiDayCount > 1) {
    const dates = generateConsecutiveDates(start, multiDayCount);
    const last = dates[dates.length - 1];
    return `SoTraTre_${classSlug}_${d}-${m}_den_${last.day}-${last.month}-${last.year}.docx`;
  }

  return `SoTraTre_${classSlug}_${d}-${m}-${y}.docx`;
}
