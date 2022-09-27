import {
  MenuItem,
  Stack,
  Step,
  StepContent,
  Stepper,
  TextField
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { resources } from 'resources';
import { formatCurrency, MSG_TYPES, phonePattern, websites } from 'utils';
import {
  BackdropLoading,
  CustomButton,
  LabelWrapper,
  MoneyTextBox,
  PhoneInput,
  Textarea
} from 'components/common';
import Head from 'next/head';
import { depositAction, userAction } from 'redux/actions';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { parse } from 'query-string';
import { BreadCrumb, Page } from 'components/layout/common';
import CustomStepLabel from 'components/common/custom-steplabel';
import { useIsMobile } from 'hooks';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const buttonSx = { width: 'fit-content' };
const siteOptions = [{ label: '...', value: 0 }, ...websites];
const DepositSteps = {
  Phone: 0,
  Amount: 1,
  Confirm: 2
};

const CashDeposit = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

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
  const [siteId, setSiteId] = useState(siteOptions[0].value);

  // Clear redux state when unmount.
  useEffect(() => {
    return () => handleReset();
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
      handleReset();
      setStep(DepositSteps.Phone);
    }
  }, [depositMessage, tran]);

  const onCheckPhone = phone => {
    if (phonePattern.test(phone)) {
      setPhoneError('');
      dispatch(userAction.getByPhone.request({ phone, site_id: siteId }));
    } else {
      setPhoneError(resources.common.phoneIsInvalidLength);
    }
  };

  const onRequestDeposit = () => {
    if (user) {
      const params = { amount, user_id: user.id, site_id: siteId };
      dispatch(userAction.requestDeposit.request(params));
    }
  };

  const onConfirmDeposit = () => {
    if (requestDepositResult) {
      const { agent_id: agent_user_id, bonus } = requestDepositResult;
      // user_id là người được nạp tiền, k phải người thực hiện giao dịch.
      const { id: user_id } = user;
      const params = {
        site_id: siteId,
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
  const handleReset = () => {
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
          onClick={() => handleReset()}
        />
        <TextField
          select
          sx={{ width: '25ch', background: 'white' }}
          variant="outlined"
          label="Site"
          color="primary"
          value={siteId}
          size="small"
          onChange={event => setSiteId(event.target.value)}
        >
          {websites.map(x => (
            <MenuItem key={x.value} value={x.value}>
              {x.label}
            </MenuItem>
          ))}
        </TextField>
        <Stepper activeStep={step} orientation="vertical">
          <Step>
            <CustomStepLabel content="Nhập thông tin số điện thoại" />
            <StepContent>
              <Stack direction={!isMobile ? 'row' : 'column'} spacing={2}>
                <TextField
                  select
                  sx={{ width: '25ch' }}
                  variant="outlined"
                  label="Site"
                  color="primary"
                  value={siteId}
                  size="small"
                  onChange={event => setSiteId(event.target.value)}
                >
                  {siteOptions.map(x => (
                    <MenuItem key={x.value} value={x.value}>
                      {x.label}
                    </MenuItem>
                  ))}
                </TextField>
                <PhoneInput
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  label="Số điện thoại"
                  size={defaultSize}
                  error={!!phoneError}
                  helperText={phoneError}
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  onEnter={() => onCheckPhone(phone)}
                />
                <CustomButton
                  content="Kiểm tra"
                  loading={getUserLoading}
                  onClick={() => onCheckPhone(phone)}
                  disabled={siteId === 0}
                />
              </Stack>
            </StepContent>
          </Step>

          <Step>
            <CustomStepLabel content="Nhập thông tin số tiền" />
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
                  sx={!isMobile ? defaultSx : defaultMaxSx}
                  label="Số tiền nạp"
                  size={defaultSize}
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
            <CustomStepLabel content="Xác nhận" />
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
                  width={!isMobile ? '500px' : '100%'}
                  variant="outlined"
                  sx={{ background: 'white' }}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
                <Stack
                  direction="row"
                  justifyContent={!isMobile ? 'rigth' : 'center'}
                >
                  <CustomButton
                    content="Xác nhận giao dịch"
                    sx={buttonSx}
                    onClick={onConfirmDeposit}
                  />
                </Stack>
              </Stack>
            </StepContent>
          </Step>
        </Stepper>
      </Stack>
    </Page>
  );
};

export default CashDeposit;
