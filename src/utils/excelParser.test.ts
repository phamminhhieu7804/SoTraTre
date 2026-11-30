import { describe, expect, it } from 'vitest';
import { detectExcelMapping, extractStudentsFromRows } from './excelParser';

describe('excelParser', () => {
  it('detects shifted header row and maps Kindy 5 columns automatically', () => {
    const rows = [
      ['DANH SÁCH HỌC SINH LỚP KINDY 5', '', '', ''],
      [
        'Họ và tên học sinh',
        'Ngày tháng năm sinh của trẻ',
        'Họ và tên mẹ',
        'Số điện thoại liên lạc của mẹ',
      ],
      ['NGUYỄN MINH TRIẾT (Mandu)', '12/03/2021', 'Trần Thị Thu Hà', '0901234501'],
      ['Nguyen An Di', '14/04/2021', 'Nguyễn Thị Thảo', '0901234505'],
      ['Tổng cộng: 2 học sinh', '', '', ''],
    ];

    const mapping = detectExcelMapping(rows);
    expect(mapping.headerRowIndex).toBe(1);
    expect(mapping.nameCol).toBe(0);
    expect(mapping.birthDateCol).toBe(1);
    expect(mapping.parentNameCol).toBe(2);
    expect(mapping.parentPhoneCol).toBe(3);

    const students = extractStudentsFromRows(rows, mapping);
    expect(students).toHaveLength(2);
    expect(students[0].rawName).toBe('NGUYỄN MINH TRIẾT');
    expect(students[0].nickname).toBe('Mandu');
    expect(students[1].rawName).toBe('Nguyen An Di');
  });
});
