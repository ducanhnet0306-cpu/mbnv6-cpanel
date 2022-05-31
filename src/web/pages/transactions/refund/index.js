import * as yup from 'yup';
import {
  Button,
  Container,
  Stack,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { walletAction } from 'redux/actions';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { resources } from 'resources';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  onlyNumeric,
  normalWithSpaceAndDot,
  TRAN_TYPES,
  formatCurrency
} from 'utils';
import { toast } from 'react-toastify';
import { FormHelperText } from '@mui/material';

const refundTransactionSchema = yup
  .object()
  .shape({
    description: yup.string().required(resources.wallet.descriptionIsRequried)
  })
  .required();

const PaygateId_HardCode = {
  1: 'Nạp tiền',
  3: 'Thanh toán',
  4: 'Chuyển tiền'
};

const RefundTransaction = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [tranCode, setTranCode] = useState('');
  const [tranCodeError, setTranCodeError] = useState('');
  const [tranTypeId, setTranTypeId] = useState(TRAN_TYPES.DEPOSIT);
  const [tranTypeIdError, settranTypeIdError] = useState('');

  const { refund, getTrantypesValid } = useSelector(state => state.wallet);

  const tranTypes = [
    { label: 'Nạp tiền', value: TRAN_TYPES.DEPOSIT },
    { label: 'Thanh toán', value: TRAN_TYPES.PAYMENT },
    { label: 'Chuyển tiền', value: TRAN_TYPES.TRANSFER }
  ];

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(refundTransactionSchema),
    mode: 'onBlur',
    defaultValues: {
      trans_id: '',
      description: '',
      code: '',
      paygate_id: 0,
      from_account_no: '',
      to_account_no: '',
      amount: 0,
      bonus: 0
    }
  });

  const clickCheckHandler = () => {
    if (!tranCode) {
      setTranCodeError(resources.wallet.tranCodeIsRequired);
    } else {
      setTranCodeError('');
    }

    if (tranTypeId < 0 || !tranTypeId) {
      settranTypeIdError(resources.wallet.tranTypeIdInvalid);
    } else {
      settranTypeIdError('');
    }

    if (normalWithSpaceAndDot.test(tranCode) && tranTypeId) {
      dispatch(
        walletAction.getTrantypesValid.request({
          tran_code: tranCode,
          tran_type_id: tranTypeId
        })
      );
    }
  };

  useEffect(() => {
    if (getTrantypesValid.message) {
      toast(getTrantypesValid.message.content, {
        type: getTrantypesValid.message.type,
        onClose: () =>
          dispatch(walletAction.clearRequestTrantypesValidMessage())
      });

      if (getTrantypesValid.message.type == 'success') {
        const {
          response: { tran: currentTran }
        } = getTrantypesValid;

        reset({
          ...currentTran,
          trans_id: currentTran.id,
          description: ''
        });
      }
    }
  }, [getTrantypesValid.message]);

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(
      walletAction.refund.request({
        trans_id: data.trans_id,
        description: data.description
      })
    );
  };

  useEffect(() => {
    if (refund.message) {
      toast(refund.message.content, {
        type: refund.message.type,
        onClose: () => dispatch(walletAction.clearRequestRefundMessage())
      });
      if (refund.message.type === 'success') {
        dispatch(walletAction.resetState);
      }
    }
  }, [refund.message]);

  let currentTran = null;
  if (getTrantypesValid.response && getTrantypesValid.response.tran) {
    currentTran = getTrantypesValid.response.tran;
  }

  return (
    <MainContent>
      <h1>Hủy bỏ giao dịch</h1>
      <Container maxWidth="xs">
        {!currentTran && (
          <>
            <Stack spacing={2}>
              <br />
              <TextField
                label="Mã giao dịch"
                variant="outlined"
                value={tranCode}
                onChange={e => setTranCode(e.target.value)}
                error={tranCodeError.length > 0}
                helperText={tranCodeError}
                inputProps={{ maxLength: 36 }}
              />

              <FormControl>
                <InputLabel variant="outlined">Loại giao dịch</InputLabel>
                <Select
                  label="Loại giao dịch"
                  variant="outlined"
                  value={tranTypeId}
                  onChange={e => setTranTypeId(e.target.value)}
                >
                  {tranTypes.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                variant="contained"
                onClick={clickCheckHandler}
                color="primary"
                style={{ height: '55px' }}
                disabled={getTrantypesValid.loading}
              >
                Kiểm tra
              </Button>
            </Stack>
            <br />
          </>
        )}

        {currentTran && (
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <Controller
                name="code"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="text"
                    label="Mã giao dịch"
                    inputProps={{ maxLength: 5 }}
                    disabled
                  />
                )}
              />
              <Controller
                name="paygate_id"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="text"
                    label="Hình thức giao dịch"
                    inputProps={{ maxLength: 5 }}
                    value={PaygateId_HardCode[field.value] || ''}
                    disabled
                  />
                )}
              />
              <Controller
                name="from_account_no"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="text"
                    label="Từ tài khoản"
                    inputProps={{ maxLength: 5 }}
                    disabled
                  />
                )}
              />
              <Controller
                name="to_account_no"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="text"
                    label="Đến tài khoản"
                    inputProps={{ maxLength: 5 }}
                    disabled
                  />
                )}
              />
              <Controller
                name="amount"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="text"
                    label="Số tiền"
                    inputProps={{ maxLength: 5 }}
                    value={formatCurrency(field.value)}
                    disabled
                  />
                )}
              />
              <Controller
                name="bonus"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    type="text"
                    label="Khuyến mãi"
                    inputProps={{ maxLength: 5 }}
                    value={formatCurrency(field.value)}
                    disabled
                  />
                )}
              />
              <Controller
                name="description"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    type="text"
                    id={name}
                    label="Diễn giải"
                    value={value}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                    inputRef={ref}
                  />
                )}
              />
              <Button
                style={{ height: '55px' }}
                type="submit"
                variant="contained"
                color="primary"
                disabled={!isDirty || isSubmitting}
              >
                Thực hiện
              </Button>

              <Button
                style={{ height: '55px' }}
                variant="contained"
                onClick={() => dispatch(walletAction.resetState)}
              >
                Back
              </Button>
            </Stack>
          </form>
        )}
        <br />
      </Container>
    </MainContent>
  );
};

export default RefundTransaction;
