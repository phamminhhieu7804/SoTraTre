/** Modal dialog for client-side Excel/CSV import and flexible column mapping (FR-03). */

import { Download, FileSpreadsheet, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SAMPLE_K5_STUDENTS } from '../../data/sampleClassK5';
import type { ExcelColumnMapping, ParsedExcelSheet, StudentRecord } from '../../types';
import {
  downloadSampleExcel,
  extractStudentsFromRows,
  parseExcelFile,
} from '../../utils/excelParser';
import { ExcelMappingConfigurator } from './ExcelMappingConfigurator';

interface ExcelImportModalProps {
  isOpen: boolean;
  normalizeTitleCase: boolean;
  onClose: () => void;
  onApplyStudents: (students: StudentRecord[]) => void;
}

export function ExcelImportModal({
  isOpen,
  normalizeTitleCase,
  onClose,
  onApplyStudents,
}: ExcelImportModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [sheets, setSheets] = useState<Record<string, ParsedExcelSheet>>({});
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheet, setActiveSheet] = useState<string>('');
  const [mapping, setMapping] = useState<ExcelColumnMapping | null>(null);
  const [error, setError] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');

  useEffect(() => {
    if (isOpen) closeBtnRef.current?.focus();
  }, [isOpen]);

  const currentSheet = activeSheet ? sheets[activeSheet] : undefined;

  const previewStudents = useMemo(() => {
    if (!currentSheet || !mapping) return [];
    return extractStudentsFromRows(currentSheet.rows, mapping);
  }, [currentSheet, mapping]);

  if (!isOpen) return null;

  async function handleFileChange(file: File | undefined) {
    if (!file) return;
    setError('');
    setFileName(file.name);
    try {
      const parsed = await parseExcelFile(file);
      if (parsed.sheetNames.length === 0) {
        setError('File Excel không có sheet dữ liệu hợp lệ.');
        return;
      }
      const first = parsed.sheetNames[0];
      setSheetNames(parsed.sheetNames);
      setSheets(parsed.sheets);
      setActiveSheet(first);
      setMapping(parsed.sheets[first].suggestedMapping);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đọc file Excel.');
    }
  }

  function handleSelectSheet(name: string) {
    setActiveSheet(name);
    const nextSheet = sheets[name];
    if (nextSheet) setMapping(nextSheet.suggestedMapping);
  }

  function handleConfirm() {
    if (previewStudents.length === 0) {
      setError('Không tìm thấy học sinh nào từ cột đã chọn.');
      return;
    }
    onApplyStudents(previewStudents);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="excel-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-[#1e3a5f]" />
            <h2 id="excel-modal-title" className="text-base font-semibold text-slate-900">
              Nhập danh sách trẻ từ Excel / CSV
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại nhập Excel"
            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <UploadDropzone
          fileName={fileName}
          onSelectFile={handleFileChange}
          onDownloadSample={() => downloadSampleExcel(SAMPLE_K5_STUDENTS)}
        />

        {error && (
          <p
            role="alert"
            className="mt-3 rounded bg-rose-50 px-3 py-2 text-xs text-rose-700"
          >
            {error}
          </p>
        )}

        {currentSheet && mapping && (
          <ExcelMappingConfigurator
            sheetNames={sheetNames}
            activeSheet={activeSheet}
            rows={currentSheet.rows}
            mapping={mapping}
            previewStudents={previewStudents}
            normalizeTitleCase={normalizeTitleCase}
            onSelectSheet={handleSelectSheet}
            onChangeMapping={setMapping}
          />
        )}

        <div className="mt-5 flex justify-end gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={previewStudents.length === 0}
            onClick={handleConfirm}
            className="rounded-md bg-[#1e3a5f] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#162d4a] disabled:opacity-50"
          >
            Áp dụng {previewStudents.length > 0 ? `(${previewStudents.length} bé)` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

function UploadDropzone({
  fileName,
  onSelectFile,
  onDownloadSample,
}: {
  fileName: string;
  onSelectFile: (file: File | undefined) => void;
  onDownloadSample: () => void;
}) {
  return (
    <div className="mt-4 space-y-2">
      <label
        htmlFor="excel-file-input"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          onSelectFile(e.dataTransfer.files?.[0]);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center hover:border-[#1e3a5f] hover:bg-slate-100/70"
      >
        <Upload className="h-7 w-7 text-[#1e3a5f]" />
        <span className="mt-2 text-sm font-medium text-slate-800">
          {fileName || 'Chọn hoặc kéo thả file .xlsx, .xls, .csv vào đây'}
        </span>
        <span className="mt-1 text-xs text-slate-500">
          Dữ liệu được đọc trực tiếp trên trình duyệt, không tải lên máy chủ
        </span>
        <input
          id="excel-file-input"
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={(e) => onSelectFile(e.target.files?.[0])}
          className="sr-only"
        />
      </label>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onDownloadSample}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1e3a5f] hover:underline"
        >
          <Download className="h-3.5 w-3.5" />
          Tải file Excel mẫu lớp Kindy 5 (23 bé)
        </button>
      </div>
    </div>
  );
}
