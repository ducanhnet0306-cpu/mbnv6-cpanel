import * as yup from 'yup';

import { Button, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';

import { VerifyOtp } from 'components/common';
import { otpAction, userAction } from 'redux/actions';
import { yupResolver } from '@hookform/resolvers/yup';
import PropTypes from 'prop-types';
import { resources } from 'resources';

const defaultSx = { width: 350 };

const schema = yup
  .object({
    phone: yup
      .string()
      .matches(/^0\d{9}$/, resources.common.phoneIsInvalidLength)
  })
  .required();

const propTypes = {
  /** Cờ xác định gửi mã Otp để đăng kí tài khoản hay không?
   * @default false
   */
  isRegister: PropTypes.bool,
  /** Callback sau khi đã xác thực sđt thành công. */
  onSuccess: PropTypes.func
};

const defaultProps = {
  isRegister: false,
  onSuccess: () => void 0
};

const CheckPhone = ({ isRegister, onSuccess }) => {
  const {
    control,
    getValues,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm({
    defaultValues: {
      phone: ''
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const [openVerifyOtp, setOpenVerifyOtp] = useState(false);

  const { checkPhone } = useSelector(state => state.user);

  useEffect(() => {
    if (checkPhone.error !== undefined) {
      setError('phone', checkPhone.error);
    }
  }, [checkPhone.error]);

  useEffect(() => {
    if (checkPhone.response?.code === 'success') {
      setOpenVerifyOtp(true);
    }
  }, [checkPhone.response]);

  const dispatch = useDispatch();

  const checkPhoneHandler = values => {
    dispatch(userAction.checkPhone.request(values));
  };

  const closeVerifyOtpHandler = data => {
    // Nếu có mã xác thực otp thì mới invoke callback.
    if (data && data.otpVerify) {
      onSuccess({
        phone: getValues('phone'),
        otp: data.otp,
        otp_verify: data.otpVerify
      });
    }
    // Đóng popup và clear thông tin otp, verify_otp, check_phone trên store.
    setOpenVerifyOtp(false);
    dispatch(otpAction.clearOtp());
    dispatch(otpAction.clearVerifyOtp());
    dispatch(userAction.clearCheckPhone());
  };

  return (
    <>
      <VerifyOtp
        open={openVerifyOtp}
        phone={getValues('phone')}
        captcha="123" // TODO: Sau này áp dụng reCaptcha vào phải handle dữ liệu này.
        isRegister={isRegister}
        sendOtpWhenOpen={true}
        closeHandler={closeVerifyOtpHandler}
      />

      <form onSubmit={handleSubmit(checkPhoneHandler)}>
        <Stack spacing={2}>
          <Controller
            control={control}
            name="phone"
            render={({ field }) => (
              <TextField
                {...field}
                id="phone_to_creation"
                label="Số điện thoại"
                sx={defaultSx}
                error={!!errors.phone}
                helperText={errors.phone?.message}
                inputProps={{ maxLength: 10 }}
              />
            )}
          />

          <Button variant="outlined" sx={defaultSx} type="submit">
            Tiếp tục
          </Button>
        </Stack>
      </form>
    </>
  );
};

CheckPhone.propTypes = propTypes;
CheckPhone.defaultProps = defaultProps;

export default CheckPhone;
