/** Live A4 paper preview container with zoom and print controls. */

import { CheckCircle2, Eye, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import type {
  A4LayoutMetrics,
  ClassConfig,
  DailyEntry,
  DateSelection,
} from '../../types';
import { DailyPageSheet } from './DailyPageSheet';

interface A4PreviewPaneProps {
  activeClass: ClassConfig;
  dateSelection: DateSelection;
  entries: Record<string, DailyEntry>;
  metrics: A4LayoutMetrics;
  fillPlaceholderOnEmpty: boolean;
}

export function A4PreviewPane({
  activeClass,
  dateSelection,
  entries,
  metrics,
  fillPlaceholderOnEmpty,
}: A4PreviewPaneProps) {
  const [zoom, setZoom] = useState<number>(0.72);
  const scaledHeightPx = Math.round(1123 * zoom);

  return (
    <section
      aria-label="Xem trước khổ A4"
      className="flex flex-col rounded-lg border border-slate-200 bg-white print:border-none"
    >
      <PreviewHeaderBar
        activeClass={activeClass}
        metrics={metrics}
        zoom={zoom}
        onSetZoom={setZoom}
      />

      <div className="overflow-auto bg-slate-200/75 p-4 print:bg-white print:p-0">
        <div
          className="mx-auto print:h-auto print:w-auto"
          style={{ width: `${Math.round(794 * zoom)}px`, height: `${scaledHeightPx}px` }}
        >
          <div
            className="a4-paper-font origin-top-left bg-white text-black shadow-md print:scale-100 print:shadow-none"
            style={{
              width: '210mm',
              height: '297mm',
              transform: `scale(${zoom})`,
              padding: `${metrics.pageMarginMm}mm`,
            }}
          >
            <DailyPageSheet
              activeClass={activeClass}
              dateSelection={dateSelection}
              entries={entries}
              metrics={metrics}
              fillPlaceholderOnEmpty={fillPlaceholderOnEmpty}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function PreviewHeaderBar({
  activeClass,
  metrics,
  zoom,
  onSetZoom,
}: {
  activeClass: ClassConfig;
  metrics: A4LayoutMetrics;
  zoom: number;
  onSetZoom: (z: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3.5 py-2.5 print:hidden">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Eye className="h-4 w-4 text-[#1e3a5f]" />
          Xem trước A4
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
            metrics.fitsSinglePage
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-800'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {activeClass.students.length} bé + {activeClass.spareRows} dòng trống (
          {metrics.fontSizePt}pt • {metrics.fitsSinglePage ? 'Vừa 1 trang A4' : 'Rất dày'}
          )
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Thu nhỏ trang xem trước"
          onClick={() => onSetZoom(Math.max(0.45, Number((zoom - 0.1).toFixed(2))))}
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
          onClick={() => onSetZoom(Math.min(1.15, Number((zoom + 0.1).toFixed(2))))}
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
