import { IconButton, Stack, TextField } from '@mui/material';
import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import styled from 'styled-components';
import {
  CssBox,
  CssContent,
  CssIconButton,
  CssStack,
  CssTextField
} from './style';

import SearchIcon from '@mui/icons-material/Search';
import { useIsMobile } from 'hooks';

const propTypes = {
  onChange: PropTypes.func,
  onEnter: PropTypes.func,
  loading: PropTypes.bool,
  label: PropTypes.string,
  sx: PropTypes.object,
  size: PropTypes.string,
  search: PropTypes.bool,
  isMobile: PropTypes.bool
};

const defaultProps = {
  onChange: () => void 0,
  onEnter: () => void 0,
  label: '',
  loading: false,
  search: false
};

export const V2Input = forwardRef((props, ref) => {
  const {
    onChange,
    loading,
    disabled,
    onEnter,
    label,
    sx,
    search,
    ...otherProps
  } = props;
  const isMobile = useIsMobile();

  const changeValueHandler = e => {
    const { value } = e.target;
    if (value == '') {
      onChange(e);
    }
  };

  const onKeyPress = e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onEnter(e);
    }
  };

  return (
    <CssContent isMobile={isMobile}>
      <CssTextField
        {...otherProps}
        ref={ref}
        label={label}
        onChange={changeValueHandler}
        onKeyPress={onKeyPress}
        sx={sx}
        disabled={loading || disabled}
        $cssInput={search && 'search'}
      />
      {search && (
        <CssIconButton type="button" aria-label="search" isMobile={isMobile}>
          <SearchIcon />
        </CssIconButton>
      )}
    </CssContent>
  );
});

V2Input.propTypes = propTypes;
V2Input.defaultProps = defaultProps;
