/** Low-level docx cell, row, and weekly 5-day table builders in Times New Roman. */

import {
  AlignmentType,
  BorderStyle,
  HeightRule,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import type {
  A4LayoutMetrics,
  ClassConfig,
  DaySheetPayload,
  WeeklyDayHeader,
} from '../types';
import {
  PT_TO_HALF_PT,
  TIME_PLACEHOLDER,
  WEEKLY_DAY_COUNT,
  WEEKLY_DAY_SUBCOLUMNS,
  computeWeeklyColumnWidthsTwips,
} from '../utils/layoutMetrics';
import { formatStudentDisplayName } from '../utils/nameNormalizer';

export const FONT_FAMILY = 'Times New Roman';

export const TABLE_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
  left: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
  right: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '000000' },
} as const;

export function makeRun(
  text: string,
  sizePt: number,
  options: { bold?: boolean; italics?: boolean; color?: string } = {},
): TextRun {
  return new TextRun({
    text,
    font: FONT_FAMILY,
    size: Math.round(sizePt * PT_TO_HALF_PT),
    bold: options.bold,
    italics: options.italics,
    color: options.color ?? '000000',
  });
}

export function makeParagraph(
  lines: string[],
  sizePt: number,
  align: 'center' | 'left',
  options: { bold?: boolean; italics?: boolean } = {},
): Paragraph {
  const runs: TextRun[] = [];
  lines.forEach((line, idx) => {
    if (idx > 0) runs.push(new TextRun({ break: 1 }));
    runs.push(makeRun(line, sizePt, options));
  });
  return new Paragraph({
    alignment: align === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT,
    spacing: { before: 0, after: 0, line: 205 },
    children: runs,
  });
}

export function makeCell(
  paragraphs: Paragraph[],
  widthTwips: number,
  metrics: A4LayoutMetrics,
  options: {
    padX?: number;
    rowSpan?: number;
    columnSpan?: number;
  } = {},
): TableCell {
  const padX = options.padX ?? 24;
  return new TableCell({
    width: { size: widthTwips, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    rowSpan: options.rowSpan,
    columnSpan: options.columnSpan,
    margins: {
      top: metrics.cellPaddingTwips,
      bottom: metrics.cellPaddingTwips,
      left: padX,
      right: padX,
    },
    children: paragraphs,
  });
}

function buildTopGroupHeaderRow(
  dayHeaders: WeeklyDayHeader[],
  colWidths: number[],
  metrics: A4LayoutMetrics,
): TableRow {
  const groupCells = dayHeaders.map((day, idx) => {
    const start = 2 + idx * 4;
    const spanWidth = colWidths.slice(start, start + 4).reduce((s, w) => s + w, 0);
    return makeCell(
      [
        makeParagraph([day.dayLabel], metrics.headerFontSizePt, 'center', { bold: true }),
        makeParagraph([day.dateSubLabel], metrics.headerFontSizePt - 1, 'center', {
          italics: true,
        }),
      ],
      spanWidth,
      metrics,
      { columnSpan: 4 },
    );
  });

  return new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: [
      makeCell(
        [makeParagraph(['TT'], metrics.headerFontSizePt, 'center', { bold: true })],
        colWidths[0],
        metrics,
        { rowSpan: 2 },
      ),
      makeCell(
        [
          makeParagraph(['Họ và tên trẻ'], metrics.headerFontSizePt, 'center', {
            bold: true,
          }),
        ],
        colWidths[1],
        metrics,
        { rowSpan: 2 },
      ),
      ...groupCells,
    ],
  });
}

function buildSubHeaderRow(colWidths: number[], metrics: A4LayoutMetrics): TableRow {
  const subCells: TableCell[] = [];
  for (let d = 0; d < WEEKLY_DAY_COUNT; d++) {
    WEEKLY_DAY_SUBCOLUMNS.forEach((sub, subIdx) => {
      const colWidth = colWidths[2 + d * 4 + subIdx];
      subCells.push(
        makeCell(
          [
            makeParagraph(sub.label.split('\n'), metrics.headerFontSizePt - 1, 'center', {
              bold: true,
            }),
          ],
          colWidth,
          metrics,
          { padX: 16 },
        ),
      );
    });
  }
  return new TableRow({ tableHeader: true, cantSplit: true, children: subCells });
}

function buildDayBlockCells(
  studentId: string | null,
  days: DaySheetPayload[],
  dayIndex: number,
  colWidths: number[],
  metrics: A4LayoutMetrics,
  placeholder: string,
): TableCell[] {
  const baseIdx = 2 + dayIndex * 4;
  const entry = studentId ? days[dayIndex]?.entries[studentId] : undefined;
  const dropOff = entry?.dropOffTime?.trim() || placeholder;
  const pickUp = entry?.pickUpTime?.trim() || placeholder;
  const note = entry?.note?.trim() || '';

  return [
    makeCell(
      [makeParagraph([dropOff, pickUp], metrics.timeFontSizePt, 'center')],
      colWidths[baseIdx],
      metrics,
      { padX: 12 },
    ),
    makeCell(
      [makeParagraph([''], metrics.timeFontSizePt, 'center')],
      colWidths[baseIdx + 1],
      metrics,
    ),
    makeCell(
      [makeParagraph([''], metrics.timeFontSizePt, 'center')],
      colWidths[baseIdx + 2],
      metrics,
    ),
    makeCell(
      [makeParagraph([note], metrics.timeFontSizePt, 'left')],
      colWidths[baseIdx + 3],
      metrics,
      { padX: 20 },
    ),
  ];
}

function buildWeeklyBodyRow(
  rowNumber: number,
  studentId: string | null,
  displayName: string,
  days: DaySheetPayload[],
  colWidths: number[],
  metrics: A4LayoutMetrics,
  placeholder: string,
): TableRow {
  const dayCells = Array.from({ length: WEEKLY_DAY_COUNT }, (_, d) =>
    buildDayBlockCells(studentId, days, d, colWidths, metrics, placeholder),
  ).flat();

  return new TableRow({
    cantSplit: true,
    height: { value: metrics.rowHeightTwips, rule: HeightRule.ATLEAST },
    children: [
      makeCell(
        [
          makeParagraph([String(rowNumber)], metrics.fontSizePt, 'center', {
            bold: true,
          }),
        ],
        colWidths[0],
        metrics,
        { padX: 16 },
      ),
      makeCell(
        [makeParagraph([displayName], metrics.fontSizePt, 'left')],
        colWidths[1],
        metrics,
        { padX: 60 },
      ),
      ...dayCells,
    ],
  });
}

/** Builds the 22-column weekly 5-day A4 Landscape register table. */
export function buildWeeklyTable(
  config: ClassConfig,
  days: DaySheetPayload[],
  dayHeaders: WeeklyDayHeader[],
  metrics: A4LayoutMetrics,
  fillPlaceholder: boolean,
): Table {
  const colWidths = computeWeeklyColumnWidthsTwips(metrics.pageMarginMm);
  const totalWidth = colWidths.reduce((acc, w) => acc + w, 0);
  const placeholder = fillPlaceholder ? TIME_PLACEHOLDER : '';

  const rows: TableRow[] = [
    buildTopGroupHeaderRow(dayHeaders, colWidths, metrics),
    buildSubHeaderRow(colWidths, metrics),
  ];

  const specs: Array<{ id: string | null; name: string }> = config.students.map((s) => ({
    id: s.id,
    name: formatStudentDisplayName(s.rawName, s.nickname, config.normalizeTitleCase),
  }));
  for (let i = 0; i < config.spareRows; i++) {
    specs.push({ id: null, name: '' });
  }

  specs.forEach((spec, idx) => {
    rows.push(
      buildWeeklyBodyRow(
        idx + 1,
        spec.id,
        spec.name,
        days,
        colWidths,
        metrics,
        placeholder,
      ),
    );
  });

  return new Table({
    layout: TableLayoutType.FIXED,
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    borders: TABLE_BORDERS,
    rows,
  });
}
