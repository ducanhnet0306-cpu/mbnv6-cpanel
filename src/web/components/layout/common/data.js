import { useSelector } from 'react-redux';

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

const data = () => {
  const { getMenu } = useSelector(state => state.menu);

  return getMenu;
};

export { avatar, data };
