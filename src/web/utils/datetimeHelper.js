import { format } from 'date-fns';

/**
 * Kiểm tra Date có hợp lệ (khác Invalid Date).
 * @param {Date} date
 * @returns {boolean}
 */
export function isDateValid(date) {
  return date instanceof Date && date.getTime() === date.getTime();
}

export const defaultDateTimeFormat = 'dd/MM/yyyy HH:mm';

/**
 * Format date sang string, định dạng mặc định 'dd/MM/yyyy HH:mm'.
 * @param {Date | string} date
 * @returns Giá trị Date đã format sang string.
 */
export function formatDateTime(date) {
  try {
    if (date !== undefined) {
      if (date instanceof Date) {
        return format(date, defaultDateTimeFormat);
      } else {
        return format(new Date(date), defaultDateTimeFormat);
      }
    }

    return '';
  } catch (e) {
    console.error(e);
    return '';
  }
}
