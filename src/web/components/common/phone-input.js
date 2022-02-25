import { onlyNumeric } from 'utils';
import { TextField } from '@mui/material';
import PropTypes from 'prop-types';
import { forwardRef } from 'react';

const propTypes = {
  onChange: PropTypes.func
};

const defaultProps = {
  onChange: () => void 0,
  label: 'Số điện thoại'
};

export const PhoneInput = forwardRef((props, ref) => {
  const { onChange } = props;

  const changeValueHandler = e => {
    const { value } = e.target;
    if (value == '' || onlyNumeric.test(value)) {
      onChange(e);
    }
  };

  return (
    <TextField
      {...props}
      ref={ref}
      inputProps={{ maxLength: 10 }}
      onChange={changeValueHandler}
    />
  );
});

PhoneInput.propTypes = propTypes;
PhoneInput.defaultProps = defaultProps;
