import { describe, expect, it } from 'vitest';
import {
  A4_LANDSCAPE_WIDTH_MM,
  MM_TO_TWIPS,
  WEEKLY_DAY_COUNT,
  WEEKLY_DAY_SUBCOLUMNS,
  computeA4LayoutMetrics,
  computeWeeklyColumnWidthsTwips,
} from './layoutMetrics';

describe('layoutMetrics', () => {
  it('defines 4 sub-columns repeated across 5 weekly days (22 columns total)', () => {
    const widths = computeWeeklyColumnWidthsTwips(6);
    expect(WEEKLY_DAY_SUBCOLUMNS).toHaveLength(4);
    expect(widths).toHaveLength(2 + WEEKLY_DAY_COUNT * 4);
  });

  it('keeps student font size at 12pt and fits Kindy 5 (23 + 3 spare) on 1 Landscape page', () => {
    const small = computeA4LayoutMetrics(14, 2);
    const k5 = computeA4LayoutMetrics(23, 3);

    expect(small.fontSizePt).toBe(12);
    expect(k5.fontSizePt).toBe(12);
    expect(small.fitsSinglePage).toBe(true);
    expect(k5.fitsSinglePage).toBe(true);
  });

  it('computes 22 column widths in twips matching printable Landscape A4 width', () => {
    const margin = 6;
    const widths = computeWeeklyColumnWidthsTwips(margin);
    const sum = widths.reduce((a, b) => a + b, 0);
    const expected = Math.round((A4_LANDSCAPE_WIDTH_MM - margin * 2) * MM_TO_TWIPS);
    expect(Math.abs(sum - expected)).toBeLessThanOrEqual(widths.length * 2);
  });
});
