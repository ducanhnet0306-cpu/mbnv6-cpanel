import { yupResolver } from '@hookform/resolvers/yup';
import {
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Step,
  StepContent,
  StepLabel,
  Stepper,
  TextField
} from '@mui/material';
import useDialog from 'hooks/useDialog';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { walletAction } from 'redux/actions';
import { resources } from 'resources';
import { formatCurrency, normalWithSpaceAndDot, TRAN_TYPES } from 'utils';
import * as yup from 'yup';

const RefundTransaction = () => {
  const dispatch = useDispatch();
  const { step } = useSelector(state => state.wallet);

  useEffect(() => () => dispatch(walletAction.resetState), []);

  return (
    <>
      <h1>Hủy bỏ giao dịch</h1> <br />
      <Stepper activeStep={step} orientation="vertical" sx={{ mb: 2 }}>
        <Step>
          <StepLabel>Tìm giao dịch</StepLabel>
          <StepContent>
            <TransactionBox />
          </StepContent>
        </Step>
        <Step>
          <StepLabel>Hủy giao dịch</StepLabel>
          <StepContent>
            <RefundBox />
          </StepContent>
        </Step>
      </Stepper>
    </>
  );
};

export default RefundTransaction;

const tranTypes = [
  { label: 'Nạp tiền', value: TRAN_TYPES.DEPOSIT },
  { label: 'Thanh toán', value: TRAN_TYPES.PAYMENT },
  { label: 'Chuyển tiền', value: TRAN_TYPES.TRANSFER }
];

const getTransactionSchema = yup
  .object()
  .shape({
    tran_code: yup
      .string()
      .required(resources.wallet.tranIdIsRequired),
    tran_type_id: yup.string().required(resources.wallet.requestIdIsRequired)
  })
  .required();

function TransactionBox() {
  const dispatch = useDispatch();
  const { getTrantypesValid } = useSelector(state => state.wallet);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting, isDirty, errors }
  } = useForm({
    resolver: yupResolver(getTransactionSchema),
    mode: 'onBlur',
    defaultValues: {
      tran_code: '',
      tran_type_id: ''
    }
  });

  useEffect(() => {
    if (getTrantypesValid.message) {
      toast(getTrantypesValid.message.content, {
        type: getTrantypesValid.message.type
      });

      if (getTrantypesValid.message.type == 'success') {
        dispatch(walletAction.setStep.run(1));
      }
    }
  }, [getTrantypesValid.message]);

  const onSubmit = data => {
    dispatch(
      walletAction.getTrantypesValid.request({
        ...data,
        tran_type_id: +data.tran_type_id
      })
    );
  };

  return (
    <Container maxWidth="xs" sx={{ mt: 1 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <Controller
            name="tran_code"
            control={control}
            render={({ field }) => (
              <TextField
                sx={{ minWidth: 300 }}
                {...field}
                type="text"
                label="Mã giao dịch"
                inputProps={{ maxLength: 36 }}
                error={!!errors.tran_code}
                helperText={errors.tran_code?.message}
              />
            )}
          />

          <FormControl sx={{ minWidth: 300 }} error={!!errors.tran_type_id}>
            <InputLabel variant="outlined">Loại giao dịch</InputLabel>
            <Controller
              name="tran_type_id"
              control={control}
              render={({ field }) => (
                <Select label="Loại giao dịch" {...field}>
                  <MenuItem value=""></MenuItem>
                  {tranTypes.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
            <FormHelperText>{errors.tran_type_id?.message}</FormHelperText>
          </FormControl>

          <Button
            variant="contained"
            color="primary"
            style={{ height: '55px' }}
            type="submit"
            disabled={!isDirty || isSubmitting || getTrantypesValid.loading}
          >
            Kiểm tra
          </Button>
        </Stack>
      </form>
    </Container>
  );
}

function WarningConfirm(props) {
  const { dialog, onOk } = props;
  const { display, data } = dialog.state;

  const { refund } = useSelector(state => state.wallet);

  return (
    <Dialog open={display} maxWidth="md" fullWidth disableEscapeKeyDown>
      <DialogTitle>Cảnh báo giao dịch tài khoản</DialogTitle>
      <DialogContent>
        {data?.message}
        <br />
        <i>Mã lỗi: {data?.code}</i>
      </DialogContent>
      <DialogActions>
        <Stack sx={{ flex: 1 }} gap={2} direction="row" justifyContent="center">
          <Button variant="contained" onClick={onOk} disabled={refund.loading}>
            Xác nhận
          </Button>
          <Button color="error" variant="contained" onClick={dialog.hide}>
            Đóng
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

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

const account_is_warning = 'account_is_warning';

function RefundBox() {
  // Init.
  const dispatch = useDispatch();
  const { refund, getTrantypesValid } = useSelector(state => state.wallet);

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(refundTransactionSchema),
    mode: 'onBlur',
    defaultValues: {
      description: ''
    }
  });

  const warningDialog = useDialog();

  const [currentTran, setCurrentTran] = useState({
    trans_id: '',
    code: '',
    paygate_id: 0,
    from_account_no: '',
    to_account_no: '',
    amount: 0,
    bonus: 0
  });

  useEffect(() => {
    if (getTrantypesValid.message) {
      if (getTrantypesValid.message.type == 'success') {
        const {
          response: { tran: _currentTran }
        } = getTrantypesValid;

        setCurrentTran({
          ...currentTran,
          ..._currentTran,
          trans_id: _currentTran.id
        });
      }
    }
  }, [getTrantypesValid.message]);

  useEffect(() => {
    if (refund.message?.type) {
      if (refund.response.code === account_is_warning) {
        warningDialog.setData(refund.response);
        warningDialog.show();
        return;
      } else if (refund.message.type === 'success') {
        dispatch(walletAction.resetState);
      }
      toast(refund.message.content, {
        type: refund.message.type,
        onClose: () => dispatch(walletAction.clearRequestRefundMessage())
      });
    }
  }, [refund.message]);

  const onSubmit = data => {
    onRefundOk();
  };

  function onRefundOk(e, is_confirm = false) {
    const data = getValues();
    dispatch(
      walletAction.refund.request({
        ...currentTran,
        description: data.description,
        is_confirm
      })
    );
  }
  function onWarningOk() {
    onRefundOk(null, true);
    warningDialog.hide();
  }

  return (
    <Container maxWidth="xs" sx={{ mt: 1 }}>
      <WarningConfirm dialog={warningDialog} onOk={onWarningOk} />
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <h3>Mã giao dịch: {currentTran.code}</h3>
          <h3>
            Hình thức giao dịch:{' '}
            {PaygateId_HardCode[currentTran.paygate_id] || ''}
          </h3>
          <h3>Từ tài khoản: {currentTran.from_account_no}</h3>
          <h3>Đến tài khoản: {currentTran.to_account_no}</h3>
          <h3>Số tiền: {formatCurrency(currentTran.amount)}</h3>
          <h3>Khuyến mãi: {formatCurrency(currentTran.bonus)}</h3>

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
                minRows={3}
                multiline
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
    </Container>
  );
}
