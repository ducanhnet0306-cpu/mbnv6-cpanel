import { formatNumber, onlyNumeric } from 'utils';
import { TextField } from '@mui/material';
import PropTypes from 'prop-types';
import { forwardRef, useEffect, useState } from 'react';

const propTypes = {
  onChange: PropTypes.func,
  /** Cờ xác định có phải kiểu tiền tệ. */
  isCurrency: PropTypes.bool,
  /** Chuỗi hiển thị thêm ở phần sau. */
  suffix: PropTypes.string,
  /** Phần thập phân. */
  precision: PropTypes.number,
  /** Cờ xác định có hiển thị giá trị được format. */
  showFormattedValue: PropTypes.bool
};

const defaultProps = {
  onChange: () => void 0,
  isCurrency: false,
  suffix: '',
  precision: 0,
  onBlur: () => void 0,
  onError: () => void 0,
  showFormattedValue: true
};

/** 1 hoặc 1. hoặc 1.2 đều là valid. */
const onChangeDecimalPattern = (precision = 0) =>
  precision > 0
    ? new RegExp(`^\\d+(\\.?|\\.\\d{1,${precision}})$`)
    : onlyNumeric;

const validDecimalPattern = (precision = 0) =>
  precision > 0 ? new RegExp(`^\\d+(\\.\\d{1,${precision}})?$`) : onlyNumeric;

const isValidNumber = (value = '', precision = 0) =>
  value === '' || onChangeDecimalPattern(precision).test(value);

/**
 * Wrapper của `TextField` chỉ cho phép nhập số.
 * Cho phép nhập số thập phân.
 */
export const NumberInput = forwardRef((props, ref) => {
  const {
    isCurrency,
    suffix,
    precision,
    onError,
    showFormattedValue,
    ...rest
  } = props;
  const { onChange, value, error, helperText, onBlur, name, label } = rest;

  const [formattedValue, setFormattedValue] = useState('');

  useEffect(() => {
    if (value !== '' && value !== null && value !== undefined) {
      setFormattedValue(formatNumber(value, precision, isCurrency));
    } else {
      setFormattedValue('');
    }
  }, [value, isCurrency, precision]);

  const changeValueHandler = e => {
    const { value } = e.target;
    if (isValidNumber(value, precision)) {
      onChange(e);
    }
  };

  const onValidate = () => {
    if (value !== '' && validDecimalPattern(precision).test(value) === false) {
      onError(name, { type: 'custom', message: `${label} không hợp lệ` });
    }

    onBlur();
  };

  return (
    <TextField
      {...rest}
      ref={ref}
      onChange={changeValueHandler}
      helperText={
        helperText || (showFormattedValue ? formattedValue + suffix : '')
      }
      onBlur={onValidate}
    />
  );
});

NumberInput.propTypes = propTypes;
NumberInput.defaultProps = defaultProps;
