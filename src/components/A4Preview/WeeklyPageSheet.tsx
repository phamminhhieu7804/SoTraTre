/** Weekly 5-day A4 Landscape sheet rendered in Times New Roman inside the preview pane. */

import type {
  A4LayoutMetrics,
  ClassConfig,
  DateSelection,
  DaySheetPayload,
} from '../../types';
import { buildWeeklyDayHeaders, formatVietnameseDateLine } from '../../utils/dateUtils';
import {
  TIME_PLACEHOLDER,
  WEEKLY_DAY_COUNT,
  WEEKLY_DAY_SUBCOLUMNS,
  computeWeeklyColumnWidthsMm,
} from '../../utils/layoutMetrics';
import { formatStudentDisplayName } from '../../utils/nameNormalizer';

export function WeeklyPageSheet({
  activeClass,
  dateSelection,
  weeklyDays,
  metrics,
  fillPlaceholderOnEmpty,
}: {
  activeClass: ClassConfig;
  dateSelection: DateSelection;
  weeklyDays: DaySheetPayload[];
  metrics: A4LayoutMetrics;
  fillPlaceholderOnEmpty: boolean;
}) {
  const classLabel = activeClass.className.trim() || 'Kindy 5';
  const schoolLabel = activeClass.schoolName.trim().toUpperCase();
  const timePlaceholder = fillPlaceholderOnEmpty ? TIME_PLACEHOLDER : '';
  const dayHeaders = buildWeeklyDayHeaders(dateSelection);
  const colWidthsMm = computeWeeklyColumnWidthsMm(metrics.pageMarginMm);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-1 flex items-baseline justify-between gap-4">
        <div
          className="text-left font-bold uppercase"
          style={{ fontSize: `${metrics.schoolFontSizePt}pt`, lineHeight: 1.15 }}
        >
          {schoolLabel}
        </div>
        <div
          className="shrink-0 text-right font-bold whitespace-pre italic"
          style={{ fontSize: `${metrics.dateFontSizePt}pt`, lineHeight: 1.15 }}
        >
          {formatVietnameseDateLine(dateSelection)}
        </div>
      </div>
      <div
        className="mb-1.5 text-center font-bold italic"
        style={{ fontSize: `${metrics.titleFontSizePt}pt`, lineHeight: 1.15 }}
      >
        Sổ Trả Trẻ - Lớp {classLabel}
      </div>

      <table className="w-full table-fixed border-collapse border border-black">
        <colgroup>
          {colWidthsMm.map((w, idx) => (
            <col key={idx} style={{ width: `${w}mm` }} />
          ))}
        </colgroup>
        <thead>
          <tr className="bg-white">
            <th
              rowSpan={2}
              className="border border-black px-0.5 text-center font-bold"
              style={{ fontSize: `${metrics.headerFontSizePt}pt` }}
            >
              TT
            </th>
            <th
              rowSpan={2}
              className="border border-black px-1 text-center font-bold"
              style={{ fontSize: `${metrics.headerFontSizePt}pt` }}
            >
              Họ và tên trẻ
            </th>
            {dayHeaders.map((day, idx) => (
              <th
                key={idx}
                colSpan={4}
                className="border border-black px-0.5 text-center leading-tight"
                style={{
                  paddingTop: `${metrics.cellPaddingYpx}px`,
                  paddingBottom: `${metrics.cellPaddingYpx}px`,
                }}
              >
                <div
                  className="font-bold"
                  style={{ fontSize: `${metrics.headerFontSizePt}pt` }}
                >
                  {day.dayLabel}
                </div>
                <div
                  className="font-normal italic"
                  style={{ fontSize: `${metrics.headerFontSizePt - 1}pt` }}
                >
                  {day.dateSubLabel}
                </div>
              </th>
            ))}
          </tr>
          <tr className="bg-white">
            {Array.from({ length: WEEKLY_DAY_COUNT }).map((_, dayIdx) =>
              WEEKLY_DAY_SUBCOLUMNS.map((sub) => (
                <th
                  key={`${dayIdx}-${sub.key}`}
                  className="border border-black px-0.5 text-center font-bold whitespace-pre-line"
                  style={{
                    fontSize: `${metrics.headerFontSizePt - 1}pt`,
                    lineHeight: 1.08,
                    paddingTop: `${metrics.cellPaddingYpx}px`,
                    paddingBottom: `${metrics.cellPaddingYpx}px`,
                  }}
                >
                  {sub.label}
                </th>
              )),
            )}
          </tr>
        </thead>
        <tbody>
          {activeClass.students.map((student, idx) => {
            const displayName = formatStudentDisplayName(
              student.rawName,
              student.nickname,
              activeClass.normalizeTitleCase,
            );
            return (
              <tr key={student.id} style={{ height: `${metrics.rowHeightMm}mm` }}>
                <td
                  className="border border-black px-0.5 text-center font-bold"
                  style={{ fontSize: `${metrics.fontSizePt}pt` }}
                >
                  {idx + 1}
                </td>
                <td
                  className="border border-black px-1 text-left leading-none"
                  style={{ fontSize: `${metrics.fontSizePt}pt` }}
                >
                  {displayName}
                </td>
                {Array.from({ length: WEEKLY_DAY_COUNT }).map((_, dayIdx) => {
                  const entry = weeklyDays[dayIdx]?.entries[student.id];
                  const dropOff = entry?.dropOffTime?.trim() || timePlaceholder;
                  const pickUp = entry?.pickUpTime?.trim() || timePlaceholder;
                  const note = entry?.note?.trim() || '';
                  return (
                    <WeeklyDayCells
                      key={dayIdx}
                      dropOff={dropOff}
                      pickUp={pickUp}
                      note={note}
                      timeFontSizePt={metrics.timeFontSizePt}
                    />
                  );
                })}
              </tr>
            );
          })}

          {Array.from({ length: activeClass.spareRows }).map((_, i) => (
            <tr key={`spare-${i}`} style={{ height: `${metrics.rowHeightMm}mm` }}>
              <td
                className="border border-black px-0.5 text-center font-bold"
                style={{ fontSize: `${metrics.fontSizePt}pt` }}
              >
                {activeClass.students.length + i + 1}
              </td>
              <td className="border border-black px-1" />
              {Array.from({ length: WEEKLY_DAY_COUNT }).map((_, dayIdx) => (
                <WeeklyDayCells
                  key={dayIdx}
                  dropOff={timePlaceholder}
                  pickUp={timePlaceholder}
                  note=""
                  timeFontSizePt={metrics.timeFontSizePt}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WeeklyDayCells({
  dropOff,
  pickUp,
  note,
  timeFontSizePt,
}: {
  dropOff: string;
  pickUp: string;
  note: string;
  timeFontSizePt: number;
}) {
  return (
    <>
      <td
        className="border border-black px-0.5 text-center leading-tight"
        style={{ fontSize: `${timeFontSizePt}pt` }}
      >
        <div>{dropOff}</div>
        <div>{pickUp}</div>
      </td>
      <td className="border border-black px-0.5" />
      <td className="border border-black px-0.5" />
      <td
        className="truncate border border-black px-0.5 text-left"
        style={{ fontSize: `${timeFontSizePt}pt` }}
      >
        {note}
      </td>
    </>
  );
}
