/** A4 geometry and layout metrics for both Weekly (Landscape) and Daily (Portrait) forms. */

import type { A4LayoutMetrics, FormLayoutMode } from '../types';

export const A4_PORTRAIT_WIDTH_MM = 210;
export const A4_PORTRAIT_HEIGHT_MM = 297;
export const A4_LANDSCAPE_WIDTH_MM = 297;
export const A4_LANDSCAPE_HEIGHT_MM = 210;
export const MM_TO_TWIPS = 56.6929;
export const PT_TO_HALF_PT = 2;
export const TIME_PLACEHOLDER = '......h......';
export const WEEKLY_DAY_COUNT = 5;

export interface DailyColumnSpec {
  key: string;
  label: string;
  subLabel?: string;
  widthPercent: number;
  align: 'center' | 'left';
}

/** 7-column 1-day A4 Portrait form structure. */
export const DAILY_REGISTER_COLUMNS: readonly DailyColumnSpec[] = [
  { key: 'index', label: 'TT', widthPercent: 5, align: 'center' },
  { key: 'name', label: 'Họ và tên trẻ', widthPercent: 30, align: 'left' },
  { key: 'dropOff', label: 'Thời gian\nđón trẻ', widthPercent: 12, align: 'center' },
  { key: 'pickUp', label: 'Thời gian\ntrả trẻ', widthPercent: 12, align: 'center' },
  {
    key: 'parent',
    label: 'Phụ huynh đón',
    subLabel: '(ký và ghi rõ họ\nvà tên)',
    widthPercent: 16,
    align: 'center',
  },
  { key: 'teacher', label: 'Giáo viên ký', widthPercent: 17, align: 'center' },
  { key: 'note', label: 'Ghi\nchú', widthPercent: 8, align: 'left' },
];

export interface WeeklySubColumnSpec {
  key: 'time' | 'parent' | 'teacher' | 'note';
  label: string;
  widthMm: number;
  align: 'center' | 'left';
}

export const WEEKLY_FIXED_WIDTHS_MM = { index: 6.5, name: 52.5 } as const;

/** Four sub-columns repeated for each of the 5 days in the weekly form. */
export const WEEKLY_DAY_SUBCOLUMNS: readonly WeeklySubColumnSpec[] = [
  { key: 'time', label: 'Giờ\nđón/trả', widthMm: 14.7, align: 'center' },
  { key: 'parent', label: 'PH\nký', widthMm: 11, align: 'center' },
  { key: 'teacher', label: 'GV\nký', widthMm: 11, align: 'center' },
  { key: 'note', label: 'Ghi\nchú', widthMm: 8.5, align: 'left' },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function selectDailyTypography(totalRows: number) {
  if (totalRows <= 18) {
    return {
      fontSizePt: 14.5,
      timeFontSizePt: 14.5,
      headerFontSizePt: 12.5,
      titleFontSizePt: 17,
      schoolFontSizePt: 14.5,
      dateFontSizePt: 13.5,
      pageMarginMm: 10,
      cellPaddingYpx: 3,
      cellPaddingTwips: 35,
    };
  }
  return {
    fontSizePt: 14,
    timeFontSizePt: 14,
    headerFontSizePt: 12,
    titleFontSizePt: 16,
    schoolFontSizePt: 14,
    dateFontSizePt: 13,
    pageMarginMm: 8,
    cellPaddingYpx: 1.5,
    cellPaddingTwips: 18,
  };
}

function selectWeeklyTypography(totalRows: number) {
  if (totalRows <= 18) {
    return {
      fontSizePt: 12,
      timeFontSizePt: 9,
      headerFontSizePt: 10,
      titleFontSizePt: 15,
      schoolFontSizePt: 13,
      dateFontSizePt: 12,
      pageMarginMm: 7,
      cellPaddingYpx: 2,
      cellPaddingTwips: 24,
    };
  }
  return {
    fontSizePt: 12,
    timeFontSizePt: 8.5,
    headerFontSizePt: 9.5,
    titleFontSizePt: 14.5,
    schoolFontSizePt: 13,
    dateFontSizePt: 12,
    pageMarginMm: 6,
    cellPaddingYpx: 1,
    cellPaddingTwips: 12,
  };
}

/** Computes auto-scaled A4 layout metrics for either 'weekly' (Landscape) or 'daily' (Portrait). */
export function computeA4LayoutMetrics(
  studentCount: number,
  spareRows: number,
  mode: FormLayoutMode = 'weekly',
): A4LayoutMetrics {
  const totalRows = Math.max(1, studentCount + Math.max(0, spareRows));
  const style =
    mode === 'daily'
      ? selectDailyTypography(totalRows)
      : selectWeeklyTypography(totalRows);

  const pageHeightMm = mode === 'daily' ? A4_PORTRAIT_HEIGHT_MM : A4_LANDSCAPE_HEIGHT_MM;
  const reservedChromeMm = mode === 'daily' ? 34 : 26;
  const minRowMm = mode === 'daily' ? 6.6 : 6.2;
  const availableBodyMm = pageHeightMm - style.pageMarginMm * 2 - reservedChromeMm;

  const rawRowMm = availableBodyMm / totalRows;
  const rowHeightMm = Number(clamp(rawRowMm, minRowMm, 12).toFixed(2));
  const rowHeightTwips = Math.round(rowHeightMm * MM_TO_TWIPS);

  return {
    totalRows,
    ...style,
    rowHeightMm,
    rowHeightTwips,
    fitsSinglePage: rawRowMm >= minRowMm,
  };
}

/** Converts 7 daily column percentages into OOXML twips for A4 Portrait width minus margins. */
export function computeDailyColumnWidthsTwips(pageMarginMm: number): number[] {
  const printableTwips = Math.round(
    (A4_PORTRAIT_WIDTH_MM - pageMarginMm * 2) * MM_TO_TWIPS,
  );
  return DAILY_REGISTER_COLUMNS.map((col) =>
    Math.round((printableTwips * col.widthPercent) / 100),
  );
}

/** Returns exact millimeter widths for all 22 weekly columns (2 fixed + 5 days * 4 sub-columns). */
export function computeWeeklyColumnWidthsMm(pageMarginMm: number): number[] {
  const printableWidthMm = A4_LANDSCAPE_WIDTH_MM - pageMarginMm * 2;
  const baseSum =
    WEEKLY_FIXED_WIDTHS_MM.index +
    WEEKLY_FIXED_WIDTHS_MM.name +
    WEEKLY_DAY_COUNT * WEEKLY_DAY_SUBCOLUMNS.reduce((s, c) => s + c.widthMm, 0);
  const scale = printableWidthMm / baseSum;

  const widths: number[] = [
    Number((WEEKLY_FIXED_WIDTHS_MM.index * scale).toFixed(2)),
    Number((WEEKLY_FIXED_WIDTHS_MM.name * scale).toFixed(2)),
  ];
  for (let d = 0; d < WEEKLY_DAY_COUNT; d++) {
    for (const sub of WEEKLY_DAY_SUBCOLUMNS) {
      widths.push(Number((sub.widthMm * scale).toFixed(2)));
    }
  }
  return widths;
}

/** Converts the 22 weekly column widths into OOXML twips. */
export function computeWeeklyColumnWidthsTwips(pageMarginMm: number): number[] {
  return computeWeeklyColumnWidthsMm(pageMarginMm).map((mm) =>
    Math.round(mm * MM_TO_TWIPS),
  );
}
