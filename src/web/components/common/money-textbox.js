import { useEffect, useState } from 'react';
import { Autocomplete, Stack, TextField } from '@mui/material';
import { convertNumberToLetter, formatNumber } from 'utils';

const defaultProps = {
  value: 0,
  onChange: () => 0,
  sx: { width: 300 },
  size: 'small',
  label: 'number',
  disabled: false,
  numberOfOptions: 3,
  error: false,
  errorMessage: ''
};

const MoneyTextBox = props => {
  const {
    sx,
    size,
    label,
    value,
    onChange,
    disabled,
    numberOfOptions,
    error,
    errorMessage
  } = props;
  const [amount, setAmount] = useState('');
  const [amountOption, setAmountOption] = useState([]);
  useEffect(() => {
    handleDisplay(value);
    handleOption(value);
  }, []);

  useEffect(() => {
    handleDisplay(value);
    handleOption(value);
  }, [value]);

  const handleOption = value => {
    if (value <= 0) {
      setAmountOption([]);
      return;
    }
    let optionList = [];
    for (let i = 1; i <= numberOfOptions; i++) {
      let option = value * 100 * 10 ** i;
      if (option.toString().length <= 8) {
        optionList.push(formatNumber(option, 0, false));
      }
    }
    setAmountOption(optionList);
  };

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
    <>
      {
        <Autocomplete
          options={amountOption}
          disabledItemsFocusable={true}
          value={amount}
          disabled={disabled}
          onSelect={event => handleChange(event.target.value)}
          filterOptions={() => [...amountOption]}
          isOptionEqualToValue={(option, value) => option.value === value.value}
          renderInput={params => (
            <Stack>
              <TextField
                {...params}
                inputProps={{ ...params.inputProps, maxLength: 13 }}
                error={error}
                onChange={event => {
                  handleChange(event.target.value);
                }}
                size={size}
                label={label}
                sx={sx}
                helperText={error ? errorMessage : convertNumberToLetter(value)}
              />
            </Stack>
          )}
        />
      }
    </>
  );
};

MoneyTextBox.defaultProps = defaultProps;
export default MoneyTextBox;
export { MoneyTextBox };
