import React from 'react';
import PropTypes from 'prop-types';
import { Stack } from '@mui/material';
import { useIsMobile } from 'hooks';

const propTypes = {
  children: PropTypes.element,
  direction: PropTypes.string
};

const V2FilterWrapper = props => {
  const { children, direction, ...otherProps } = props;

  const isMobile = useIsMobile();
  return (
    <Stack direction={direction} {...otherProps}>
      {children}
    </Stack>
  );
};
V2FilterWrapper.propTypes = propTypes;
export default V2FilterWrapper;
