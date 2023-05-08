import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { userAction } from 'redux/actions';
import { resources } from 'resources';
import { phoneNumber } from 'utils';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
// import Visibility from '@mui/icons-material/Visibility';
// import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  CheckboxInputWrapper,
  CheckboxLabelWrapper,
  CheckboxWrapper,
  ForgotPassword,
  FormWrapper,
  InputWrapper,
  LabelWrapper,
  LoginButton,
  LoginWrapper,
  LogoWrapper,
  OtherWrapper,
  TextErrorWrapper,
  TextInputWrapper,
  TitleWrapper
} from './styles';
import GlobalStyle from 'styles/global-style';
import ReCAPTCHA from 'react-google-recaptcha';

const GoogleRecatpchaSiteKey = process.env.GOOGLE_RECAPTCHA_SITE_KEY;

const defaultValues = {
  phone: '',
  password: '',
  remember: false,
  captcha: 'captcha' // by pass dev.
};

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

export const Login = () => {
  // Init.
  const router = useRouter();
  const dispatch = useDispatch();

  const { is_login, message } = useSelector(state => state.user);

  // const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(loginSchema),
    mode: 'onBlur',
    defaultValues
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
    dispatch(userAction.login.request(data));
  };

  // const onShowPassword = () => {
  //   setShowPassword(prev => !prev);
  // };

  function onCaptchaChange(captcha) {
    setValue('captcha', captcha);
  }

  // Render.
  return (
    <>
      <GlobalStyle />
      <LoginWrapper>
        <LogoWrapper src="/images/logo.png" alt="logo" />
        <TitleWrapper>Đăng nhập vào tài khoản của bạn</TitleWrapper>
        <FormWrapper onSubmit={handleSubmit(onSubmit)}>
          <InputWrapper>
            <LabelWrapper htmlFor="phone">Số điện thoại</LabelWrapper>
            <TextInputWrapper id="phone" {...register('phone')} />
            {errors.phone && (
              <TextErrorWrapper>{errors.phone.message}</TextErrorWrapper>
            )}
          </InputWrapper>

          <InputWrapper>
            <LabelWrapper htmlFor="password">Mật khẩu</LabelWrapper>
            <TextInputWrapper
              id="password"
              type="password"
              {...register('password')}
            />
            {errors.password && (
              <TextErrorWrapper>{errors.password.message}</TextErrorWrapper>
            )}
          </InputWrapper>

          {GoogleRecatpchaSiteKey && (
            <ReCAPTCHA
              sitekey={GoogleRecatpchaSiteKey}
              onChange={onCaptchaChange}
            />
          )}

          <OtherWrapper>
            <CheckboxWrapper>
              <CheckboxInputWrapper
                id="remember"
                checked={watch('remember')}
                value="remember"
                onChange={() => setValue('remember', !watch('remember'))}
              />
              <CheckboxLabelWrapper htmlFor="remember">
                Ghi nhớ đăng nhập
              </CheckboxLabelWrapper>
            </CheckboxWrapper>

            <ForgotPassword>Quên mật khẩu?</ForgotPassword>
          </OtherWrapper>

          <LoginButton
            type="submit"
            variant="contained"
            loading={isSubmitting}
            disabled={!isDirty}
          >
            Đăng nhập
          </LoginButton>
        </FormWrapper>
      </LoginWrapper>
    </>
  );
};
