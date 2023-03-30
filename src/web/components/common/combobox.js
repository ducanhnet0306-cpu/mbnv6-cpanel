import { Autocomplete, TextField } from '@mui/material';
import React, { forwardRef, useCallback, useEffect } from 'react';

const ComboBox = forwardRef(function (props, ref) {
  const {
    options = [],
    label = '',
    size,
    value,
    labelAttribute = 'label',
    valueAttribute = 'value',
    noOptionsText = 'Không tìm thấy',
    onChange,
    onRawChange,
    error,
    helperText,
    inputProps = {},
    getOptionLabel,
    renderOption,
    ...theRestProps
  } = props;

  // State
  const [_value, setValue] = React.useState(null);
  const [inputValue, setInputValue] = React.useState('');

  // Effect
  useEffect(() => {
    if (value !== undefined && Array.isArray(options)) {
      let item = options.find(x => x[valueAttribute] === value);
      if (item === undefined) {
        item = null;
      }
      setValue(item);
    }
  }, [value, options]);

  // Function
  const _onChange = useCallback(
    (e, newValue) => {
      if (onRawChange) {
        onRawChange(newValue);
      }
      if (onChange) {
        if (newValue !== null) {
          newValue = newValue[valueAttribute];
        }
        onChange(newValue);
      }
    },
    [onChange, onRawChange]
  );

  const _onInputChange = useCallback((e, newInputValue) => {
    setInputValue(newInputValue);
  }, []);

  const _isOptionEqualToValue = useCallback((op, val) => {
    if (val !== null) {
      val = val[valueAttribute];
    }
    return op[valueAttribute] === val;
  }, []);

  return (
    <Autocomplete
      {...theRestProps}
      ref={ref}
      value={_value}
      onChange={_onChange}
      inputValue={inputValue}
      onInputChange={_onInputChange}
      options={options}
      noOptionsText={noOptionsText}
      isOptionEqualToValue={_isOptionEqualToValue}
      getOptionLabel={option =>
        getOptionLabel ? getOptionLabel(option) : option[labelAttribute]
      }
      renderOption={renderOption}
      renderInput={params => (
        <TextField
          {...params}
          {...inputProps}
          size={size}
          label={label}
          error={error}
          helperText={helperText}
        />
      )}
    />
  );
});

export default ComboBox;
export { ComboBox };

// value is empty/clear => value = null

// export function ComboBox_TEST() {
//   const top100Films = [
//     { label: 'The Shawshank Redemption', year: 1994 },
//     { label: 'The Godfather', year: 1972 },
//     { label: 'The Godfather: Part II', year: 1974 }
//   ];
//   const [value, setValue] = useState();

//   const params = {
//     options: top100Films,
//     label: 'Test',
//     size: 'small',
//     value: value,
//     labelAttribute: 'label',
//     valueAttribute: 'year',
//     noOptionsText: 'Không tìm thấy',
//     onChange: setValue,
//     onRawChange: () => {},
//     inputProps: { sx: { border: '10px solid green' } },
//     sx: { background: 'red' },
//     error: {true},
//     helperText: "testtest"
//   };

//   return (
//     <div>
//       <p>value: {JSON.stringify(value)}</p>
//       <button onClick={() => setValue(top100Films[0].year)}>Click First</button>
//       <ComboBox {...params} />
//     </div>
//   );
// }
