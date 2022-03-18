import * as yup from 'yup';
import {
  Button,
  Container,
  InputAdornment,
  Stack,
  TextField,
  Divider
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { MainContent } from 'components/layout/common';
import { userAction } from 'redux/actions';
import { resources } from 'resources';
import { phoneNumber } from 'utils';
import { toast } from 'react-toastify';
import LocalPhoneRoundedIcon from '@mui/icons-material/LocalPhoneRounded';
import KeyRoundedIcon from '@mui/icons-material/KeyRounded';
import router from 'next/router';

const loginSchema = yup
  .object()
  .shape({
    phone: yup
      .string()
      .required(resources.user.userPhoneIsRequired)
      .min(10, resources.user.userPhoneIsInvalid)
      .matches(phoneNumber, resources.user.userPhoneIsInvalid),
    password: yup.string().required(resources.user.userPasswordIsRequired)
  })
  .required();

const Login = () => {
  // Init.
  const dispatch = useDispatch();

  const { is_login, message } = useSelector(state => state.user);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: {
      phone: '',
      password: ''
    }
  });

  useEffect(() => {
    toast.success('test react-toastify css');
  }, []);

  // Effects.
  useEffect(() => {
    if (!is_login) {
      return router.push('/login');
    }

    return router.push('/');
  }, []);

  useEffect(() => {
    if (message) toast(message.content);
  }, [message]);

  // Functions.
  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(userAction.login.request({ ...data, captcha: 'captcha' }));

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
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
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    type="text"
                    id={name}
                    label="Số điện thoại"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocalPhoneRoundedIcon />
                        </InputAdornment>
                      )
                    }}
                    value={value}
                    inputProps={{ maxLength: 10 }}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.phone}
                    helperText={errors.phone ? errors.phone?.message : ''}
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    type="password"
                    id={name}
                    label="Mật khẩu"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <KeyRoundedIcon />
                        </InputAdornment>
                      )
                    }}
                    value={value}
                    inputProps={{ maxLength: 50 }}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.password}
                    helperText={errors.password ? errors.password?.message : ''}
                    inputRef={ref}
                  />
                )}
              />
            </>

            <Button
              type="submit"
              sx={{ height: '3.5rem' }}
              variant="contained"
              color="primary"
              disabled={!isDirty || isSubmitting}
            >
              Đăng nhập
            </Button>
          </Stack>
        </form>
      </Container>
    </MainContent>
  );
};

export default Login;
