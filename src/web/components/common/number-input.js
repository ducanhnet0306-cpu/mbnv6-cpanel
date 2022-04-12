import { formatCurrency, formatNumber, onlyNumeric } from 'utils';
import { TextField } from '@mui/material';
import PropTypes from 'prop-types';
import { forwardRef } from 'react';

const propTypes = {
  onChange: PropTypes.func,
  /** Cờ xác định có phải kiểu tiền tệ. */
  isCurrency: PropTypes.bool,
  /** Chuỗi hiển thị thêm ở phần sau. */
  suffix: PropTypes.string
};

const defaultProps = {
  onChange: () => void 0,
  isCurrency: false,
  suffix: ''
};

export const NumberInput = forwardRef(
  ({ isCurrency, suffix, ...rest }, ref) => {
    const { onChange, value, error, helperText } = rest;

    const numberFormatted =
      (isCurrency ? formatCurrency(value) : formatNumber(value)) + suffix;

    const changeValueHandler = e => {
      const { value } = e.target;
      if (value == '' || onlyNumeric.test(value)) {
        onChange(e);
      }
    };

    return (
      <TextField
        {...rest}
        ref={ref}
        onChange={changeValueHandler}
        helperText={error ? helperText : numberFormatted}
      />
    );
  }
);

NumberInput.propTypes = propTypes;
NumberInput.defaultProps = defaultProps;
