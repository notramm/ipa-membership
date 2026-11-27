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
 * Formats a 12-digit Aadhar number as "1234 5678 9012".
 */
export function formatAadhar(aadhar) {
  if (!aadhar || typeof aadhar !== 'string') return '—';
  const digits = aadhar.replace(/\D/g, '');
  if (digits.length === 12) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
  }
  return aadhar.trim() || '—';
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
 * Normalizes a date string in DD/MM/YYYY or YYYY-MM-DD format to ISO YYYY-MM-DD.
 */
export function normalizeISODate(val) {
  if (!val || typeof val !== 'string') return '';
  const trimmed = val.trim();
  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(trimmed);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y.padStart(4, '0')}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  const ymd = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(trimmed);
  if (ymd) {
    const [, y, m, d] = ymd;
    return `${y.padStart(4, '0')}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return trimmed;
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
