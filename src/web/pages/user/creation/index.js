import {
  Button,
  IconButton,
  InputAdornment,
  Stack,
  TextField
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { useEffect, useState } from 'react';
import { MainContent, VerifyOtp } from 'components/common';
import { userAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';

const defaultSx = { width: 350 };

const isPhoneValid = (phone = '') => {
  return /^0\d{9}$/.test(phone);
};

const NewUserInfo = ({ user }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Stack spacing={2}>
      <TextField
        disabled
        sx={defaultSx}
        label="Số điện thoại"
        defaultValue={user.phone}
      />

      <TextField
        disabled
        sx={defaultSx}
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
        sx={defaultSx}
        id="manage_user_name"
        label="Nhân viên chăm sóc"
        defaultValue={user.manage_user_name}
      />
    </Stack>
  );
};

const AccountCreation = ({}) => {
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState(undefined);
  const [openVerifyOtp, setOpenVerifyOtp] = useState(false);

  const { checkPhone, createUser } = useSelector(state => state.user);

  useEffect(() => {
    if (checkPhone.error !== undefined) {
      setPhoneError(checkPhone.error.message);
    }
  }, [checkPhone.error]);

  useEffect(() => {
    if (checkPhone.response && checkPhone.response.code === 'success') {
      setOpenVerifyOtp(true);
    }
  }, [checkPhone.response]);

  const dispatch = useDispatch();

  const changePhoneHandler = e => {
    setPhoneError(undefined);
    setPhone(e.target.value);
  };

  const checkPhoneHandler = () => {
    if (isPhoneValid(phone)) {
      setPhoneError(undefined);
      dispatch(userAction.checkPhone.request({ phone }));
    } else {
      setPhoneError('Số điện thoại phải đủ 10 số và bắt đầu bằng số 0');
    }
  };

  const closeVerifyOtpHandler = data => {
    setOpenVerifyOtp(false);
    // Nếu có mã xác thực otp thì ms request create user.
    if (data && data.otpVerify) {
      dispatch(
        userAction.createUser.request({
          phone,
          otp: data.otp,
          otp_verify: data.otpVerify
        })
      );
    }
  };

  return (
    <MainContent>
      <VerifyOtp
        open={openVerifyOtp}
        phone={phone}
        captcha="123" // TODO: Sau này áp dụng reCaptcha vào phải handle dữ liệu này.
        isRegister={true}
        sendOtpWhenOpen={true}
        closeHandler={closeVerifyOtpHandler}
      />

      {createUser.user === undefined ? (
        <Stack spacing={2}>
          <TextField
            required
            id="phone_to_creation"
            label="Số điện thoại"
            sx={defaultSx}
            error={phoneError !== undefined}
            helperText={phoneError}
            onChange={changePhoneHandler}
            value={phone}
          />
          <Button variant="outlined" sx={defaultSx} onClick={checkPhoneHandler}>
            Tiếp tục
          </Button>
        </Stack>
      ) : (
        <NewUserInfo user={createUser.user} />
      )}
    </MainContent>
  );
};

export default AccountCreation;
