export const MSG_TYPES = {
  SUCCESS: 'success',
  INFO: 'info',
  WARNING: 'warning',
  ERROR: 'error',
  DEFAULT: 'default'
};

export const DEFAULT_MSG = {
  type: null,
  content: ''
};

// Định danh dùng bind 1 số column_name.
export const constNames = {
  address: 'Địa chỉ',
  full_name: 'Họ và tên',
  gender: 'Giới tính',
  idcard: 'CMT/CCCD',
  passport: 'Passport',
  tax_code: 'Mã số thuế'
};

// Loại giao dịch.
export const TRAN_TYPES = {
  /* Nạp tiền */
  DEPOSIT: 1,
  /* Thanh toán */
  PAYMENT: 3,
  /* Chuyển tiền */
  TRANSFER: 4,
  /* Hủy nạp tiền */
  DEPOSITREFUND: 51,
  /* Thanh thanh toán */
  PAYMENTREFUND: 53,
  /* Chuyển chuyển tiền */
  TRANSFERREFUND: 54
};

// roles
export const roles = {
  administrator: 1,
  manager: 2,
  agent: 3,
  cpanels: 4
};
