/** Programmatic Word (.docx) generator producing print-ready A4 sheets in Times New Roman. */

import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  WidthType,
  type ISectionOptions,
} from 'docx';
import { saveAs } from 'file-saver';
import type {
  A4LayoutMetrics,
  ClassConfig,
  DaySheetPayload,
  DocxExportOptions,
} from '../types';
import { buildExportFilename, formatVietnameseDateLine } from '../utils/dateUtils';
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  MM_TO_TWIPS,
  computeA4LayoutMetrics,
} from '../utils/layoutMetrics';
import { buildDayTable, makeRun } from './docxBuilders';

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
} as const;

function buildA4PageProps(marginMm: number) {
  const marginTwips = Math.round(marginMm * MM_TO_TWIPS);
  return {
    page: {
      size: {
        width: Math.round(A4_WIDTH_MM * MM_TO_TWIPS),
        height: Math.round(A4_HEIGHT_MM * MM_TO_TWIPS),
      },
      margin: {
        top: marginTwips,
        right: marginTwips,
        bottom: marginTwips,
        left: marginTwips,
      },
    },
  };
}

function buildTopHeaderTable(
  schoolName: string,
  dateText: string,
  metrics: A4LayoutMetrics,
): Table {
  const printableTwips = Math.round(
    (A4_WIDTH_MM - metrics.pageMarginMm * 2) * MM_TO_TWIPS,
  );
  const leftWidth = Math.round(printableTwips * 0.56);
  const rightWidth = printableTwips - leftWidth;

  return new Table({
    layout: TableLayoutType.FIXED,
    width: { size: printableTwips, type: WidthType.DXA },
    columnWidths: [leftWidth, rightWidth],
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: leftWidth, type: WidthType.DXA },
            borders: NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                spacing: { before: 0, after: 40 },
                children: [
                  makeRun(schoolName.trim().toUpperCase(), metrics.schoolFontSizePt, {
                    bold: true,
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: rightWidth, type: WidthType.DXA },
            borders: NO_BORDERS,
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                spacing: { before: 0, after: 40 },
                children: [
                  makeRun(dateText, metrics.dateFontSizePt, {
                    bold: true,
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function buildCoverSection(config: ClassConfig): ISectionOptions {
  const school = config.schoolName.trim().toUpperCase() || 'TRƯỜNG MẦM NON';
  const classTitle = `LỚP: ${config.className.trim().toUpperCase()}`;
  const yearLine = config.academicYear.trim()
    ? `NĂM HỌC: ${config.academicYear.trim()}`
    : '';

  return {
    properties: buildA4PageProps(20),
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 200 },
        children: [makeRun(school, 15, { bold: true })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 2800, after: 400 },
        children: [makeRun('SỔ TRẢ TRẺ', 32, { bold: true })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 300 },
        children: [makeRun(classTitle, 20, { bold: true })],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 200 },
        children: [makeRun(yearLine, 14, { italics: true })],
      }),
    ],
  };
}

function buildDaySection(
  config: ClassConfig,
  day: DaySheetPayload,
  metrics: A4LayoutMetrics,
  fillPlaceholder: boolean,
): ISectionOptions {
  const classLabel = config.className.trim() || 'Kindy 5';
  const titleText = `Sổ Trả Trẻ - Lớp ${classLabel}`;
  const dateText = formatVietnameseDateLine(day.dateSelection);

  return {
    properties: buildA4PageProps(metrics.pageMarginMm),
    children: [
      buildTopHeaderTable(config.schoolName, dateText, metrics),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 140 },
        children: [
          makeRun(titleText, metrics.titleFontSizePt, { bold: true, italics: true }),
        ],
      }),
      buildDayTable(config, day, metrics, fillPlaceholder),
    ],
  };
}

/** Builds the complete docx Document object (exported for testing and blob packing). */
export function buildRegisterDocument(
  config: ClassConfig,
  days: DaySheetPayload[],
  options: DocxExportOptions,
): Document {
  const metrics = computeA4LayoutMetrics(config.students.length, config.spareRows);
  const sections: ISectionOptions[] = [];

  if (options.includeCoverPage) {
    sections.push(buildCoverSection(config));
  }

  for (const day of days) {
    sections.push(buildDaySection(config, day, metrics, options.fillPlaceholderOnEmpty));
  }

  return new Document({
    creator: 'Sổ Trả Trẻ - Auto-Form to DOCX',
    title: `Sổ Trả Trẻ - ${config.className}`,
    sections,
  });
}

/** Generates and triggers browser download of the `.docx` file. */
export async function exportRegisterToDocx(
  config: ClassConfig,
  days: DaySheetPayload[],
  options: DocxExportOptions,
): Promise<string> {
  const doc = buildRegisterDocument(config, days, options);
  const blob = await Packer.toBlob(doc);
  const filename = buildExportFilename(
    config.className,
    days[0].dateSelection,
    days.length,
  );
  saveAs(blob, filename);
  return filename;
}
