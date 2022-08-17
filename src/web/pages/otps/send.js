import { LoadingButton } from '@mui/lab';
import { Stack, Step, StepContent, StepLabel, Stepper } from '@mui/material';
import {
  CustomButton,
  LabelWrapper,
  PhoneInput,
  Radio
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { otpAction, userAction } from 'redux/actions';
import { resources } from 'resources';
import { MSG_TYPES, phonePattern, SendOtpGateways } from 'utils';

const BC_data = [{ uri: '/otps', label: 'OTP' }, { label: 'Gửi OTP' }];
const defaultSize = 'small';
const defaultSx = { width: 300 };

const defaultInput = {
  phone: '',
  gateway: SendOtpGateways[0].value
};

const SendOtp = () => {
  const dispatch = useDispatch();

  const { cpanelSendOtp, phoneValid } = useSelector(s => s.otp);

  const [step, setStep] = useState(0);
  const [input, setInput] = useState(defaultInput);
  const [errors, setErrors] = useState({
    phone: '',
    method: ''
  });

  // Clear redux's store when unmount.
  useEffect(() => {
    return () => {
      dispatch(otpAction.clearPhoneValid());
      dispatch(otpAction.clearCpanelSendOtp());
    };
  }, []);

  useEffect(() => {
    const { type, content } = phoneValid.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      setStep(1);
    }
  }, [phoneValid]);

  useEffect(() => {
    const { type, content } = cpanelSendOtp.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      onReset();
    }
  }, [cpanelSendOtp]);

  const onCheckPhone = phone => {
    if (phonePattern.test(phone)) {
      setErrors({ ...errors, phone: '' });
      dispatch(otpAction.phoneValid.request({ phone }));
    } else {
      setErrors({ ...errors, phone: resources.common.phoneIsInvalidLength });
    }
  };

  const onSendOtp = () => {
    // Chưa áp dụng captcha, khi nào áp dụng cần sửa lại logic ở đây.
    dispatch(otpAction.cpanelSendOtp.request({ ...input, captcha: 'captcha' }));
  };

  const onReset = () => {
    setInput({ ...defaultInput });
    setStep(0);
  };

  return (
    <>
      <Head>
        <title>Gửi OTP</title>
      </Head>

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Stack spacing={2}>
          <Stepper activeStep={step} orientation="vertical">
            <Step>
              <StepLabel>Nhập thông tin số điện thoại</StepLabel>
              <StepContent>
                <Stack gap={1} direction="row">
                  <PhoneInput
                    sx={defaultSx}
                    label="Số điện thoại"
                    size={defaultSize}
                    error={!!errors.phone}
                    helperText={errors.phone}
                    value={input.phone}
                    onChange={e =>
                      setInput({ ...input, phone: e.target.value })
                    }
                    onEnter={() => onCheckPhone(input.phone)}
                  />

                  <div>
                    <LoadingButton
                      variant="outlined"
                      color="primary"
                      loading={phoneValid.loading}
                      onClick={() => onCheckPhone(input.phone)}
                    >
                      Kiểm tra
                    </LoadingButton>
                  </div>
                </Stack>
              </StepContent>
            </Step>

            <Step>
              <StepLabel>Phương thức gửi OTP</StepLabel>
              <StepContent>
                <Stack gap={1} direction="column">
                  <div>
                    <LabelWrapper>Số điện thoại:</LabelWrapper>
                    {input.phone}
                  </div>

                  <Radio
                    label="Phương thức gửi"
                    value={input.gateway}
                    onChange={v => setInput({ ...input, gateway: v })}
                    options={SendOtpGateways}
                    size={defaultSize}
                    row
                  />

                  <div>
                    <LoadingButton
                      variant="outlined"
                      color="primary"
                      loading={cpanelSendOtp.loading}
                      onClick={onSendOtp}
                    >
                      Gửi OTP
                    </LoadingButton>
                  </div>
                </Stack>
              </StepContent>
            </Step>
          </Stepper>

          <CustomButton content="Nhập lại" onClick={onReset} />
        </Stack>
      </Page>
    </>
  );
};

export default SendOtp;
