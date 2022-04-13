import { formatCurrency, formatNumber, onlyNumeric } from 'utils';
import { TextField } from '@mui/material';
import PropTypes from 'prop-types';
import { forwardRef } from 'react';

const propTypes = {
  onChange: PropTypes.func,
  /** Cờ xác định có phải kiểu tiền tệ. */
  isCurrency: PropTypes.bool,
  /** Chuỗi hiển thị thêm ở phần sau. */
  suffix: PropTypes.string,
  /** Phần thập phân. */
  precision: PropTypes.number
};

const defaultProps = {
  onChange: () => void 0,
  isCurrency: false,
  suffix: '',
  precision: 0,
  onBlur: () => void 0
};

/** 1 hoặc 1. hoặc 1.2 đều là valid. */
const onChangeDecimalPattern = (precision = 0) =>
  precision > 0
    ? new RegExp(`^\\d+(\\.?|\\.\\d{1,${precision}})$`)
    : onlyNumeric;

const validDecimalPattern = (precision = 0) =>
  precision > 0 ? new RegExp(`^\\d+(\\.\\d{1,${precision}})?$`) : onlyNumeric;

const isValidNumber = (value = '', precision = 0) => {
  if (value === '') {
    return true;
  }

  return onChangeDecimalPattern(precision).test(value);
};

export const NumberInput = forwardRef(
  ({ isCurrency, suffix, precision, onError, ...rest }, ref) => {
    const { onChange, value, error, helperText, onBlur, name, label } = rest;

    const numberFormatted =
      value &&
      (isCurrency
        ? formatCurrency(value, precision)
        : formatNumber(value, precision)) + suffix;

    const changeValueHandler = e => {
      const { value } = e.target;
      if (isValidNumber(value, precision)) {
        onChange(e);
      }
    };

    const onValidate = () => {
      if (value === '' || validDecimalPattern(precision).test(value)) {
        onBlur();
      } else {
        onError(name, { type: 'custom', message: `${label} không hợp lệ` });
        onBlur();
      }
    };

    return (
      <TextField
        {...rest}
        ref={ref}
        onChange={changeValueHandler}
        helperText={error ? helperText : numberFormatted}
        onBlur={onValidate}
      />
    );
  }
);

NumberInput.propTypes = propTypes;
NumberInput.defaultProps = defaultProps;
