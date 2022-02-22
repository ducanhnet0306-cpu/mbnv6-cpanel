import * as yup from 'yup';
import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { userAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { resources } from 'resources';
import { Controller, useForm } from 'react-hook-form';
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
import { yupResolver } from '@hookform/resolvers/yup';
import { MainContent } from 'components/layout/common';
import { parse } from 'query-string';
import React, { Component } from 'react';

const defaultSx = { width: 400 };

const passwordSchema = yup
  .object()
  .shape({
    password: yup
      .string()
      .required(resources.user.passwordIsRequired)
      .min(6, resources.user.passwordIsInvalid)
  })
  .required();

const ResetPassword = () => {
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [id, setId] = useState(0);

  const { resetPassword } = useSelector(state => state.user);

  console.log('id', id);
  const ref = useRef();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(passwordSchema),
    mode: 'onBlur',
    defaultValues: {
      password: password
    }
  });

  useEffect(() => {
    if (resetPassword.error) {
      toast(resetPassword.error.message, { type: 'error' });
    } else if (resetPassword.response) {
      toast(resetPassword.response.message);
    }
  }, [resetPassword.error, resetPassword.response]);

  useEffect(() => {
    if (location.hash) {
      ref.current = parse(location.hash, { parseNumbers: true });
      setId(ref.current);
    }
  }, []);

  const getRandomString = () => {
    var u = '',
      i = 0;
    while (i++ < 36) {
      var c = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'[i - 1],
        r = (Math.random() * 16) | 0,
        v = c == 'x' ? r : (r & 0x3) | 0x8;
      u += c == '-' || c == '4' ? c : v.toString(16);
    }
    return u;
  };

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(userAction.resetPassword.request({ id: id.id, ...data }));
    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  const handleClick = () => {
    let newPassword = getRandomString();
    setPassword(newPassword);
  };

  return (
    <MainContent>
      <h1>Quản lý tài khoản - Mật khẩu</h1>
      <Container maxWidth="xs">
        <br />
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2} divider={<Divider flexItem />}>
            <Controller
              name="password"
              control={control}
              render={({ field: { onChange, onBlur, value, name, ref } }) => (
                <TextField
                  type={showPassword ? 'text' : 'password'}
                  id={name}
                  sx={defaultSx}
                  label="Mật khẩu mới"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  inputRef={ref}
                  onBlur={onBlur}
                  inputProps={{ maxLength: 50 }}
                  error={!!errors.password}
                  helperText={errors.password ? errors.password?.message : ''}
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
              )}
            />

            <Button
              type="submit"
              sx={{ height: '3rem' }}
              variant="contained"
              color="primary"
              disabled={!isDirty || isSubmitting}
            >
              Tạo mật khẩu mới
            </Button>
          </Stack>
        </form>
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
