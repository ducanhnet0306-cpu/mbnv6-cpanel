import { Chip, MenuItem, Select, Stack } from '@mui/material';
import { forwardRef } from 'react';
import PropTypes from 'prop-types';

const propTypes = {
  /** Mảng của { id: '', name: '' }. */
  data: PropTypes.array
};

const defaultProps = {
  data: []
};

/**
 * `Select` (MUI) có multiple, render `Chip` là component hiển thị.
 * Truyền props của `Select`. Lưu ý data có dạng `[{ id: '', name: '' }]`.
 */
export const MultiSelect = forwardRef((props, ref) => {
  const { data, ...rest } = props;

  return (
    <Select
      {...rest}
      multiple
      ref={ref}
      renderValue={selected => (
        <Stack flexWrap="wrap" direction="row" gap={0.5}>
          {selected.map(value => {
            const item = data.find(p => p.id === value);
            if (item)
              return (
                <Chip
                  key={value}
                  label={item.name}
                  variant="outlined"
                  color="success"
                />
              );
            return null;
          })}
        </Stack>
      )}
    >
      {data.map(item => (
        <MenuItem key={item.id} value={item.id}>
          {item.name}
        </MenuItem>
      ))}
    </Select>
  );
});

MultiSelect.propTypes = propTypes;
MultiSelect.defaultProps = defaultProps;
