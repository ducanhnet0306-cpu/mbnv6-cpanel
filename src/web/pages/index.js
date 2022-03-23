import { Container } from '@mui/material';
import { MainContent } from 'components/layout/common';
import useGetUsernameById from 'hooks/useGetUsernameById';
import { useSelector } from 'react-redux';

const Index = () => {
  const { id } = useSelector(state => state.user);

  const getUsernameById = useGetUsernameById();

  return (
    <MainContent>
      <Container>
        <div>
          Chào mừng {getUsernameById(id)} đến với Cpanel của Muaban.net.
        </div>
      </Container>
    </MainContent>
  );
};

export default Index;
