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

export const readSalary = money => {
  const oneThousand = 1000;
  const oneMilion = 1000000;
  const oneBilion = 1000000000;

  if (money < oneThousand) {
    return money.toString();
  }

  if (money < oneMilion) {
    // Case 999.999 làm tròn lên 1tr.
    const thousands = money / oneThousand;
    return thousands >= oneThousand
      ? removeTrailDecimalZero(`${(money / oneMilion).toFixed(1)} triệu`)
      : `${thousands.toFixed(0)} nghìn`;
  }

  if (money < oneBilion) {
    // Case 999.999.999 làm tròn lên 1 tỷ.
    const milions = money / oneMilion;
    return milions >= oneThousand
      ? removeTrailDecimalZero(`${(money / oneBilion).toFixed(1)} tỷ`)
      : removeTrailDecimalZero(`${(money / oneMilion).toFixed(1)} triệu`);
  }

  return removeTrailDecimalZero(`${(money / oneBilion).toFixed(1)} tỷ`);
};

const removeTrailDecimalZero = input => input.replace('.0', '');

export const formatMoneyExactlyComma = value => {
  if (!value || value === '') return '';
  const number = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(number)) return value;
  return number.toLocaleString('de-DE');
};
