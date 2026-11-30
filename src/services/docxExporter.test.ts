import { Packer } from 'docx';
import { describe, expect, it } from 'vitest';
import { createDefaultKindy5Class } from '../data/sampleClassK5';
import type { DaySheetPayload } from '../types';
import { buildRegisterDocument } from './docxExporter';

describe('docxExporter', () => {
  it('builds a valid weekly A4 Landscape .docx archive', async () => {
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

    const doc = buildRegisterDocument(config, days, {
      includeCoverPage: false,
      multiDayEnabled: false,
      multiDayCount: 5,
      fillPlaceholderOnEmpty: true,
    });

    const buffer = await Packer.toBuffer(doc);
    // DOCX files are ZIP archives starting with "PK"
    expect(buffer[0]).toBe(0x50);
    expect(buffer[1]).toBe(0x4b);
    expect(buffer.byteLength).toBeGreaterThan(2000);
  });
});
