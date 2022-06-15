export const formatCurrency = (num, precision = 0) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: precision,
    maximumFractionDigits: precision
  }).format(num);

export const formatOnlyNumber = (num, precision = 0) =>
  new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision
  }).format(num);

export const formatNumber = (num, precision = 0, isCurrency = false) =>
  isCurrency
    ? formatCurrency(num, precision)
    : formatOnlyNumber(num, precision);

export const convertNumberToLetter = v => {
  var arr = ['tỷ', 'triệu', 'ngàn', 'đồng'];
  if (v <= 1000) return v + ' đồng';

  var res = '';
  var d = 0;
  v = v / 1000;
  // nghìn
  d = v % 1000;

  if (d > 0) {
    res = parseInt(d) + ' ' + arr[2];
    v = v - d;
  }
  // triệu
  v = v / 1000;
  d = v % 1000;
  if (d > 0) {
    res = d + ' ' + arr[1] + (res == '' ? '' : ' ') + res;
    v = v - d;
  }
  // tỷ
  d = v / 1000;
  if (d > 0) {
    res = d + ' ' + arr[0] + (res == '' ? '' : ' ') + res;
  }
  return res;
};
