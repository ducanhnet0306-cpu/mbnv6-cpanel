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
  TRANSACTION_REFUND_FEE: 55,
  /*   Hết hạn sử dụng */
  EXPIRED: 6,
  /*  Hủy hết hạn sử dụng */
  CANCELLATION_EXPIRED: 56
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

export const livetreamSources = [
  { label: 'Tiktok', value: 1 },
  { label: 'Facebook', value: 2 }
];

export const websitesV2 = [
  { value: 0, label: 'Tất cả' },
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 },
  { value: 3, label: 'Vieclam.net' }
];

export const websitesV3 = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 },
  { value: 3, label: 'Vieclam.net' }
];

export const Statuses = [
  { value: '0', label: 'Tất cả' },
  { value: '1', label: 'Hiệu lực' },
  { value: '2', label: 'Không hiệu lực' }
];

export const classified_source = [
  { value: 0, label: 'Nguồn đăng' },
  { value: 7, label: 'Mogi.vn' },
  { value: 9, label: 'Muaban.net' },
  { value: 3, label: 'Vieclam.net' },
  { value: 99, label: 'Group Facebook' }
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
  TWO_MONTHS_AGO: '8',
  SEVEN_DAYS: '9',
  TOMORROW: '10',
  WEEK_AGO: '11',
  WEEK_CURRENT: '12',
  WEEK_AFTER: '13',
  SEVEN_DAYS_AFTER: '14',
  THIRTY_DAYS_AFTER: '15'
};

export const DATE_RANGE_TYPES_V2 = {
  FROM_TO: 'from_to',
  TODAY: 'today',
  YESTERDAY: 'yesterday',
  SEVEN_DAYS: 'last_7_days',
  THIRTY_DAYS: 'last_30_days'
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
  { name: 'ĐẨY TIN THƯỜNG', id: 1128 },
  { name: 'JOB', id: 7001 },
  { name: 'Đẩy tin Vieclamnet', id: 7002 }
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
  ClassifiedsV2: 'classifiedsV2',
  Users: 'users',
  Agents: 'agents',
  AgentMembers: 'agent-members',
  UsersCpanels: 'usersCpanel',
  StreetsUnapprove: 'streets-unapprove',
  MigrateWards: 'migrate-wards',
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
  Cdrs: 'cdrs',
  CdrStatistics: 'cdr-statistics',
  ClassifiedsBusiness: 'classifieds-business',
  PaygateBanks: 'paygate-banks',
  MessageGroups: 'message-groups',
  RecruiterCredits: 'recruiter-credit',
  Categories: 'categories',
  SaleTaskStatistics: 'sale-task-statistics',
  ReportPayment: 'report-payment',
  ReviewOrg: 'reiew-org',
  TaxInvoice: 'tax-invoice',
  UserSegments: 'user-segments'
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

export const TypesCdrStatistics = {
  Direction: 'direction_',
  App: 'app_',
  Status: 'status_'
};

export const BusinessStatusApprovedTypes = { NO: 0, YES: 1 };
export const BusinessStatusTypes = { VALID: 0, INVALID: 1 };

export const StatusBusiness = [
  { label: 'Hợp lệ', value: BusinessStatusTypes.VALID },
  { label: 'Không hợp lệ', value: BusinessStatusTypes.INVALID }
];

export const StatusApprovedBusiness = [
  { label: 'Đã duyệt', value: BusinessStatusApprovedTypes.YES },
  { label: 'Chờ duyệt', value: BusinessStatusApprovedTypes.NO }
];

export const SysTableBusiness = [
  { code: 'systable_id', id: 17 },
  { code: 'systable_id', id: 18 }
];

/* Loyaly SysTable */
export const SYSTABLE_LOYALTY = {
  /* Loại  */
  REVIEW_TYPE: 99,
  /*  Hình thức đổi điểm  */
  REDEEM_TYPE: 100
};

export const JOBSEEKER_REVIEW_TYPE = {
  /* Đã duyệt */
  APPROVED: 2,
  /* Chưa duyệt */
  REJECT: 1
};

export const ReviewJobseekerStatus = {
  /* Đang chờ duyệt */
  WAITING: 1000,
  /* Đã được duyệt */
  APPROVED: 1001,
  /* Vi phạm */
  REJECT: 1002
};

export const LOYALTY_TYPES = {
  /*  Thường */
  ORDINARY: 1,
  /* Đồng  */
  BRONZE: 2,
  /*  Bạc */
  SILVER: 3,
  /*  Vàng */
  GOLD: 4,
  /*  Bạch Kim */
  PLATINUM: 5,
  /*  Kim Cương */
  DIAMOND: 6
};

/** SystableId của danh sách lỗi duyệt thông tin doanh nghiệp. */
export const ReviewOrgSystableId = {
  Info: 700,
  Attachment: 701,
  Email: 702
};

/** options duyệt doanh nghiệp. */
export const OrgRejectStatuses = [
  { label: 'Được duyệt', value: 'false' }, // cờ is_rejected nên value ngược với title.
  { label: 'Không duyệt', value: 'true' }
];

/** maxlenth input lỗi Khác (200). */
export const ReviewOrgOtherErrMaxLength = 200;
export const ReviewOrgAboutMaxLength = 2000;

export const OrgReferType = {
  logo: 1,
  attachments: 2
};

export const OrgEmailType = {
  personal: 1,
  org: 2
};

/** Trạng thái chung của yêu cầu duyệt. */
export const OrgStatusId = {
  unlinked: 5
};

/** Trạng thái từng phần của yêu cầu duyệt. */
export const BlockOrgStatusId = {
  /** Chờ duyệt xác minh. */
  wait_to_review: 1,
  /** Đã duyệt. */
  approved: 2,
  /** Từ chối duyệt/Đang chờ bổ sung. */
  rejected: 3,
  /** Đang chờ xác thực (email). */
  wait_to_verified: 4,
  /** Đã hủy liên kết. */
  unlinked: 5
};
