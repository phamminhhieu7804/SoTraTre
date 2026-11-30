/** Client-side Excel/CSV parsing and intelligent column detection via SheetJS. */

import * as XLSX from 'xlsx';
import type { ExcelColumnMapping, ParsedExcelSheet, StudentRecord } from '../types';
import { splitNameAndNickname } from './nameNormalizer';

function stripAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function matchesAnyKeyword(cell: string, keywords: string[]): boolean {
  const normalized = stripAccents(cell);
  return keywords.some((kw) => normalized.includes(kw));
}

function scoreHeaderRow(row: string[]): number {
  let score = 0;
  for (const cell of row) {
    if (!cell.trim()) continue;
    if (matchesAnyKeyword(cell, ['ho va ten', 'ho ten', 'ten tre', 'hoc sinh'])) {
      score += 4;
    } else if (matchesAnyKeyword(cell, ['ngay sinh', 'nam sinh', 'sinh'])) {
      score += 2;
    } else if (matchesAnyKeyword(cell, ['ten me', 'phu huynh', 'cha', 'me'])) {
      score += 2;
    } else if (matchesAnyKeyword(cell, ['dien thoai', 'sdt', 'lien lac', 'phone'])) {
      score += 2;
    } else if (matchesAnyKeyword(cell, ['stt', 'tt'])) {
      score += 1;
    }
  }
  return score;
}

/** Detects the header row index and maps student columns automatically. */
export function detectExcelMapping(rows: string[][]): ExcelColumnMapping {
  let headerRowIndex = 0;
  let bestScore = -1;

  const limit = Math.min(rows.length, 10);
  for (let i = 0; i < limit; i++) {
    const score = scoreHeaderRow(rows[i] ?? []);
    if (score > bestScore) {
      bestScore = score;
      headerRowIndex = i;
    }
  }

  const header = rows[headerRowIndex] ?? [];
  const findCol = (keywords: string[]): number | null => {
    const idx = header.findIndex((c) => matchesAnyKeyword(c, keywords));
    return idx >= 0 ? idx : null;
  };

  const nameCol =
    findCol(['ho va ten hoc sinh', 'ho va ten tre', 'ho va ten', 'ho ten', 'ten tre']) ??
    findCol(['ten', 'name']) ??
    (header.length > 1 ? 1 : 0);

  return {
    headerRowIndex: bestScore > 0 ? headerRowIndex : 0,
    nameCol,
    birthDateCol: findCol(['ngay thang nam sinh', 'ngay sinh', 'nam sinh', 'dob']),
    parentNameCol: findCol(['ho va ten me', 'phu huynh', 'ten me', 'ten bo']),
    parentPhoneCol: findCol(['so dien thoai', 'dien thoai', 'sdt', 'phone']),
  };
}

/** Reads an uploaded Excel or CSV File into sheets using SheetJS on the client. */
export async function parseExcelFile(
  file: File,
): Promise<{ sheetNames: string[]; sheets: Record<string, ParsedExcelSheet> }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheets: Record<string, ParsedExcelSheet> = {};

  for (const sheetName of workbook.SheetNames) {
    const ws = workbook.Sheets[sheetName];
    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(ws, {
      header: 1,
      defval: '',
      raw: false,
    });
    const rows = rawRows
      .map((row) => row.map((cell) => String(cell ?? '').trim()))
      .filter((row) => row.some((cell) => cell.length > 0));

    sheets[sheetName] = {
      sheetName,
      rows,
      suggestedMapping: detectExcelMapping(rows),
    };
  }

  return { sheetNames: workbook.SheetNames, sheets };
}

function isLikelySummaryRow(name: string): boolean {
  const clean = stripAccents(name);
  return clean.startsWith('tong') || clean === 'stt' || clean === 'ho va ten';
}

/** Converts parsed sheet rows into StudentRecord[] using the chosen column mapping. */
export function extractStudentsFromRows(
  rows: string[][],
  mapping: ExcelColumnMapping,
): StudentRecord[] {
  const students: StudentRecord[] = [];
  const startIndex = mapping.headerRowIndex + 1;

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i] ?? [];
    const rawCell = (row[mapping.nameCol] ?? '').trim();
    if (!rawCell || isLikelySummaryRow(rawCell)) continue;

    const { name, nickname } = splitNameAndNickname(rawCell);
    if (!name) continue;

    students.push({
      id: crypto.randomUUID(),
      rawName: name,
      nickname,
      birthDate:
        mapping.birthDateCol !== null ? row[mapping.birthDateCol]?.trim() : undefined,
      parentName:
        mapping.parentNameCol !== null ? row[mapping.parentNameCol]?.trim() : undefined,
      parentPhone:
        mapping.parentPhoneCol !== null ? row[mapping.parentPhoneCol]?.trim() : undefined,
    });
  }

  return students;
}

/** Generates and downloads a realistic Kindy 5 sample Excel file for testing. */
export function downloadSampleExcel(students: StudentRecord[]): void {
  const header = [
    'Họ và tên học sinh',
    'Ngày tháng năm sinh của trẻ',
    'Họ và tên mẹ',
    'Số điện thoại liên lạc của mẹ',
  ];
  const body = students.map((s) => [
    s.nickname ? `${s.rawName} (${s.nickname})` : s.rawName,
    s.birthDate ?? '',
    s.parentName ?? '',
    s.parentPhone ?? '',
  ]);
  const ws = XLSX.utils.aoa_to_sheet([header, ...body]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'DanhSach_Kindy5');
  XLSX.writeFile(wb, 'DanhSach_Lop_Kindy5_Mau.xlsx');
}
