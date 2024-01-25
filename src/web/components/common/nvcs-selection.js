import { Box, Stack } from '@mui/material';
import { SelectFilter } from 'components/common';
import ComboBox from 'components/common/combobox';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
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
  size: PropTypes.string,
  /*   Option chọn NVCS không có nhóm */
  nonGroups: PropTypes.bool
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
 * @param {object} 'type, manage_id'
 * @returns
 */
const NVCSSelection = ({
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
  size,
  /*   Option chọn NVCS không có nhóm */
  nonGroups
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
      onChange({ type: Manage_Enum.ALL, manage_id: -1 });
    } else {
      if (Number.isNaN(value.manage_id)) {
        //Inital data without manage_id
        onChange({ type: Manage_Enum.MY, manage_id: user_id });
      }
    }
  }, [user_id, is_operator]);

  useEffect(() => {
    Number.isNaN(value.manage_id) && !is_operator
      ? ((value.type = Manage_Enum.MY), (value.manage_id = user_id))
      : { ...value };
  }, []);

  useEffect(() => {
    dispatch(crmRoleAction.getCrmRoles.request());
  }, []);

  function onChangeType(v) {
    if (value == v) return;
    if (v == Manage_Enum.NONE) {
      onChange({ type: v, manage_id: 0 });
    } else if (v == Manage_Enum.ALL) {
      onChange({ type: v, manage_id: -1 });
    } else if (v == Manage_Enum.GROUP) {
      onChange({ type: v, manage_group_id: 1 });
    } else {
      onChange({ type: v, manage_id: user_id });
    }
  }

  function onChangeManage(v) {
    if (value == v) return;
    onChange({ ...value, manage_id: v });
  }

  function onChangeManageGroup(v) {
    if (value == v) return;
    onChange({ ...value, manage_group_id: v });
  }

  let formatValue = value.manage_id;
  if (!Number.isInteger(formatValue) || Number.isNaN(formatValue)) {
    formatValue = null;
  }

  let groupValue = value.manage_group_id;
  if (!Number.isInteger(groupValue) || Number.isNaN(groupValue)) {
    groupValue = null;
  }

  const Manage_Type_NonGRoup = Manage_Type.filter(
    i => i.value !== Manage_Enum.GROUP
  );

  return (
    <Stack direction={direction} spacing={spacing}>
      <SelectFilter
        sx={managerTypeSx}
        dataSource={!nonGroups ? Manage_Type : Manage_Type_NonGRoup}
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

NVCSSelection.propTypes = propTypes;
NVCSSelection.defaultProps = defaultProps;

export { NVCSSelection };
