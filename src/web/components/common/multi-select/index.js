import {
  Chip,
  ListSubheader,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { forwardRef, useMemo, useState } from 'react';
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
  titleKey: PropTypes.string,
  searchable: PropTypes.bool,
  searchPlaceholder: PropTypes.string,
  searchSticky: PropTypes.bool,
  singleLineValue: PropTypes.bool
};

const defaultProps = {
  data: [],
  valueKey: 'id',
  titleKey: 'name',
  searchable: false,
  searchPlaceholder: 'Tìm kiếm...',
  searchSticky: false,
  singleLineValue: false
};

/**
 * `Select` (MUI) có multiple, render `Chip` là component hiển thị.
 * Truyền props của `Select`. Lưu ý data có dạng `[{ id: '', name: '' }]`.
 */
export const MultiSelect = forwardRef((props, ref) => {
  const {
    data,
    valueKey,
    titleKey,
    searchable,
    searchPlaceholder,
    searchSticky,
    singleLineValue,
    MenuProps,
    ...rest
  } = props;
  const [searchText, setSearchText] = useState('');

  const getValue = item => item[valueKey];
  const getTitle = item => item[titleKey];

  const filteredData = useMemo(() => {
    if (!searchable || !searchText.trim()) {
      return data;
    }
    const keyword = searchText.toLowerCase().trim();
    return data.filter(item =>
      String(getTitle(item)).toLowerCase().includes(keyword)
    );
  }, [data, searchable, searchText, titleKey, valueKey]);

  const handleRemoveSelected = valueToRemove => {
    const currentValue = Array.isArray(rest.value) ? rest.value : [];
    const nextValue = currentValue.filter(item => item !== valueToRemove);
    if (rest.onChange) {
      rest.onChange(nextValue);
    }
  };

  const handleOpen = event => {
    setSearchText('');
    rest.onOpen?.(event);
  };

  const handleClose = event => {
    setSearchText('');
    rest.onClose?.(event);
  };

  const mergedMenuProps = searchable
    ? {
        ...MenuProps,
        MenuListProps: {
          ...(MenuProps?.MenuListProps || {}),
          disablePadding: true
        }
      }
    : MenuProps;

  return (
    <Select
      {...rest}
      multiple
      ref={ref}
      onOpen={handleOpen}
      onClose={handleClose}
      MenuProps={mergedMenuProps}
      renderValue={selected => (
        <Stack
          flexWrap={singleLineValue ? 'nowrap' : 'wrap'}
          direction="row"
          gap={0.5}
          sx={singleLineValue ? { overflowX: 'auto', overflowY: 'hidden' } : {}}
        >
          {(selected || []).map(value => {
            const item = data.find(p => p[valueKey] === value);
            if (item)
              return (
                <Chip
                  key={value}
                  label={getTitle(item)}
                  variant="outlined"
                  color="success"
                  onMouseDown={event => event.stopPropagation()}
                  onDelete={() => handleRemoveSelected(value)}
                />
              );
            return null;
          })}
        </Stack>
      )}
    >
      {searchable && (
        <ListSubheader
          sx={{
            position: searchSticky ? 'sticky' : 'static',
            top: searchSticky ? 0 : 'auto',
            zIndex: searchSticky ? 2 : 1,
            backgroundColor: '#fff',
            py: 1,
            px: 1.5,
            lineHeight: 1,
            borderBottom: '1px solid #f1f3f5'
          }}
          onClick={event => event.stopPropagation()}
          onMouseDown={event => event.stopPropagation()}
        >
          <TextField
            autoFocus
            fullWidth
            size="small"
            placeholder={searchPlaceholder}
            value={searchText}
            onChange={event => setSearchText(event.target.value || '')}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 999
              }
            }}
            onClick={event => event.stopPropagation()}
            onKeyDown={event => event.stopPropagation()}
          />
        </ListSubheader>
      )}

      {filteredData.map(item => (
        <MenuItem key={getValue(item)} value={getValue(item)}>
          {getTitle(item)}
        </MenuItem>
      ))}

      {searchable && filteredData.length === 0 && (
        <MenuItem disabled>Không tìm thấy dữ liệu</MenuItem>
      )}
    </Select>
  );
});

MultiSelect.propTypes = propTypes;
MultiSelect.defaultProps = defaultProps;
