import { Stack } from '@mui/material';
import { useIsMobile } from 'hooks';
import React from 'react';
import PropTypes from 'prop-types';

const propTypes = {
  children: PropTypes.element
};

const V2TopPage = ({ children }) => {
  const isMobile = useIsMobile();
  return (
    <Stack
      direction={!isMobile ? 'row' : 'column'}
      justifyContent={'space-between'}
      sx={{ marginTop: '20px', marginBottom: '10px' }}
    >
      {children}
    </Stack>
  );
};

V2TopPage.PropTypes = propTypes;
export { V2TopPage };
