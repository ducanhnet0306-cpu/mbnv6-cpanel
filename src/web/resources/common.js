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
  
  city: {
    cityCodeIsRequired: 'Thiếu thông tin mã tỉnh/thành phố',
    cityCodeIsInvalidLength: 'Mã tỉnh/thành phố phải từ 1-10 ký tự',
    cityCodeIsInvalid: 'Mã tỉnh/thành phố chỉ chấp nhận các ký tự [0-9]',
    cityPostalCodeIsRequired: 'Thiếu thông tin mã vùng tỉnh/thành phố',
    cityPostalCodeIsInvalidLength: 'Mã vùng tỉnh/thành phố phải từ 1-10 ký tự',
    cityCodeUrlIsRequired: 'Thiếu thông tin Mã URL tỉnh/thành phố',
    cityCodeUrlIsInvalidLength: 'Mã URL tỉnh/thành phố phải từ 1-100 ký tự',
    cityNameIsRequired: 'Thiếu thông tin tên tỉnh/thành phố',
    cityNameIsInvalidLength: 'Tên tỉnh/thành phố phải từ 1-150 ký tự',
    citySortIsInvalid: 'Sort phải lớn hơn hoặc bằng 0',
    cityIsNotExisted: 'Không tồn tại tỉnh/thành phố'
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
  },

  ward: {
    codeIsInvalid: 'Code phải là chuỗi gồm 4 ký tự số',
    codeIsRequired: 'Thiếu thông tin Code',
    codeUrlIsInvalid: 'Code Url tối đa 100 ký tự',
    districtIdIsRequired: 'Thiếu thông tin District ID',
    enableIsRequired: 'Thiếu thông tin Enable',
    isoCodeIsInvalid: 'ISO Code phải từ 1 - 10 ký tự số',
    isoCodeIsRequired: 'Thiếu thông tin ISO Code',
    nameIsInvalid: 'Name không hợp lệ',
    nameIsRequired: 'Thiếu thông tin Name',
    postalCodeIsInvalid: 'Postal Code là chuỗi gồm 5 ký tự số',
    postalCodeIsRequired: 'Thiếu thông tin Postal Code',
    sortIsInvalid: 'Sort phải lớn hơn 0'
  }
};
