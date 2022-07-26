import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField
} from '@mui/material';
import { CollapseList, CollapseListItem, DataDisplay } from 'components/common';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { userAction } from 'redux/actions';
import { formatDateTime, formatNumber } from 'utils';

const UserTypeList = ({ user, open, onClose, onSelect }) => {
  const dispatch = useDispatch();

  const {
    userType: { userTypes },
    getUserAccount: { userAccount }
  } = useSelector(state => state.user);

  const [currentType, setCurrentType] = useState(null);
  const [displayUserTypes, setDisplayUserTypes] = useState([]);

  const [toUserTypeIdError, setToUserTypeIdError] = useState('');
  const [toUserTypeId, setToUserTypeId] = useState(0);

  // Lấy thông tin số dư tài khoản.
  useEffect(() => {
    if (user && user.id > 0) {
      setToUserTypeId(0);
      dispatch(userAction.getUserAccount.request({ user_id: user.id }));
    }
  }, [user]);

  // Lấy giá trị gói thành viên hiện tại.
  useEffect(() => {
    if (user && userTypes.length > 0) {
      const currentType = userTypes.find(t => t.id === user.user_type_id);
      setCurrentType(currentType);
    }
  }, [userTypes, user]);

  // Filter danh sách gói thành viên.
  useEffect(() => {
    if (currentType && userTypes.length > 0) {
      const basicPlan = userTypes.length > 0 ? userTypes[0] : undefined;
      const copperPlan = userTypes.length > 1 ? userTypes[1] : undefined;
      const silverPlan = userTypes.length > 2 ? userTypes[2] : undefined;
      const goldPlan = userTypes.length > 3 ? userTypes[3] : undefined;

      let types = [basicPlan, copperPlan, silverPlan, goldPlan];
      types = types.filter(t => t.id !== currentType.id);
      setDisplayUserTypes(types);
    }
  }, [userTypes, currentType]);

  const onConfirmChangeType = () => {
    if (toUserTypeId > 0) {
      setToUserTypeIdError('');
      if (onSelect) {
        onSelect(toUserTypeId);
      }
    } else {
      setToUserTypeIdError('Thiếu thông tin Gói cần đổi');
    }
  };

  return (
    <Dialog open={open} fullWidth onClose={onClose}>
      <DialogTitle>Thay đổi gói thành viên</DialogTitle>
      <DialogContent dividers>
        <Stack gap={2}>
          <CollapseList title="Thông tin tài khoản">
            <CollapseListItem>
              <DataDisplay label="Số điện thoại" content={user?.phone} />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay label="Tên" content={user?.full_name} />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay
                label="Thời hạn tài khoản"
                content={userAccount?.account_expired_display}
              />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay
                label="Thời hạn dịch vụ"
                content={userAccount?.service_expired_display}
              />
            </CollapseListItem>
          </CollapseList>

          <CollapseList title="Gói hiện tại">
            <CollapseListItem>
              <DataDisplay label="Thành viên" content={currentType?.name} />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay
                label="Tài khoản chính"
                content={formatNumber(userAccount.account_amount || 0)}
              />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay
                label="Khuyến mãi"
                content={formatNumber(userAccount.account_bonus || 0)}
              />
            </CollapseListItem>
          </CollapseList>

          <TextField
            select
            label="Gói cần đổi"
            size="small"
            value={toUserTypeId}
            onChange={e => setToUserTypeId(e.target.value)}
            error={!!toUserTypeIdError}
            helperText={toUserTypeIdError}
          >
            {displayUserTypes.map(item => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onConfirmChangeType}>Xác nhận đổi</Button>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};

export { UserTypeList };
