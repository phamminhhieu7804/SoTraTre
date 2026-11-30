/** Core domain types for the Sổ Trả Trẻ application. */

export interface StudentRecord {
  id: string;
  /** Original full name from Excel or manual edit. */
  rawName: string;
  /** Optional classroom nickname displayed in parentheses, e.g. "Mandu". */
  nickname: string;
  birthDate?: string;
  parentName?: string;
  parentPhone?: string;
}

export type FormLayoutMode = 'weekly' | 'daily';

export interface ClassConfig {
  id: string;
  className: string;
  schoolName: string;
  academicYear: string;
  spareRows: number;
  normalizeTitleCase: boolean;
  fillPlaceholderOnEmpty: boolean;
  formMode?: FormLayoutMode;
  students: StudentRecord[];
  updatedAt: string;
}

export interface DailyEntry {
  studentId: string;
  dropOffTime: string;
  pickUpTime: string;
  note: string;
}

export interface DailyLogRecord {
  id: string;
  classId: string;
  dateKey: string;
  entries: Record<string, DailyEntry>;
  updatedAt: string;
}

export type DateMode = 'custom' | 'today' | 'blank';

export interface DateSelection {
  mode: DateMode;
  day: string;
  month: string;
  year: string;
}

export interface ExcelColumnMapping {
  headerRowIndex: number;
  nameCol: number;
  birthDateCol: number | null;
  parentNameCol: number | null;
  parentPhoneCol: number | null;
}

export interface ParsedExcelSheet {
  sheetName: string;
  rows: string[][];
  suggestedMapping: ExcelColumnMapping;
}

export interface A4LayoutMetrics {
  totalRows: number;
  fontSizePt: number;
  timeFontSizePt: number;
  headerFontSizePt: number;
  titleFontSizePt: number;
  schoolFontSizePt: number;
  dateFontSizePt: number;
  rowHeightMm: number;
  rowHeightTwips: number;
  cellPaddingYpx: number;
  cellPaddingTwips: number;
  pageMarginMm: number;
  fitsSinglePage: boolean;
}

export interface WeeklyDayHeader {
  dayLabel: string;
  dateSubLabel: string;
  dateKey: string;
}

export interface DocxExportOptions {
  includeCoverPage: boolean;
  multiDayEnabled: boolean;
  multiDayCount: number;
  fillPlaceholderOnEmpty: boolean;
  formMode?: FormLayoutMode;
}

export interface DaySheetPayload {
  dateSelection: DateSelection;
  entries: Record<string, DailyEntry>;
}
