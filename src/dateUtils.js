export const CURRENT_USER = 'Nam';
export const DEFAULT_ROOMS_DATE = '2026-12-14';
export const DEFAULT_BOOKING_DATE = '2026-12-16';

export function formatDateVN(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}
