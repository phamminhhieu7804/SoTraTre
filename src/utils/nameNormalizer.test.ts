import { describe, expect, it } from 'vitest';
import {
  formatStudentDisplayName,
  splitNameAndNickname,
  toVietnameseTitleCase,
} from './nameNormalizer';

describe('nameNormalizer', () => {
  it('normalizes uppercase Vietnamese names to Title Case', () => {
    expect(toVietnameseTitleCase('NGUYỄN MINH TRIẾT')).toBe('Nguyễn Minh Triết');
    expect(toVietnameseTitleCase('NGUYỄN HẠ LINH')).toBe('Nguyễn Hạ Linh');
    expect(toVietnameseTitleCase('CHÂU KHÁNH QUỲNH')).toBe('Châu Khánh Quỳnh');
    expect(toVietnameseTitleCase('Lê   Hà  Bảo   Anh')).toBe('Lê Hà Bảo Anh');
    expect(toVietnameseTitleCase('Nguyen An Di')).toBe('Nguyen An Di');
  });

  it('handles hyphenated names and empty strings', () => {
    expect(toVietnameseTitleCase('NGUYỄN-TRẦN AN')).toBe('Nguyễn-Trần An');
    expect(toVietnameseTitleCase('   ')).toBe('');
  });

  it('splits existing parenthesized nickname from full name', () => {
    expect(splitNameAndNickname('NGUYỄN MINH TRIẾT (Mandu)')).toEqual({
      name: 'NGUYỄN MINH TRIẾT',
      nickname: 'Mandu',
    });
    expect(splitNameAndNickname('Lê Hà Bảo Anh')).toEqual({
      name: 'Lê Hà Bảo Anh',
      nickname: '',
    });
  });

  it('formats display name with optional Title Case and nickname', () => {
    expect(formatStudentDisplayName('NGUYỄN MINH TRIẾT', 'Mandu', true)).toBe(
      'Nguyễn Minh Triết (Mandu)',
    );
    expect(formatStudentDisplayName('NGUYỄN MINH TRIẾT', 'Mandu', false)).toBe(
      'NGUYỄN MINH TRIẾT (Mandu)',
    );
  });
});
