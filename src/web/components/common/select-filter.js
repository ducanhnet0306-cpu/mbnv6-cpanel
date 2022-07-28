import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { useCallback } from 'react';

export function SelectFilter({
  onChange,
  value,
  label,
  dataSource,
  attribute,
  sx,
  size = 'medium'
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
      <FormControl sx={sx} size={size} fullWidth>
        <InputLabel>{label}</InputLabel>
        <Select value={value} label={label} onChange={handleChange}>
          {dataSource &&
            dataSource.map(x => (
              <MenuItem key={x[mapField.value]} value={x[mapField.value]}>
                {x[mapField.label]}
              </MenuItem>
            ))}
        </Select>
      </FormControl>
    </>
  );
}
