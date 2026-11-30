/** Live A4 paper preview switching smoothly between Weekly (Landscape) and Daily (Portrait). */

import { CheckCircle2, Eye, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import type {
  A4LayoutMetrics,
  ClassConfig,
  DailyEntry,
  DateSelection,
  DaySheetPayload,
  FormLayoutMode,
} from '../../types';
import { DailyPageSheet } from './DailyPageSheet';
import { WeeklyPageSheet } from './WeeklyPageSheet';

interface A4PreviewPaneProps {
  activeClass: ClassConfig;
  formMode: FormLayoutMode;
  dateSelection: DateSelection;
  entries: Record<string, DailyEntry>;
  weeklyDays: DaySheetPayload[];
  metrics: A4LayoutMetrics;
  fillPlaceholderOnEmpty: boolean;
  onChangeFormMode: (mode: FormLayoutMode) => void;
}

export function A4PreviewPane({
  activeClass,
  formMode,
  dateSelection,
  entries,
  weeklyDays,
  metrics,
  fillPlaceholderOnEmpty,
  onChangeFormMode,
}: A4PreviewPaneProps) {
  const [weeklyZoom, setWeeklyZoom] = useState<number>(0.54);
  const [dailyZoom, setDailyZoom] = useState<number>(0.72);

  const isDaily = formMode === 'daily';
  const zoom = isDaily ? dailyZoom : weeklyZoom;
  const setZoom = isDaily ? setDailyZoom : setWeeklyZoom;

  const baseWidthPx = isDaily ? 794 : 1123;
  const baseHeightPx = isDaily ? 1123 : 794;
  const scaledWidthPx = Math.round(baseWidthPx * zoom);
  const scaledHeightPx = Math.round(baseHeightPx * zoom);

  return (
    <section
      aria-label="Xem trước khổ A4"
      className="flex flex-col rounded-lg border border-slate-200 bg-white print:border-none"
    >
      <style media="print">{`@page { size: A4 ${isDaily ? 'portrait' : 'landscape'}; margin: 6mm; }`}</style>

      <PreviewHeaderBar
        activeClass={activeClass}
        formMode={formMode}
        metrics={metrics}
        zoom={zoom}
        onSetZoom={setZoom}
        onChangeFormMode={onChangeFormMode}
      />

      <div className="overflow-auto bg-slate-200/75 p-4 print:bg-white print:p-0">
        <div
          className="mx-auto print:h-auto print:w-auto"
          style={{ width: `${scaledWidthPx}px`, height: `${scaledHeightPx}px` }}
        >
          <div
            className="a4-paper-font origin-top-left bg-white text-black shadow-md print:scale-100 print:shadow-none"
            style={{
              width: isDaily ? '210mm' : '297mm',
              height: isDaily ? '297mm' : '210mm',
              transform: `scale(${zoom})`,
              padding: `${metrics.pageMarginMm}mm`,
            }}
          >
            {isDaily ? (
              <DailyPageSheet
                activeClass={activeClass}
                dateSelection={dateSelection}
                entries={entries}
                metrics={metrics}
                fillPlaceholderOnEmpty={fillPlaceholderOnEmpty}
              />
            ) : (
              <WeeklyPageSheet
                activeClass={activeClass}
                dateSelection={dateSelection}
                weeklyDays={weeklyDays}
                metrics={metrics}
                fillPlaceholderOnEmpty={fillPlaceholderOnEmpty}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewHeaderBar({
  activeClass,
  formMode,
  metrics,
  zoom,
  onSetZoom,
  onChangeFormMode,
}: {
  activeClass: ClassConfig;
  formMode: FormLayoutMode;
  metrics: A4LayoutMetrics;
  zoom: number;
  onSetZoom: (z: number) => void;
  onChangeFormMode: (mode: FormLayoutMode) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3.5 py-2.5 print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Eye className="h-4 w-4 text-[#1e3a5f]" />
          Xem trước A4
        </span>

        <div
          role="group"
          aria-label="Chọn mẫu 1 tuần hoặc 1 ngày"
          className="inline-flex rounded border border-slate-300 bg-slate-50 p-0.5 text-xs"
        >
          <button
            type="button"
            onClick={() => onChangeFormMode('weekly')}
            className={`rounded px-2 py-0.5 ${
              formMode === 'weekly'
                ? 'bg-[#1e3a5f] font-semibold text-white'
                : 'text-slate-700 hover:bg-white'
            }`}
          >
            1 tuần (Ngang)
          </button>
          <button
            type="button"
            onClick={() => onChangeFormMode('daily')}
            className={`rounded px-2 py-0.5 ${
              formMode === 'daily'
                ? 'bg-[#1e3a5f] font-semibold text-white'
                : 'text-slate-700 hover:bg-white'
            }`}
          >
            1 ngày (Dọc)
          </button>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
            metrics.fitsSinglePage
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-800'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {activeClass.students.length} bé + {activeClass.spareRows} trống (
          {metrics.fontSizePt}pt • {metrics.fitsSinglePage ? 'Vừa 1 trang A4' : 'Rất dày'}
          )
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Thu nhỏ trang xem trước"
          onClick={() => onSetZoom(Math.max(0.35, Number((zoom - 0.08).toFixed(2))))}
          className="rounded border border-slate-300 p-1 text-slate-600 hover:bg-slate-100"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <span className="w-10 text-center text-xs font-medium text-slate-700">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          aria-label="Phóng to trang xem trước"
          onClick={() => onSetZoom(Math.min(1.1, Number((zoom + 0.08).toFixed(2))))}
          className="rounded border border-slate-300 p-1 text-slate-600 hover:bg-slate-100"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="ml-1 inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Printer className="h-3.5 w-3.5" />
          In
        </button>
      </div>
    </div>
  );
}
