export const resources = {
  generalError: "Có lỗi xảy ra trong quá trình xử lý, bạn hãy thử lại sau!",
  auth: {
    login: "Đăng nhập",
    authorize: "Bạn cần đăng nhập!",
    forbidden: "Bạn không thể thực hiện thao tác này!"
  },
  url: {
    rootUrl: `${process.env.ROOT}`,
  },
  icon: {
    staticUrl: `${process.env.STATIC_URL}`,
    logo: `${process.env.STATIC_URL}${process.env.IMAGE_LOGO}`,
    userDefault: `${process.env.STATIC_URL}${process.env.IMAGE_USER_DEFAULT}`,
  }
}
