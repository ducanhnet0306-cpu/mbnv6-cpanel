import { yupResolver } from '@hookform/resolvers/yup';
import {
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
  Stepper,
  TextField
} from '@mui/material';
import { Confirmation, CustomButton } from 'components/common';
import CustomStepLabel from 'components/common/custom-steplabel';
import { BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import useDialog from 'hooks/useDialog';
import Head from 'next/head';
import { processStatuses } from 'pages/vat-invoice-request';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { walletAction } from 'redux/actions';
import { resources } from 'resources';
import { formatCurrency, getTranTypes, TRAN_TYPES } from 'utils';
import * as yup from 'yup';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300, background: 'white' };
const defaultSx2 = { width: 250, background: 'white' };
const defaultSx3 = { width: 500, background: 'white' };
const defaultMaxSx = { width: '100%', maxWidth: 300, background: 'white' };
const defaultMaxSx2 = { width: '100%', maxWidth: 500, background: 'white' };
const buttonSx = { width: 'fit-content' };

const RefundTransaction = () => {
  const dispatch = useDispatch();
  const { step } = useSelector(state => state.wallet);

  useEffect(() => () => dispatch(walletAction.resetState), []);

  return (
    <>
      <Head>
        <title>Hủy bỏ giao dịch</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Hủy bỏ giao dịch' }]} />
        }
      >
        <Stack gap={2}>
          <CustomButton
            content="Nhập lại thông tin"
            onClick={() => dispatch(walletAction.resetState)}
            sx={buttonSx}
          />
          <Stepper activeStep={step} orientation="vertical">
            <Step>
              <CustomStepLabel content="Tìm giao dịch" />
              <StepContent>
                <TransactionBox />
              </StepContent>
            </Step>
            <Step>
              <CustomStepLabel content="Hủy giao dịch" />
              <StepContent>
                <RefundBox />
              </StepContent>
            </Step>
          </Stepper>
        </Stack>
      </Page>
    </>
  );
};

export default RefundTransaction;

const tranTypes = [
  { label: 'Nạp tiền', value: TRAN_TYPES.DEPOSIT },
  { label: 'Thanh toán', value: TRAN_TYPES.PAYMENT },
  { label: 'Chuyển tiền', value: TRAN_TYPES.TRANSFER },
  { label: 'Phí', value: TRAN_TYPES.FEE }
];

const getTransactionSchema = yup
  .object()
  .shape({
    tran_code: yup.string().required(resources.wallet.tranIdIsRequired),
    tran_type_id: yup.string().required(resources.wallet.requestIdIsRequired)
  })
  .required();

function TransactionBox() {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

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
      tran_type_id: TRAN_TYPES.DEPOSIT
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
        tran_code: data.tran_code.trim(),
        tran_type_id: +data.tran_type_id
      })
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack direction={!isMobile ? 'row' : 'column'} spacing={defaultSpacing}>
        <FormControl error={!!errors.tran_type_id}>
          <InputLabel id="tran_type_label">Loại giao dịch</InputLabel>
          <Controller
            name="tran_type_id"
            control={control}
            render={({ field }) => (
              <Select
                labelId="tran_type_label"
                sx={!isMobile ? defaultSx2 : defaultMaxSx}
                size={defaultSize}
                label="Loại giao dịch"
                {...field}
              >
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
        <FormControl>
          <Controller
            name="tran_code"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Mã giao dịch"
                sx={!isMobile ? defaultSx : defaultMaxSx}
                size={defaultSize}
                type="text"
                inputProps={{ maxLength: 36 }}
                error={!!errors.tran_code}
                helperText={errors.tran_code?.message}
              />
            )}
          />
        </FormControl>

        <CustomButton
          content="Kiểm tra"
          type="submit"
          loading={getTrantypesValid.loading}
          disabled={!isDirty || isSubmitting || getTrantypesValid.loading}
        />
      </Stack>
    </form>
  );
}

function WarningConfirm(props) {
  const { dialog, onOk } = props;
  const { display, data } = dialog.state;

  const { refund } = useSelector(state => state.wallet);

  return (
    <Dialog open={display} maxWidth="md" fullWidth disableEscapeKeyDown>
      <DialogTitle>Cảnh báo giao dịch tài khoản</DialogTitle>
      <DialogContent>{data?.message}</DialogContent>
      <DialogActions>
        <Stack sx={{ flex: 1 }} gap={2} direction="row" justifyContent="center">
          <CustomButton
            content="Xác nhận"
            onClick={onOk}
            disabled={refund.loading}
          />
          <CustomButton content="Đóng" onClick={dialog.hide} />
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

const account_is_warning = 'account_is_warning';
/**
 * 3: Đã xuất HĐ
 * 5: Đã xuất hóa đơn nháp
 */
const processStatusesVAT = [3, 5];

function RefundBox() {
  // Init.
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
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
  const [confirmDelete, setConfirmDelete] = useState(false);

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

        if (processStatusesVAT.includes(_currentTran.status_tax)) {
          setConfirmDelete(true);
        }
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
  const onConfirmDeleteTransaction = async () => {
    setConfirmDelete(false);
  };

  const onCancelDeleteTransaction = async () => {
    dispatch(walletAction.resetState);
    setConfirmDelete(false);
  };

  if (confirmDelete) {
    return (
      <Confirmation
        content={
          <div>{`Giao dịch đã được xuất hoá đơn. Bạn có chắc chắn muốn tiếp tục?`}</div>
        }
        open={confirmDelete}
        onConfirm={() => onConfirmDeleteTransaction()}
        onCancel={() => onCancelDeleteTransaction()}
        okTitle="Tiếp tục"
        cancelTitle="Hủy"
        autoClose={false}
      />
    );
  }

  return (
    <>
      <WarningConfirm dialog={warningDialog} onOk={onWarningOk} />
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <h3>Mã giao dịch: {currentTran.code}</h3>
          <h3>Hình thức giao dịch: {getTranTypes(currentTran.tran_type_id)}</h3>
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
                sx={!isMobile ? defaultSx3 : defaultMaxSx2}
              />
            )}
          />
          <Stack
            direction="row"
            justifyContent={!isMobile ? 'rigth' : 'center'}
          >
            <CustomButton
              content="Xác nhận hủy giao dịch"
              type="submit"
              disabled={!isDirty || isSubmitting}
              sx={buttonSx}
            />
          </Stack>
        </Stack>
      </form>
    </>
  );
}
