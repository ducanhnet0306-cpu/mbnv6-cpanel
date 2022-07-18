import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack
} from '@mui/material';
import { DataTable, RenderIsActive } from 'components/common';
import { formatDateTime } from 'utils';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { userAction } from 'redux/actions';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import CheckPhone from 'components/check-phone';
import { BreadCrumb } from 'components/layout/common';

const columns = (onSetDefaultPhone, onDeleteUserPhone) => [
  { Header: '#', accessor: 'index', width: 15 },
  { accessor: 'id', Header: 'ID' },
  { Header: 'Điện thoại', accessor: 'phone', width: 50 },
  {
    Header: 'Mặc định',
    accessor: 'is_default',
    width: 20,
    Cell: RenderIsActive
  },
  {
    Header: 'Xác thực',
    accessor: 'is_verified',
    width: 20,
    Cell: RenderIsActive
  },
  {
    Header: 'Ngày xác thực',
    accessor: 'verified_at',
    width: 100,
    Cell: cell => <>{formatDateTime(cell.row.values.verified_at)}</>
  },
  {
    id: 'commands',
    Header: '',
    Cell: cell => {
      const { id, is_default, phone } = cell.row.values;
      return (
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            onClick={() => {
              onSetDefaultPhone(phone);
            }}
            disabled={is_default}
          >
            Cập nhật làm số chính
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              onDeleteUserPhone(phone);
            }}
            disabled={is_default}
          >
            Xóa
          </Button>
        </Stack>
      );
    }
  }
];

let userId = undefined;

const Phone = () => {
  const dispatch = useDispatch();

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [openAddPhone, setOpenAddPhone] = useState(false);
  const [phoneToDelete, setPhoneToDelete] = useState(null);

  const {
    getUserPhones,
    setDefaultPhone,
    deleteUserPhone,
    addUserPhone,
    id: currentUserId,
    self
  } = useSelector(state => state.user);

  const fetchUserPhones = id => {
    dispatch(userAction.getUserPhones.request({ id }));
  };

  const setDefaultPhoneHandler = phone => {
    dispatch(userAction.setDefaultPhone.request({ phone, id: userId }));
  };

  const deleteUserPhoneHandler = phone => {
    setOpenConfirmation(true);
    setPhoneToDelete(phone);
  };

  const confirmDeletePhoneHandler = () => {
    dispatch(
      userAction.deleteUserPhone.request({ phone: phoneToDelete, id: userId })
    );
    setOpenConfirmation(false);
    setPhoneToDelete(null);
  };

  const cancelDeletePhoneHandler = () => {
    setOpenConfirmation(false);
    setPhoneToDelete(null);
  };

  const addUserPhoneHandler = data => {
    dispatch(userAction.addUserPhone.request({ id: userId, ...data }));
    setOpenAddPhone(false);
  };

  // Fetch phones.
  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });
    if (id) {
      userId = id;
    } else {
      userId = currentUserId;
    }
    fetchUserPhones(userId);
  }, []);

  // Show thông báo lấy sđt.
  useEffect(() => {
    if (getUserPhones.message.content) {
      toast(getUserPhones.message.content, {
        type: getUserPhones.message.type
      });
    }
  }, [getUserPhones.message]);

  // Show thông báo set sđt mặc định + load lại sđt.
  useEffect(() => {
    if (setDefaultPhone.message.content) {
      toast(setDefaultPhone.message.content, {
        type: setDefaultPhone.message.type
      });
      dispatch(userAction.clearUpdateMessagePhone());
      if (setDefaultPhone.message.type === MSG_TYPES.SUCCESS) {
        fetchUserPhones(userId);
      }
    }
  }, [setDefaultPhone.message]);

  // Show thông báo xóa sđt + load lại sđt.
  useEffect(() => {
    if (deleteUserPhone.message.content) {
      toast(deleteUserPhone.message.content, {
        type: deleteUserPhone.message.type
      });
      dispatch(userAction.clearUpdateMessagePhone());
      if (deleteUserPhone.message.type === MSG_TYPES.SUCCESS) {
        fetchUserPhones(userId);
      }
    }
  }, [deleteUserPhone.message]);

  // Show thông báo thêm sđt + load lại sđt.
  useEffect(() => {
    if (addUserPhone.message.content) {
      toast(addUserPhone.message.content, { type: addUserPhone.message.type });
      dispatch(userAction.clearUpdateMessagePhone());
      if (addUserPhone.message.type === MSG_TYPES.SUCCESS) {
        fetchUserPhones(userId);
      }
    }
  }, [addUserPhone.message]);

  return (
    <>
      <BreadCrumb
        options={[
          { uri: '/users', label: 'Tài khoản' },
          { uri: `/users/login-info#${userId}`, label: 'Chi tiết' },
          { label: 'Số điện thoại' }
        ]}
      />
      <br />
      <Dialog open={openConfirmation}>
        <DialogTitle>Xác nhận xóa số {phoneToDelete}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Bạn thật sự muốn xóa số điện thoại này?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={confirmDeletePhoneHandler}>Xác nhận</Button>
          <Button onClick={cancelDeletePhoneHandler}>Hủy</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openAddPhone}>
        <DialogTitle>Thêm số điện thoại</DialogTitle>
        <DialogContent>
          <CheckPhone isRegister onSuccess={addUserPhoneHandler} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddPhone(false)}>Đóng</Button>
        </DialogActions>
      </Dialog>

      <Stack spacing={3} direction="row">
        <Button variant="outlined" onClick={() => setOpenAddPhone(true)}>
          Thêm mới
        </Button>
      </Stack>

      <DataTable
        columns={columns(setDefaultPhoneHandler, deleteUserPhoneHandler)}
        items={getUserPhones.phones}
        loading={getUserPhones.loading}
        stickyHeader
        mode="unlimited"
        page={0}
        hasNext={false}
        onChange={() => void 0}
      />
    </>
  );
};

export default Phone;
