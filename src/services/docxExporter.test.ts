import { Packer } from 'docx';
import { describe, expect, it } from 'vitest';
import { createDefaultKindy5Class } from '../data/sampleClassK5';
import type { DaySheetPayload } from '../types';
import { buildRegisterDocument } from './docxExporter';

describe('docxExporter', () => {
  it('builds valid .docx archives for both weekly Landscape and daily Portrait modes', async () => {
    const config = createDefaultKindy5Class();
    const days: DaySheetPayload[] = [
      {
        dateSelection: { mode: 'blank', day: '', month: '', year: '2026' },
        entries: {
          'k5-01': {
            studentId: 'k5-01',
            dropOffTime: '07h30',
            pickUpTime: '16h30',
            note: 'Bà đón',
          },
        },
      },
    ];

    const weeklyDoc = buildRegisterDocument(config, days, {
      includeCoverPage: false,
      multiDayEnabled: false,
      multiDayCount: 5,
      fillPlaceholderOnEmpty: true,
      formMode: 'weekly',
    });
    const dailyDoc = buildRegisterDocument(config, days, {
      includeCoverPage: false,
      multiDayEnabled: false,
      multiDayCount: 1,
      fillPlaceholderOnEmpty: true,
      formMode: 'daily',
    });

    const weeklyBuf = await Packer.toBuffer(weeklyDoc);
    const dailyBuf = await Packer.toBuffer(dailyDoc);

    expect(weeklyBuf[0]).toBe(0x50);
    expect(weeklyBuf[1]).toBe(0x4b);
    expect(dailyBuf[0]).toBe(0x50);
    expect(dailyBuf[1]).toBe(0x4b);
    expect(weeklyBuf.byteLength).toBeGreaterThan(2000);
    expect(dailyBuf.byteLength).toBeGreaterThan(2000);
  });
});
