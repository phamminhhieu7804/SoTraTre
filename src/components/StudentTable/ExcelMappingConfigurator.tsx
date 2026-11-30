/** Column mapping selector and live 5-row preview for Excel import. */

import type { ExcelColumnMapping, StudentRecord } from '../../types';
import { formatStudentDisplayName } from '../../utils/nameNormalizer';

export function ExcelMappingConfigurator({
  sheetNames,
  activeSheet,
  rows,
  mapping,
  previewStudents,
  normalizeTitleCase,
  onSelectSheet,
  onChangeMapping,
}: {
  sheetNames: string[];
  activeSheet: string;
  rows: string[][];
  mapping: ExcelColumnMapping;
  previewStudents: StudentRecord[];
  normalizeTitleCase: boolean;
  onSelectSheet: (name: string) => void;
  onChangeMapping: (next: ExcelColumnMapping) => void;
}) {
  const headerCells = rows[mapping.headerRowIndex] ?? [];

  return (
    <div className="mt-4 space-y-3 rounded-md border border-slate-200 bg-slate-50 p-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {sheetNames.length > 1 && (
          <div>
            <label
              htmlFor="map-sheet"
              className="block text-xs font-medium text-slate-600"
            >
              Chọn Sheet
            </label>
            <select
              id="map-sheet"
              value={activeSheet}
              onChange={(e) => onSelectSheet(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            >
              {sheetNames.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="map-header"
            className="block text-xs font-medium text-slate-600"
          >
            Dòng tiêu đề
          </label>
          <select
            id="map-header"
            value={mapping.headerRowIndex}
            onChange={(e) =>
              onChangeMapping({ ...mapping, headerRowIndex: Number(e.target.value) })
            }
            className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          >
            {rows.slice(0, 8).map((r, idx) => (
              <option key={idx} value={idx}>
                Dòng {idx + 1}: {r.filter(Boolean).slice(0, 3).join(' | ') || '(trống)'}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="map-name-col"
            className="block text-xs font-medium text-slate-600"
          >
            Cột Họ và tên trẻ *
          </label>
          <select
            id="map-name-col"
            value={mapping.nameCol}
            onChange={(e) =>
              onChangeMapping({ ...mapping, nameCol: Number(e.target.value) })
            }
            className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
          >
            {headerCells.map((label, idx) => (
              <option key={idx} value={idx}>
                Cột {idx + 1}: {label || `Cột ${idx + 1}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="mb-1 text-xs font-medium text-slate-700">
          Xem nhanh 5 trẻ đầu tiên ({previewStudents.length} trẻ được nhận diện):
        </div>
        <ul className="space-y-1 rounded border border-slate-200 bg-white p-2 text-xs text-slate-700">
          {previewStudents.slice(0, 5).map((s, idx) => (
            <li key={s.id} className="flex items-center justify-between gap-2">
              <span>
                {idx + 1}.{' '}
                <strong>
                  {formatStudentDisplayName(s.rawName, s.nickname, normalizeTitleCase)}
                </strong>
              </span>
              {s.parentPhone && (
                <span className="text-slate-500">
                  PH: {s.parentName ?? ''} ({s.parentPhone})
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
