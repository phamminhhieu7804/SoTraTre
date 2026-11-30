/** Interactive daily attendance and student nickname table (FR-03, FR-04). */

import { FileSpreadsheet, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DailyEntry, StudentRecord } from '../../types';
import { formatStudentDisplayName } from '../../utils/nameNormalizer';
import { EmptyRosterState, StudentRow } from './StudentRow';

interface AttendanceTableProps {
  students: StudentRecord[];
  entries: Record<string, DailyEntry>;
  normalizeTitleCase: boolean;
  fillPlaceholderOnEmpty: boolean;
  onOpenExcelModal: () => void;
  onAddStudent: () => void;
  onRemoveStudent: (id: string) => void;
  onUpdateStudent: (id: string, patch: Partial<StudentRecord>) => void;
  onUpdateEntry: (id: string, patch: Partial<DailyEntry>) => void;
  onFillNow: (id: string, field: 'dropOffTime' | 'pickUpTime') => void;
}

export function AttendanceTable(props: AttendanceTableProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const indexed = props.students.map((s, idx) => ({ student: s, index: idx + 1 }));
    if (!q) return indexed;
    return indexed.filter(({ student }) => {
      const display = formatStudentDisplayName(
        student.rawName,
        student.nickname,
        props.normalizeTitleCase,
      ).toLowerCase();
      return (
        display.includes(q) ||
        student.rawName.toLowerCase().includes(q) ||
        student.nickname.toLowerCase().includes(q)
      );
    });
  }, [props.students, props.normalizeTitleCase, query]);

  return (
    <section
      aria-label="Bảng quản lý danh sách trẻ và giờ đón trả"
      className="rounded-lg border border-slate-200 bg-white p-4"
    >
      <TableToolbar
        studentCount={props.students.length}
        query={query}
        onQueryChange={setQuery}
        onOpenExcelModal={props.onOpenExcelModal}
        onAddStudent={props.onAddStudent}
      />

      {props.students.length === 0 ? (
        <EmptyRosterState
          onOpenExcelModal={props.onOpenExcelModal}
          onAddStudent={props.onAddStudent}
        />
      ) : (
        <div className="mt-3 overflow-x-auto rounded-md border border-slate-200">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead className="bg-slate-50 text-slate-700">
              <tr className="border-b border-slate-200">
                <th className="w-10 px-2 py-2 text-center font-semibold">TT</th>
                <th className="px-2 py-2 font-semibold">Họ và tên trẻ &amp; Biệt danh</th>
                <th className="w-32 px-2 py-2 font-semibold">Giờ đón</th>
                <th className="w-32 px-2 py-2 font-semibold">Giờ trả</th>
                <th className="w-36 px-2 py-2 font-semibold">Ghi chú</th>
                <th className="w-9 px-1 py-2 text-center font-semibold">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map(({ student, index }) => (
                <StudentRow
                  key={student.id}
                  index={index}
                  student={student}
                  entry={props.entries[student.id]}
                  fillPlaceholderOnEmpty={props.fillPlaceholderOnEmpty}
                  onUpdateStudent={props.onUpdateStudent}
                  onUpdateEntry={props.onUpdateEntry}
                  onFillNow={props.onFillNow}
                  onRemoveStudent={props.onRemoveStudent}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function TableToolbar({
  studentCount,
  query,
  onQueryChange,
  onOpenExcelModal,
  onAddStudent,
}: {
  studentCount: number;
  query: string;
  onQueryChange: (val: string) => void;
  onOpenExcelModal: () => void;
  onAddStudent: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-sm font-semibold text-slate-800">
        3. Danh sách &amp; Giờ Đón/Trả ({studentCount} bé)
      </h2>

      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label="Tìm tên trẻ"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Tìm tên hoặc biệt danh..."
            className="h-8 w-44 rounded border border-slate-300 pr-2 pl-7 text-xs focus:border-[#1e3a5f] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={onOpenExcelModal}
          className="inline-flex h-8 items-center gap-1 rounded border border-[#1e3a5f] bg-[#1e3a5f]/5 px-2.5 text-xs font-medium text-[#1e3a5f] hover:bg-[#1e3a5f]/10"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          <span>Nhập Excel</span>
        </button>

        <button
          type="button"
          onClick={onAddStudent}
          className="inline-flex h-8 items-center gap-1 rounded border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Thêm bé</span>
        </button>
      </div>
    </div>
  );
}
