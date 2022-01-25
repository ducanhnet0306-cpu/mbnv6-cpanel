export const resources = {
  generalError: 'Có lỗi xảy ra trong quá trình xử lý, bạn hãy thử lại sau!',
  auth: {
    login: 'Đăng nhập',
    authorize: 'Bạn cần đăng nhập!',
    forbidden: 'Bạn không thể thực hiện thao tác này!'
  },

  url: {
    rootUrl: `${process.env.ROOT}`
  },

  icon: {
    staticUrl: `${process.env.STATIC_URL}`,
    logo: `${process.env.STATIC_URL}${process.env.IMAGE_LOGO}`,
    userDefault: `${process.env.STATIC_URL}${process.env.IMAGE_USER_DEFAULT}`
  },

  func: {
    functionCodeIsRequired: 'Thiếu thông tin mã chức năng',
    functionCodeIsInvalid: 'Mã chức năng chỉ chấp nhận các ký tự [a-z0-9]',
    functionCodeIsInvalidLength: 'Mã chức năng phải từ 3-50 ký tự',
    functionCodeIsExisted: 'Mã chức năng đã tồn tại',
    functionNameIsRequired: 'Thiếu thông tin tên chức năng',
    functionNameIsInvalidLength: 'Tên chức năng phải từ 1-150 ký tự'
  },
  role: {
    roleCodeIsRequired: 'Thiếu thông tin mã vai trò',
    roleCodeIsInvalidLength: 'Mã vai trò phải từ 3-50 ký tự',
    roleCodeIsInvalid: 'Mã vai trò chỉ chấp nhận các ký tự [a-z0-9]',
    roleNameIsRequired: 'Thiếu thông tin tên vai trò',
    roleNameIsInvalidLength: 'Tên vai trò phải từ 1-150 ký tự',
    roleIsNotExisted: 'Không tồn tại vai trò'
  },
  cities: {
    cityCodeIsRequired: 'Thiếu thông tin mã thành/phố, quận/huyện',
    cityCodeIsInvalidLength: 'Mã thành/phố, quận/huyện phải từ 1-10 ký tự',
    cityCodeIsInvalid: 'Mã thành/phố, quận/huyện chỉ chấp nhận các ký tự [0-9]',
    cityNameIsRequired: 'Thiếu thông tin tên thành/phố, quận/huyện',
    cityNameIsInvalidLength: 'Tên thành/phố, quận/huyện phải từ 1-100 ký tự',
    cityPostalCodeIsRequired:
      'Thiếu thông tin postal_code thành/phố, quận/huyện',
    cityPostalCodeIsInvalidLength:
      'Postal_code thành/phố, quận/huyện phải từ 1-10 ký tự',
    cityCodeUrlIsRequired: 'Thiếu thông tin code_url thành/phố, quận/huyện',
    cityCodeUrlIsInvalidLength:
      'Code_url thành/phố, quận/huyện phải từ 1-100 ký tự'
  },
  user: {
    verificationCodeIsInvalid: 'IdCard/Passport không hợp lệ',
    verificationCustomerIdIsInvalid: 'Mã khách hàng không hợp lệ',
    verificationTaxCodeIsInvalid: 'Tax Code không hợp lệ',
    verificationFullNameIsInvalid: 'Tên đầy đủ không hợp lệ',
    verificationGenderIsInvalid: 'Giới tính không hợp lệ',
    verificationAddressIsInvalid: 'Địa chỉ không hợp lệ',
    verificationTotalImageIsInvalid: 'Số lượng hình không hợp lệ'
  }
};
