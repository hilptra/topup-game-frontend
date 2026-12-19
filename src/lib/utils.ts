export { cn } from 'cn';

const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

export function parsePositiveIntParam(
  raw: string | string[] | null | undefined
): number | null {
  if (typeof raw !== 'string') {
    if (Array.isArray(raw) && raw.length === 1) {
      return parsePositiveIntParam(raw[0]);
    }

    return null;
  }

  const trimmed = raw.trim();
  if (!POSITIVE_INT_REGEX.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}
