import {
  Box,
  Chip,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select
} from '@mui/material';
import { useCallback, useMemo } from 'react';
import Asterisk from './asterisk';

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
  MenuProps,
  multiple = false,
  required = false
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

  const multipleDisplay = useMemo(() => {
    if (multiple) {
      const values = dataSource.filter(i => value.includes(i[mapField.value]));
      return values.map(v => ({
        id: v[mapField.value],
        name: v[mapField.label]
      }));
    }
    return [];
  }, [multiple, value, dataSource]);

  const renderValue = multiple
    ? () => (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {multipleDisplay.map(value => (
            <Chip key={value.id} label={value.name} />
          ))}
        </Box>
      )
    : null;

  const renderedLabel = (
    <>
      {label}
      {required && <Asterisk />}
    </>
  );

  return (
    <>
      <FormControl sx={sx} size={size} fullWidth disabled={disabled}>
        <InputLabel>{renderedLabel}</InputLabel>
        <Select
          value={value}
          label={renderedLabel}
          onChange={handleChange}
          error={error}
          MenuProps={MenuProps}
          multiple={multiple}
          renderValue={renderValue}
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
