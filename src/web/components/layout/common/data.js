import CategoryIcon from '@mui/icons-material/Category';
import CommentIcon from '@mui/icons-material/Comment';
import DehazeIcon from '@mui/icons-material/Dehaze';
import DescriptionIcon from '@mui/icons-material/Description';
import ReceiptIcon from '@mui/icons-material/Receipt';
import RedeemIcon from '@mui/icons-material/Redeem';
import ScreenSearchDesktopIcon from '@mui/icons-material/ScreenSearchDesktop';
import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PostAddIcon from '@mui/icons-material/PostAdd';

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
      { name: 'Quản lý tài khoản đại lý', link: '/agents' }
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
      }
    ],
    icon: <DynamicFeedIcon />
  },
  {
    menu: 'Ví MBN',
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
      { name: 'Chuyển tiền', link: '/trans/transfer' }
    ],
    icon: <AttachMoneyIcon />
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
    menu: 'CMS',
    subMenu: [
      {
        name: 'News',
        link: '/news'
      },
      {
        name: 'Banners',
        link: '/banners'
      },
      {
        name: 'Categories',
        link: '/categories'
      }
    ],
    icon: <DescriptionIcon />
  },
  {
    menu: 'Tracking',
    subMenu: [
      {
        name: 'Saved Searches',
        link: '/saved-searches'
      },
      {
        name: 'Favorites',
        link: '/favorites'
      }
    ],
    icon: <CategoryIcon />
  },
  {
    menu: 'Listing',
    subMenu: [
      {
        name: 'Location',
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
    menu: 'Identity',
    subMenu: [
      {
        name: 'Users',
        link: '/users'
      },
      {
        name: 'Roles',
        link: '/roles'
      },
      {
        name: 'Functions',
        link: '/functions'
      }
    ],
    icon: <DehazeIcon />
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
      },
      { name: 'Edit SeoTemplate', link: '/seos/templates/edit#id=1933' },
      {
        name: 'Add SeoTemplate',
        link: '/seos/templates/add#city_id=30&district_id=363&refer_id=10876&refer_type_id=8'
      }
    ],
    icon: <RedeemIcon />
  },
  {
    menu: 'Media',
    subMenu: [
      {
        name: 'Media',
        link: '/media'
      }
    ],
    icon: <CommentIcon />
  },
  {
    menu: 'Wallet',
    subMenu: [
      {
        name: 'Balance',
        link: '/balance'
      },
      {
        name: 'Transfer History',
        link: '/history'
      },
      {
        name: 'Giao dịch',
        link: '/paygate-trans'
      }
    ],
    icon: <ScreenSearchDesktopIcon />
  },
  {
    menu: 'Demo màn hình PostingFlowFields',
    subMenu: [
      {
        name: 'PostingFlowFields tồn tại',
        link: '/posting-flows/posting-flow-fields/#flow_id=1'
      },
      {
        name: 'PostingFlowFields không tồn tại',
        link: '/posting-flows/posting-flow-fields/#flow_id=9283092'
      },
      {
        name: 'Edit PostingFlowFields tồn tại',
        link: '/posting-flows/posting-flow-fields/edit/#id=1121'
      },
      {
        name: 'Edit PostingFlowFields ko tồn tại',
        link: '/posting-flows/posting-flow-fields/edit/#id=1919191'
      }
    ],
    icon: <ScreenSearchDesktopIcon />
  }
];

export { avatar, data };
