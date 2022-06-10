import useGetUsernameById from 'hooks/useGetUsernameById';
import Head from 'next/head';
import { useSelector } from 'react-redux';

const Index = () => {
  const { id } = useSelector(state => state.user);

  const getUsernameById = useGetUsernameById();

  return (
    <>
      <Head>
        <title>Trang chủ</title>
      </Head>

      {id > 0 && (
        <div>
          Chào mừng {getUsernameById(id)} đến với Cpanel của Muaban.net.
        </div>
      )}
    </>
  );
};

export default Index;
