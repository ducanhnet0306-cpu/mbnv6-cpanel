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
  DEPOSIT_REFUND: 51,
  /* Hủy thanh toán */
  PAYMENT_REFUND: 53,
  /* Hủy chuyển tiền */
  TRANSFER_REFUND: 54
};

// roles
export const roles = {
  administrator: 1,
  manager: 2,
  agent: 3,
  cpanels: 4
};

/** Kênh thanh toán. */
export const PAY_SOURCES = {
  /** Khách hàng. */
  SELF: 1,
  /** Nhân viên. */
  STAFF: 2,
  /** Nạp tiền mặt. */
  CASH: 5,
  /** Nạp chuyển khoản */
  BANK: 6,
  /** Nạp thẻ cào */
  CARD: 7,
  /** Nạp qua ví điện tử */
  WALLET: 8
};

export const InputTypeDataSouce = [
  {
    label: 'list',
    value: 'list'
  },
  {
    label: 'list_tree',
    value: 'list_tree'
  },
  {
    label: 'upload',
    value: 'upload'
  },
  {
    label: 'currency',
    value: 'currency'
  },
  {
    label: 'number',
    value: 'number'
  },
  {
    label: 'textbox',
    value: 'textbox'
  },
  {
    label: 'textarea',
    value: 'textarea'
  },
  {
    label: 'text_readonly',
    value: 'text_readonly'
  },
  {
    label: 'multicheckbox',
    value: 'multicheckbox'
  }
];

export const websites = [
  {
    label: 'Muaban.net',
    value: 1
  },
  {
    label: 'Mogi.vn',
    value: 2
  }
];

export const classified_source = [
  {
    value: 0,
    label: 'Nguồn đăng'
  },
  {
    value: 7,
    label: 'Mogi.vn'
  },
  {
    value: 9,
    label: 'Muaban.net'
  }
];

export const dateTypes = [
  {
    value: 'create',
    label: 'Ngày tạo'
  },
  {
    value: 'payment',
    label: 'Ngày thanh toán'
  }
];

export const UPLOAD_IMAGE_STATUS = {
  /** 0 - Chờ upload aws. */
  WAITING: 0,
  /** 1 - Bắt đầu upload (aws + medias). */
  START: 1,
  /** 2 - Upload thành công (aws + medias). */
  SUCCESS: 2,
  /** Upload thất bại (aws hoặc medias). */
  ERROR: 3
};

export const LOAD_IMAGE_STATUS = {
  /** error. */
  ERROR: 'error'
};

export const REFER_TYPES = {
  /** 1. Tin đăng. */
  CLASSIFIEDS: 1,
  /** 10. Quảng cáo. */
  BANNERS: 10,
  /** 11. Tin tức. */
  NEWS: 11,
  /** 12. Seo OnPage. */
  ARTICLES: 12
};

export const LAYOUT_WIDTH = {
  /** sm - 576px. */
  SM: 576,
  /** md - 768px. */
  MD: 768,
  /** lg - 992px. */
  LG: 992,
  /** xl - 1200px. */
  XL: 1200
};

export const ReferTypesDataBase = {
  ward: 8,
  street: 3,
  project: 5,
  wardOrStreet: 0
};
export const ReferTypesDataSource = [
  { value: ReferTypesDataBase.ward, label: 'Phường' },
  { value: ReferTypesDataBase.street, label: 'Đường' },
  { value: ReferTypesDataBase.project, label: 'Dự án' },
  { value: ReferTypesDataBase.wardOrStreet, label: 'Đường / Phường' }
];

/** Trạng thái tin đăng. */
export const CLASSIFIED_STATES = {
  /** 1 - Máy duyệt. */
  MACHINE: 1,
  /** 2 - Chờ duyệt. */
  WATING_TO_APPROVE: 2,
  /** 5 - Đăng trước duyệt sau. */
  POSTED_AND_WAITING_TO_APPROVE: 3,
  /** 6 - Được đăng. */
  APPROVED: 6,
  /** 8 - Không đăng. */
  REJECTED: 8
};
