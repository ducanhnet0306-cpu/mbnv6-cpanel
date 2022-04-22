import { forwardRef, useMemo, useState } from 'react';
import { v4 as uuid } from 'uuid';
import {
  Chip,
  IconButton,
  InputAdornment,
  Stack,
  TextField
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import { NumberInput } from '../number-input';
import PropTypes from 'prop-types';
import { formatNumber } from 'utils';

const enterKeyCode = 13;

const propTypes = {
  /** Cờ xác định input-type là number hay text. */
  isNumber: PropTypes.bool,
  /** Giá trị của input phải là mảng. */
  value: PropTypes.array,
  /** Callback khi onchange. */
  onChange: PropTypes.func,
  /** Cho phép chọn số 0. */
  allowZero: PropTypes.bool
};

const defaultProps = {
  isNumber: false,
  value: [],
  onChange: () => void 0,
  allowZero: false
};

/**
 * Wrapper của `TextField` cho phép nhập number hoặc text.
 * Truyền props tương tự `TextField` hoặc `NumberInput` (custom component).
 */
export const MultiInput = forwardRef((props, ref) => {
  /* 
    Danh sách các props không truyền vào component con. 
    rest sẽ là các props truyền vào component con.
    component con ở đây là NumberInput hoặc TextField tùy isNumber.
   */
  const { isNumber, value, onChange, allowZero, ...rest } = props;
  const { precision, isCurrency } = rest;

  const [DisplayInput] = useState(isNumber ? NumberInput : TextField);

  const [currentValue, setCurrentValue] = useState('');

  const onKeyDown = e => {
    if (e.keyCode === enterKeyCode) {
      e.preventDefault();
      onAccept();
    }
  };

  const onAccept = () => {
    if (validateValue()) {
      const acceptedValue = isNumber ? +currentValue : currentValue;
      onChange([...value, acceptedValue]);
      setCurrentValue('');
    }
  };

  /**
   * Nếu giá trị không hợp lệ thì không được phép chọn (Enter, click Icon).
   */
  const validateValue = () => {
    if (
      currentValue !== '' &&
      currentValue !== null &&
      currentValue !== undefined
    ) {
      if (isNumber && !allowZero) {
        return +currentValue !== 0;
      }
      return true;
    }
    return false;
  };

  const onDelete = index => {
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(newValue);
  };

  const onInputChange = e => {
    setCurrentValue(e.target.value);
  };

  return (
    <Stack spacing={1}>
      <DisplayInput
        {...rest}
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

      <Stack
        gap={0.5}
        direction="row"
        sx={{ flexWrap: 'wrap', width: props.sx?.width || 'auto' }}
      >
        {value.map((num, index) => (
          <Chip
            key={uuid()}
            label={isNumber ? formatNumber(num, precision, isCurrency) : num}
            variant="outlined"
            color="success"
            onDelete={() => onDelete(index)}
          />
        ))}
      </Stack>
    </Stack>
  );
});

MultiInput.propTypes = propTypes;
MultiInput.defaultProps = defaultProps;
