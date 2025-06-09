import {
  Dialog,
  DialogActions,
  DialogContent,
  Stack,
  Step,
  StepContent,
  Stepper,
  TextField
} from '@mui/material';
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
import { Controller, useForm } from 'react-hook-form';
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

const defaultValues = {
  phoneOtp: '',
  keyOtp: ''
};

const SendOtp = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { cpanelSendOtp, phoneValid, unlockOtp } = useSelector(s => s.otp);

  const [step, setStep] = useState(0);
  const [input, setInput] = useState(defaultInput);
  const [openUnlockOtp, setOpenUnlockOtp] = useState(false);
  const [errors, setErrors] = useState({
    phone: '',
    method: ''
  });

  const { control, getValues, reset } = useForm({
    defaultValues,
    mode: 'onBlur'
  });

  // Clear redux's store when unmount.
  useEffect(() => {
    return () => {
      dispatch(otpAction.clearPhoneValid());
      dispatch(otpAction.clearCpanelSendOtp());
      dispatch(otpAction.clearUnlockOtp());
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
    const { type, content } = unlockOtp.message;
    if (content) {
      toast(content, { type });
    }
  }, [unlockOtp]);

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

  const handleOpenUnlockOtp = () => {
    setOpenUnlockOtp(true);
    reset(defaultValues);
  };

  const handleCloseUnlockOtp = () => {
    setOpenUnlockOtp(false);
    reset(defaultValues);
  };

  const handleUnlockOtp = () => {
    let data = getValues();
    dispatch(
      otpAction.unlockOtp.request({ phone: data.phoneOtp, key: data.keyOtp })
    );
    setOpenUnlockOtp(false);
  };

  return (
    <>
      <Head>
        <title>Gửi OTP</title>
      </Head>

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <Stack spacing={2}>
          <Stack direction="row" spacing={2}>
            <CustomButton
              content="Nhập lại thông tin"
              sx={buttonSx}
              onClick={handleReset}
            />
            <CustomButton
              content="Mở khóa otp"
              sx={buttonSx}
              onClick={handleOpenUnlockOtp}
            />
          </Stack>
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
                    justifyContent={!isMobile ? 'right' : 'center'}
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

        {/* Dialog mở khóa otp */}
        <Dialog
          fullWidth={false}
          fullScreen={isMobile}
          scroll="body"
          open={openUnlockOtp}
          onClose={handleCloseUnlockOtp}
          maxWidth="sm"
          PaperProps={{
            sx: {
              width: isMobile ? '100%' : '480px',
              maxWidth: isMobile ? '100%' : '480px'
            }
          }}
        >
          <DialogContent
            sx={{
              maxHeight: 450,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: 97,
              padding: '24px 24px 8px 24px'
            }}
          >
            <Stack
              direction={isMobile ? 'column' : 'row'}
              spacing={2}
              sx={{ width: '100%', maxWidth: 400 }}
            >
              <Controller
                name="phoneOtp"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Số điện thoại"
                    size={defaultSize}
                    fullWidth
                  />
                )}
              />

              <Controller
                name="keyOtp"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Key mở khóa"
                    size={defaultSize}
                    fullWidth
                  />
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions
            sx={{
              justifyContent: 'center',
              paddingTop: '8px',
              paddingBottom: '24px'
            }}
          >
            <Stack direction="row" spacing={2}>
              <CustomButton
                content="Mở khóa"
                sx={{ minWidth: '120px' }}
                onClick={handleUnlockOtp}
              />
              <CustomButton
                content="Đóng"
                sx={{ minWidth: '120px' }}
                onClick={handleCloseUnlockOtp}
              />
            </Stack>
          </DialogActions>
        </Dialog>
      </Page>
    </>
  );
};

export default SendOtp;
