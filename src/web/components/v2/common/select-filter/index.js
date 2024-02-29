import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select
} from '@mui/material';
import { useCallback } from 'react';
import { CssSelect } from './style';

export function V2SelectFilter({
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
        <CssSelect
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
        </CssSelect>
        {error && <FormHelperText error>{errorMessage}</FormHelperText>}
      </FormControl>
    </>
  );
}
