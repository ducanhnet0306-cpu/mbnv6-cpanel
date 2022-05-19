import { Chip, MenuItem, Select, Stack } from '@mui/material';
import { forwardRef } from 'react';
import PropTypes from 'prop-types';

const propTypes = {
  /** Mảng của { id: '', name: '' }. */
  data: PropTypes.array,
  /** Key của value (dùng để biết giá trị nào được chọn).
   * @default 'id' */
  valueKey: PropTypes.string,
  /** Key của title (Dùng để biết giá trị nào hiển thị trong options
   * cũng như `TextField`).
   * @default 'name' */
  titleKey: PropTypes.string
};

const defaultProps = {
  data: [],
  valueKey: 'id',
  titleKey: 'name'
};

/**
 * `Select` (MUI) có multiple, render `Chip` là component hiển thị.
 * Truyền props của `Select`. Lưu ý data có dạng `[{ id: '', name: '' }]`.
 */
export const MultiSelect = forwardRef((props, ref) => {
  const { data, valueKey, titleKey, ...rest } = props;

  const getValue = item => item[valueKey];
  const getTitle = item => item[titleKey];

  return (
    <Select
      {...rest}
      multiple
      ref={ref}
      renderValue={selected => (
        <Stack flexWrap="wrap" direction="row" gap={0.5}>
          {selected.map(value => {
            const item = data.find(p => p[valueKey] === value);
            if (item)
              return (
                <Chip
                  key={value}
                  label={getTitle(item)}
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
        <MenuItem key={item.id} value={getValue(item)}>
          {getTitle(item)}
        </MenuItem>
      ))}
    </Select>
  );
});

MultiSelect.propTypes = propTypes;
MultiSelect.defaultProps = defaultProps;
