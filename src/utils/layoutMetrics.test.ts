import { describe, expect, it } from 'vitest';
import {
  A4_WIDTH_MM,
  MM_TO_TWIPS,
  REGISTER_COLUMNS,
  computeA4LayoutMetrics,
  computeColumnWidthsTwips,
} from './layoutMetrics';

describe('layoutMetrics', () => {
  it('keeps 7 columns summing to 100%', () => {
    const totalPct = REGISTER_COLUMNS.reduce((sum, c) => sum + c.widthPercent, 0);
    expect(REGISTER_COLUMNS).toHaveLength(7);
    expect(totalPct).toBe(100);
  });

  it('keeps student font size >= 14pt and fits Kindy 5 (23 + spare rows) on 1 A4 page', () => {
    const small = computeA4LayoutMetrics(14, 2);
    const k5 = computeA4LayoutMetrics(23, 3);
    const large = computeA4LayoutMetrics(32, 3);

    expect(small.fontSizePt).toBeGreaterThanOrEqual(14);
    expect(k5.fontSizePt).toBeGreaterThanOrEqual(14);
    expect(large.fontSizePt).toBeGreaterThanOrEqual(14);

    expect(small.fitsSinglePage).toBe(true);
    expect(k5.fitsSinglePage).toBe(true);
    expect(large.fitsSinglePage).toBe(true);
    expect(k5.rowHeightMm).toBeGreaterThan(large.rowHeightMm);
  });

  it('computes column widths in twips within printable A4 width', () => {
    const margin = 8;
    const widths = computeColumnWidthsTwips(margin);
    const sum = widths.reduce((a, b) => a + b, 0);
    const expected = Math.round((A4_WIDTH_MM - margin * 2) * MM_TO_TWIPS);
    expect(Math.abs(sum - expected)).toBeLessThanOrEqual(REGISTER_COLUMNS.length);
  });
});
