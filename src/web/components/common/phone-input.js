import { onlyNumeric } from 'utils';
import { Stack, TextField } from '@mui/material';
import PropTypes from 'prop-types';
import { forwardRef } from 'react';
import CircularProgress from '@mui/material/CircularProgress';

const propTypes = {
  onChange: PropTypes.func,
  loading: PropTypes.bool
};

const defaultProps = {
  onChange: () => void 0,
  label: 'Số điện thoại',
  loading: false
};

export const PhoneInput = forwardRef((props, ref) => {
  const { onChange, loading, disabled, ...otherProps } = props;

  const changeValueHandler = e => {
    const { value } = e.target;
    if (value == '' || onlyNumeric.test(value)) {
      onChange(e);
    }
  };

  return (
    <Stack direction="row" spacing={1}>
      <TextField
        {...otherProps}
        ref={ref}
        inputProps={{ maxLength: 10 }}
        onChange={changeValueHandler}
        disabled={loading || disabled}
      />
      {loading && <CircularProgress size={35} />}
    </Stack>
  );
});

PhoneInput.propTypes = propTypes;
PhoneInput.defaultProps = defaultProps;
