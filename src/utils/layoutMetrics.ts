/** A4 Landscape geometry and weekly 5-day column scaling calculator. */

import type { A4LayoutMetrics } from '../types';

export const A4_LANDSCAPE_WIDTH_MM = 297;
export const A4_LANDSCAPE_HEIGHT_MM = 210;
export const MM_TO_TWIPS = 56.6929;
export const PT_TO_HALF_PT = 2;
export const TIME_PLACEHOLDER = '......h......';
export const WEEKLY_DAY_COUNT = 5;

export interface WeeklySubColumnSpec {
  key: 'time' | 'parent' | 'teacher' | 'note';
  label: string;
  widthMm: number;
  align: 'center' | 'left';
}

export const WEEKLY_FIXED_WIDTHS_MM = {
  index: 6.5,
  name: 52.5,
} as const;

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

function selectLandscapeTypography(totalRows: number): {
  fontSizePt: number;
  timeFontSizePt: number;
  headerFontSizePt: number;
  titleFontSizePt: number;
  schoolFontSizePt: number;
  dateFontSizePt: number;
  pageMarginMm: number;
  cellPaddingYpx: number;
  cellPaddingTwips: number;
} {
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

/**
 * Computes auto-scaled row heights on A4 Landscape so 5 days x all students fit on 1 page.
 */
export function computeA4LayoutMetrics(
  studentCount: number,
  spareRows: number,
): A4LayoutMetrics {
  const totalRows = Math.max(1, studentCount + Math.max(0, spareRows));
  const style = selectLandscapeTypography(totalRows);

  // Top header (~14mm) + 2-row weekly table header (~12mm)
  const reservedChromeMm = 26;
  const printableHeightMm = A4_LANDSCAPE_HEIGHT_MM - style.pageMarginMm * 2;
  const availableBodyMm = printableHeightMm - reservedChromeMm;

  const rawRowMm = availableBodyMm / totalRows;
  const rowHeightMm = Number(clamp(rawRowMm, 6.2, 10.5).toFixed(2));
  const rowHeightTwips = Math.round(rowHeightMm * MM_TO_TWIPS);

  return {
    totalRows,
    ...style,
    rowHeightMm,
    rowHeightTwips,
    fitsSinglePage: rawRowMm >= 6.2,
  };
}

/** Returns exact millimeter widths for all 22 columns (2 fixed + 5 days * 4 sub-columns). */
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
