/** A4 page geometry and automatic single-page scaling calculator (minimum 14pt student names). */

import type { A4LayoutMetrics } from '../types';

export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const MM_TO_TWIPS = 56.6929;
export const PT_TO_HALF_PT = 2;
export const TIME_PLACEHOLDER = '......h......';

export interface TableColumnSpec {
  key: string;
  label: string;
  subLabel?: string;
  widthPercent: number;
  align: 'center' | 'left';
}

/** Standard 7-column layout matching the target Word form template. */
export const REGISTER_COLUMNS: readonly TableColumnSpec[] = [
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

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function selectTypographyAndMargin(totalRows: number): {
  fontSizePt: number;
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
      fontSizePt: 14.5,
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
    headerFontSizePt: 12,
    titleFontSizePt: 16,
    schoolFontSizePt: 14,
    dateFontSizePt: 13,
    pageMarginMm: 8,
    cellPaddingYpx: 1.5,
    cellPaddingTwips: 18,
  };
}

/**
 * Computes auto-scaled row heights while keeping student names at least 14pt on 1 A4 page.
 */
export function computeA4LayoutMetrics(
  studentCount: number,
  spareRows: number,
): A4LayoutMetrics {
  const totalRows = Math.max(1, studentCount + Math.max(0, spareRows));
  const style = selectTypographyAndMargin(totalRows);

  // Top header (school + date + title ~20mm) + 3-line table header (~14mm)
  const reservedChromeMm = 34;
  const printableHeightMm = A4_HEIGHT_MM - style.pageMarginMm * 2;
  const availableBodyMm = printableHeightMm - reservedChromeMm;

  const rawRowMm = availableBodyMm / totalRows;
  const rowHeightMm = Number(clamp(rawRowMm, 6.6, 12).toFixed(2));
  const rowHeightTwips = Math.round(rowHeightMm * MM_TO_TWIPS);

  return {
    totalRows,
    ...style,
    rowHeightMm,
    rowHeightTwips,
    fitsSinglePage: rawRowMm >= 6.6,
  };
}

/** Converts column percentages into exact OOXML twips for A4 width minus margins. */
export function computeColumnWidthsTwips(pageMarginMm: number): number[] {
  const printableWidthMm = A4_WIDTH_MM - pageMarginMm * 2;
  const totalTwips = Math.round(printableWidthMm * MM_TO_TWIPS);
  return REGISTER_COLUMNS.map((col) => Math.round((totalTwips * col.widthPercent) / 100));
}
