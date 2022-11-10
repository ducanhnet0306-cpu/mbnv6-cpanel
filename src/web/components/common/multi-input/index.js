import { forwardRef, useState } from 'react';
import { v4 as uuid } from 'uuid';
import {
  Chip,
  IconButton,
  InputAdornment,
  Stack,
  TextField
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import PropTypes from 'prop-types';

const enterKeyCode = 13;

const propTypes = {
  /** Giá trị của input phải là mảng. */
  value: PropTypes.array,
  /** Callback khi onchange. */
  onChange: PropTypes.func
};

const defaultProps = {
  value: [],
  onChange: () => void 0
};

/**
 * Wrapper của `TextField` chỉ cho phép nhập multi text.
 * Truyền props tương tự `TextField`.
 */
export const MultiInput = forwardRef((props, ref) => {
  /* 
    Danh sách các props không truyền vào component con, 
    rest sẽ là các props truyền vào component con.
   */
  const { value, onChange, ...rest } = props;

  const [currentValue, setCurrentValue] = useState('');

  const onKeyDown = e => {
    if (e.keyCode === enterKeyCode) {
      e.preventDefault();
      onAccept();
    }
  };

  const onAccept = () => {
    if (validateValue()) {
      onChange([...value, currentValue]);
      setCurrentValue('');
    }
  };

  /**
   * Nếu giá trị không hợp lệ thì không được phép chọn (Enter, click Icon).
   */
  const validateValue = () =>
    currentValue !== '' && currentValue !== null && currentValue !== undefined;

  const onDelete = index => {
    const newValue = [...value];
    newValue.splice(index, 1);
    onChange(newValue);
  };

  const onInputChange = e => {
    setCurrentValue(e.target.value);
  };

  return (
    <Stack spacing={1} sx={rest.sx}>
      <TextField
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
        {value.map((val, index) => (
          <Chip
            key={uuid()}
            label={val}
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
