import {
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Stack,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { resources } from 'resources';
import { MSG_TYPES, phonePattern } from 'utils';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { NumberInput, PhoneInput } from 'components/common';
import Head from 'next/head';
import { depositAction, userAction } from 'redux/actions';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { TranResult } from 'components/trans';
import { parse } from 'query-string';
import { userServices } from 'services';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };

const schema = yup
  .object({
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
  phone: '',
  amount: '',
  description: ''
};

const CashDeposit = () => {
  const dispatch = useDispatch();

  const cashDeposit = useSelector(state => state.deposit);
  const { requestDeposit } = useSelector(state => state.user);

  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [getUserLoading, setGetUserLoading] = useState(false);
  const [phoneInHash, setPhoneInHash] = useState('');

  const {
    control,
    reset,
    handleSubmit,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Clear redux state when unmount.
  useEffect(() => {
    return () => {
      dispatch(userAction.clearRequestDeposit());
      dispatch(depositAction.clearDeposit());
    };
  }, []);

  useEffect(() => {
    const { phone } = parse(location.hash);
    if (phone) {
      setValue('phone', phone);
      setPhoneInHash(phone);
      onPhoneBlur();
    }
  }, [location.hash]);

  useEffect(() => {
    if (requestDeposit.response) {
      const {
        site_id,
        agent_id: agent_user_id,
        bonus
      } = requestDeposit.response;
      // user_id là người được nạp tiền, k phải người thực hiện giao dịch.
      const { id: user_id } = user;
      const { phone, amount, description } = getValues();
      const cashDepositParam = {
        site_id,
        user_id,
        phone,
        agent_user_id,
        amount,
        bonus,
        description
      };
      dispatch(depositAction.cashDeposit.request(cashDepositParam));
    } else if (requestDeposit.message.content) {
      toast(requestDeposit.message.content, {
        type: requestDeposit.type
      });
    }

    if (requestDeposit?.message?.type === MSG_TYPES.ERROR) {
      setLoading(false);
    }
  }, [requestDeposit]);

  useEffect(() => {
    if (cashDeposit.message.content) {
      toast(cashDeposit.message.content, {
        type: cashDeposit.message.type
      });
    }

    if (loading) {
      setLoading(false);
    }
  }, [cashDeposit]);

  const onSubmit = async data => {
    // Kiểm tra sđt 1 lần nữa.
    const user = await onPhoneBlur();
    if (user) {
      setLoading(true);
      const { id: user_id } = user;
      const amount = data.amount;
      dispatch(userAction.requestDeposit.request({ amount, user_id }));
    }
  };

  const onPhoneBlur = async () => {
    const phone = getValues('phone');
    if ((!user || user.phone !== phone) && phonePattern.test(phone)) {
      setGetUserLoading(true);
      const { response, success } = await userServices.getByPhone({ phone });
      if (success) {
        setUser(response);
        clearErrors('phone');
      } else {
        setUser(null);
        setError('phone', { type: 'value', message: response.message });
      }
      setGetUserLoading(false);
      return success ? response : null;
    }
    return user;
  };

  // Reset reducer liên quan và form.
  const resetCashDeposit = () => {
    dispatch(userAction.clearRequestDeposit());
    dispatch(depositAction.clearDeposit());
    reset({ ...defaultValues, phone: phoneInHash });

    // Reset user.
    if (!phoneInHash) {
      setUser(null);
    }
  };

  const isSubmitDisabled = () =>
    cashDeposit.loading || Object.keys(errors).length > 0;

  return (
    <>
      <Head>
        <title>{`${resources.deposit.pageTitle} | ${resources.deposit.cashDepositPageTitle}`}</title>
      </Head>

      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>

      <Box m={4}>
        {cashDeposit.tran ? (
          <>
            <h2>Kết quả giao dịch nạp tiền mặt</h2>
            <TranResult {...cashDeposit.tran} />
            <Button variant="outlined" onClick={resetCashDeposit}>
              Thực hiện lại giao dịch
            </Button>
          </>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={defaultSpacing}>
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
                  <TextField
                    {...field}
                    sx={defaultSx}
                    label="Diễn giải"
                    size={defaultSize}
                  />
                )}
              />
            </Stack>

            <Stack direction="row" sx={{ marginTop: 3 }}>
              <Button
                type="submit"
                variant="outlined"
                disabled={isSubmitDisabled()}
              >
                Thực hiện
              </Button>
            </Stack>
          </form>
        )}
      </Box>
    </>
  );
};

export default CashDeposit;
