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
import { onlyNumeric, normalWithSpaceAndDot, TRAN_TYPES } from 'utils';
import { toast } from 'react-toastify';
import { FormHelperText } from '@mui/material';

const refundTransactionSchema = yup
  .object()
  .shape({
    trans_id: yup
      .string()
      .required(resources.wallet.tranIdIsRequired)
      .matches(onlyNumeric, resources.wallet.tranIdIsInvalid),
    request_id: yup.string().required(resources.wallet.requestIdIsRequired),
    description: yup.string().required(resources.wallet.descriptionIsRequried)
  })
  .required();

const RefundTransaction = () => {
  // Init.
  const router = useRouter();

  const dispatch = useDispatch();

  const [tranCode, setTranCode] = useState('');
  const [tranCodeError, setTranCodeError] = useState('');
  const [tranTypeId, setTranTypeId] = useState(0);
  const [tranTypeIdError, settranTypeIdError] = useState('');

  const { refund, getTrantypesValid } = useSelector(state => state.wallet);

  const tranTypes = [
    { label: 'Nạp tiền', value: TRAN_TYPES.DEPOSIT },
    { label: 'Thanh toán', value: TRAN_TYPES.PAYMENT },
    { label: 'Chuyển tiền', value: TRAN_TYPES.TRANSFER }
  ];

  const [isTranValid, setIsTranValid] = useState(false);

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
      request_id: '',
      description: ''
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
      if (getTrantypesValid.message.type == 'error') {
        setIsTranValid(false);
      }
      if (getTrantypesValid.message.type == 'success') {
        setIsTranValid(true);
      }
    }
  }, [getTrantypesValid.message]);

  useEffect(() => {
    if (!isDirty) {
      setIsTranValid(false);
    }
  }, []);

  const onSubmit = (data, e) => {
    e.preventDefault();

    dispatch(
      walletAction.refund.request({
        trans_id: data.trans_id,
        description: data.description
      })
    );

    reset(
      { ...null },
      {
        keepDirty: false,
        keepDefaultValues: true,
        keepValues: false
      }
    );
  };

  useEffect(() => {
    if (refund.message) {
      toast(refund.message.content, {
        type: refund.message.type,
        onClose: () => dispatch(walletAction.clearRequestRefundMessage())
      });
    }
  }, [refund.message]);

  return (
    <MainContent>
      <h1>Hủy bỏ giao dịch</h1>
      <Container maxWidth="xs">
        <Stack spacing={2}>
          <br />
          <TextField
            label="Mã code"
            variant="outlined"
            value={tranCode}
            onChange={e => setTranCode(e.target.value)}
            error={tranCodeError.length > 0}
            helperText={tranCodeError}
            inputProps={{ maxLength: 36 }}
          />

          <TextField
            label="Mã loại giao dịch"
            type="number"
            variant="outlined"
            value={tranTypeId}
            onChange={e => setTranTypeId(e.target.value)}
            error={tranTypeIdError.length > 0}
            helperText={tranTypeIdError}
            inputProps={{ maxLength: 10 }}
          />
          <Button
            variant="contained"
            onClick={clickCheckHandler}
            color="primary"
            style={{ height: '55px' }}
          >
            Kiểm tra
          </Button>
        </Stack>
        <br />

        {isTranValid && (
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <Controller
                name="request_id"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <FormControl>
                    <InputLabel id="is-request-id" variant="outlined">
                      Loại giao dịch
                    </InputLabel>
                    <Select
                      labelId="is-request-id"
                      id={name}
                      label="Loại giao dịch"
                      variant="outlined"
                      value={value}
                      onChange={onChange}
                      onBlur={onBlur}
                      error={!!errors.request_id}
                    >
                      {tranTypes.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText error>
                      {errors.request_id?.message}
                    </FormHelperText>
                  </FormControl>
                )}
              />

              <Controller
                name="trans_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <TextField
                    type="text"
                    id={name}
                    label="Mã giao dịch"
                    value={value}
                    inputProps={{ maxLength: 5 }}
                    onBlur={onBlur}
                    onChange={onChange}
                    error={!!errors.trans_id}
                    helperText={errors.trans_id?.message}
                    inputRef={ref}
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
                onClick={() => router.back()}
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
