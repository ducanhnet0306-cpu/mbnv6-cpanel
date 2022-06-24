import { yupResolver } from '@hookform/resolvers/yup';
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Stepper,
  Step,
  StepLabel,
  StepContent
} from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  LabelWrapper,
  MoneyTextBox,
  PhoneInput,
  Textarea,
  Title
} from 'components/common';
import { Controller, useForm } from 'react-hook-form';
import { resources } from 'resources';
import {
  defaultDateFormat,
  defaultDateMask,
  formatCurrency,
  formatDateTime,
  MSG_TYPES,
  PAY_SOURCES,
  phonePattern
} from 'utils';
import * as yup from 'yup';
import Head from 'next/head';
import { useDispatch, useSelector } from 'react-redux';
import { depositAction, userAction } from 'redux/actions';
import { useEffect, useMemo, useState } from 'react';
import { DatePicker, LoadingButton } from '@mui/lab';
import { toast } from 'react-toastify';
import { parse } from 'query-string';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };
const buttonSx = { width: 'fit-content' };

const paySources = [
  { label: 'Ngân hàng', value: PAY_SOURCES.BANK },
  { label: 'Ví điện tử', value: PAY_SOURCES.WALLET }
];

const schema = yup
  .object({
    bank_date: yup
      .date()
      .required(resources.deposit.bankDateIsRequired)
      .nullable()
      .typeError(resources.deposit.bankDateIsInvalid),
    bank_code: yup.string().required(resources.deposit.bankCodeIsRequired),
    paygate_id: yup
      .number()
      .typeError(resources.deposit.paygateIdIsRequired)
      .moreThan(0, resources.deposit.paygateIdIsRequired)
  })
  .required();

const defaultValues = {
  pay_source: paySources[0].value,
  paygate_id: '',
  bank_date: new Date(),
  bank_code: '',
  description: '',
  amount: 0
};

const DepositSteps = {
  Phone: 0,
  Amount: 1,
  Confirm: 2
};

const BankDeposit = () => {
  const dispatch = useDispatch();

  const {
    tran,
    message: depositMessage,
    getPaygates,
    loading: depositLoading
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

  const {
    control,
    setValue,
    getValues,
    reset,
    handleSubmit,
    watch,
    trigger,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const pay_source = watch('pay_source');

  // Clear redux state when unmount.
  useEffect(() => {
    return () => resetBankDeposit();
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

  // Get paygate by source.
  useEffect(() => {
    getPaygatesBySource(pay_source);
  }, [pay_source]);

  // Hiển thị kết quả get paygates.
  useEffect(() => {
    if (getPaygates.message.content) {
      const { content, type } = getPaygates.message;
      toast(content, { type });
    }
    if (getPaygates.paygates.length > 0) {
      setValue('paygate_id', getPaygates.paygates[0].id);
    }
  }, [getPaygates]);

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
      resetBankDeposit();
      setStep(DepositSteps.Phone);
    }
  }, [depositMessage, tran]);

  const getPaygatesBySource = source_id =>
    dispatch(depositAction.getPaygates.request({ source_id }));

  const onCheckPhone = phone => {
    if (phonePattern.test(phone)) {
      setPhoneError('');
      dispatch(userAction.getByPhone.request({ phone }));
    } else {
      setPhoneError(resources.common.phoneIsInvalidLength);
    }
  };

  /** Validate form trước khi hiển thị thông tin giao dịch. */
  const onPreSubmitForm = async () => {
    const validateResult = await trigger();
    // Không có lỗi mới request deposit.
    if (validateResult) {
      onRequestDeposit();
    }
  };

  const onRequestDeposit = () => {
    if (user) {
      const { amount } = getValues();
      const params = { amount, user_id: user.id };
      dispatch(userAction.requestDeposit.request(params));
    }
  };

  const onSubmit = data => {
    if (requestDepositResult) {
      // Chuẩn bị request body.
      const {
        request_id,
        site_id,
        agent_id: agent_user_id,
        bonus
      } = requestDepositResult;
      // user_id là người được nạp tiền, k phải người thực hiện giao dịch.
      const { id: user_id } = user;
      const {
        amount,
        pay_source,
        bank_code,
        bank_date,
        paygate_id,
        description
      } = data;
      const params = {
        request_id,
        site_id,
        user_id,
        phone,
        agent_user_id,
        amount,
        bonus,
        paygate_id,
        bank_code,
        bank_date,
        description
      };
      // Tùy pay_source mà gọi bank/wallet deposit api.
      if (pay_source === PAY_SOURCES.BANK) {
        dispatch(depositAction.bankDeposit.request(params));
      } else if (pay_source === PAY_SOURCES.WALLET) {
        dispatch(depositAction.walletDeposit.request(params));
      }
    }
  };

  // Reset reducer liên quan và form.
  const resetBankDeposit = () => {
    dispatch(userAction.clearRequestDeposit());
    dispatch(depositAction.clearDeposit());
    dispatch(userAction.clearGetByPhone());

    setPhone(phoneInHash || '');

    // paygate_id, pay_source không reset.
    const { paygate_id, pay_source } = getValues();
    reset({ ...defaultValues, paygate_id, pay_source, bank_date: new Date() });

    setStep(DepositSteps.Phone);
  };

  const getPaySourceName = useMemo(() => {
    const paySource = paySources.find(p => p.value === pay_source);
    return paySource?.label;
  }, [pay_source]);

  const getPaygateName = useMemo(() => {
    const paygate_id = watch('paygate_id');
    const paygate = getPaygates.paygates.find(p => p.id === paygate_id);
    return paygate?.name;
  }, [watch('paygate_id'), getPaygates]);

  return (
    <>
      <Head>
        <title>{`${resources.deposit.pageTitle} | ${resources.deposit.bankDepositPageTitle}`}</title>
      </Head>

      <BackdropLoading loading={depositLoading} />

      <Title name={resources.deposit.bankDepositPageTitle} />

      <Stack gap={2}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing}>
            <FormControl fullWidth disabled={step === DepositSteps.Confirm}>
              <InputLabel id="pay_source_label">Kênh giao dịch</InputLabel>
              <Controller
                name="pay_source"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    labelId="pay_source_label"
                    label="Kênh giao dịch"
                    sx={defaultSx}
                    size={defaultSize}
                  >
                    {paySources.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <ComboBox
              sx={defaultSx}
              options={getPaygates.paygates}
              label="Ngân hàng/Ví điện tử"
              labelAttribute="name"
              valueAttribute="id"
              value={watch('paygate_id')}
              onChange={v => {
                setValue('paygate_id', v || 0);
              }}
              error={!!errors.paygate_id}
              helperText={errors.paygate_id?.message}
              size={defaultSize}
              disabled={step === DepositSteps.Confirm}
            />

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
                  <Stack spacing={defaultSpacing}>
                    <MoneyTextBox
                      value={watch('amount')}
                      onChange={v => setValue('amount', v)}
                      sx={defaultSx}
                      label="Số tiền nạp"
                      size={defaultSize}
                    />

                    <Controller
                      name="bank_code"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          sx={defaultSx}
                          label="Mã ngân hàng"
                          size={defaultSize}
                          error={!!errors.bank_code}
                          helperText={errors.bank_code?.message}
                        />
                      )}
                    />

                    <Controller
                      name="bank_date"
                      control={control}
                      render={({ field }) => (
                        <DatePicker
                          {...field}
                          label="Ngày giao dịch"
                          inputFormat={defaultDateFormat}
                          mask={defaultDateMask}
                          renderInput={params => (
                            <TextField
                              {...params}
                              size={defaultSize}
                              sx={defaultSx}
                              error={!!errors.bank_date}
                              helperText={errors.bank_date?.message}
                            />
                          )}
                        />
                      )}
                    />

                    <Textarea
                      label="Diễn giải"
                      name="description"
                      minRows={5}
                      width="500px"
                      variant="outlined"
                      value={watch('description')}
                      onChange={e => setValue('description', e.target.value)}
                    />

                    <LoadingButton
                      variant="outlined"
                      color="primary"
                      sx={buttonSx}
                      loading={requestDepositLoading}
                      onClick={onPreSubmitForm}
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
                          ? requestDepositResult.amount +
                              requestDepositResult.bonus
                          : 0
                      )}
                    </div>

                    <div>
                      <LabelWrapper>Kênh giao dịch:</LabelWrapper>
                      {getPaySourceName}
                    </div>

                    <div>
                      <LabelWrapper>Ngân hàng/Ví điện tử:</LabelWrapper>
                      {getPaygateName}
                    </div>

                    <div>
                      <LabelWrapper>Mã ngân hàng:</LabelWrapper>
                      {watch('bank_code')}
                    </div>

                    <div>
                      <LabelWrapper>Ngày giao dịch:</LabelWrapper>
                      {formatDateTime(watch('bank_date'), defaultDateFormat)}
                    </div>

                    <div>
                      <LabelWrapper>Diễn giải:</LabelWrapper>
                      <div
                        style={{ whiteSpace: 'pre-wrap', display: 'inline' }}
                      >
                        {watch('description')}
                      </div>
                    </div>

                    <Stack direction="row" mt={3}>
                      <Button
                        variant="outlined"
                        color="primary"
                        sx={buttonSx}
                        type="submit"
                      >
                        Xác nhận
                      </Button>
                    </Stack>
                  </Stack>
                </StepContent>
              </Step>
            </Stepper>
          </Stack>
        </form>

        <Button
          onClick={resetBankDeposit}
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

export default BankDeposit;
