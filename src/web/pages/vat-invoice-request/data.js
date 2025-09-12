export const LIST_DATA = [
  {
    id: 123,
    phone: '0839-123456',
    tax_code: '23455',
    company_name: 'Công ty TNHH',
    buyer_name: 'John Smith',
    amount: '1,250,000',
    tax_amount: '125,000',
    request_date_display: '04/03/2025',
    invoice_code: 123343,
    issue_date_display: '30/07/2025',
    process_status: 5,
    is_issued: true
  },
  {
    id: 124,
    phone: '0901-234567',
    tax_code: '1100184465',
    company_name: 'Công ty TNHH Tiến Đạt',
    buyer_name:
      'Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình Nguyễn Văn Bình',
    amount: '1,000,000',
    tax_amount: '100,000',
    request_date_display: '05/03/2025',
    invoice_code: 123344,
    issue_date_display: '31/07/2025',
    process_status: 2
  },
  {
    id: 125,
    phone: '0912-345678',
    tax_code: '34567',
    company_name: 'XYZ Technology Co., Ltd',
    buyer_name: 'Trần Thị Mai',
    amount: '2500000',
    tax_amount: '250000',
    request_date_display: '06/03/2025',
    invoice_code: 123345,
    issue_date_display: '',
    process_status: 0
  }
];

export const invoiceDataObject = {
  id: 1124,
  user_id: 134, // Mã tài khoản
  phone: '0123456789', // Số điện thoại

  // Thông tin yêu cầu xuất hóa đơn
  company_name: 'Công ty TNHH ABC Technology', // Tên công ty
  company_address: '123 Đường Nguyễn Huệ, Quận 1, TP.HCM', // Địa chỉ công ty
  tax_code: '0123456789', // Mã số thuế (required field *)
  email: 'ketoan@abctech.com.vn', // Email nhận hóa đơn
  business_registration: 'BRC123456789', // Mã số ĐVQHNS
  buyer_name: 'Nguyễn Văn An', // Tên người mua hàng
  cccd: '123456789012', // CCCD
  invoice_purpose: 'Mua phần mềm quản lý', // Nội dung xuất hóa đơn
  tax_rate: '10', // Thuế xuất (%)
  tax_amount: '250000', // Số tiền thuế (VND),

  // Thông tin hóa đơn
  issued_no: 'AA/25E-000123', // Mã hóa đơn
  issued_code: 'TRA123456789', // Mã tra cứu phát hành hóa đơn
  issue_at_display: '15/03/2025', // Ngày phát hành
  payment_method_display: 'Mommo', // Hình thức thanh toán (1: Chuyển khoản, 2: Tiền mặt, 3: Thẻ)
  process_status: 3, // Trạng thái (0: Chờ xử lý, 1: Đã phát hành, 2: Hoàn thành)

  transaction_invoices: [
    {
      id: 1,
      code: '39284',
      create_date: '08/08/2025',
      amount: 25000000,
      payment_method_display: 'ZaloPay'
    },
    {
      id: 2,
      code: '10473',
      create_date: '08/08/2025',
      amount: 2000000,
      payment_method_display: 'Momo'
    },
    {
      id: 3,
      code: '76295',
      create_date: '08/08/2025',
      amount: 55000000,
      payment_method_display: 'Visa/master card'
    },
    {
      id: 4,
      code: '87345',
      create_date: '08/08/2025',
      amount: 75000000,
      payment_method_display: 'Chuyển khoản'
    },
    {
      id: 5,
      code: '28490',
      create_date: '08/08/2025',
      amount: 95000000,
      payment_method_display: 'Momo'
    }
  ]
};

export const LIST_INVOICE_DETAIL = [
  {
    id: 19999,
    code: '39284',
    create_date: '08/08/2025',
    amount: 25000000,
    payment_method_display: 'ZaloPay'
  },
  {
    id: 219999,
    code: '10473',
    create_date: '08/08/2025',
    amount: 2000000,
    payment_method_display: 'Momo'
  },
  {
    id: 319999,
    code: '76295',
    create_date: '08/08/2025',
    amount: 55000000,
    payment_method_display: 'Visa/master card'
  },
  {
    id: 419999,
    code: '84729',
    create_date: '09/08/2025',
    amount: 15000000,
    payment_method_display: 'Banking'
  },
  {
    id: 519999,
    code: '92647',
    create_date: '09/08/2025',
    amount: 8500000,
    payment_method_display: 'ZaloPay'
  },
  {
    id: 619999,
    code: '15638',
    create_date: '10/08/2025',
    amount: 32000000,
    payment_method_display: 'Momo'
  },
  {
    id: 719999,
    code: '47392',
    create_date: '10/08/2025',
    amount: 12500000,
    payment_method_display: 'Cash'
  },
  {
    id: 819999,
    code: '68304',
    create_date: '11/08/2025',
    amount: 45000000,
    payment_method_display: 'Visa/master card'
  },
  {
    id: 919999,
    code: '29581',
    create_date: '11/08/2025',
    amount: 7800000,
    payment_method_display: 'Banking'
  },
  {
    id: 1019999,
    code: '53847',
    create_date: '12/08/2025',
    amount: 28000000,
    payment_method_display: 'ZaloPay'
  },
  {
    id: 1119999,
    code: '74629',
    create_date: '12/08/2025',
    amount: 16500000,
    payment_method_display: 'Momo'
  },
  {
    id: 1219999,
    code: '91073',
    create_date: '13/08/2025',
    amount: 38000000,
    payment_method_display: 'Visa/master card'
  },
  {
    id: 1319999,
    code: '42856',
    create_date: '13/08/2025',
    amount: 9200000,
    payment_method_display: 'Cash'
  },
  {
    id: 1419999,
    code: '67194',
    create_date: '14/08/2025',
    amount: 23500000,
    payment_method_display: 'Banking'
  },
  {
    id: 1519999,
    code: '85743',
    create_date: '14/08/2025',
    amount: 14800000,
    payment_method_display: 'ZaloPay'
  },
  {
    id: 1619999,
    code: '30926',
    create_date: '15/08/2025',
    amount: 52000000,
    payment_method_display: 'Momo'
  },
  {
    id: 1719999,
    code: '59482',
    create_date: '15/08/2025',
    amount: 11200000,
    payment_method_display: 'Visa/master card'
  },
  {
    id: 1819999,
    code: '73648',
    create_date: '16/08/2025',
    amount: 35000000,
    payment_method_display: 'Cash'
  },
  {
    id: 1919999,
    code: '46281',
    create_date: '16/08/2025',
    amount: 19500000,
    payment_method_display: 'Banking'
  },
  {
    id: 2019999,
    code: '82957',
    create_date: '17/08/2025',
    amount: 41000000,
    payment_method_display: 'ZaloPay'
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
