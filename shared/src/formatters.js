/**
 * Formats a valid Indian mobile number (+91XXXXXXXXXX) as "+91 98765 43210".
 * For non-matching or other international numbers, returns original string.
 */
export function formatPhone(phone) {
  if (!phone || typeof phone !== 'string') return '—';
  const trimmed = phone.trim();
  const match = /^\+91([6-9]\d{4})(\d{5})$/.exec(trimmed);
  if (match) {
    return `+91 ${match[1]} ${match[2]}`;
  }
  return trimmed;
}
