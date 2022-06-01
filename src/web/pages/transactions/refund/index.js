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
import { Dialog } from '@mui/material';
import { DialogTitle } from '@mui/material';
import { DialogContent } from '@mui/material';
import { DialogActions } from '@mui/material';
import useDialog from 'hooks/useDialog';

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
    getValues,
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

  const refundDialog = useDialog();
  const warningDialog = useDialog();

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

    refundDialog.show();
  };

  function onRefundOk(e, is_confirm = false) {
    const data = getValues();
    dispatch(
      walletAction.refund.request({
        trans_id: data.trans_id,
        description: data.description,
        is_confirm
      })
    );
    refundDialog.hide();
  }
  function onWarningOk() {
    onRefundOk(null, true);
    warningDialog.hide();
  }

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

      <RefundConfirm dialog={refundDialog} onOk={onRefundOk} />
      <WarningConfirm dialog={warningDialog} onOk={onWarningOk} />
    </MainContent>
  );
};

export default RefundTransaction;

function RefundConfirm(props) {
  const { dialog, onOk } = props;
  const { display } = dialog.state;

  const { refund } = useSelector(state => state.wallet);

  return (
    <Dialog open={display} maxWidth="md" fullWidth disableEscapeKeyDown>
      <DialogTitle>Xác nhận hủy giao dịch</DialogTitle>
      <DialogContent>Bạn có muốn hủy giao dịch này</DialogContent>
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
