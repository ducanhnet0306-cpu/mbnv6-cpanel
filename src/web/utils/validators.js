export const isPhoneValid = (phone = '') => {
  return /^0\d{9}$/.test(phone);
};
