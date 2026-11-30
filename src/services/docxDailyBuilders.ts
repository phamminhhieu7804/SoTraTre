/** Builds the 7-column 1-day A4 Portrait register table reusing shared docx cell primitives. */

import {
  AlignmentType,
  HeightRule,
  Paragraph,
  Table,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { A4LayoutMetrics, ClassConfig, DaySheetPayload } from '../types';
import {
  DAILY_REGISTER_COLUMNS,
  TIME_PLACEHOLDER,
  computeDailyColumnWidthsTwips,
  type DailyColumnSpec,
} from '../utils/layoutMetrics';
import { formatStudentDisplayName } from '../utils/nameNormalizer';
import { TABLE_BORDERS, makeCell, makeParagraph, makeRun } from './docxBuilders';

function makeDailyHeaderCell(
  col: DailyColumnSpec,
  widthTwips: number,
  metrics: A4LayoutMetrics,
) {
  const runs: TextRun[] = [];
  col.label.split('\n').forEach((line, idx) => {
    if (idx > 0) runs.push(new TextRun({ break: 1 }));
    runs.push(makeRun(line, metrics.headerFontSizePt, { bold: true }));
  });
  if (col.subLabel) {
    col.subLabel.split('\n').forEach((line) => {
      runs.push(new TextRun({ break: 1 }));
      runs.push(makeRun(line, metrics.headerFontSizePt - 1.5, { italics: true }));
    });
  }

  return makeCell(
    [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0, line: 220 },
        children: runs,
      }),
    ],
    widthTwips,
    metrics,
    { padX: 40 },
  );
}

function makeDailyBodyRow(
  rowNumber: number,
  values: [string, string, string, string, string, string],
  colWidths: number[],
  metrics: A4LayoutMetrics,
): TableRow {
  const cells = [String(rowNumber), ...values];
  return new TableRow({
    cantSplit: true,
    height: { value: metrics.rowHeightTwips, rule: HeightRule.ATLEAST },
    children: DAILY_REGISTER_COLUMNS.map((col, idx) =>
      makeCell(
        [
          makeParagraph([cells[idx] ?? ''], metrics.fontSizePt, col.align, {
            bold: idx === 0,
          }),
        ],
        colWidths[idx],
        metrics,
        { padX: col.align === 'left' ? 90 : 40 },
      ),
    ),
  });
}

/** Builds the 7-column 1-day A4 Portrait register table. */
export function buildDailyTable(
  config: ClassConfig,
  day: DaySheetPayload,
  metrics: A4LayoutMetrics,
  fillPlaceholder: boolean,
): Table {
  const colWidths = computeDailyColumnWidthsTwips(metrics.pageMarginMm);
  const totalWidth = colWidths.reduce((acc, w) => acc + w, 0);
  const placeholder = fillPlaceholder ? TIME_PLACEHOLDER : '';

  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: DAILY_REGISTER_COLUMNS.map((col, idx) =>
      makeDailyHeaderCell(col, colWidths[idx], metrics),
    ),
  });

  const rows: TableRow[] = [headerRow];
  const specs: Array<{ id: string | null; name: string }> = config.students.map((s) => ({
    id: s.id,
    name: formatStudentDisplayName(s.rawName, s.nickname, config.normalizeTitleCase),
  }));
  for (let i = 0; i < config.spareRows; i++) {
    specs.push({ id: null, name: '' });
  }

  specs.forEach((spec, idx) => {
    const entry = spec.id ? day.entries[spec.id] : undefined;
    const dropOff = entry?.dropOffTime?.trim() || placeholder;
    const pickUp = entry?.pickUpTime?.trim() || placeholder;
    const note = entry?.note?.trim() || '';
    rows.push(
      makeDailyBodyRow(
        idx + 1,
        [spec.name, dropOff, pickUp, '', '', note],
        colWidths,
        metrics,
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
