import {
  Button,
  Stack,
  Step,
  StepContent,
  StepLabel,
  Stepper
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { resources } from 'resources';
import { formatCurrency, MSG_TYPES, phonePattern } from 'utils';
import {
  BackdropLoading,
  LabelWrapper,
  MoneyTextBox,
  PhoneInput,
  Textarea,
  Title
} from 'components/common';
import Head from 'next/head';
import { depositAction, userAction } from 'redux/actions';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import { LoadingButton } from '@mui/lab';

const defaultSize = 'small';
const defaultSx = { width: 300 };
const buttonSx = { width: 'fit-content' };

const DepositSteps = {
  Phone: 0,
  Amount: 1,
  Confirm: 2
};

const CashDeposit = () => {
  const dispatch = useDispatch();

  const {
    tran,
    loading: depositLoading,
    message: depositMessage
  } = useSelector(state => state.deposit);
  const {
    requestDeposit: {
      loading: requestDepositLoading,
      message: requestDepositMessage,
      response: requestDepositResult
    },
    getByPhone: { user, loading: getUserLoading, message: getUserMessage }
  } = useSelector(state => state.user);

  const [phoneInHash, setPhoneInHash] = useState('');

  const [step, setStep] = useState(DepositSteps.Phone);

  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState('');

  // Clear redux state when unmount.
  useEffect(() => {
    return () => resetCashDeposit();
  }, []);

  // Đọc sđt từ hash.
  useEffect(() => {
    const { phone } = parse(location.hash);
    if (phone) {
      setPhone(phone);
      setPhoneInHash(phone);
      onCheckPhone(phone);
    }
  }, [location.hash]);

  // Get user message.
  useEffect(() => {
    const { type, content } = getUserMessage;
    if (content) {
      toast(content, { type });
    }

    if (user) {
      setStep(DepositSteps.Amount);
    }
  }, [getUserMessage, user]);

  // Request deposit response.
  useEffect(() => {
    const { type, content } = requestDepositMessage;

    if (content) {
      toast(content, { type });
    }

    if (requestDepositResult) {
      setStep(DepositSteps.Confirm);
    }
  }, [requestDepositMessage, requestDepositResult]);

  // Deposit response.
  useEffect(() => {
    const { type, content } = depositMessage;
    if (content) {
      toast(content, { type });
    }

    // Nạp tiền xong reset lại form.
    if (tran) {
      toast('Nạp tiền thành công', { type: MSG_TYPES.SUCCESS });
      resetCashDeposit();
      setStep(DepositSteps.Phone);
    }
  }, [depositMessage, tran]);

  const onCheckPhone = phone => {
    if (phonePattern.test(phone)) {
      setPhoneError('');
      dispatch(userAction.getByPhone.request({ phone }));
    } else {
      setPhoneError(resources.common.phoneIsInvalidLength);
    }
  };

  const onRequestDeposit = () => {
    if (user) {
      const params = { amount, user_id: user.id };
      dispatch(userAction.requestDeposit.request(params));
    }
  };

  const onConfirmDeposit = () => {
    if (requestDepositResult) {
      const { site_id, agent_id: agent_user_id, bonus } = requestDepositResult;
      // user_id là người được nạp tiền, k phải người thực hiện giao dịch.
      const { id: user_id } = user;
      const params = {
        site_id,
        user_id,
        phone,
        agent_user_id,
        amount,
        bonus,
        description
      };
      dispatch(depositAction.cashDeposit.request(params));
    }
  };

  // Reset reducer liên quan và form.
  const resetCashDeposit = () => {
    dispatch(userAction.clearRequestDeposit());
    dispatch(depositAction.clearDeposit());
    dispatch(userAction.clearGetByPhone());

    setPhone(phoneInHash || '');
    setAmount(0);
    setDescription('');
    setStep(DepositSteps.Phone);
  };

  return (
    <>
      <Head>
        <title>{`${resources.deposit.pageTitle} | ${resources.deposit.cashDepositPageTitle}`}</title>
      </Head>

      <BackdropLoading loading={depositLoading} />

      <Title name="Nạp tiền mặt" />

      <Stack gap={2}>
        <Stepper activeStep={step} orientation="vertical">
          <Step>
            <StepLabel>Nhập thông tin số điện thoại</StepLabel>
            <StepContent>
              <Stack gap={1} direction="row">
                <PhoneInput
                  sx={defaultSx}
                  label="Số điện thoại"
                  size={defaultSize}
                  error={!!phoneError}
                  helperText={phoneError}
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                />

                <div>
                  <LoadingButton
                    variant="outlined"
                    color="primary"
                    loading={getUserLoading}
                    onClick={() => onCheckPhone(phone)}
                    sx={{ height: '37.13px' }}
                  >
                    Kiểm tra
                  </LoadingButton>
                </div>
              </Stack>
            </StepContent>
          </Step>

          <Step>
            <StepLabel>Nhập thông tin số tiền</StepLabel>
            <StepContent>
              <Stack direction="column" gap={2}>
                <div>
                  <LabelWrapper>Số điện thoại:</LabelWrapper>
                  {phone}
                </div>
                <div>
                  <LabelWrapper>Tên tài khoản:</LabelWrapper>
                  {user?.name}
                </div>

                <MoneyTextBox
                  value={amount}
                  onChange={v => setAmount(v)}
                  sx={defaultSx}
                  label="Số tiền nạp"
                  size={defaultSize}
                />

                <LoadingButton
                  variant="outlined"
                  color="primary"
                  sx={buttonSx}
                  loading={requestDepositLoading}
                  onClick={onRequestDeposit}
                >
                  Tiếp theo
                </LoadingButton>
              </Stack>
            </StepContent>
          </Step>

          <Step>
            <StepLabel>Xác nhận</StepLabel>
            <StepContent>
              <Stack direction="column" gap={2}>
                <div>
                  <LabelWrapper>Số điện thoại:</LabelWrapper> {phone}
                </div>

                <div>
                  <LabelWrapper>Tên tài khoản:</LabelWrapper> {user?.name}
                </div>

                <div>
                  <LabelWrapper>Tài khoản chính:</LabelWrapper>
                  {formatCurrency(requestDepositResult?.amount || 0)}
                </div>

                <div>
                  <LabelWrapper>Khuyến mãi:</LabelWrapper>{' '}
                  {formatCurrency(requestDepositResult?.bonus || 0)}
                </div>

                <div>
                  <LabelWrapper>Số tiền nhận được:</LabelWrapper>
                  {formatCurrency(
                    requestDepositResult
                      ? requestDepositResult.amount + requestDepositResult.bonus
                      : 0
                  )}
                </div>

                <Textarea
                  label="Ghi chú"
                  minRows={5}
                  width="500px"
                  variant="outlined"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />

                <Button
                  variant="outlined"
                  color="primary"
                  sx={buttonSx}
                  onClick={onConfirmDeposit}
                >
                  Xác nhận
                </Button>
              </Stack>
            </StepContent>
          </Step>
        </Stepper>

        <Button
          onClick={resetCashDeposit}
          variant="outlined"
          color="primary"
          sx={buttonSx}
        >
          Thực hiện lại giao dịch
        </Button>
      </Stack>
    </>
  );
};

export default CashDeposit;
