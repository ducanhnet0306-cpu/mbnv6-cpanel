export const resources = {
  generalError: 'Có lỗi xảy ra trong quá trình xử lý, bạn hãy thử lại sau!',

  common: {
    /** Số điện thoại phải đủ 10 số và bắt đầu bằng số 0 */
    phoneIsInvalidLength: 'Số điện thoại phải đủ 10 số và bắt đầu bằng số 0',

    phone11IsInvalidLength: 'Số điện thoại phải đủ 11 số và bắt đầu bằng số 0',
    /** Thiếu thông tin số điện thoại */
    phoneIsRequired: 'Thiếu thông tin số điện thoại',
    startDateIsInvalid: 'Ngày bắt đầu không hợp lệ',
    endDateIsInvalid: 'Ngày kết thúc không hợp lệ',
    startDateMustLessThanEndDate: 'Ngày bắt đầu phải nhỏ hơn ngày kết thúc',
    endDateMustGreaterThanStartDate: 'Ngày kết thúc phải lớn hơn ngày bắt đầu',
    updateSuccess: 'Cập nhật thành công',
    addSuccess: 'Thêm mới thành công',
    startDateIsRequired: 'Ngày bắt đầu không được để trống',
    endDateIsRequired: 'Ngày kết thúc không được để trống',
    deleteSuccess: 'Xóa thành công',
    calculateTotalDebtSuccess: 'Đã tính tổng nợ',
    sortIsInvalid: 'Sort phải lớn hơn hoặc bằng 0',
    weightIsInvalid: 'Weight phải lớn hơn hoặc bằng 0',
    siteIdIsRequired: 'Thiếu thông tin Site id'
  },

  auth: {
    login: 'Đăng nhập',
    logout: 'Đăng xuất',
    authorize: 'Bạn cần đăng nhập!',
    forbidden: 'Bạn không thể thực hiện thao tác này!'
  },

  url: {
    rootUrl: `${process.env.ROOT}`
  },

  page: {
    reviewClassified: 'classifieds/review'
  },

  icon: {
    staticUrl: `${process.env.STATIC_URL}`,
    logo: `${process.env.STATIC_URL}${process.env.IMAGE_LOGO}`,
    userDefault: `${process.env.STATIC_URL}${process.env.IMAGE_USER_DEFAULT}`,
    defaultOrg: '/images/default-org.png'
  },

  user: {
    userPhoneIsRequired: 'Thiếu thông tin số điện thoại',
    userPhoneIsInvalid: 'Số điện thoại phải đủ 10 số và bắt đầu bằng số 0',
    userPasswordIsRequired: 'Thiếu thông tin mật khẩu',
    userPasswordIsInvalid: 'Mật khẩu phải có độ dài từ 6-50 ký tự',
    verificationCodeIsInvalid: 'IdCard/Passport không hợp lệ',
    verificationCustomerIdIsInvalid: 'Mã khách hàng không hợp lệ',
    verificationTaxCodeIsInvalid: 'Tax Code không hợp lệ',
    verificationFullNameIsInvalid: 'Tên đầy đủ không hợp lệ',
    verificationGenderIsInvalid: 'Giới tính không hợp lệ',
    verificationAddressIsInvalid: 'Địa chỉ không hợp lệ',
    verificationTotalImageIsInvalid: 'Số lượng hình không hợp lệ',
    passwordIsInvalid: 'Password phải có độ dài từ 6-50 ký tự',
    passwordIsRequired: 'Thiếu thông tin password'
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
    cityCodeIsRequired: 'Thiếu thông tin mã tỉnh/thành',
    cityCodeIsInvalid: 'Mã tỉnh/thành là chuỗi gồm 2 ký tự số',
    cityCodeUrlIsInvalid: 'Mã URL phải từ 1-100 ký tự',
    cityCodeUrlIsRequired: 'Thiếu thông tin mã URL',
    cityEnabledIsRequired: 'Thiếu thông tin Enabled',
    cityPostalCodeIsRequired: 'Thiếu thông tin mã bưu điện',
    cityPostalCodeIsInvalid: 'Mã bưu điện là chuỗi gồm 5 ký tự số',
    cityNameIsRequired: 'Thiếu thông tin tên tỉnh/thành',
    cityNameIsInvalid: 'Tên tỉnh/thành phải từ 1-150 ký tự',
    citySortIsInvalid: 'Sort phải lớn hơn hoặc bằng 0'
  },

  district: {
    districtCodeIsRequired: 'Thiếu thông tin mã quận/huyện',
    districtCodeIsInvalid: 'Mã quận/huyện là chuỗi gồm 4 ký tự số',
    districtCodeUrlIsInvalid: 'Mã URL phải từ 1-100 ký tự',
    districtCodeUrlIsRequired: 'Thiếu thông tin mã URL',
    districtEnabledIsRequired: 'Thiếu thông tin Enabled',
    districtPostalCodeIsRequired: 'Thiếu thông tin mã bưu điện',
    districtPostalCodeIsInvalid: 'Mã bưu điện là chuỗi gồm 5 ký tự số',
    districtNameIsRequired: 'Thiếu thông tin tên quận/huyện',
    districtNameIsInvalid: 'Tên quận/huyện phải từ 1-150 ký tự',
    districtSortIsInvalid: 'Sort phải lớn hơn hoặc bằng 0'
  },

  ward: {
    wardCodeIsInvalid: 'Mã phường/xã phải là chuỗi gồm 6 ký tự số',
    wardCodeIsRequired: 'Thiếu thông tin mã phường/xã',
    wardCodeUrlIsInvalid: 'Mã Url tối đa 100 ký tự',
    wardEnabledIsRequired: 'Thiếu thông tin Enabled',
    wardIsoCodeIsInvalid: 'Mã ISO phải từ 1-10 ký tự số',
    wardIsoCodeIsRequired: 'Thiếu thông tin mã ISO',
    wardNameIsInvalid: 'Tên phường/xã không hợp lệ',
    wardNameIsRequired: 'Thiếu thông tin tên phường/xã',
    wardPostalCodeIsInvalid: 'Mã bưu điện là chuỗi gồm 5 ký tự số',
    wardPostalCodeIsRequired: 'Thiếu thông tin mã bưu điện',
    wardSortIsInvalid: 'Sort phải lớn hơn 0'
  },

  classified: {
    classifiedIsInvalid: 'Mã tin phải là giá trị gồm 8 ký tự số',
    classifiedIsRequired: 'Thiếu thông tin mã tin',
    classifiedPhoneIsInvalid:
      'Số điện thoại phải bắt đầu từ 0 và bao gồm 10 số',
    classifiedPhoneIsRequired: 'Thiếu thông tin số điện thoại',
    classifiedDayNumberIsInvalid: 'Số ngày phải lớn hơn hoặc bằng 0',
    /** Tin đăng */
    pageTitle: 'Tin đăng',
    /** Chuyển tin qua tài khoản khác */
    transferTitle: 'Chuyển tin qua tài khoản khác',
    /** Thiếu thông tin Ngày bắt đầu. */
    startDateIsRequired: 'Thiếu thông tin Ngày bắt đầu',
    /** Ngày bắt đầu không hợp lệ. */
    startDateIsInvalid: 'Ngày bắt đầu không hợp lệ',
    /** Thiếu thông tin Ngày kết thúc. */
    endDateIsRequired: 'Thiếu thông tin Ngày kết thúc',
    /** Ngày kết thúc không hợp lệ. */
    endDateIsInvalid: 'Ngày kết thúc không hợp lệ',
    /** Ngày bắt đầu không được lớn hơn Ngày kết thúc. */
    startDateMustLessThanEndDate:
      'Ngày bắt đầu không được lớn hơn Ngày kết thúc',
    /** Ngày kết thúc không được nhỏ hơn Ngày bắt đầu. */
    endDateMustGreaterThanStartDate:
      'Ngày kết thúc không được nhỏ hơn Ngày bắt đầu',
    reviewPageTitle: 'Duyệt tin'
  },
  deposit: {
    /** Ví MBN */
    pageTitle: 'Ví MBN',
    /** Nạp tiền mặt */
    cashDepositPageTitle: 'Nạp tiền mặt',
    /** Thiếu thông tin Số tiền */
    amountIsRequired: 'Thiếu thông tin Số tiền',
    /** Số tiền phải lớn hơn 0 */
    minDepositAmount: 'Số tiền phải lớn hơn 0',
    /** Nạp chuyển khoản. */
    bankDepositPageTitle: 'Nạp chuyển khoản',
    /** Thiếu thông tin Ngày giao dịch. */
    bankDateIsRequired: 'Thiếu thông tin Ngày giao dịch',
    /** Ngày giao dịch không hợp lệ. */
    bankDateIsInvalid: 'Ngày giao dịch không hợp lệ',
    /** Thiếu thông tin Mã giao dịch. */
    bankCodeIsRequired: 'Thiếu thông tin Mã ngân hàng',
    paygateIdIsRequired: 'Thiếu thông tin Ngân hàng/Ví điện tử'
  },

  wallet: {
    tranIdIsInvalid: 'Mã giao dịch chỉ chứa các ký tự số',
    tranIdIsRequired: 'Thiếu thông tin mã giao dịch',
    requestIdIsRequired: 'Thiếu thông tin loại giao dịch',
    descriptionIsRequried: 'Thiếu thông tin diễn giải',
    tranCodeIsRequired: 'Thiếu thông tin Code',
    tranTypeIdInvalid: 'Mã loại giao dịch phải lớn hơn 0'
  },

  postingFlow: {
    /** Flow đăng tin. */
    pageTitle: 'Flow đăng tin',
    /** Danh sách flow đăng tin. */
    listPageTitle: 'Danh sách flow đăng tin',
    /** Thiếu thông tin Từ khóa. */
    keywordIsRequired: 'Thiếu thông tin Từ khóa',
    /** Thêm mới Flow. */
    addPageTitle: 'Thêm mới Flow',
    /** Chỉnh sửa Flow. */
    updatePageTitle: 'Chỉnh sửa Flow',
    /** Thiếu thông tin Tên. */
    nameIsRequired: 'Thiếu thông tin Tên Flow'
  },

  postingfield: {
    tableNameIsRequired: 'Thiếu thông tin bảng dữ liệu',
    groupIdIsRequired: 'Thiếu thông tin nhóm',
    nameIsRequired: 'Thiếu thông tin tên trường dữ liệu',
    labelIsRequired: 'Thiếu thông tin tên nhãn',
    dataTypeIsRequired: 'Thiếu thông tin kiểu dữ liệu',
    dataSourceInvalid: 'Data source không hợp lệ',
    inputTypeIsRequired: 'Thiếu thông tin đầu vào dữ liệu',
    minValueInvalid: 'Giá trị nhỏ nhất không hợp lệ',
    minValueMustLessThanMaxValue:
      'Giá trị nhỏ nhất phải nhỏ hơn giá trị lớn nhất',
    maxValueInvalid: 'Giá trị lớn nhất không hợp lệ',
    maxValueMustLessThanMinValue:
      'Giá trị lớn nhất phải lớn hơn giá trị nhỏ nhất',
    minLengthInvalid: 'Độ dài nhỏ nhất không hợp lệ',
    minLengthMustLessThanMaxLength:
      'Độ dài nhỏ nhất phải nhỏ hơn độ dài lớn nhất',
    maxLengthInvalid: 'Độ dài lớn nhất không hợp lệ',
    maxLengthMustLessThanMinLength:
      'Độ dài lớn nhất phải lớn hơn độ dài nhỏ nhất',
    parentIdInvalid: 'Giá trị cấp cha phải lớn hơn 0'
  },

  agent: {
    parentIdIsRequired: 'Thiếu thông tin cấp cha',
    cityIdIsRequired: 'Thiếu thông tin tỉnh thành',
    agentTypeIdIsRequired: 'Thiếu thông tin loại đại lý',
    agentNameIsRequired: 'Thiếu thông tin tên đại lý',
    agentAddressIsRequired: 'Thiếu thông tin địa chỉ',
    bankNameIsRequired: 'Thiếu thông tin tên ngân hàng',
    interviewedDateIsInvalid: 'Ngày phỏng vấn không hợp lệ',
    reviewedDateIsInvalid: 'Ngày xét duyệt không hợp lệ'
  },

  street: {
    /** Đường. */
    pageTitle: 'Đường',
    /** Danh sách tên đường. */
    listPageTitle: 'Danh sách tên đường',
    /** Thêm mới tên đường. */
    addPageTitle: 'Thêm mới tên đường',
    /** Cập nhật tên đường. */
    updatePageTitle: 'Cập nhật tên đường',
    /** Thiếu thông tin Mã. */
    codeIsRequired: 'Thiếu thông tin Mã',
    /** Thiếu thông tin Url. */
    codeUrlIsRequired: 'Thiếu thông tin Url',
    /** Thiếu thông tin Tên. */
    nameIsRequired: 'Thiếu thông tin Tên'
  },

  unapproveStreet: {
    /** Đường. */
    pageTitle: 'Đường',
    /** Danh sách tên đường. */
    listPageTitle: 'Danh sách tên đường chưa duyệt'
  },

  banner: {
    /** Banner. */
    pageTitle: 'Banner',
    /** Danh sách Banner. */
    listPageTitle: 'Quản lý Banner',
    /** Thêm mới Banner. */
    addPageTitle: 'Thêm mới Banner',
    /** Cập nhật Banner. */
    updatePageTitle: 'Cập nhật Banner',
    /** Thiếu thông tin Ngày bắt đầu. */
    startDateIsRequired: 'Thiếu thông tin Ngày bắt đầu',
    /** Ngày bắt đầu không hợp lệ. */
    startDateIsInvalid: 'Ngày bắt đầu không hợp lệ',
    /** Thiếu thông tin Ngày kết thúc. */
    endDateIsRequired: 'Thiếu thông tin Ngày kết thúc',
    /** Ngày kết thúc không hợp lệ. */
    endDateIsInvalid: 'Ngày kết thúc không hợp lệ',
    /** Ngày bắt đầu không được lớn hơn Ngày kết thúc. */
    startDateMustLessThanEndDate:
      'Ngày bắt đầu không được lớn hơn Ngày kết thúc',
    /** Ngày kết thúc không được nhỏ hơn Ngày bắt đầu. */
    endDateMustGreaterThanStartDate:
      'Ngày kết thúc không được nhỏ hơn Ngày bắt đầu',
    /** Thiếu thông tin Trang. */
    pageIsRequired: 'Thiếu thông tin Trang',
    /** Ngày bắt đầu không hợp lệ. */
    publisAtIsInvalid: 'Ngày bắt đầu không hợp lệ',
    /** Ngày hết hạn không hợp lệ. */
    expiredAtIsInvalid: 'Ngày hết hạn không hợp lệ',
    /** Thiếu thông tin Vị trí. */
    codeIsRequired: 'Thiếu thông tin Vị trí',
    /** Thiếu thông tin Url. */
    urlIsRequired: 'Thiếu thông tin Url',
    /** Thiếu thông tin Rộng. */
    widthMustGreaterThanZero: 'Rộng phải lớn hơn 0',
    /** Thiếu thông tin Cao. */
    heightMustGreaterThanZero: 'Cao phải lớn hơn 0'
  },

  category: {
    codeIsRequired: 'Thiếu thông tin mã chuyên mục',
    nameIsRequired: 'Thiếu thông tin tên chuyên mục',
    codeUrlIsRequired: 'Thiếu url chuyên mục',
    publishIsRequired: 'Thiếu thông tin hiển thị',
    sortIsInvalid: 'Sort phải lớn hơn 0',
    iconPosIsInvalid: 'Vị trí phải là dạng Số:Số'
  },
  filter: {
    stringLengthIs: ' Số ký tự đã nhập là ',
    maxLengthInvalid: ' Số ký tự phải nhỏ hơn ',
    parendIdIsRequired: 'Chọn cấp cha',
    codeIsRequired: 'Thiếu thông tin mã bộ lọc',
    nameIsRequired: 'Thiếu thông tin tên bộ lọc',
    labelIsRequired: 'Thiếu thông tin nhãn bộ lọc',
    suffixIsRequired: 'Thiếu thông tin hậu tố bộ lọc'
  },

  brand: {
    addPageTitle: 'Thêm mới Brand',
    updatePageTitle: 'Chỉnh sửa Brand'
  },

  model: {
    addModelTitle: 'Thêm mới Model',
    updateModelTitle: 'Chỉnh sửa Model'
  },

  coupon: {
    pageTitle: 'Khuyến mãi',
    addPageTitle: 'Thêm khuyến mãi',
    updatePageTitle: 'Cập nhật khuyến mãi',
    rewardIdIsRequired: 'Thiếu thông tin Chương trình thưởng',
    rewardTypeIdIsRequired: 'Thiếu thông tin Loại mã thưởng',
    expiredQuantityIsInvalid: 'Số ngày hết hạn không hợp lệ',
    createQuantityIsInvalid: 'Số lượng không hợp lệ',
    codeIsRequired: 'Thiếu mã code',
    amountIsInvalidPercentage:
      'Giá trị phải lớn hơn 0 và nhỏ hơn hoặc bằng 100%',
    amountIsInvalid: 'Giá trị mã thưởng phải từ 1000đ',
    createQuantityIsRequired: 'Thiếu thông tin Số lượng',
    amountIsRequired: 'Thiếu thông tin Giá trị',
    expiredQuantityIsRequired: 'Thiếu thông tin Số ngày hết hạn',
    userNotFound: 'Không tìm thấy thông tin tài khoản'
  },

  reward: {
    addPageTitle: 'Thêm mới chương trình khuyến mãi',
    updatePageTitle: 'Chỉnh sửa chương trình khuyến mãi'
  },

  rewardRule: {
    pageTitle: 'Quy tắc khuyến mãi',
    addPageTitle: 'Thêm mới quy tắc khuyến mãi',
    updatePageTitle: 'Chỉnh sửa quy tắc khuyến mãi',
    nameIsRequired: 'Thiếu thông tin Tên quy định',
    rewardTypeIdIsRequired: 'Thiếu thông tin Loại chương trình',
    ruleQuantityFromIsMoreThanRuleQuantityTo:
      'Giá trị từ phải nhỏ hơn hoặc bằng Giá trị đến',
    ruleQuantityFromIsRequired: 'Thiếu thông tin Giá trị từ',
    ruleQuantityToIsRequired: 'Thiếu thông tin đến',
    ruleCreatedFromIsRequired: 'Thiếu thông tin Ngày tạo từ',
    ruleCreatedFromIsInvalid: 'Ngày tạo từ không hợp lệ',
    ruleCreatedToIsRequired: 'Thiếu thông tin đến',
    ruleCreatedToIsInvalid: 'Thời gian tạo đến không hợp lệ',
    ruleCreatedFromIsMoreThanRuleCreatedTo:
      'Thời gian tạo phải nhỏ hơn thời gian đến',
    rewardAmountsLengthIsNotEqualRuleAmounts: 'Chưa nhập hết giá trị khuyến mãi'
  },

  wordBlackList: {
    nameIsRequired: 'Thiếu thông tin từ khóa cấm'
  },

  message: {
    subjectRequired: 'Thiếu thông tin tiêu đề',
    subjectInvalid: 'Tiêu đề  chỉ có tối đa 150 ký tự',
    linkInvalid: 'Link chỉ có tối đa 255 ký tự'
  },

  paygateTransfer: {
    pageTitle: 'Nộp tiền',
    listPageTitle: 'Danh sách nộp tiền'
  },

  paygate: {
    sourceIdIsRequired: 'Thiếu thông tin kênh thanh toán',
    parentIdIsRequired: 'Thiếu thông tin cấp cha',
    userIdIsRequired: 'Thiếu thông tin nhân viên',
    codeIsRequired: 'Thiếu thông tin mã cổng thanh toán',
    nameIsRequired: 'Thiếu thông tin tên cổng thanh toán',
    accountNoIsRequired: 'Thiếu thông tin số tài khoản',
    statusIsRequired: 'Thiếu thông tin trạng thái',
    debtLimitIsInvalid: 'Hạn mức phải lớn hơn hoặc bằng 0',
    sortIsInvalid: 'Vị trí phải lớn hơn hoặc bằng 0'
  },

  menu: {
    pageTitle: 'Mục lục',
    listPageTitle: 'Danh sách mục lục',
    addPageTitle: 'Thêm mới mục lục',
    updatePageTitle: 'Chỉnh sửa mục lục',
    nameIsRequired: 'Thiếu thông tin Tên',
    urlIsRequired: 'Thiếu thông tin Url'
  },

  link: {
    linkTypeIdIsRequired: 'Thiếu thông tin loại',
    nameIsRequired: 'Thiếu thông tin tên',
    codeIsRequired: 'Thiếu thông tin mã',
    sortIsRequired: 'Thiếu thông tin sắp xếp',
    sortIsInvalid: 'Thông tin sắp xếp không hợp lệ',
    publishRequired: 'Thiếu thông tin trạng thái',
    noFollowIsRequired: 'Thiếu thông tin theo dõi',
    targetBlankIsRequired: 'Thiếu thông tin mục tiêu rỗng'
  },

  filterRange: {
    nameIsRequired: 'Thiếu thông tin tên',
    sortIsRequired: 'Thiếu thông tin thứ tự',
    rangeInValid: 'Khoảng giá trị không hợp lệ',
    toValueInValid: 'Giá trị cuối phải lớn hơn hoặc bằng giá trị đầu'
  },

  servicePrice: {
    startDateIsInvalid: 'Ngày bắt đầu không hợp lệ',
    endDateIsInvalid: 'Ngày kết thúc không hợp lệ',
    endDateMustGreaterThanStartDate: 'Ngày kết thúc phải lớn hơn ngày bắt đầu'
  },

  template: {
    pageTitle: 'Template',
    addPageTitle: 'Thêm mới template',
    updatePageTitle: 'Chỉnh sửa template',
    codeIsRequired: 'Thiếu thông tin Mã',
    nameIsRequired: 'Thiếu thông tin Tên',
    subjectIsRequired: 'Thiếu thông tin Tiêu đề'
  },

  classifiedBlog: {
    classifiedBlogCodeIsRequired: 'Thiếu thông tin mã blog',
    addPageTitle: 'Thêm mới',
    updatePageTitle: 'Chỉnh sửa'
  },

  seoTag: {
    seoTagCategoryIdIsRequired: 'Thiếu thông tin Danh mục',
    keywordIsRequired: 'Thiếu thông tin Từ khóa',
    nameIsRequired: 'Thiếu thông tin Tên',
    addPageTitle: 'Thêm mới',
    updatePageTitle: 'Chỉnh sửa'
  },

  cache: {
    cacheCodeIsRequired: 'Thiếu thông tin mã cache',
    cacheParamIsJson: 'cache_param phải là json',
    addPageTitle: 'Thêm mới',
    updatePageTitle: 'Chỉnh sửa'
  },

  report: {
    addPageTitle: 'Thêm mới',
    updatePageTitle: 'Chỉnh sửa',
    ymdIsRequired: 'Ngày báo cáo không được trống',
    visitorIsRequired: 'Số lượng truy cập không được trống',
    sellerIsRequired: 'Số người bán không được trống',
    newSellerIsRequired: 'Số người bán mới không được trống',
    productIsRequired: 'Tổng số sản phẩm không được trống',
    newProductIsRequired: 'Số sản phẩm mới không được trống',
    tranSucceedIsRequired: 'Tổng số đơn hàng thành công không được trống',
    tranFailedIsRequired: 'Tổng số đơn hàng không thành công không được trống',
    quantityIsRequired: 'Số lượng giao dịch không được trống',
    amountIsRequired: 'Tổng giá trị giao dịch không được trống',
    siteIdIsRequired: 'Website không được trống'
  },

  promotion: {
    pageTitle: 'Nạp khuyên mãi hoặc tạo mã thưởng',
    addPageTitle: 'Thêm mới',
    addMultiplePageTitle: 'Thêm mới đồng loạt',
    updatePageTitle: 'Chỉnh sửa'
  }
};
