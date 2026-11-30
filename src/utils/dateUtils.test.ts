import { describe, expect, it } from 'vitest';
import {
  buildExportFilename,
  buildWeeklyDayHeaders,
  formatCurrentTimeVi,
  formatDateKey,
  formatVietnameseDateLine,
  generateConsecutiveDates,
  getBlankDateSelection,
} from './dateUtils';

describe('dateUtils', () => {
  it('formats Vietnamese date line across custom and blank modes', () => {
    expect(
      formatVietnameseDateLine({
        mode: 'custom',
        day: '5',
        month: '11',
        year: '2026',
      }),
    ).toBe('Ngày 05 tháng 11 năm 2026');

    expect(formatVietnameseDateLine(getBlankDateSelection('2026'))).toBe(
      'Ngày      tháng      năm 2026',
    );
    expect(
      formatVietnameseDateLine({ mode: 'custom', day: '', month: '', year: '2026' }),
    ).toBe('Ngày      tháng      năm 2026');
  });

  it('formats storage key and current time shorthand', () => {
    expect(formatDateKey({ mode: 'custom', day: '3', month: '9', year: '2026' })).toBe(
      '2026-09-03',
    );
    expect(formatDateKey(getBlankDateSelection())).toBe('blank');

    const sampleTime = new Date(2026, 10, 30, 16, 30, 0);
    expect(formatCurrentTimeVi(sampleTime)).toBe('16h30');
  });

  it('generates consecutive dates across month boundaries', () => {
    const dates = generateConsecutiveDates(
      { mode: 'custom', day: '29', month: '11', year: '2026' },
      4,
    );
    expect(dates.map((d) => `${d.day}-${d.month}`)).toEqual([
      '29-11',
      '30-11',
      '01-12',
      '02-12',
    ]);
  });

  it('builds sanitized DOCX filenames for single and multi-day exports', () => {
    const single = buildExportFilename('Kindy 5', {
      mode: 'custom',
      day: '30',
      month: '11',
      year: '2026',
    });
    expect(single).toBe('SoTraTre_Kindy5_30-11-2026.docx');

    const multi = buildExportFilename(
      'Kindy 5',
      { mode: 'custom', day: '30', month: '11', year: '2026' },
      5,
    );
    expect(multi).toBe('SoTraTre_Kindy5_30-11_den_04-12-2026.docx');
  });

  it('builds 5 weekly day headers for blank and dated modes', () => {
    const blankHeaders = buildWeeklyDayHeaders(getBlankDateSelection('2026'));
    expect(blankHeaders).toHaveLength(5);
    expect(blankHeaders[0].dayLabel).toBe('Thứ 2');
    expect(blankHeaders[0].dateSubLabel).toBe('Ngày ...../.....');

    const datedHeaders = buildWeeklyDayHeaders({
      mode: 'custom',
      day: '30',
      month: '11',
      year: '2026',
    });
    expect(datedHeaders[0]).toEqual({
      dayLabel: 'Thứ 2',
      dateSubLabel: 'Ngày 30/11',
      dateKey: '2026-11-30',
    });
    expect(datedHeaders[4].dateSubLabel).toBe('Ngày 04/12');
  });
});
