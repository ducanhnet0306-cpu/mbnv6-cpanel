import AppsIcon from '@mui/icons-material/Apps';
import ReceiptIcon from '@mui/icons-material/Receipt';
import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PostAddIcon from '@mui/icons-material/PostAdd';
import AddRoadIcon from '@mui/icons-material/AddRoad';
import ViewCarouselIcon from '@mui/icons-material/ViewCarousel';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import RedeemIcon from '@mui/icons-material/Redeem';
import FilterAltIcon from '@mui/icons-material/FilterAlt';

const avatar = [
  {
    name: 'Cài đặt',
    link: '/setting'
  },
  {
    name: 'Đăng xuất',
    link: '/',
    clickable: true
  }
];

const data = [
  {
    menu: 'Quản lý',
    icon: <ManageAccountsIcon />,
    subMenu: [
      { name: 'Quản lý vai trò', link: '/roles' },
      { name: 'Quản lý chức năng', link: '/functions' },
      { name: 'Quản lý tài khoản', link: '/users' },
      {
        name: 'Quản lý tài khoản - Thông tin xác thực',
        link: '/users/user-verification'
      },
      {
        name: 'Quản lý tài khoản - Mật khẩu',
        link: '/users/reset-password'
      },
      { name: 'Quản lý tài khoản đại lý', link: '/agents' },
      {
        name: 'Quản lý tài khoản - Số điện thoại',
        link: '/users/phone/'
      },
      { name: 'Quản lý tài khoản nhân viên', link: '/users/cpanels' },
      { name: 'Quản lý tài khoản - Cài đặt', link: '/users/setting' },
      {
        name: 'Quản lý tài khoản - Thay đổi nhân viên chăm sóc',
        link: '/users/change-manage'
      }
    ]
  },
  {
    menu: 'Tin Đăng',
    subMenu: [
      {
        name: 'Quản lý tin đăng',
        link: '/classifieds'
      },
      {
        name: 'Phục hồi tin',
        link: '/classifieds/undo-classified'
      },
      {
        name: 'Phục hồi tin quá hạn',
        link: '/classifieds/restore-classified'
      },
      {
        name: 'Chuyển tin qua tài khoản khác',
        link: '/classifieds/transfer'
      },
      {
        name: 'Tin chờ duyệt',
        link: '/classifieds/wait-for-review'
      }
    ],
    icon: <DynamicFeedIcon />
  },
  {
    menu: 'Ví MBN Plus',
    subMenu: [
      {
        name: 'Quản lý giao dịch',
        link: '/trans'
      },
      {
        name: 'Nạp tiền mặt',
        link: '/deposits/cash'
      },
      {
        name: 'Nạp chuyển khoản',
        link: '/deposits/bank'
      },
      {
        name: 'Hủy bỏ giao dịch',
        link: '/transactions/refund'
      },
      { name: 'Chuyển tiền', link: '/trans/transfer' },
      { name: 'Thanh toán hộ', link: '/payments/staff' }
    ],
    icon: <AttachMoneyIcon />
  },
  {
    menu: 'Ví điện tử',
    subMenu: [
      {
        name: 'Giao dịch',
        link: '/paygate-trans'
      }
    ],
    icon: <AccountBalanceWalletIcon />
  },
  {
    menu: 'Khuyến mãi',
    subMenu: [
      {
        name: 'Danh sách',
        link: '/coupons'
      }
    ],
    icon: <AccountBalanceWalletIcon />
  },
  {
    menu: 'Posting UI',
    icon: <PostAddIcon />,
    subMenu: [
      { name: 'Danh sách flow đăng tin', link: '/posting-flows' },
      { name: 'Danh sách trường dữ liệu', link: '/postingfields' }
    ]
  },
  {
    menu: 'Danh sách',
    subMenu: [
      {
        name: 'Địa chỉ',
        link: '/cities'
      },
      {
        name: 'Hóa đơn',
        link: '/invoices'
      }
    ],
    icon: <ReceiptIcon />
  },
  {
    menu: 'SEO',
    subMenu: [
      {
        name: 'Common',
        link: '/common'
      },
      {
        name: 'SEO',
        link: '/seos/templates'
      }
    ],
    icon: <RedeemIcon />
  },
  {
    menu: 'Đường',
    icon: <AddRoadIcon />,
    subMenu: [{ name: 'Danh sách', link: '/streets' }]
  },
  {
    menu: 'Banner',
    icon: <ViewCarouselIcon />,
    subMenu: [{ name: 'Danh sách', link: '/banners' }]
  },
  {
    menu: 'Bộ lọc',
    subMenu: [
      { name: 'Danh sách', link: '/filters' },
      {
        name: 'Thiết lập',
        link: '/filters/config'
      }
    ],
    icon: <FilterAltIcon />
  },
  {
    menu: 'Chuyên mục',
    subMenu: [
      {
        name: 'Danh sách',
        link: '/categories'
      }
    ],
    icon: <AppsIcon />
  }
];

export { avatar, data };
