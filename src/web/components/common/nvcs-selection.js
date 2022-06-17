import { SelectFilter } from 'components/common';
import ComboBox from 'components/common/combobox';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';

// define hardcode data
const Manage_Enum = {
  ALL: -1,
  MY: 0,
  NONE: 1,
  OTHER: 2
};

const Manage_Type = [
  { value: Manage_Enum.ALL, label: 'Tất cả' },
  { value: Manage_Enum.MY, label: 'Tôi phụ trách' },
  { value: Manage_Enum.NONE, label: 'Chưa có người phụ trách' },
  { value: Manage_Enum.OTHER, label: 'Khác' }
];

/**
 *
 * @param {object} 'type, manage_id'
 * @returns
 */
export function NVCSSelection({
  value,
  onChange,
  disabled = false,
  size = 'medium'
}) {
  const {
    self: { id: user_id },
    compactCpanels
  } = useSelector(state => state.user);

  useEffect(() => {
    if (Number.isNaN(value.manage_id)) {
      //Inital data without manage_id
      onChange({ type: Manage_Enum.MY, manage_id: user_id });
    }
  }, [user_id]);

  function onChangeType(v) {
    if (value == v) return;
    if (v == Manage_Enum.NONE) {
      onChange({ type: v, manage_id: 0 });
    } else if (v == Manage_Enum.ALL) {
      onChange({ type: v, manage_id: -1 });
    } else {
      onChange({ type: v, manage_id: user_id });
    }
  }

  function onChangeManage(v) {
    if (value == v) return;
    onChange({ ...value, manage_id: v });
  }

  let formatValue = value.manage_id;
  if (!Number.isInteger(formatValue) || Number.isNaN(formatValue)) {
    formatValue = null;
  }

  return (
    <>
      <SelectFilter
        sx={{ flexBasis: '0' }}
        dataSource={Manage_Type}
        label="Loại NVCS"
        onChange={onChangeType}
        value={value.type || Manage_Enum.MY}
        disabled={disabled}
        size={size}
      />
      <ComboBox
        disabled={disabled || value.type != Manage_Enum.OTHER}
        sx={{ flex: '1', m: 1 }}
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
    </>
  );
}
