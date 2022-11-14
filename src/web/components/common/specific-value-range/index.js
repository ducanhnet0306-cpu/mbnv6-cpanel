import { forwardRef, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { Chip, IconButton, InputAdornment, Stack } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { NumberInput } from '../number-input';
import PropTypes from 'prop-types';
import { formatCurrency, formatNumber, formatOnlyNumber } from 'utils';

const enterKeyCode = 13;

const propTypes = {
  /** Mảng số, dựa vào mảng này mà hiển thị label cho đúng. */
  numberRange: PropTypes.array,
  /** Giá trị của input phải là mảng. */
  value: PropTypes.array,
  /** Callback khi onchange. */
  onChange: PropTypes.func,
  /** Cho phép chọn số 0. */
  allowZero: PropTypes.bool,
  /** Giá trị `được giảm` là % hay currency? */
  isPercentage: PropTypes.bool
};

const defaultProps = {
  value: [],
  onChange: () => void 0,
  allowZero: false
};

/**
 * Wrapper của `NumberInput` chỉ cho phép nhập multi number cho kiểu tiền tệ,
 * (nếu sau này cho phép chọn Currency hoặc Number thì cần chỉnh lại)
 * label hiển thị theo các giá trị trong khoảng `numberRange` cho trước.
 * Truyền props tương tự `NumberInput` (custom component).
 */
export const SpecificValueRange = forwardRef((props, ref) => {
  /* 
    Danh sách các props không truyền vào component con,
    `rest` sẽ là các props truyền vào component con.
   */
  const { value, onChange, allowZero, numberRange, isPercentage, ...rest } =
    props;
  const { precision } = rest;

  const [currentValue, setCurrentValue] = useState('');

  const onKeyDown = e => {
    if (e.keyCode === enterKeyCode) {
      e.preventDefault();
      onAccept();
    }
  };

  const onAccept = () => {
    if (validateValue()) {
      const newValues = [...value, +currentValue].sort((a, b) => a - b);
      onChange(newValues);
      setCurrentValue('');
    }
  };

  /**
   * Nếu giá trị không hợp lệ thì không được phép chọn (Enter, click Icon).
   */
  const validateValue = () => {
    // Khởi tạo giá trị true để hàm some luôn trả về true nếu
    // k có hàm check validate nào được chạy.
    const validResults = [true];

    if (
      currentValue !== '' &&
      currentValue !== null &&
      currentValue !== undefined
    ) {
      validResults.push(validateRange(currentValue));

      validResults.push(validatePercentage(currentValue));

      return validResults.some(v => !v) === false;
    }

    return false;
  };

  const validateRange = number => {
    return !allowZero ? +number !== 0 : true;
  };

  const validatePercentage = number => {
    return isPercentage ? number > 0 && number <= 100 : true;
  };

  const onDelete = index => {
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(newValue);
  };

  const onInputChange = e => {
    setCurrentValue(e.target.value);
  };

  const displayValue = (from, to, num) => {
    const displayFrom = formatCurrency(from, precision);

    let displayNum = '';
    if (isPercentage) {
      displayNum = formatOnlyNumber(num, precision) + '%';
    } else {
      displayNum = formatCurrency(num, precision);
    }

    if (to === null || to === undefined) {
      return `Lớn hơn ${displayFrom} được giảm ${displayNum}`;
    }

    const displayTo = formatCurrency(to, precision);
    return `Từ ${displayFrom} đến ${displayTo} được giảm ${displayNum}`;
  };

  const displayLabel = () => {
    const valueLength = value.length;
    const numberRangeLength = numberRange.length;

    if (valueLength >= numberRangeLength) {
      return '';
    }

    const from = numberRange[valueLength];
    const to = numberRange[valueLength + 1];
    const displayFrom = formatCurrency(from, precision);
    if (to === undefined) {
      return `Lớn hơn ${displayFrom}`;
    }

    const displayTo = formatCurrency(to, precision);
    return `Từ ${displayFrom} đến ${displayTo}`;
  };

  return (
    <Stack spacing={1}>
      <NumberInput
        {...rest}
        isCurrency
        label={displayLabel()}
        disabled={value.length >= numberRange.length}
        onKeyDown={onKeyDown}
        ref={ref}
        onChange={onInputChange}
        value={currentValue}
        InputProps={{
          endAdornment: (
            <>
              {validateValue() && (
                <InputAdornment position="end">
                  <IconButton onClick={onAccept} edge="end">
                    <CheckIcon color="success" />
                  </IconButton>
                </InputAdornment>
              )}
            </>
          )
        }}
      />

      <Stack gap={0.5}>
        {value.map((num, index) => (
          <Chip
            sx={{ width: 'fit-content' }}
            key={uuid()}
            label={displayValue(
              numberRange[index],
              numberRange[index + 1],
              num
            )}
            variant="outlined"
            color="success"
            onDelete={() => onDelete(index)}
          />
        ))}
      </Stack>
    </Stack>
  );
});

SpecificValueRange.propTypes = propTypes;
SpecificValueRange.defaultProps = defaultProps;
