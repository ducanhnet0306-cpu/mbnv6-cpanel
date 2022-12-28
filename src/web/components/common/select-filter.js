import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select
} from '@mui/material';
import { useCallback } from 'react';

export function SelectFilter({
  onChange,
  value,
  label,
  dataSource,
  attribute,
  sx,
  error,
  errorMessage,
  disabled,
  size = 'small',
  MenuProps
}) {
  let mapField = {};
  if (attribute) {
    mapField = { ...attribute };
  } else {
    mapField.value = 'value';
    mapField.label = 'label';
  }

  const handleChange = useCallback(
    event => {
      if (onChange) {
        onChange(event.target.value);
      }
    },
    [onChange]
  );

  return (
    <>
      <FormControl sx={sx} size={size} fullWidth disabled={disabled}>
        <InputLabel>{label}</InputLabel>
        <Select
          value={value}
          label={label}
          onChange={handleChange}
          error={error}
          MenuProps={MenuProps}
        >
          {dataSource &&
            dataSource.map(x => (
              <MenuItem key={x[mapField.value]} value={x[mapField.value]}>
                {x[mapField.label]}
              </MenuItem>
            ))}
        </Select>
        {error && <FormHelperText error>{errorMessage}</FormHelperText>}
      </FormControl>
    </>
  );
}
