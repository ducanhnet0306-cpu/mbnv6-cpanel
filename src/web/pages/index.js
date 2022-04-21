import { Container } from '@mui/material';
import { MainContent } from 'components/layout/common';
import useGetUsernameById from 'hooks/useGetUsernameById';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

const Index = () => {
  const { id } = useSelector(state => state.user);

  const getUsernameById = useGetUsernameById();

  useEffect(() => {
    console.log('render');
  }, []);

  return (
    <MainContent>
      <Container>
        {id > 0 && (
          <div>
            Chào mừng {getUsernameById(id)} đến với Cpanel của Muaban.net.
          </div>
        )}
      </Container>
    </MainContent>
  );
};

export default Index;
