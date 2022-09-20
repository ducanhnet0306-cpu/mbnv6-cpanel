import { Stack, Step, StepContent, Stepper } from '@mui/material';
import {
  CustomButton,
  LabelWrapper,
  PhoneInput,
  Radio
} from 'components/common';
import CustomStepLabel from 'components/common/custom-steplabel';
import { BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { otpAction } from 'redux/actions';
import { resources } from 'resources';
import { MSG_TYPES, phonePattern, SendOtpGateways } from 'utils';

const BC_data = [{ uri: '/otps', label: 'OTP' }, { label: 'Gửi OTP' }];
const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const buttonSx = { width: 'fit-content' };

const defaultInput = {
  phone: '',
  gateway: SendOtpGateways[0].value
};

const SendOtp = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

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
      handleReset();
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

  const handleReset = () => {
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
          <CustomButton
            content="Nhập lại thông tin"
            sx={buttonSx}
            onClick={handleReset}
          />
          <Stepper activeStep={step} orientation="vertical">
            <Step>
              <CustomStepLabel content="Nhập thông tin số điện thoại" />
              <StepContent>
                <Stack direction={!isMobile ? 'row' : 'column'} spacing={2}>
                  <PhoneInput
                    sx={!isMobile ? defaultSx : defaultMaxSx}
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
                  <CustomButton
                    content="Kiểm tra"
                    loading={phoneValid.loading}
                    onClick={() => onCheckPhone(input.phone)}
                  />
                </Stack>
              </StepContent>
            </Step>

            <Step>
              <CustomStepLabel content="Phương thức gửi OTP" />
              <StepContent>
                <Stack direction="column" gap={2}>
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
                  <Stack
                    direction="row"
                    justifyContent={!isMobile ? 'rigth' : 'center'}
                  >
                    <CustomButton
                      loading={cpanelSendOtp.loading}
                      content="Gửi OTP"
                      onClick={onSendOtp}
                    />
                  </Stack>
                </Stack>
              </StepContent>
            </Step>
          </Stepper>
        </Stack>
      </Page>
    </>
  );
};

export default SendOtp;
