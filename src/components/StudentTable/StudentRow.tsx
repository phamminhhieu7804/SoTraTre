/** Row and empty-state subcomponents for the attendance table. */

import { Clock, FileSpreadsheet, Trash2 } from 'lucide-react';
import type { DailyEntry, StudentRecord } from '../../types';
import { TIME_PLACEHOLDER } from '../../utils/layoutMetrics';

export function StudentRow({
  index,
  student,
  entry,
  fillPlaceholderOnEmpty,
  onUpdateStudent,
  onUpdateEntry,
  onFillNow,
  onRemoveStudent,
}: {
  index: number;
  student: StudentRecord;
  entry: DailyEntry | undefined;
  fillPlaceholderOnEmpty: boolean;
  onUpdateStudent: (id: string, patch: Partial<StudentRecord>) => void;
  onUpdateEntry: (id: string, patch: Partial<DailyEntry>) => void;
  onFillNow: (id: string, field: 'dropOffTime' | 'pickUpTime') => void;
  onRemoveStudent: (id: string) => void;
}) {
  const timePlaceholder = fillPlaceholderOnEmpty ? TIME_PLACEHOLDER : '';

  return (
    <tr className="hover:bg-slate-50/70">
      <td className="px-2 py-1.5 text-center font-medium text-slate-500">{index}</td>
      <td className="px-2 py-1.5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center">
          <input
            type="text"
            aria-label={`Họ tên bé số ${index}`}
            value={student.rawName}
            onChange={(e) => onUpdateStudent(student.id, { rawName: e.target.value })}
            className="w-full min-w-[140px] rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-900 focus:border-[#1e3a5f] focus:outline-none"
          />
          <input
            type="text"
            aria-label={`Biệt danh bé số ${index}`}
            value={student.nickname}
            onChange={(e) => onUpdateStudent(student.id, { nickname: e.target.value })}
            placeholder="(Biệt danh)"
            className="w-24 shrink-0 rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 focus:border-[#1e3a5f] focus:outline-none"
          />
        </div>
        {(student.parentName || student.parentPhone) && (
          <div className="mt-0.5 text-[11px] text-slate-400">
            PH: {student.parentName ?? '—'}{' '}
            {student.parentPhone ? `• ${student.parentPhone}` : ''}
          </div>
        )}
      </td>
      <td className="px-2 py-1.5">
        <TimeCellInput
          label={`Giờ đón bé ${index}`}
          value={entry?.dropOffTime ?? ''}
          placeholder={timePlaceholder}
          onChange={(val) => onUpdateEntry(student.id, { dropOffTime: val })}
          onFillNow={() => onFillNow(student.id, 'dropOffTime')}
        />
      </td>
      <td className="px-2 py-1.5">
        <TimeCellInput
          label={`Giờ trả bé ${index}`}
          value={entry?.pickUpTime ?? ''}
          placeholder={timePlaceholder}
          onChange={(val) => onUpdateEntry(student.id, { pickUpTime: val })}
          onFillNow={() => onFillNow(student.id, 'pickUpTime')}
        />
      </td>
      <td className="px-2 py-1.5">
        <input
          type="text"
          aria-label={`Ghi chú bé ${index}`}
          value={entry?.note ?? ''}
          onChange={(e) => onUpdateEntry(student.id, { note: e.target.value })}
          placeholder="Ghi chú..."
          className="w-full rounded border border-slate-200 px-2 py-1 text-xs focus:border-[#1e3a5f] focus:outline-none"
        />
      </td>
      <td className="px-1 py-1.5 text-center">
        <button
          type="button"
          onClick={() => onRemoveStudent(student.id)}
          aria-label={`Xóa ${student.rawName}`}
          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  );
}

function TimeCellInput({
  label,
  value,
  placeholder,
  onChange,
  onFillNow,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (val: string) => void;
  onFillNow: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <input
        type="text"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-20 rounded border border-slate-200 px-1.5 py-1 text-center text-xs placeholder:text-slate-500 focus:border-[#1e3a5f] focus:outline-none"
      />
      <button
        type="button"
        onClick={onFillNow}
        aria-label={`Điền giờ hiện tại cho ${label}`}
        title="Điền giờ hiện tại (1 chạm)"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-600 hover:bg-[#1e3a5f] hover:text-white"
      >
        <Clock className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function EmptyRosterState({
  onOpenExcelModal,
  onAddStudent,
}: {
  onOpenExcelModal: () => void;
  onAddStudent: () => void;
}) {
  return (
    <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50 py-10 text-center">
      <FileSpreadsheet className="mx-auto h-9 w-9 text-slate-400" />
      <h3 className="mt-2 text-sm font-medium text-slate-800">
        Chưa có học sinh trong lớp
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        Nhập danh sách từ file Excel (.xlsx/.xls/.csv) hoặc thêm thủ công từng bé.
      </p>
      <div className="mt-4 flex justify-center gap-2">
        <button
          type="button"
          onClick={onOpenExcelModal}
          className="rounded-md bg-[#1e3a5f] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#162d4a]"
        >
          Nhập từ Excel
        </button>
        <button
          type="button"
          onClick={onAddStudent}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Thêm thủ công
        </button>
      </div>
    </div>
  );
}
