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
export const defaultDateFormat = 'dd/MM/yyyy';
export const defaultDateMask = '__/__/____';
export const dateOnlyFormat = 'yyyy-MM-dd';
export const dateTimeFormatForUpdate = 'yyyy/MM/dd HH:mm';
export const timeDateFormat = 'HH:mm dd/MM/yyyy';
export const dateStatisticFormat = 'dd-MM-yyyy';
export const defaultDateTimeSecondFormat = 'dd/MM/yyyy HH:mm:ss';

/**
 * Format date sang string.
 * @param {Date | string} date
 * @param {string} dateFormat @default 'dd/MM/yyyy HH:mm'
 * @returns Giá trị Date đã format sang string khi hợp lệ, nếu không thì trả về date chưa format.
 */
export function formatDateTime(date, dateFormat = defaultDateTimeFormat) {
  try {
    if (date) {
      if (date instanceof Date || typeof date === 'number') {
        return format(date, dateFormat);
      } else if (typeof date === 'string') {
        const parsedDate = Date.parse(date);
        return format(parsedDate, dateFormat);
      }
    } else {
      // Nếu giá trị "falsy" thì trả về empty string.
      return '';
    }

    // Khác falsy và format không được thì trả về input.
    return date;
  } catch (e) {
    console.log('Invalid date', date);
    return date;
  }
}

export function formatDateTimeForUpdate(
  date,
  dateFormat = dateTimeFormatForUpdate
) {
  try {
    if (date) {
      if (date instanceof Date || typeof date === 'number') {
        return format(date, dateFormat);
      } else if (typeof date === 'string') {
        const parsedDate = Date.parse(date);
        return format(parsedDate, dateFormat);
      }
    } else {
      // Nếu giá trị "falsy" thì trả về empty string.
      return '';
    }

    // Khác falsy và format không được thì trả về input.
    return date;
  } catch (e) {
    console.log('Invalid date', date);
    return date;
  }
}

export function resetTime(date, hours, minutes, seconds, milliseconds = 0) {
  date.setHours(hours, minutes, seconds, milliseconds);
  return date;
}

export function parseDate(str) {
  if (str) return new Date(str);
  return null;
}

export function getOnlyDate(date) {
  return formatDateTime(date, dateOnlyFormat); // Timezone problem
}

export function getNextDate(date, k = 1) {
  let nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + k);
  return nextDate;
}

export function formatDateTimeSecond(
  date,
  dateFormat = defaultDateTimeSecondFormat
) {
  try {
    if (date) {
      if (date instanceof Date || typeof date === 'number') {
        return format(date, dateFormat);
      } else if (typeof date === 'string') {
        const parsedDate = Date.parse(date);
        return format(parsedDate, dateFormat);
      }
    } else {
      // Nếu giá trị "falsy" thì trả về empty string.
      return '';
    }

    // Khác falsy và format không được thì trả về input.
    return date;
  } catch (e) {
    console.log('Invalid date', date);
    return date;
  }
}
