import {
  alertClasses,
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
  CustomButton,
  LabelWrapper,
  Loading,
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
import { BreadCrumb, Page } from 'components/layout/common';

const defaultSize = 'small';
const defaultSx = { width: 300 };
const buttonSx = { width: 'fit-content' };
const defaultColorIconStepper = {
  '& .MuiStepIcon-root.Mui-completed': {
    color: '#28a745'
  }
};
const defaultLimmitMoney = 2000000000;
const messageLimitMoney = 'Số tiền vượt quá giới hạn nạp';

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
    if (amount > 2000000000) {
      alert('Số tiền quá lớn');
    }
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
    <Page
      BreadcrumbRender={<BreadCrumb options={[{ label: 'Nạp tiền mặt' }]} />}
    >
      <Head>
        <title>{`${resources.deposit.cashDepositPageTitle}`}</title>
      </Head>

      <BackdropLoading loading={depositLoading} />

      <Stack gap={2}>
        <CustomButton
          content="Nhập lại thông tin"
          sx={buttonSx}
          onClick={() => resetCashDeposit()}
        />
        <Stepper activeStep={step} orientation="vertical">
          <Step>
            <StepLabel sx={defaultColorIconStepper}>
              Nhập thông tin số điện thoại
            </StepLabel>
            <StepContent sx={{ width: 450 }}>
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
                <CustomButton
                  loading={getUserLoading}
                  content="Kiểm tra"
                  onClick={() => onCheckPhone(phone)}
                />
              </Stack>
            </StepContent>
          </Step>

          <Step>
            <StepLabel sx={defaultColorIconStepper}>
              Nhập thông tin số tiền
            </StepLabel>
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
                  error={amount > defaultLimmitMoney}
                  errorMessage={messageLimitMoney}
                />

                <CustomButton
                  content="Tiếp theo"
                  loading={requestDepositLoading}
                  onClick={() => onRequestDeposit()}
                />
              </Stack>
            </StepContent>
          </Step>

          <Step>
            <StepLabel sx={defaultColorIconStepper}>Xác nhận</StepLabel>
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
                  label="Nội dung"
                  minRows={5}
                  width="500px"
                  variant="outlined"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
                <CustomButton
                  content="Xác nhận giao dịch"
                  sx={buttonSx}
                  onClick={onConfirmDeposit}
                />
              </Stack>
            </StepContent>
          </Step>
        </Stepper>
      </Stack>
    </Page>
  );
};

export default CashDeposit;
