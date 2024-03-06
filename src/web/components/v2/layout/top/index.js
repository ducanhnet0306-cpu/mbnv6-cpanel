import { Stack } from '@mui/material';
import { useIsMobile } from 'hooks';
import React from 'react';

const V2TopPage = ({ children }) => {
  const isMobile = useIsMobile();
  return (
    <Stack
      direction={!isMobile ? 'row' : 'column'}
      justifyContent={'space-between'}
      marginTop={'20px'}
      marginBottom={'10px'}
    >
      {children}
    </Stack>
  );
};

export { V2TopPage };
