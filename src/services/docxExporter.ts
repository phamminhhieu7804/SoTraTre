/** Programmatic Word (.docx) generator supporting both Weekly (Landscape) and Daily (Portrait) forms. */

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
  FormLayoutMode,
} from '../types';
import {
  buildExportFilename,
  buildWeeklyDayHeaders,
  formatVietnameseDateLine,
} from '../utils/dateUtils';
import {
  A4_LANDSCAPE_HEIGHT_MM,
  A4_LANDSCAPE_WIDTH_MM,
  A4_PORTRAIT_HEIGHT_MM,
  A4_PORTRAIT_WIDTH_MM,
  MM_TO_TWIPS,
  computeA4LayoutMetrics,
} from '../utils/layoutMetrics';
import { buildWeeklyTable, makeRun } from './docxBuilders';
import { buildDailyTable } from './docxDailyBuilders';

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
} as const;

function buildPageProps(marginMm: number, mode: FormLayoutMode) {
  const marginTwips = Math.round(marginMm * MM_TO_TWIPS);
  const size =
    mode === 'daily'
      ? {
          width: Math.round(A4_PORTRAIT_WIDTH_MM * MM_TO_TWIPS),
          height: Math.round(A4_PORTRAIT_HEIGHT_MM * MM_TO_TWIPS),
        }
      : {
          // docx swaps width & height automatically when LANDSCAPE is specified
          width: Math.round(A4_LANDSCAPE_HEIGHT_MM * MM_TO_TWIPS),
          height: Math.round(A4_LANDSCAPE_WIDTH_MM * MM_TO_TWIPS),
          orientation: PageOrientation.LANDSCAPE,
        };

  return {
    page: {
      size,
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
  pageWidthMm: number,
): Table {
  const printableTwips = Math.round(
    (pageWidthMm - metrics.pageMarginMm * 2) * MM_TO_TWIPS,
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

function buildRegisterSection(
  config: ClassConfig,
  days: DaySheetPayload[],
  metrics: A4LayoutMetrics,
  mode: FormLayoutMode,
  fillPlaceholder: boolean,
): ISectionOptions {
  const startSelection = days[0].dateSelection;
  const classLabel = config.className.trim() || 'Kindy 5';
  const titleText = `Sổ Trả Trẻ - Lớp ${classLabel}`;
  const dateText = formatVietnameseDateLine(startSelection);
  const pageWidthMm = mode === 'daily' ? A4_PORTRAIT_WIDTH_MM : A4_LANDSCAPE_WIDTH_MM;

  const table =
    mode === 'daily'
      ? buildDailyTable(config, days[0], metrics, fillPlaceholder)
      : buildWeeklyTable(
          config,
          days,
          buildWeeklyDayHeaders(startSelection),
          metrics,
          fillPlaceholder,
        );

  return {
    properties: buildPageProps(metrics.pageMarginMm, mode),
    children: [
      buildTopHeaderTable(config.schoolName, dateText, metrics, pageWidthMm),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 30, after: mode === 'daily' ? 120 : 80 },
        children: [
          makeRun(titleText, metrics.titleFontSizePt, { bold: true, italics: true }),
        ],
      }),
      table,
    ],
  };
}

/** Builds the complete docx Document object for either 'weekly' or 'daily' mode. */
export function buildRegisterDocument(
  config: ClassConfig,
  days: DaySheetPayload[],
  options: DocxExportOptions,
): Document {
  const mode: FormLayoutMode = options.formMode ?? config.formMode ?? 'weekly';
  const metrics = computeA4LayoutMetrics(config.students.length, config.spareRows, mode);

  return new Document({
    creator: 'Sổ Trả Trẻ - Auto-Form to DOCX',
    title: `Sổ Trả Trẻ - ${config.className}`,
    sections: [
      buildRegisterSection(config, days, metrics, mode, options.fillPlaceholderOnEmpty),
    ],
  });
}

/** Generates and triggers browser download of the `.docx` file. */
export async function exportRegisterToDocx(
  config: ClassConfig,
  days: DaySheetPayload[],
  options: DocxExportOptions,
): Promise<string> {
  const mode: FormLayoutMode = options.formMode ?? config.formMode ?? 'weekly';
  const doc = buildRegisterDocument(config, days, options);
  const blob = await Packer.toBlob(doc);
  const filename = buildExportFilename(
    config.className,
    days[0].dateSelection,
    mode === 'weekly' ? 5 : 1,
  );
  saveAs(blob, filename);
  return filename;
}
