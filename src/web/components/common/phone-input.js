import { onlyNumeric } from 'utils';
import { Stack, TextField } from '@mui/material';
import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import CircularProgress from '@mui/material/CircularProgress';

const propTypes = {
  onChange: PropTypes.func,
  onEnter: PropTypes.func,
  loading: PropTypes.bool,
  allow11Digits: PropTypes.bool
};

const defaultProps = {
  onChange: () => void 0,
  onEnter: () => void 0,
  label: 'Số điện thoại',
  loading: false,
  allow11Digits: false
};

export const PhoneInput = forwardRef((props, ref) => {
  const { onChange, loading, disabled, allow11Digits, onEnter, ...otherProps } =
    props;

  const changeValueHandler = e => {
    const { value } = e.target;
    if (value == '' || onlyNumeric.test(value)) {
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
    <Stack direction="row" spacing={1}>
      <TextField
        {...otherProps}
        ref={ref}
        inputProps={{ maxLength: allow11Digits ? 11 || 10 : 10 }}
        onChange={changeValueHandler}
        onKeyPress={onKeyPress}
        disabled={loading || disabled}
      />
      {loading && <CircularProgress size={35} />}
    </Stack>
  );
});

PhoneInput.propTypes = propTypes;
PhoneInput.defaultProps = defaultProps;
