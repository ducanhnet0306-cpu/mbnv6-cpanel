export const formatCurrency = (num, precision = 0) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: precision,
    maximumFractionDigits: precision
  }).format(num);

const formatOnlyNumber = (num, precision = 0) =>
  new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision
  }).format(num);

export const formatNumber = (num, precision = 0, isCurrency = false) =>
  isCurrency
    ? formatCurrency(num, precision)
    : formatOnlyNumber(num, precision);
