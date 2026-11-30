/** Vietnamese student name normalization and nickname formatting utilities. */

/**
 * Converts a string into Vietnamese Title Case while preserving diacritics.
 * Example: "NGUYỄN MINH TRIẾT" -> "Nguyễn Minh Triết".
 */
export function toVietnameseTitleCase(input: string): string {
  const collapsed = input.trim().replace(/\s+/g, ' ');
  if (!collapsed) return '';

  return collapsed
    .split(' ')
    .map((word) => capitalizeHyphenatedWord(word))
    .join(' ');
}

function capitalizeHyphenatedWord(word: string): string {
  return word
    .split('-')
    .map((part) => capitalizeToken(part))
    .join('-');
}

function capitalizeToken(token: string): string {
  if (!token) return '';
  const lower = token.toLocaleLowerCase('vi-VN');
  const firstChar = lower.charAt(0).toLocaleUpperCase('vi-VN');
  return firstChar + lower.slice(1);
}

/**
 * Splits an existing "Full Name (Nickname)" string into separate name and nickname parts.
 */
export function splitNameAndNickname(input: string): {
  name: string;
  nickname: string;
} {
  const trimmed = input.trim();
  const match = trimmed.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if (!match) {
    return { name: trimmed, nickname: '' };
  }
  return {
    name: match[1].trim(),
    nickname: match[2].trim(),
  };
}

/**
 * Formats a student's display name for preview and DOCX export.
 */
export function formatStudentDisplayName(
  rawName: string,
  nickname: string,
  normalize: boolean,
): string {
  const baseName = normalize
    ? toVietnameseTitleCase(rawName)
    : rawName.trim().replace(/\s+/g, ' ');
  const cleanNickname = nickname.trim();
  if (!cleanNickname) return baseName;
  return `${baseName} (${cleanNickname})`;
}
