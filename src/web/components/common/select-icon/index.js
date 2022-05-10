import * as MuiIcons from '@mui/icons-material';
import { Autocomplete, InputAdornment, TextField } from '@mui/material';
import { useMemo } from 'react';
import { getMuiIcon } from 'utils';
import { StyledPopper } from './styles';
import { ListboxComponent } from './virtualize-item';

/**
 * Định nghĩa props.
 * - onChange: callback: (value) => void
 */

const defaultProps = {
  size: 'small',
  sx: {},
  label: 'Icon',
  value: null,
  onChange: () => void 0,
  noOptionsText: 'Không tìm thấy'
};

// Tham khảo: https://mui.com/material-ui/react-autocomplete/#virtualization.

const ICONS = Object.keys(MuiIcons).map(iconKey => ({
  label: iconKey,
  icon: getMuiIcon(iconKey)
}));

const SelectIcon = props => {
  const { id, label, sx, size, noOptionsText, onChange, value } = props;

  // Render input của Autocomplete.
  const renderInput = params => {
    const icon = getMuiIcon(params.inputProps.value);
    const InputProps = { ...params.InputProps };
    if (icon) {
      InputProps.startAdornment = (
        <InputAdornment position="start">{icon}</InputAdornment>
      );
    }

    return (
      <TextField
        {...params}
        size={size}
        InputProps={InputProps}
        label={label}
      />
    );
  };

  const getSelectedIndex = useMemo(() => {
    const index = ICONS.findIndex(icon => icon.label === value);
    return index >= 0 ? index : 0;
  }, [value]);

  return (
    <Autocomplete
      id={id}
      sx={sx}
      size={size}
      fullWidth
      disableListWrap
      PopperComponent={StyledPopper}
      ListboxComponent={ListboxComponent}
      ListboxProps={{ selectedIndex: getSelectedIndex }}
      options={ICONS}
      noOptionsText={noOptionsText}
      renderInput={renderInput}
      renderOption={(props, option) => [props, option]}
      onChange={(event, value) => onChange(value?.label)}
      value={value || null}
      isOptionEqualToValue={(option, value) => value && option.label === value}
    />
  );
};

SelectIcon.defaultProps = defaultProps;

export { SelectIcon };
