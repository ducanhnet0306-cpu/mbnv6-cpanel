export const LIST_DATA = [
  {
    id: 123,
    phone: '0839-123456',
    invoice_code: '123343',
    tax_code: '23455',
    buyer_name: 'John Smith',
    company_name: 'Công ty TNHH',
    amount_display: '1,250,000',
    tax_amount_display: '125,000',
    issue_date_display: '30/07/2025',
    status: 5,
    request_date_display: '04/03/2025'
  },
  {
    id: 124,
    phone: '0901-234567',
    invoice_code: '123344',
    tax_code: '1100184465',
    buyer_name:
      'Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình',
    company_name: 'Công ty TNHH Tiến Đạt',
    amount_display: '1,000,000',
    tax_amount_display: '100,000',
    issue_date_display: '31/07/2025',
    status: 3, // Đã xuất HĐ
    request_date_display: '05/03/2025'
  },
  {
    id: 125,
    phone: '0912-345678',
    invoice_code: '123345',
    tax_code: '34567',
    buyer_name: 'Trần Thị Mai',
    company_name: 'XYZ Technology Co., Ltd',
    amount_display: '2,500,000',
    tax_amount_display: '250,000',
    issue_date_display: '',
    status: 1,
    request_date_display: '06/03/2025'
  }
];

export const invoiceDataObject = {
  id: 1124,
  user_id: 134, // Mã tài khoản
  phone: '0123456789', // Số điện thoại

  // Danh sách giao dịch (transactions)
  trans: [
    {
      id: '121',
      code: '39284', // Mã giao dịch
      tran_date: '2025-08-08T10:30:00', // Ngày phát sinh
      amount: 25000000, // Số tiền
      bank_code: 'ZALOPAY', // Hình thức thanh toán
      tran_type_id: 1, // Ví dụ: mapping loại thanh toán
      request_date: '2025-08-08T10:30:00' // Ngày yêu cầu (created_at từ thông tin chi tiết yêu cầu)
    },
    {
      id: '122',
      code: '10473',
      tran_date: '2025-08-08T10:30:00',
      amount: 2000000,
      bank_code: 'MOMO',
      tran_type_id: 2,
      request_date: '2025-08-08T10:30:00'
    },
    {
      id: '123',
      code: '76295',
      tran_date: '2025-08-08T10:30:00',
      amount: 55000000,
      bank_code: 'VISA_MASTER',
      tran_type_id: 3,
      request_date: '2025-08-08T10:30:00'
    },
    {
      id: '124',
      code: '87345',
      tran_date: '2025-08-08T10:30:00',
      amount: 75000000,
      bank_code: 'BANK_TRANSFER',
      tran_type_id: 4,
      request_date: '2025-08-08T10:30:00'
    }
  ],

  // Thông tin yêu cầu xuất hóa đơn
  invoice_request_info: {
    company_name: 'Công ty TNHH ABC Technology', // Tên công ty
    company_address: '123 Đường Nguyễn Huệ, Quận 1, TP.HCM', // Địa chỉ công ty
    tax_code: '0123456789', // Mã số thuế
    email: 'ketoan@abctech.com.vn', // Email nhận hóa đơn
    business_registration: 'BRC123456789', // Mã số ĐVQHNS
    buyer_name: 'Nguyễn Văn An', // Tên người mua hàng
    cccd: '123456789012', // CCCD
    invoice_purpose: 'Mua phần mềm quản lý', // Nội dung xuất hóa đơn
    tax_rate_display: '10', // Thuế xuất (%)
    tax_amount_display: '250,000', // Thuế hiển thị (có định dạng)
    tax_amount: 250000 // Số tiền thuế (VND)
  },

  // Thông tin hóa đơn đã phát hành
  invoice_info: {
    issued_no: 'AA/25E-000123', // Mã hóa đơn
    issued_code: 'TRA123456789', // Mã tra cứu phát hành hóa đơn
    issue_at_display: '15/03/2025', // Thời gian phát hành
    payment_method: 2, // ID phương thức thanh toán (ví dụ: 1 - Chuyển khoản, 2 - Momo, 3 - Thẻ)
    payment_method_display: 'Momo', // Hiển thị phương thức thanh toán
    status: 2 // Trạng thái xuất hóa đơn (0: Chờ xử lý, 1: Đã phát hành, 2: Hoàn thành, 3: Khác)
  },

  // Có hóa đơn tiếp theo hay không
  is_locked: false
};

export const LIST_INVOICE_DETAIL = [
  {
    id: '11',
    code: '76295',
    tran_date: '2025-08-08T10:30:00',
    amount: 55000000,
    bank_code: 'VISA_MASTER',
    tran_type_id: 3,
    request_date: '2025-08-08T10:30:00'
  },
  {
    id: '12',
    code: '76296',
    tran_date: '2025-08-08T10:30:00',
    amount: 1250000,
    bank_code: 'VIETCOMBANK',
    tran_type_id: 1,
    request_date: '2025-01-15T14:22:00'
  },
  {
    id: '13',
    code: '76297',
    tran_date: '2025-08-08T10:30:00',
    amount: 750000,
    bank_code: 'TECHCOMBANK',
    tran_type_id: 2,
    request_date: '2025-02-20T09:15:00'
  },
  {
    id: '14',
    code: '76298',
    tran_date: '2025-08-08T10:30:00',
    amount: 2100000,
    bank_code: 'VISA_MASTER',
    tran_type_id: 3,
    request_date: '2025-03-10T16:45:00'
  },
  {
    code: '76299',
    tran_date: '2025-08-08T10:30:00',
    amount: 950000,
    bank_code: 'VIETINBANK',
    tran_type_id: 1,
    request_date: '2025-04-05T11:20:00'
  }
];

export const STATISTICS_DATA = [
  {
    month_display: '01/2025',
    payment_gateway: 1,
    transaction_count: 12,
    total_amount_display: '1.250.000'
  },
  {
    month_display: '02/2025',
    payment_gateway: 1,
    transaction_count: 8,
    total_amount_display: '750.000'
  },
  {
    month_display: '03/2025',
    payment_gateway: 2,
    transaction_count: 15,
    total_amount_display: '2.100.000'
  },
  {
    month_display: '04/2025',
    payment_gateway: 1,
    transaction_count: 10,
    total_amount_display: '950.000'
  },
  {
    month_display: '05/2025',
    payment_gateway: 1,
    transaction_count: 6,
    total_amount_display: '500.000'
  },
  {
    month_display: '05/2025',
    payment_gateway: 2,
    transaction_count: 20,
    total_amount_display: '3.200.000'
  },
  {
    month_display: '06/2025',
    payment_gateway: 3,
    transaction_count: 5,
    total_amount_display: '425.000'
  },
  {
    month_display: '07/2025',
    payment_gateway: 1,
    transaction_count: 18,
    total_amount_display: '1.800.000'
  },
  {
    month_display: '08/2025',
    payment_gateway: 2,
    transaction_count: 14,
    total_amount_display: '1.680.000'
  },
  {
    month_display: '09/2025',
    payment_gateway: 1,
    transaction_count: 22,
    total_amount_display: '2.750.000'
  },
  {
    month_display: '01/2025',
    payment_gateway: 1,
    transaction_count: 12,
    total_amount_display: '1.250.000'
  },
  {
    month_display: '02/2025',
    payment_gateway: 1,
    transaction_count: 8,
    total_amount_display: '750.000'
  },
  {
    month_display: '03/2025',
    payment_gateway: 2,
    transaction_count: 15,
    total_amount_display: '2.100.000'
  },
  {
    month_display: '04/2025',
    payment_gateway: 1,
    transaction_count: 10,
    total_amount_display: '950.000'
  },
  {
    month_display: '05/2025',
    payment_gateway: 1,
    transaction_count: 6,
    total_amount_display: '500.000'
  },
  {
    month_display: '05/2025',
    payment_gateway: 2,
    transaction_count: 20,
    total_amount_display: '3.200.000'
  },
  {
    month_display: '06/2025',
    payment_gateway: 3,
    transaction_count: 5,
    total_amount_display: '425.000'
  },
  {
    month_display: '07/2025',
    payment_gateway: 1,
    transaction_count: 18,
    total_amount_display: '1.800.000'
  },
  {
    month_display: '08/2025',
    payment_gateway: 2,
    transaction_count: 14,
    total_amount_display: '1.680.000'
  },
  {
    month_display: '09/2025',
    payment_gateway: 1,
    transaction_count: 22,
    total_amount_display: '2.750.000'
  },
  {
    month_display: '06/2025',
    payment_gateway: 3,
    transaction_count: 5,
    total_amount_display: '425.000'
  },
  {
    month_display: '07/2025',
    payment_gateway: 1,
    transaction_count: 18,
    total_amount_display: '1.800.000'
  },
  {
    month_display: '08/2025',
    payment_gateway: 2,
    transaction_count: 14,
    total_amount_display: '1.680.000'
  }
];
