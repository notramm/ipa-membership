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

/**
 * Formats an ISO date string (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss...) to DD/MM/YYYY.
 */
export function formatDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (match) {
    const [, y, m, d] = match;
    return `${d}/${m}/${y}`;
  }
  return dateStr;
}

/**
 * Formats sex code/value to "Female", "Male", or "Other".
 */
export function formatSex(sex) {
  if (!sex) return 'Not provided';
  const s = String(sex).toUpperCase().trim();
  if (s === 'FEMALE' || s === 'F') return 'Female';
  if (s === 'MALE' || s === 'M') return 'Male';
  if (s === 'OTHER' || s === 'O') return 'Other';
  return sex;
}
