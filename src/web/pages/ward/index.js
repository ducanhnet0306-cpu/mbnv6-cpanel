import { Button, Stack } from '@mui/material';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';

const GetWards = () => {
  // Init.
  const router = useRouter();

  // Effects.

  // Functions.

  // Render.
  return (
    <MainContent>
      <h1>Danh sách phường/xã</h1>

      <br />

      <Stack direction="row" spacing={2} style={{ paddingTop: '10px' }}>
        <Button
          variant="contained"
          size="small"
          onClick={e => {
            e.preventDefault();
            router.push(
              {
                pathname: '/ward/add',
                hash: ''
              },
              null,
              { shallow: true }
            );
          }}
        >
          Tạo mới phường/xã
        </Button>
      </Stack>
    </MainContent>
  );
};

export default GetWards;
