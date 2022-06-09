import { useEffect, useState } from 'react';
import { TextField } from '@mui/material';
import { convertNumberToLetter, formatNumber } from 'utils';

const defaultProps = {
  value: 0,
  onChange: () => 0,
  sx: { width: 300 },
  size: 'small',
  label: 'number',
  disabled: false
};

const SimpleNumberInput = props => {
  const { sx, size, label, value, onChange, disabled } = props;
  const [amount, setAmount] = useState('');
  useEffect(() => {
    handleDisplay(value);
  }, []);

  useEffect(() => {
    handleDisplay(value);
  }, [value]);

  const handleDisplay = value => {
    setAmount(formatNumber(value, 0, false));
  };

  const handleChange = value => {
    let displayAmount = String(value);
    let removeSymbol = displayAmount.replaceAll('.', '');
    // Loại bỏ cá ký tự, chỉ giữ số
    let removeChar = removeSymbol.match(/\d+/g);

    if (removeChar) {
      let numberStr = removeChar.join('');
      if (numberStr !== null) {
        onChange(parseInt(numberStr));
        return;
      }
    }
    onChange(0);
  };

  return (
    <TextField
      value={amount}
      size={size}
      onChange={e => handleChange(e.target.value)}
      label={label}
      sx={sx}
      helperText={convertNumberToLetter(value)}
      disabled={disabled}
    />
  );
};

SimpleNumberInput.defaultProps = defaultProps;
export default SimpleNumberInput;
