import { IconButton, InputAdornment, Stack, TextField } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';

import { BreadCrumb, MainContent, Page } from 'components/layout/common';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { userAction } from 'redux/actions';
import CheckPhone from 'components/check-phone';

const BC_data = [{ uri: '/users', label: 'Tài khoản' }, { label: 'Thêm mới' }];
const NewUserInfo = ({ user }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Stack spacing={2}>
      <TextField
        disabled
        sx={{ width: 350, backgroundColor: 'white' }}
        label="Số điện thoại"
        defaultValue={user.phone}
      />

      <TextField
        disabled
        sx={{ width: 350, backgroundColor: 'white' }}
        label="Mật khẩu"
        type={showPassword ? 'text' : 'password'}
        defaultValue={user.password}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setShowPassword(!showPassword)}
                edge="end"
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          )
        }}
      />

      <TextField
        disabled
        sx={{ width: 350, backgroundColor: 'white' }}
        id="manage_user_name"
        label="Nhân viên chăm sóc"
        defaultValue={user.manage_user_name}
      />
    </Stack>
  );
};

const AccountCreation = ({}) => {
  const { createUser } = useSelector(state => state.user);
  const [isAfterCreate, setIsAfterCreate] = useState(false);

  const dispatch = useDispatch();
  useEffect(() => {
    setIsAfterCreate(false);
  }, []);

  const createAccountHandler = data => {
    dispatch(userAction.createUser.request(data));
    setIsAfterCreate(true);
  };

  return (
    <MainContent>
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <div style={{ paddingTop: 15 }}>
          {createUser.user !== undefined && isAfterCreate ? (
            <NewUserInfo user={createUser.user} />
          ) : (
            <CheckPhone isRegister onSuccess={createAccountHandler} />
          )}
        </div>
      </Page>
    </MainContent>
  );
};

export default AccountCreation;
