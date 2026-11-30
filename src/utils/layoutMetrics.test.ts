import { describe, expect, it } from 'vitest';
import {
  A4_LANDSCAPE_WIDTH_MM,
  A4_PORTRAIT_WIDTH_MM,
  DAILY_REGISTER_COLUMNS,
  MM_TO_TWIPS,
  WEEKLY_DAY_COUNT,
  WEEKLY_DAY_SUBCOLUMNS,
  computeA4LayoutMetrics,
  computeDailyColumnWidthsTwips,
  computeWeeklyColumnWidthsTwips,
} from './layoutMetrics';

describe('layoutMetrics', () => {
  it('defines 4 sub-columns repeated across 5 weekly days (22 columns total)', () => {
    const widths = computeWeeklyColumnWidthsTwips(6);
    expect(WEEKLY_DAY_SUBCOLUMNS).toHaveLength(4);
    expect(widths).toHaveLength(2 + WEEKLY_DAY_COUNT * 4);
  });

  it('defines 7 daily columns summing to 100%', () => {
    const totalPct = DAILY_REGISTER_COLUMNS.reduce((sum, c) => sum + c.widthPercent, 0);
    expect(DAILY_REGISTER_COLUMNS).toHaveLength(7);
    expect(totalPct).toBe(100);
  });

  it('supports 12pt for weekly mode and 14pt for daily mode while fitting 1 A4 page', () => {
    const weekly = computeA4LayoutMetrics(23, 3, 'weekly');
    const daily = computeA4LayoutMetrics(23, 3, 'daily');

    expect(weekly.fontSizePt).toBe(12);
    expect(daily.fontSizePt).toBe(14);
    expect(weekly.fitsSinglePage).toBe(true);
    expect(daily.fitsSinglePage).toBe(true);
  });

  it('computes column widths in twips matching printable A4 width for both modes', () => {
    const weeklyWidths = computeWeeklyColumnWidthsTwips(6);
    const weeklySum = weeklyWidths.reduce((a, b) => a + b, 0);
    const expectedLandscape = Math.round((A4_LANDSCAPE_WIDTH_MM - 12) * MM_TO_TWIPS);
    expect(Math.abs(weeklySum - expectedLandscape)).toBeLessThanOrEqual(
      weeklyWidths.length * 2,
    );

    const dailyWidths = computeDailyColumnWidthsTwips(8);
    const dailySum = dailyWidths.reduce((a, b) => a + b, 0);
    const expectedPortrait = Math.round((A4_PORTRAIT_WIDTH_MM - 16) * MM_TO_TWIPS);
    expect(Math.abs(dailySum - expectedPortrait)).toBeLessThanOrEqual(dailyWidths.length);
  });
});
