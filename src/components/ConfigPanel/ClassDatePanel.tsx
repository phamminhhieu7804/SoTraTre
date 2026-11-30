/** Left-panel configuration card for Class info (FR-01), Date mode (FR-02), and Spare rows (FR-05). */

import { Save, Trash2 } from 'lucide-react';
import type { ClassConfig, DateSelection } from '../../types';
import { DateControlSection, FormattingSection } from './DateAndExportSections';

interface ClassDatePanelProps {
  activeClass: ClassConfig;
  canDeleteClass: boolean;
  dateSelection: DateSelection;
  onUpdateClass: (updater: (prev: ClassConfig) => ClassConfig) => void;
  onSaveConfig: () => void;
  onDeleteClass: () => void;
  onChangeDate: (next: DateSelection) => void;
  onApplyToday: () => void;
  onApplyBlankDate: () => void;
}

export function ClassDatePanel(props: ClassDatePanelProps) {
  const { activeClass, dateSelection } = props;

  return (
    <section
      aria-label="Cấu hình lớp và ngày tháng"
      className="space-y-4 rounded-lg border border-slate-200 bg-white p-4"
    >
      <ClassFieldsSection
        activeClass={activeClass}
        canDeleteClass={props.canDeleteClass}
        onUpdateClass={props.onUpdateClass}
        onSaveConfig={props.onSaveConfig}
        onDeleteClass={props.onDeleteClass}
      />
      <hr className="border-slate-200" />
      <DateControlSection
        dateSelection={dateSelection}
        onChangeDate={props.onChangeDate}
        onApplyToday={props.onApplyToday}
        onApplyBlankDate={props.onApplyBlankDate}
      />
      <hr className="border-slate-200" />
      <FormattingSection activeClass={activeClass} onUpdateClass={props.onUpdateClass} />
    </section>
  );
}

function ClassFieldsSection({
  activeClass,
  canDeleteClass,
  onUpdateClass,
  onSaveConfig,
  onDeleteClass,
}: Pick<
  ClassDatePanelProps,
  'activeClass' | 'canDeleteClass' | 'onUpdateClass' | 'onSaveConfig' | 'onDeleteClass'
>) {
  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-800">1. Thông tin lớp học</h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSaveConfig}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <Save className="h-3.5 w-3.5" />
            Lưu cấu hình
          </button>
          {canDeleteClass && (
            <button
              type="button"
              onClick={onDeleteClass}
              aria-label="Xóa lớp hiện tại"
              className="inline-flex items-center rounded border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label htmlFor="cfg-class" className="block text-xs font-medium text-slate-600">
            Tên lớp
          </label>
          <input
            id="cfg-class"
            type="text"
            value={activeClass.className}
            onChange={(e) => onUpdateClass((c) => ({ ...c, className: e.target.value }))}
            placeholder="vd: Kindy 5"
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm focus:border-[#1e3a5f] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="cfg-school"
            className="block text-xs font-medium text-slate-600"
          >
            Tên trường
          </label>
          <input
            id="cfg-school"
            type="text"
            value={activeClass.schoolName}
            onChange={(e) => onUpdateClass((c) => ({ ...c, schoolName: e.target.value }))}
            placeholder="Trường Mầm non..."
            className="mt-1 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm focus:border-[#1e3a5f] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
