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
    ]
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
  }
];

export { avatar, data };
