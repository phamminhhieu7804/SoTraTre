/** Date selector (FR-02) and formatting options (FR-05, layout mode) sections. */

import { Calendar, Eraser } from 'lucide-react';
import type { ClassConfig, DateSelection, FormLayoutMode } from '../../types';

export function DateControlSection({
  dateSelection,
  onChangeDate,
  onApplyToday,
  onApplyBlankDate,
}: {
  dateSelection: DateSelection;
  onChangeDate: (next: DateSelection) => void;
  onApplyToday: () => void;
  onApplyBlankDate: () => void;
}) {
  const isBlank = dateSelection.mode === 'blank';

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-800">
          2. Ngày trên biểu mẫu (FR-02)
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onApplyToday}
            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium ${
              dateSelection.mode === 'today'
                ? 'border-[#1e3a5f] bg-[#1e3a5f] text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Điền ngày hôm nay
          </button>
          <button
            type="button"
            onClick={onApplyBlankDate}
            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs font-medium ${
              isBlank
                ? 'border-amber-600 bg-amber-600 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            Để trống (In sổ trắng)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div>
          <label htmlFor="date-day" className="block text-xs font-medium text-slate-600">
            Ngày
          </label>
          <input
            id="date-day"
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={isBlank ? '' : dateSelection.day}
            placeholder={isBlank ? '.....' : '30'}
            onChange={(e) =>
              onChangeDate({ ...dateSelection, mode: 'custom', day: e.target.value })
            }
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm focus:border-[#1e3a5f] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="date-month"
            className="block text-xs font-medium text-slate-600"
          >
            Tháng
          </label>
          <input
            id="date-month"
            type="text"
            inputMode="numeric"
            maxLength={2}
            value={isBlank ? '' : dateSelection.month}
            placeholder={isBlank ? '.....' : '11'}
            onChange={(e) =>
              onChangeDate({ ...dateSelection, mode: 'custom', month: e.target.value })
            }
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm focus:border-[#1e3a5f] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="date-year" className="block text-xs font-medium text-slate-600">
            Năm
          </label>
          <input
            id="date-year"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={dateSelection.year}
            placeholder="2026"
            onChange={(e) => onChangeDate({ ...dateSelection, year: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm focus:border-[#1e3a5f] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

export function FormattingSection({
  activeClass,
  onUpdateClass,
}: {
  activeClass: ClassConfig;
  onUpdateClass: (updater: (prev: ClassConfig) => ClassConfig) => void;
}) {
  const mode: FormLayoutMode = activeClass.formMode ?? 'weekly';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-700">Kiểu mẫu Word:</span>
        <div
          role="group"
          aria-label="Chọn kiểu mẫu Word 1 tuần hoặc 1 ngày"
          className="inline-flex rounded border border-slate-300 bg-slate-50 p-0.5 text-xs"
        >
          <button
            type="button"
            onClick={() => onUpdateClass((c) => ({ ...c, formMode: 'weekly' }))}
            className={`rounded px-2.5 py-1 ${
              mode === 'weekly'
                ? 'bg-[#1e3a5f] font-semibold text-white'
                : 'text-slate-700 hover:bg-white'
            }`}
          >
            1 tuần (A4 ngang)
          </button>
          <button
            type="button"
            onClick={() => onUpdateClass((c) => ({ ...c, formMode: 'daily' }))}
            className={`rounded px-2.5 py-1 ${
              mode === 'daily'
                ? 'bg-[#1e3a5f] font-semibold text-white'
                : 'text-slate-700 hover:bg-white'
            }`}
          >
            1 ngày (A4 dọc)
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="spare-rows" className="text-xs font-medium text-slate-700">
          Số dòng trống dự phòng:
        </label>
        <input
          id="spare-rows"
          type="number"
          min={0}
          max={15}
          value={activeClass.spareRows}
          onChange={(e) =>
            onUpdateClass((c) => ({
              ...c,
              spareRows: Math.max(0, Math.min(15, Number(e.target.value) || 0)),
            }))
          }
          className="w-16 rounded border border-slate-300 px-2 py-1 text-center text-sm focus:border-[#1e3a5f] focus:outline-none"
        />
      </div>

      <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-700">
        <input
          type="checkbox"
          checked={activeClass.fillPlaceholderOnEmpty}
          onChange={(e) =>
            onUpdateClass((c) => ({ ...c, fillPlaceholderOnEmpty: e.target.checked }))
          }
          className="h-4 w-4 rounded border-slate-300"
        />
        <span>Điền ......h...... vào giờ đón &amp; trả trống</span>
      </label>
    </div>
  );
}
