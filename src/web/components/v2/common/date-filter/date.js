export const getBeforeDate = day => {
  return new Date().getTime() - parseInt(day) * 24 * 60 * 60 * 1000;
};

export const getAfterDate = day => {
  return new Date().getTime() + parseInt(day) * 24 * 60 * 60 * 1000;
};

export const yesterday = getBeforeDate(1);
export const thirtyDaysAgo = getBeforeDate(29);
export const sevenDaysAgo = getBeforeDate(6);

let today = new Date();
export const getToday = today.getDay();
export const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
export const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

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

const getMonthsOfYear = year => {
  const months = [];
  let yearData = year;
  const currentMount = new Date().getMonth();
  if (currentMount === 0) {
    yearData = yearData - 1;
  }
  for (let month = 1; month <= 12; month++) {
    const monthStr = month.toString().padStart(2, '0');
    const value = `${yearData}-${monthStr}-01`;
    const label = `${monthStr}/${yearData}`;
    months.push({
      value: value,
      label: label
    });
  }
  return months;
};

export const getCurrentYearMonths = () => {
  const currentYear = new Date().getFullYear();
  return getMonthsOfYear(currentYear);
};
