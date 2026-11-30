/** Programmatic Word (.docx) generator producing 1-week A4 Landscape sheets in Times New Roman. */

import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  PageOrientation,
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
import {
  buildExportFilename,
  buildWeeklyDayHeaders,
  formatVietnameseDateLine,
} from '../utils/dateUtils';
import {
  A4_LANDSCAPE_HEIGHT_MM,
  A4_LANDSCAPE_WIDTH_MM,
  MM_TO_TWIPS,
  computeA4LayoutMetrics,
} from '../utils/layoutMetrics';
import { buildWeeklyTable, makeRun } from './docxBuilders';

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
} as const;

function buildLandscapePageProps(marginMm: number) {
  const marginTwips = Math.round(marginMm * MM_TO_TWIPS);
  return {
    page: {
      size: {
        // docx swaps width & height automatically when LANDSCAPE is specified
        width: Math.round(A4_LANDSCAPE_HEIGHT_MM * MM_TO_TWIPS),
        height: Math.round(A4_LANDSCAPE_WIDTH_MM * MM_TO_TWIPS),
        orientation: PageOrientation.LANDSCAPE,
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
    (A4_LANDSCAPE_WIDTH_MM - metrics.pageMarginMm * 2) * MM_TO_TWIPS,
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
                spacing: { before: 0, after: 20 },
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
                spacing: { before: 0, after: 20 },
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

function buildWeeklySection(
  config: ClassConfig,
  days: DaySheetPayload[],
  metrics: A4LayoutMetrics,
  fillPlaceholder: boolean,
): ISectionOptions {
  const startSelection = days[0].dateSelection;
  const classLabel = config.className.trim() || 'Kindy 5';
  const titleText = `Sổ Trả Trẻ - Lớp ${classLabel}`;
  const dateText = formatVietnameseDateLine(startSelection);
  const dayHeaders = buildWeeklyDayHeaders(startSelection);

  return {
    properties: buildLandscapePageProps(metrics.pageMarginMm),
    children: [
      buildTopHeaderTable(config.schoolName, dateText, metrics),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 20, after: 80 },
        children: [
          makeRun(titleText, metrics.titleFontSizePt, { bold: true, italics: true }),
        ],
      }),
      buildWeeklyTable(config, days, dayHeaders, metrics, fillPlaceholder),
    ],
  };
}

/** Builds the complete weekly A4 Landscape docx Document object. */
export function buildRegisterDocument(
  config: ClassConfig,
  days: DaySheetPayload[],
  options: DocxExportOptions,
): Document {
  const metrics = computeA4LayoutMetrics(config.students.length, config.spareRows);
  return new Document({
    creator: 'Sổ Trả Trẻ - Auto-Form to DOCX',
    title: `Sổ Trả Trẻ - ${config.className}`,
    sections: [buildWeeklySection(config, days, metrics, options.fillPlaceholderOnEmpty)],
  });
}

/** Generates and triggers browser download of the weekly `.docx` file. */
export async function exportRegisterToDocx(
  config: ClassConfig,
  days: DaySheetPayload[],
  options: DocxExportOptions,
): Promise<string> {
  const doc = buildRegisterDocument(config, days, options);
  const blob = await Packer.toBlob(doc);
  const filename = buildExportFilename(config.className, days[0].dateSelection, 5);
  saveAs(blob, filename);
  return filename;
}
