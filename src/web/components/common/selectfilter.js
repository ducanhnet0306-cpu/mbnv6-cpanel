import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack
} from '@mui/material';
import { useCallback } from 'react';

export function SelectFilter({
  onChange,
  value,
  label,
  dataSource,
  attribute,
  size = 'medium',
  ...theRestProps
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
    <Stack flex="1" flexBasis="20%" {...theRestProps}>
      <FormControl sx={{ m: 1 }} size={size}>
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
    </Stack>
  );
}
