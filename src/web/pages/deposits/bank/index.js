import { yupResolver } from '@hookform/resolvers/yup';
import {
  Backdrop,
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  TextareaAutosize
} from '@mui/material';
import { NumberInput, PhoneInput } from 'components/common';
import { Controller, useForm } from 'react-hook-form';
import { resources } from 'resources';
import {
  defaultDateFormat,
  defaultDateMask,
  MSG_TYPES,
  PAY_SOURCES,
  phonePattern
} from 'utils';
import * as yup from 'yup';
import Head from 'next/head';
import { useDispatch, useSelector } from 'react-redux';
import { depositAction, userAction } from 'redux/actions';
import { TranResult } from 'components/trans';
import { useEffect, useState } from 'react';
import { DatePicker, LoadingButton } from '@mui/lab';
import { toast } from 'react-toastify';
import { MainContent } from 'components/layout/common';
import { userServices } from 'services';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };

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
    phone: yup
      .string()
      .required(resources.common.phoneIsRequired)
      .matches(phonePattern, resources.common.phoneIsInvalidLength),
    amount: yup
      .number()
      .typeError(resources.deposit.amountIsRequired)
      .moreThan(0, resources.deposit.minDepositAmount)
  })
  .required();

const defaultValues = {
  pay_source: paySources[0].value,
  paygate_id: '',
  bank_date: new Date(),
  bank_code: '',
  phone: '',
  amount: '',
  description: ''
};

const BankDeposit = () => {
  const dispatch = useDispatch();

  const {
    tran,
    message: bankDepositMessage,
    getPaygates
  } = useSelector(state => state.deposit);
  const { loading: getUserLoading, message: getUserMessage } = useSelector(
    state => state.user.getByPhone
  );
  const { requestDeposit } = useSelector(state => state.user);

  const [user, setUser] = useState({
    id: 0,
    name: '',
    phone: '',
    agent_user_id: 0
  });
  const [loading, setLoading] = useState(false);

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    watch,
    getValues,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const pay_source = watch('pay_source');

  useEffect(() => {
    if (!user && getUserMessage.content) {
      setError('phone', { type: 'value', message: getUserMessage.content });
    } else {
      clearErrors('phone');
    }
  }, [user, getUserMessage]);

  const dispatchBankDeposit = () => {
    // Chuẩn bị request body.
    const {
      request_id,
      site_id,
      agent_id: agent_user_id,
      bonus
    } = requestDeposit.response;
    // user_id là người được nạp tiền, k phải người thực hiện giao dịch.
    const { id: user_id } = user;
    const {
      pay_source,
      bank_code,
      bank_date,
      paygate_id,
      phone,
      amount,
      description
    } = getValues();
    const bankDepositParam = {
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
      dispatch(depositAction.bankDeposit.request(bankDepositParam));
    } else if (pay_source === PAY_SOURCES.WALLET) {
      dispatch(depositAction.walletDeposit.request(bankDepositParam));
    }
  };

  useEffect(() => {
    if (requestDeposit.response) {
      dispatchBankDeposit();
    } else if (requestDeposit.message.content) {
      const { content, type } = requestDeposit.message;
      toast(content, {
        type,
        onClose: () => dispatch(userAction.clearRequestDepositMessage())
      });
    }

    if (requestDeposit?.message?.type === MSG_TYPES.ERROR) {
      setLoading(false);
    }
  }, [requestDeposit]);

  useEffect(() => {
    // if (bankDepositMessage.content) {
    //   toast(bankDepositMessage.content, {
    //     type: bankDepositMessage.type,
    //     onClose: () => dispatch(depositAction.clearMessage())
    //   });
    // }

    if (loading) {
      setLoading(false);
    }
  }, [bankDepositMessage]);

  const dispatchGetPaygates = source_id =>
    dispatch(depositAction.getPaygates.request({ source_id }));

  useEffect(() => {
    dispatchGetPaygates(pay_source);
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

  const onSubmit = data => {
    setLoading(true);
    const { id: user_id } = user;
    const amount = data.amount;
    dispatch(userAction.requestDeposit.request({ amount, user_id }));
  };

  const onPhoneBlur = async () => {
    const phone = getValues('phone');
    if ((!user || user.phone !== phone) && phonePattern.test(phone)) {
      const { response, success } = await userServices.getByPhone({ phone });
      if (success) {
        setUser(response);
      }
    }
  };

  // Reset reducer liên quan và form.
  const resetBankDeposit = () => {
    dispatch(userAction.clearGetByPhone());
    dispatch(userAction.clearRequestDeposit());
    dispatch(depositAction.clearDeposit());
    const paygate_id =
      getPaygates.paygates.length > 0 ? getPaygates.paygates[0].id : '';
    reset({ ...defaultValues, paygate_id, bank_date: new Date() });
  };

  const isSubmitDisabled = () => loading || Object.keys(errors).length > 0;

  return (
    <>
      <Head>
        <title>{`${resources.deposit.pageTitle} | ${resources.deposit.bankDepositPageTitle}`}</title>
      </Head>

      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>

      <Box m={4}>
        {tran ? (
          <>
            <h2>Kết quả giao dịch nạp chuyển khoản</h2>
            <TranResult {...tran} />
            <Button variant="outlined" onClick={resetBankDeposit}>
              Thực hiện lại giao dịch
            </Button>
          </>
        ) : (
          <MainContent>
            <h1>Nạp chuyển khoản</h1>

            <br />

            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={defaultSpacing}>
                <FormControl fullWidth>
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

                <FormControl fullWidth>
                  <InputLabel id="paygate_id_label">
                    Ngân hàng/Ví điện tử
                  </InputLabel>
                  <Controller
                    name="paygate_id"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="paygate_id_label"
                        label="Ngân hàng/Ví điện tử"
                        sx={defaultSx}
                        size={defaultSize}
                      >
                        {getPaygates.paygates.map(item => (
                          <MenuItem key={item.id} value={item.id}>
                            {item.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>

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
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <PhoneInput
                      {...field}
                      sx={defaultSx}
                      label="Số điện thoại"
                      size={defaultSize}
                      error={!!errors.phone}
                      helperText={
                        errors.phone ? errors.phone.message : user?.name
                      }
                      onBlur={onPhoneBlur}
                      loading={getUserLoading}
                    />
                  )}
                />

                <Controller
                  name="amount"
                  control={control}
                  render={({ field }) => (
                    <NumberInput
                      {...field}
                      isCurrency={true}
                      sx={defaultSx}
                      label="Số tiền"
                      size={defaultSize}
                      error={!!errors.amount}
                      helperText={errors.amount?.message}
                    />
                  )}
                />

                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <TextareaAutosize
                      {...field}
                      size={defaultSize}
                      aria-valuemax={250}
                      minRows={10}
                      style={{ border: '1px solid ', width: 300 }}
                      placeholder="Diễn giải"
                    />
                  )}
                />
              </Stack>

              <Stack direction="row" sx={{ marginTop: 3 }}>
                <LoadingButton
                  loading={loading}
                  type="submit"
                  variant="outlined"
                  disabled={isSubmitDisabled()}
                >
                  Thực hiện
                </LoadingButton>
              </Stack>
            </form>
          </MainContent>
        )}
      </Box>
    </>
  );
};

export default BankDeposit;
