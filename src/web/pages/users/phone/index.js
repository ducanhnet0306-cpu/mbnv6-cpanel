import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack
} from '@mui/material';
import {
  CustomButton,
  DataTable,
  RenderIsActive,
  SimpleTable
} from 'components/common';
import { formatDateTime } from 'utils';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { userAction } from 'redux/actions';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import CheckPhone from 'components/check-phone';
import { BreadCrumb } from 'components/layout/common';

let userId = undefined;

const Phone = () => {
  const dispatch = useDispatch();

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [openAddPhone, setOpenAddPhone] = useState(false);
  const [phoneToDelete, setPhoneToDelete] = useState(null);
  const [disabled, setDisabled] = useState(false);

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

  useEffect(() => {
    if (self.is_operator) {
      setDisabled(true);
    } else {
      setDisabled(false);
    }
  }, []);

  const columns = (onSetDefaultPhone, onDeleteUserPhone) => [
    { label: '#', id: 'index', minWidth: 15 },
    { id: 'id', label: 'ID' },
    { label: 'Điện thoại', id: 'phone', minWidth: 50 },
    {
      label: 'Mặc định',
      id: 'is_default',
      minWidth: 20,
      type: 'checkbox'
    },
    {
      label: 'Xác thực',
      id: 'is_verified',
      minWidth: 20,
      type: 'checkbox'
    },
    {
      label: 'Ngày xác thực',
      id: 'verified_at',
      minWidth: 100,
      render: item => <>{formatDateTime(item.verified_at)}</>
    },
    {
      id: 'commands',
      label: 'Thao tác',
      align: 'right',
      render: item => {
        const { id, is_default, phone } = item;
        return (
          <Stack direction="row" spacing={2} justifyContent="flex-end">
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
              disabled={disabled || is_default}
            >
              Xóa
            </Button>
          </Stack>
        );
      }
    }
  ];

  return (
    <>
      <BreadCrumb
        options={[
          { uri: '/users', label: 'Tài khoản' },
          { uri: `/users/login-info#${userId}`, label: 'Chi tiết' },
          { label: 'Số điện thoại' }
        ]}
      />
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

      <CustomButton
        content="Thêm mới"
        theme="buttonCreateSm"
        variant="outlined"
        onClick={() => setOpenAddPhone(true)}
        sx={{ mt: 1, mb: 1 }}
        disabled={disabled}
      />

      <SimpleTable
        columns={columns(setDefaultPhoneHandler, deleteUserPhoneHandler)}
        rows={getUserPhones.phones}
        loading={getUserPhones.loading}
        onChange={() => void 0}
      />
    </>
  );
};

export default Phone;
