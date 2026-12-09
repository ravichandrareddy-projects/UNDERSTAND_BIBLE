/**
 * Converts raw inline markdown links and emphasis tokens from curated study
 * datasets (e.g., TIPNR/Theographic bios) into readable plain text.
 * Never used on verbatim Scripture verse text.
 */
export function cleanStudyText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(^|[^\p{L}\p{N}])[_*]+/gu, '$1')
    .replace(/[_*]+([^\p{L}\p{N}]|$)/gu, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
