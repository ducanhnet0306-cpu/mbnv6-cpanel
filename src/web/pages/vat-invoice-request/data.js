export const LIST_DATA = [
  {
    id: 123,
    phone: '0839-123456',
    tax_code: '23455',
    company_name: 'Công ty TNHH',
    buyer_name: 'John Smith',
    amount_display: '1,250,000',
    tax_amount_display: '125,000',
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
    amount_display: '1,000,000',
    tax_amount_display: '100,000',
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
    amount_display: '2,500,000',
    tax_amount_display: '250,000',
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
  tax_rate_display: '10', // Thuế xuất (%)
  tax_amount_display: '250,000', // Số tiền thuế (VND),

  // Thông tin hóa đơn
  issued_no: 'AA/25E-000123', // Mã hóa đơn
  issued_code: 'TRA123456789', // Mã tra cứu phát hành hóa đơn
  issue_at_display: '15/03/2025', // Ngày phát hành
  payment_method: 1, // Hình thức thanh toán (1: Chuyển khoản, 2: Tiền mặt, 3: Thẻ)
  process_status: 2, // Trạng thái (0: Chờ xử lý, 1: Đã phát hành, 2: Hoàn thành)

  transaction_invoices: [
    {
      id: 1,
      code: '39284',
      create_date: '08/08/2025',
      amount: 25000000,
      payment_type: 'ZaloPay'
    },
    {
      id: 2,
      code: '10473',
      create_date: '08/08/2025',
      amount: 2000000,
      payment_type: 'Momo'
    },
    {
      id: 3,
      code: '76295',
      create_date: '08/08/2025',
      amount: 55000000,
      payment_type: 'Visa/master card'
    },
    {
      id: 4,
      code: '87345',
      create_date: '08/08/2025',
      amount: 75000000,
      payment_type: 'Chuyển khoản'
    },
    {
      id: 5,
      code: '28490',
      create_date: '08/08/2025',
      amount: 95000000,
      payment_type: 'Momo'
    }
  ]
};
