import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { Box, Stack } from '@mui/material';
import { ComboBox, SelectFilter } from 'components/common';
import { useDispatch, useSelector } from 'react-redux';
import { crmRoleAction } from 'redux/actions';

const defaultGroupSx = { width: 350, background: 'white' };

const propTypes = {
  value: PropTypes.any,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  /** `sx` của `Loại NVCS`. */
  managerTypeSx: PropTypes.object,
  /** `sx` của `NVCS`. */
  managerSx: PropTypes.object,
  direction: PropTypes.string,
  size: PropTypes.string
};

const defaultProps = {
  disabled: false,
  spacing: {},
  managerTypeSx: {},
  managerSx: {},
  direction: 'row',
  size: 'medium'
};

// define hardcode data
const Manage_Enum = {
  ALL: -1,
  MY: 0,
  NONE: 1,
  OTHER: 2,
  GROUP: 3
};

const Manage_Type = [
  { value: Manage_Enum.ALL, label: 'Tất cả' },
  { value: Manage_Enum.MY, label: 'Tôi phụ trách' },
  { value: Manage_Enum.GROUP, label: 'Nhóm' },
  { value: Manage_Enum.NONE, label: 'Chưa có người phụ trách' },
  { value: Manage_Enum.OTHER, label: 'Khác' }
];

/**
 *
 * @param {object} 'type, ext_user_id'
 * @returns
 */
const CdrRole = ({
  value,
  onChange,
  disabled,
  spacing,
  /** sx của `Loại NVCS`. */
  managerTypeSx,
  /** sx của `NVCS`. */
  managerSx,
  /** sx của `Nhóm`. */
  managerGroupSx,
  direction,
  size
}) => {
  const dispatch = useDispatch();
  const {
    self: { id: user_id, is_operator },
    compactCpanels
  } = useSelector(state => state.user);
  const { crmRoles } = useSelector(x => x.crmRole);

  useEffect(() => {
    // Nếu là Operator trở lên (operator, manager, admin) sẽ cho chọn Option "Tất cả".
    if (is_operator) {
      onChange({ type: Manage_Enum.ALL, ext_user_id: -1 });
    } else {
      if (Number.isNaN(value.ext_user_id)) {
        //Inital data without ext_user_id
        onChange({ type: Manage_Enum.MY, ext_user_id: user_id });
      }
    }
  }, [user_id, is_operator]);

  useEffect(() => {
    dispatch(crmRoleAction.getCrmRoles.request());
  }, []);

  function onChangeType(v) {
    {
      value === Manage_Enum.NONE
        ? onChange({ type: v, ext_user_id: 0 })
        : v == Manage_Enum.ALL
        ? onChange({ type: v, ext_user_id: -1 })
        : v == Manage_Enum.GROUP
        ? onChange({ type: v, ext_group_id: 1 })
        : v == Manage_Enum.OTHER
        ? onChange({ type: v, ext_user_id: user_id })
        : value;
    }
  }

  function onChangeManage(v) {
    if (value == v) return;
    onChange({ ...value, ext_user_id: v });
  }

  function onChangeManageGroup(v) {
    if (value == v) return;
    onChange({ ...value, ext_group_id: v });
  }

  let formatValue = value.ext_user_id;
  if (!Number.isInteger(formatValue) || Number.isNaN(formatValue)) {
    formatValue = null;
  }

  let groupValue = value.ext_group_id;
  if (!Number.isInteger(groupValue) || Number.isNaN(groupValue)) {
    groupValue = null;
  }

  return (
    <Stack direction={direction} spacing={spacing}>
      <SelectFilter
        sx={managerTypeSx}
        dataSource={Manage_Type}
        label="Loại NVCS"
        onChange={onChangeType}
        value={value.type || Manage_Enum.MY}
        disabled={disabled}
        size={size}
      />
      {value.type !== Manage_Enum.GROUP ? (
        <ComboBox
          disabled={disabled || value.type != Manage_Enum.OTHER}
          sx={managerSx}
          labelAttribute="user_name"
          valueAttribute="id"
          options={compactCpanels}
          label="NVCS"
          onChange={onChangeManage}
          value={formatValue}
          error={formatValue === null}
          helperText={formatValue === null && 'Vui lòng chọn nvcs'}
          size={size}
        />
      ) : (
        <ComboBox
          sx={managerGroupSx ? managerGroupSx : defaultGroupSx}
          labelAttribute="name"
          valueAttribute="id"
          renderOption={(props, option) => (
            <Box component="li" {...props}>
              {option['name_display']}
            </Box>
          )}
          options={crmRoles}
          label="Nhóm"
          onChange={onChangeManageGroup}
          value={groupValue}
          error={groupValue === null}
          helperText={groupValue === null && 'Vui lòng chọn Nhóm'}
          size={size}
        />
      )}
    </Stack>
  );
};

CdrRole.propTypes = propTypes;
CdrRole.defaultProps = defaultProps;

export { CdrRole };
