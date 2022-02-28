import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { userAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { resources } from 'resources';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  Button,
  Container,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Divider
} from '@mui/material';
import { MainContent } from 'components/layout/common';
import { parse } from 'query-string';
import React from 'react';
import { utils } from 'utils';

const defaultSx = { width: 400 };

const ResetPassword = () => {
  const dispatch = useDispatch();

  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [passWordError, setPasswordError] = useState('');
  const [id, setId] = useState(0);

  const { resetPassword } = useSelector(state => state.user);

  const ref = useRef();

  useEffect(() => {
    if (resetPassword.message) {
      toast(resetPassword.message.content, {
        type: resetPassword.message.type,
        onClose: () => dispatch(userAction.cleanRequestResetPasswordMessage())
      });
    }
  }, [resetPassword.message]);

  useEffect(() => {
    if (location.hash) {
      ref.current = parse(location.hash, { parseNumbers: true });
      setId(ref.current);
    }
  }, []);

  const handleClick = () => {
    let newPassword = utils.getRandomString();
    setPassword(newPassword);
  };

  const checkHandleClick = () => {
    if (password.length < 6 || password.length > 50) {
      setPasswordError(resources.user.passwordIsInvalid);
    } else {
      dispatch(
        userAction.resetPassword.request({ id: id.id, password: password })
      );
      setPasswordError('');
    }
  };

  return (
    <MainContent>
      <h1>Quản lý tài khoản - Mật khẩu</h1>
      <Container maxWidth="xs">
        <br />
        <Stack spacing={2} divider={<Divider flexItem />}>
          <TextField
            type={showPassword ? 'text' : 'password'}
            sx={defaultSx}
            label="Mật khẩu mới"
            value={password}
            onChange={e => setPassword(e.target.value)}
            inputProps={{ maxLength: 50 }}
            error={passWordError.length > 0}
            helperText={passWordError}
            size="small"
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
          <Button
            type="submit"
            sx={{ height: '3rem' }}
            variant="contained"
            color="primary"
            onClick={checkHandleClick}
            disabled={password ? false : true}
          >
            Tạo mật khẩu mới
          </Button>
        </Stack>
        <br />
        <Stack spacing={2} divider={<Divider flexItem />}>
          <Button
            type="submit"
            sx={{ height: '3rem' }}
            variant="contained"
            color="primary"
            onClick={handleClick}
          >
            Tạo ngẫu nhiên mật khẩu
          </Button>
        </Stack>
      </Container>
    </MainContent>
  );
};

export default ResetPassword;
