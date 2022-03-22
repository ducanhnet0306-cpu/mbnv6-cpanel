import * as yup from 'yup';
import {
  Container,
  InputAdornment,
  Stack,
  TextField,
  Divider,
  IconButton
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { MainContent } from 'components/layout/common';
import { userAction } from 'redux/actions';
import { resources } from 'resources';
import { phoneNumber } from 'utils';
import { toast } from 'react-toastify';
import LocalPhoneRoundedIcon from '@mui/icons-material/LocalPhoneRounded';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import { LoadingButton } from '@mui/lab';
import { useRouter } from 'next/router';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

const loginSchema = yup
  .object()
  .shape({
    phone: yup
      .string()
      .required(resources.user.userPhoneIsRequired)
      .matches(phoneNumber, resources.user.userPhoneIsInvalid),
    password: yup
      .string()
      .min(6, resources.user.userPasswordIsInvalid)
      .required(resources.user.userPasswordIsRequired)
  })
  .required();

const Login = () => {
  // Init.
  const router = useRouter();
  const dispatch = useDispatch();

  const { is_login, message } = useSelector(state => state.user);

  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: { phone: '', password: '' }
  });

  // Effects.
  useEffect(() => {
    if (!is_login) {
      return router.push('/login');
    }

    return router.push('/');
  }, []);

  useEffect(() => {
    if (message.content) {
      toast(message.content, { type: message.type });
    }
  }, [message]);

  // Functions.
  const onSubmit = data => {
    dispatch(userAction.login.request({ ...data, captcha: 'captcha' }));
  };

  const onShowPassword = () => {
    setShowPassword(prev => !prev);
  };

  // Render.
  return (
    <MainContent>
      <Container maxWidth="sm">
        <br />

        <h1>Đăng Nhập</h1>

        <br />

        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} divider={<Divider flexItem />}>
            <>
              <Controller
                name="phone"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="text"
                    label="Số điện thoại"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocalPhoneRoundedIcon />
                        </InputAdornment>
                      )
                    }}
                    inputProps={{ maxLength: 10 }}
                    error={!!errors.phone}
                    helperText={errors.phone?.message}
                  />
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type={showPassword ? 'text' : 'password'}
                    label="Mật khẩu"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <KeyRoundedIcon />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={onShowPassword} edge="end">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                    inputProps={{ maxLength: 50 }}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                  />
                )}
              />
            </>

            <LoadingButton
              type="submit"
              sx={{ height: '3.5rem' }}
              variant="contained"
              color="primary"
              loading={isSubmitting}
              disabled={!isDirty}
            >
              Đăng nhập
            </LoadingButton>
          </Stack>
        </form>
      </Container>
    </MainContent>
  );
};

export default Login;
