import { endOfDay, startOfDay } from 'date-fns';

export const getBeforeDate = day => {
  return new Date().getTime() - parseInt(day) * 24 * 60 * 60 * 1000;
};

export const getAfterDate = day => {
  return new Date().getTime() + parseInt(day) * 24 * 60 * 60 * 1000;
};

export const yesterday = getBeforeDate(1);
export const tenDaysAgo = getBeforeDate(10);
export const thirtyDaysAgo = getBeforeDate(29);
export const sevenDaysAgo = getBeforeDate(6);

let today = new Date();
export const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
export const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

export const startDay = startOfDay(today);
export const endDay = endOfDay(today);

export const firstDayLastMonth = new Date(
  today.getFullYear(),
  today.getMonth() - 1,
  1
);
export const lastDayLastMonth = new Date(
  today.getFullYear(),
  today.getMonth(),
  0
);

export const firstDay2MonthsAgo = new Date(
  today.getFullYear(),
  today.getMonth() - 2,
  1
);
export const lastDay2MonthsAgo = new Date(
  today.getFullYear(),
  today.getMonth() - 1,
  0
);

// Ngày mai
export const tomorrow = getAfterDate(1);

// Sau 7 ngày = (today; today + 6)
export const sevenDaysAfter = getAfterDate(6);
// Trước 30 ngày = (today - 29; today)
export const thirtyDaysAfter = getAfterDate(29);
