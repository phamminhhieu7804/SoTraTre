/** 7-column 1-day A4 Portrait sheet rendered in Times New Roman inside the preview pane. */

import type {
  A4LayoutMetrics,
  ClassConfig,
  DailyEntry,
  DateSelection,
} from '../../types';
import { formatVietnameseDateLine } from '../../utils/dateUtils';
import { DAILY_REGISTER_COLUMNS, TIME_PLACEHOLDER } from '../../utils/layoutMetrics';
import { formatStudentDisplayName } from '../../utils/nameNormalizer';

export function DailyPageSheet({
  activeClass,
  dateSelection,
  entries,
  metrics,
  fillPlaceholderOnEmpty,
}: {
  activeClass: ClassConfig;
  dateSelection: DateSelection;
  entries: Record<string, DailyEntry>;
  metrics: A4LayoutMetrics;
  fillPlaceholderOnEmpty: boolean;
}) {
  const classLabel = activeClass.className.trim() || 'Kindy 5';
  const schoolLabel = activeClass.schoolName.trim().toUpperCase();
  const timePlaceholder = fillPlaceholderOnEmpty ? TIME_PLACEHOLDER : '';

  return (
    <div className="flex h-full flex-col">
      <div className="mb-1 flex items-baseline justify-between gap-4">
        <div
          className="text-left font-bold uppercase"
          style={{ fontSize: `${metrics.schoolFontSizePt}pt`, lineHeight: 1.2 }}
        >
          {schoolLabel}
        </div>
        <div
          className="shrink-0 text-right font-bold whitespace-pre italic"
          style={{ fontSize: `${metrics.dateFontSizePt}pt`, lineHeight: 1.2 }}
        >
          {formatVietnameseDateLine(dateSelection)}
        </div>
      </div>
      <div
        className="mb-2 text-center font-bold italic"
        style={{ fontSize: `${metrics.titleFontSizePt}pt`, lineHeight: 1.2 }}
      >
        Sổ Trả Trẻ - Lớp {classLabel}
      </div>

      <table
        className="w-full table-fixed border-collapse border border-black"
        style={{ fontSize: `${metrics.fontSizePt}pt` }}
      >
        <thead>
          <tr className="bg-white">
            {DAILY_REGISTER_COLUMNS.map((col) => (
              <th
                key={col.key}
                className="border border-black px-1 text-center font-bold whitespace-pre-line"
                style={{
                  width: `${col.widthPercent}%`,
                  fontSize: `${metrics.headerFontSizePt}pt`,
                  paddingTop: `${metrics.cellPaddingYpx}px`,
                  paddingBottom: `${metrics.cellPaddingYpx}px`,
                  lineHeight: 1.12,
                }}
              >
                <div>{col.label}</div>
                {col.subLabel && (
                  <div
                    className="font-normal italic"
                    style={{ fontSize: `${metrics.headerFontSizePt - 1.5}pt` }}
                  >
                    {col.subLabel}
                  </div>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {activeClass.students.map((student, idx) => {
            const entry = entries[student.id];
            const displayName = formatStudentDisplayName(
              student.rawName,
              student.nickname,
              activeClass.normalizeTitleCase,
            );
            return (
              <tr key={student.id} style={{ height: `${metrics.rowHeightMm}mm` }}>
                <td className="border border-black px-1 text-center font-bold">
                  {idx + 1}
                </td>
                <td className="border border-black px-1.5 text-left leading-tight">
                  {displayName}
                </td>
                <td className="border border-black px-1 text-center">
                  {entry?.dropOffTime?.trim() || timePlaceholder}
                </td>
                <td className="border border-black px-1 text-center">
                  {entry?.pickUpTime?.trim() || timePlaceholder}
                </td>
                <td className="border border-black px-1" />
                <td className="border border-black px-1" />
                <td className="truncate border border-black px-1 text-left">
                  {entry?.note?.trim() || ''}
                </td>
              </tr>
            );
          })}

          {Array.from({ length: activeClass.spareRows }).map((_, i) => (
            <tr key={`spare-${i}`} style={{ height: `${metrics.rowHeightMm}mm` }}>
              <td className="border border-black px-1 text-center font-bold">
                {activeClass.students.length + i + 1}
              </td>
              <td className="border border-black px-1.5" />
              <td className="border border-black px-1 text-center">{timePlaceholder}</td>
              <td className="border border-black px-1 text-center">{timePlaceholder}</td>
              <td className="border border-black px-1" />
              <td className="border border-black px-1" />
              <td className="border border-black px-1" />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
