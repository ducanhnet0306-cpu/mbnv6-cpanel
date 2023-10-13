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
  /* Phí */
  FEE: 5,
  /* Hủy nạp tiền */
  DEPOSIT_REFUND: 51,
  /* Hủy thanh toán */
  PAYMENT_REFUND: 53,
  /* Hủy chuyển tiền */
  TRANSFER_REFUND: 54,
  /* Hủy gioa dịch phí */
  TRANSACTION_REFUND_FEE: 55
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
  STAFF: 5,
  /** Nạp chuyển khoản */
  BANK: 6,
  /** Nạp thẻ cào */
  CARD: 7,
  /** Nạp qua ví điện tử */
  WALLET: 8
};

export const COMMISSION_TYPE = [
  { value: 1, label: 'Chuyển khoản ngân hàng' },
  { value: 2, label: 'Nhận tiền mặt TP.HCM' },
  { value: 3, label: 'Nhận tiền mặt Hà Nội' },
  { value: 4, label: 'Nạp vào tài khoản MBPay' },
  { value: 10, label: 'Tổng cộng' }
];

export const InputTypeDataSouce = [
  { label: 'list', value: 'list' },
  { label: 'list_tree', value: 'list_tree' },
  { label: 'upload', value: 'upload' },
  { label: 'currency', value: 'currency' },
  { label: 'number', value: 'number' },
  { label: 'textbox', value: 'textbox' },
  { label: 'textarea', value: 'textarea' },
  { label: 'text_readonly', value: 'text_readonly' },
  { label: 'multicheckbox', value: 'multicheckbox' }
];

export const websites = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 }
];

export const Statuses = [
  { value: '0', label: 'Tất cả' },
  { value: '1', label: 'Hiệu lực' },
  { value: '2', label: 'Không hiệu lực' }
];

export const classified_source = [
  { value: 0, label: 'Nguồn đăng' },
  { value: 7, label: 'Mogi.vn' },
  { value: 9, label: 'Muaban.net' }
];

export const dateTypes = [
  { value: 'create', label: 'Ngày tạo' },
  { value: 'payment', label: 'Ngày thanh toán' }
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
  ARTICLES: 12,
  /** 13. Seo */
  POSTS: 13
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

/** Trạng thái tin đăng. */
export const CLASSIFIED_STATES = {
  /** 1 - Máy duyệt. */
  MACHINE: 1,
  /** 2 - Chờ duyệt. */
  WATING_TO_APPROVE: 2,
  /** 3 - Đăng trước duyệt sau. */
  POSTED_AND_WAITING_TO_APPROVE: 3,
  /** 4 - Chờ duyệt lại. */
  WAIT_TO_PRE_REVIEW: 4,
  /** 6 - Được đăng. */
  APPROVED: 6,
  /** 8 - Không đăng. */
  REJECTED: 8,
  NONE: 0
};

export const DATE_RANGE_TYPES = {
  FROM_TO: '1',
  TODAY: '2',
  YESTERDAY: '3',
  TEN_DAYS: '4',
  THIRTY_DAYS: '5',
  CURRENT_MONTH: '6',
  LAST_MONTH: '7',
  TWO_MONTHS_AGO: '8'
};

export const PAYGATE_TRANSFER_STATUS = {
  /** 1 - Chưa nhận. */
  NOT_RECEIVED: 1,
  /** 2 - Đã nhận. */
  ACCEPTED: 2,
  /** 4 - Đã hủy. */
  DELETED: 4,
  /** 8 - Không nhận. */
  REJECT: 8
};

export const MediaTypeConsts = {
  MediaTypeImage: 1,
  MediaTypeYoutube: 2
};

export const ICON_COLOR = 'info';

export const RewardCouponLaterStatus = {
  PreUsed: 1,
  LaterUsed: 2
};

export const AGENT_TYPE_ID = {
  /** 10 - Cộng tác viên. */
  CTV: 10,
  /** 20 - Đại lý */
  DL: 20,
  /** 11 - Cộng tác viên con. */
  CTVC: 11,
  /** 21 - Cộng tác viên con. */
  DLC: 21
};

export const PaygateIds = {
  /** 16 - Momo. */
  Momo: 16,
  /** 14 - ZaloPay. */
  ZaloPay: 14
};

export const DIVIDER_NAME = 'divider';

export const isMenuDivider = menu => menu?.name === DIVIDER_NAME;

/** Lấy state chung cho trường hợp api response là `ResponseBase`. */
export const apiResponseBaseState = () => ({
  loading: false,
  message: { ...DEFAULT_MSG }
});

export const DeviceWidth = {
  Mobile: 768
};

export const servicePackages = [
  { name: 'TIN THƯỜNG', id: 128 },
  { name: 'VIP 3', id: 1 },
  { name: 'VIP 2', id: 2 },
  { name: 'VIP 1', id: 4 },
  { name: 'VIPS', id: 8 },
  { name: 'SPTOP', id: 16 },
  { name: 'ĐẨY TIN VIP 3', id: 1001 },
  { name: 'ĐẨY TIN VIP 2', id: 1002 },
  { name: 'ĐẨY TIN VIP 1', id: 1004 },
  { name: 'ĐẨY TIN VIP ĐẶC BIỆT', id: 1008 },
  { name: 'ĐẨY TIN NỔI BẬT', id: 1016 },
  { name: 'ĐẨY TIN THƯỜNG', id: 1128 }
];

export const CellTypes = {
  /** Thứ tự này là cố định ở mỗi page */
  Index: 'index',
  Checkbox: 'checkbox',
  Date: 'date',
  DateDMY: 'dateDMY',
  DateTime: 'datetime',
  Image: 'image',
  Money: 'money',
  NumberArray: 'number_array'
};

export const SendOtpGateways = [
  { label: 'ZALO OA', value: 'ZALOOA' },
  { label: 'ZNS', value: 'ZNS' },
  { label: 'VOICE', value: 'VOICE' },
  { label: 'SMS', value: 'SMS' },
  { label: 'SIM', value: 'SIM' }
];

/** Loại file của template. */
export const TemplateFileType = {
  Custom: 'custom'
};

export const FileType = {
  Excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
};

export const RewardType = {
  Percentage: 5,
  Discount: 6
};

export const SITE_ID = process.env.SITE_ID || 1;

export const FilterKeys = {
  Classifieds: 'classifieds',
  Users: 'users',
  Agents: 'agents',
  UsersCpanels: 'usersCpanel',
  StreetsUnapprove: 'streets-unapprove',
  Streets: 'street',
  ReportRevenues: 'report-revenues',
  Promotions: 'promotions',
  PromotionStatistics: 'promotion-statistic',
  ApproveStreetStatistic: 'approve-street-statistic',
  ClassifiedsStatistics: 'classified-statistics',
  serviceOffers: 'service-offers',
  MoitStats: 'moit-stats',
  Leads: 'leads',
  WorkerStatistic: 'worker-statistic',
  Location: 'locations',
  SysCodeMapping: 'syscode-mappings',
  LeadsManage: 'leads-manage',
  Projects: 'projects',
  LeadStatistics: 'leadStatistics',
  UserTaskStatistics: 'userTaskStatistics',
  CallDetailRecords: 'callDetailRecords'
};

export const PromotionType = {
  /** 1 - Nạp. */
  Deposit: 1,
  /** 2 - Tạo mã thưởng. */
  CreateCoupon: 2
};

export const SiteIds = { Muaban: 1, Mogi: 2, ChoTot: 104 };

export const LocationTypeId = { City: 1, District: 2 };

export const MappingStatus = { All: 0, Mapped: 1, NotMapped: 2 };

export const CauseTypes = {
  NORMAL_CLEARING: 165,
  NO_ANSWER: 166,
  USER_BUSY: 167,
  SUBSCRIBER_ABSENT: 168,
  NORMAL_UNSPECIFIED: 169,
  ORIGINATOR_CANCEL: 170,
  RECOVERY_ON_TIMER_EXPIRE: 171
};

export const StatusTypes = {
  ANSWERED: 1,
  NO_ANSWER: 2,
  BUSY_LINE: 3,
  BUSY: 4,
  NOT_AVAILABLE: 5,
  FAILED: 6,
  IVR: 7,
  CANCEL: 8,
  VOICEMAIL: 9,
  INVALID_NUMBER: 10,
  PHONE_BLOCK: 11,
  CONGESTION: 12,
  DROP: 13
};

export const DirectionTypes = {
  INBOUND: 63,
  OUTBOUND: 64,
  LOCAL: 65
};

export const AppTypes = {
  DIAL: 115,
  CLICKTOCALL: 116,
  AUTOCALL: 117,
  AUTODIALER: 118
};

export const CauseTypesName = {
  NORMAL_CLEARING: 'NORMAL CLEARING',
  NO_ANSWER: 'NO ANSWER',
  USER_BUSY: 'USER BUSY',
  SUBSCRIBER_ABSENT: 'SUBSCRIBER ABSENT',
  NORMAL_UNSPECIFIED: 'NORMAL UNSPECIFIED',
  ORIGINATOR_CANCEL: 'ORIGINATOR CANCEL',
  RECOVERY_ON_TIMER_EXPIRE: 'RECOVERY ON TIMER EXPIRE'
};

export const DirectionTypesName = {
  INBOUND: 'INBOUND',
  OUTBOUND: 'OUTBOUND',
  LOCAL: 'LOCAL'
};

export const AppTypesName = {
  DIAL: 'DIAL',
  CLICKTOCALL: 'CLICK TO CALL',
  AUTOCALL: 'AUTO CALL',
  AUTODIALER: 'AUTO DIALER'
};
export const StatusTypesName = {
  ANSWERED: 'ANSWERED',
  NO_ANSWER: 'NO ANSWER',
  BUSY_LINE: 'BUSY LINE',
  BUSY: 'BUSY',
  NOT_AVAILABLE: 'NOT AVAILABLE',
  FAILED: 'FAILED',
  IVR: 'IVR',
  CANCEL: 'CANCEL',
  VOICEMAIL: 'VOICEMAIL',
  INVALID_NUMBER: 'INVALID NUMBER',
  PHONE_BLOCK: 'PHONE BLOCK',
  CONGESTION: 'CONGESTION',
  DROP: 'DROP'
};
