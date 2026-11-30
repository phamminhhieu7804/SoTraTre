/** Application header bar with class selector, privacy/offline indicator, save and DOCX export. */

import { FileDown, Plus, Save, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import type { ClassConfig } from '../../types';

interface TopBarProps {
  classes: ClassConfig[];
  activeClassId: string;
  isOnline: boolean;
  isExporting: boolean;
  onSelectClass: (id: string) => void;
  onCreateClass: () => void;
  onSave: () => void;
  onExport: () => void;
}

export function TopBar({
  classes,
  activeClassId,
  isOnline,
  isExporting,
  onSelectClass,
  onCreateClass,
  onSave,
  onExport,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#1e3a5f] text-white print:hidden">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-white/10 font-bold tracking-tight">
            STT
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight">
              Sổ Trả Trẻ — Auto-Form to DOCX
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-200">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                Xử lý 100% trên trình duyệt
              </span>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                {isOnline ? (
                  <>
                    <Wifi className="h-3.5 w-3.5 text-emerald-300" />
                    Sẵn sàng Offline
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3.5 w-3.5 text-amber-300" />
                    Đang chạy Offline
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="class-switcher" className="sr-only">
            Chọn lớp học
          </label>
          <select
            id="class-switcher"
            value={activeClassId}
            onChange={(e) => onSelectClass(e.target.value)}
            className="h-9 rounded-md border border-white/25 bg-white/10 px-2.5 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id} className="text-slate-900">
                {cls.className} ({cls.students.length} bé)
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onCreateClass}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3 text-sm font-medium hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/60"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm lớp</span>
          </button>

          <button
            type="button"
            onClick={onSave}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-white px-3 text-sm font-medium text-[#1e3a5f] hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-white"
          >
            <Save className="h-4 w-4" />
            <span>Lưu dữ liệu</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={onExport}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-teal-600 px-3.5 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-teal-300"
          >
            <FileDown className="h-4 w-4" />
            <span>{isExporting ? 'Đang xuất...' : 'Xuất file Word (.docx)'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
