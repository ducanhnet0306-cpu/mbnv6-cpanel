import useGetUsernameById from 'hooks/useGetUsernameById';
import Head from 'next/head';
import { useSelector } from 'react-redux';
import Dashboard from './dashboard';

const Index = () => {
  const { id } = useSelector(state => state.user);

  const getUsernameById = useGetUsernameById();

  return (
    <>
      <Head>
        <title>Trang chủ | Dashboard</title>
      </Head>

      {id > 0 && (
        <div>
          <Dashboard />
        </div>
      )}
    </>
  );
};

export default Index;
