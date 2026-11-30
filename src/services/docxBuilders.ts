/** Low-level docx cell, row, and table builders in Times New Roman. */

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
import type { A4LayoutMetrics, ClassConfig, DaySheetPayload } from '../types';
import {
  PT_TO_HALF_PT,
  REGISTER_COLUMNS,
  TIME_PLACEHOLDER,
  computeColumnWidthsTwips,
  type TableColumnSpec,
} from '../utils/layoutMetrics';
import { formatStudentDisplayName } from '../utils/nameNormalizer';

export const FONT_FAMILY = 'Times New Roman';

const TABLE_BORDERS = {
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

function makeCellParagraph(
  lines: string[],
  sizePt: number,
  align: 'center' | 'left',
  bold = false,
): Paragraph {
  const runs: TextRun[] = [];
  lines.forEach((line, idx) => {
    if (idx > 0) runs.push(new TextRun({ break: 1 }));
    runs.push(makeRun(line, sizePt, { bold }));
  });

  return new Paragraph({
    alignment: align === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT,
    spacing: { before: 0, after: 0, line: 220 },
    children: runs,
  });
}

function makeHeaderCell(
  col: TableColumnSpec,
  widthTwips: number,
  metrics: A4LayoutMetrics,
): TableCell {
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

  return new TableCell({
    width: { size: widthTwips, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    margins: {
      top: metrics.cellPaddingTwips,
      bottom: metrics.cellPaddingTwips,
      left: 40,
      right: 40,
    },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0, line: 220 },
        children: runs,
      }),
    ],
  });
}

function makeBodyCell(
  text: string,
  widthTwips: number,
  metrics: A4LayoutMetrics,
  align: 'center' | 'left',
  bold = false,
): TableCell {
  const padX = align === 'left' ? 90 : 40;
  return new TableCell({
    width: { size: widthTwips, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    margins: {
      top: metrics.cellPaddingTwips,
      bottom: metrics.cellPaddingTwips,
      left: padX,
      right: padX,
    },
    children: [makeCellParagraph(text.split('\n'), metrics.fontSizePt, align, bold)],
  });
}

function buildHeaderRow(colWidths: number[], metrics: A4LayoutMetrics): TableRow {
  return new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: REGISTER_COLUMNS.map((col, idx) =>
      makeHeaderCell(col, colWidths[idx], metrics),
    ),
  });
}

function buildBodyRow(
  rowNumber: number,
  values: [string, string, string, string, string, string],
  colWidths: number[],
  metrics: A4LayoutMetrics,
): TableRow {
  const cells = [String(rowNumber), ...values];
  return new TableRow({
    cantSplit: true,
    height: { value: metrics.rowHeightTwips, rule: HeightRule.ATLEAST },
    children: REGISTER_COLUMNS.map((col, idx) =>
      makeBodyCell(cells[idx] ?? '', colWidths[idx], metrics, col.align, idx === 0),
    ),
  });
}

/** Builds the 7-column A4 register table including student and spare rows. */
export function buildDayTable(
  config: ClassConfig,
  day: DaySheetPayload,
  metrics: A4LayoutMetrics,
  fillPlaceholder: boolean,
): Table {
  const colWidths = computeColumnWidthsTwips(metrics.pageMarginMm);
  const totalWidth = colWidths.reduce((acc, w) => acc + w, 0);
  const timePlaceholder = fillPlaceholder ? TIME_PLACEHOLDER : '';
  const rows: TableRow[] = [buildHeaderRow(colWidths, metrics)];

  config.students.forEach((student, idx) => {
    const entry = day.entries[student.id];
    const displayName = formatStudentDisplayName(
      student.rawName,
      student.nickname,
      config.normalizeTitleCase,
    );
    const dropOff = entry?.dropOffTime?.trim() || timePlaceholder;
    const pickUp = entry?.pickUpTime?.trim() || timePlaceholder;
    const note = entry?.note?.trim() || '';
    rows.push(
      buildBodyRow(
        idx + 1,
        [displayName, dropOff, pickUp, '', '', note],
        colWidths,
        metrics,
      ),
    );
  });

  for (let i = 0; i < config.spareRows; i++) {
    rows.push(
      buildBodyRow(
        config.students.length + i + 1,
        ['', timePlaceholder, timePlaceholder, '', '', ''],
        colWidths,
        metrics,
      ),
    );
  }

  return new Table({
    layout: TableLayoutType.FIXED,
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    borders: TABLE_BORDERS,
    rows,
  });
}
