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
    cityCodeIsInvalid: 'Mã tỉnh/thành phố chỉ chấp nhận các ký tự [a-z0-9]',
    cityPostalCodeIsRequired: 'Thiếu thông tin mã vùng tỉnh/thành phố',
    cityPostalCodeIsInvalidLength: 'Mã vùng tỉnh/thành phố phải từ 1-10 ký tự',
    cityCodeUrlIsRequired: 'Thiếu thông tin Mã URL tỉnh/thành phố',
    cityCodeUrlIsInvalidLength: 'Mã URL tỉnh/thành phố phải từ 1-100 ký tự',
    cityNameIsRequired: 'Thiếu thông tin tên tỉnh/thành phố',
    cityNameIsInvalidLength: 'Tên tỉnh/thành phố phải từ 1-150 ký tự',
    citySortIsInvalid: 'Sort phải lớn hơn hoặc bằng 0',
    cityIsNotExisted: 'Không tồn tại tỉnh/thành phố'
  }
};
