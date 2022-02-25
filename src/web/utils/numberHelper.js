const currencyIntl = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND'
});

const numberIntl = new Intl.NumberFormat('vi-VN');

export const formatCurrency = num => currencyIntl.format(num);

export const formatNumber = num => numberIntl.format(num);
