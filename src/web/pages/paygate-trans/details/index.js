import {
  Button,
  Checkbox,
  TextField,
  Backdrop,
  CircularProgress,
  Paper,
  Stack,
  FormGroup,
  FormControlLabel,
  Link
} from '@mui/material';
import { Box } from '@mui/system';
import { Title } from 'components/common';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { paygateTransAction } from 'redux/actions';
import { styled } from '@mui/material/styles';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePicker } from '@mui/lab';
import {
  websites,
  MSG_TYPES,
  formatDateTime,
  formatDateTimeForUpdate,
  defaultDateFormat,
  defaultDateMask,
  formatNumber
} from 'utils';
import { stringify } from 'query-string';
import { toast } from 'react-toastify';
import { paygateAction } from 'redux/actions/paygate-action';
import useGetUsernameById from 'hooks/useGetUsernameById';
import Head from 'next/head';
import { MainContent } from 'components/layout/common';
const defaultSize = 'small';

const Item = styled(Paper)(({ theme }) => ({
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'left',
  color: theme.palette.text.secondary
}));

const ItemCompact = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(0.5),
  textAlign: 'left',
  color: theme.palette.text.secondary,
  boxShadow: theme.shadows[0]
}));

const schema = yup
  .object({
    payment_date: yup
      .date()
      .nullable()
      .typeError('Ngày thanh toán không hợp lệ')
      .required('Thiếu thông tin ngày thanh toán'),
    wallet_paytype: yup.string(),
    wallet_tran_code: yup.string().required('Thiếu thông tin mã giao dịch'),
    wallet_status: yup.number(),
    wallet_response: yup
      .date()
      .nullable()
      .typeError('Ngày phản hồi không hợp lệ')
  })
  .required();
const PaygateTranDetails = () => {
  const getUsernameById = useGetUsernameById();
  const dispatch = useDispatch();
  const { paygateTran, loading, message, refesh } = useSelector(
    state => state.paygateTran
  );
  const { paygates } = useSelector(state => state.paygate);
  const router = useRouter();
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      payment_date: null,
      wallet_paytype: '',
      wallet_tran_code: '',
      wallet_status: 0,
      wallet_response: null
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });
  const onSubmit = e => {
    e.preventDefault();

    handleSubmit(onUpdatePaygateTran)();
  };

  const onUpdatePaygateTran = values => {
    const { payment_date, wallet_response } = values;

    values = {
      ...values,
      payment_date: formatDateTimeForUpdate(payment_date),
      wallet_response: formatDateTimeForUpdate(wallet_response),
      id: paygateTran.id,
      code: paygateTran.code,
      is_paid: true,
      error_msg: ''
    };

    dispatch(paygateTransAction.updatePaygateTran.request(values));
  };
  const fetchPaygateTran = id => {
    dispatch(paygateTransAction.getPaygateTran.request({ id: id }));
  };

  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      fetchPaygateTran(id);
    }
    dispatch(paygateAction.getPaygates.request());
  }, []);

  useEffect(() => {
    if (paygateTran !== undefined) {
      reset({
        ...paygateTran,
        payment_date:
          paygateTran.payment_date !== undefined
            ? paygateTran.payment_date
            : null,
        wallet_response:
          paygateTran.wallet_response !== undefined
            ? paygateTran.wallet_response
            : null
      });
    }
  }, [paygateTran]);

  useEffect(() => {
    if (
      message !== null &&
      (message.type === MSG_TYPES.SUCCESS || message.type === MSG_TYPES.ERROR)
    ) {
      let { type, content } = message;
      toast(content, {
        type
      });
      dispatch(paygateTransAction.paygateTranscleanMessage());
    }
  }, [message]);

  useEffect(() => {
    if (refesh) {
      fetchPaygateTran(paygateTran?.id);
    }
  }, [refesh]);

  const toInvoiceDetails = id => {
    router.push(
      {
        pathname: '/invoices/details',
        hash: stringify({ id: id })
      },
      null,
      { shallow: true }
    );
  };

  const toTrans = id => {
    router.push({
      pathname: '/trans/details',
      hash: stringify({ id: id })
    });
  };
  return (
    <>
      <Head>
        <title>Chi tiết giao dịch</title>
      </Head>
      <MainContent>
        <Box m={4}>
          <Title name="Chi tiết giao dịch"></Title>
          <Backdrop
            open={loading}
            sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
          >
            <CircularProgress />
          </Backdrop>
          <Stack spacing={2}>
            {paygateTran !== undefined && (
              <Stack direction="row" spacing="3%" style={{ height: 600 }}>
                <Item style={{ width: 600 }}>
                  <h2>Thông tin giao dịch:</h2>
                  <br />
                  ID: {paygateTran.id} <br />
                  Ví điện tử:{' '}
                  {
                    paygates.find(p => p.id === paygateTran.paygate_id)?.name
                  }{' '}
                  <br />
                  Website:{' '}
                  {
                    websites.find(p => p.value === paygateTran.site_id)?.label
                  }{' '}
                  <br />
                  Loại giao dịch:{' '}
                  {paygateTran.is_deposit ? <>Nạp tiền </> : <>Thanh Toán </>}
                  {paygateTran.tran_id > 0 ? (
                    <Link onClick={() => toTrans(paygateTran.tran_id)}>
                      {' '}
                      - Chi tiết giao dịch
                    </Link>
                  ) : (
                    <></>
                  )}{' '}
                  <br />
                  Mã giao dịch: {paygateTran.code} <br />
                  Mã hóa đơn: {paygateTran?.invoice_code ?? ''}
                  {paygateTran.invoice_id > 0 ? (
                    <Link
                      onClick={() => toInvoiceDetails(paygateTran.invoice_id)}
                    >
                      {' '}
                      - Chi tiết hóa đơn
                    </Link>
                  ) : (
                    <></>
                  )}
                  <br />
                  Số tiền: {formatNumber(paygateTran.amount, 0, true)} <br />
                  Khuyến mãi: {formatNumber(paygateTran.bonus, 0, true)} <br />
                  <br />
                  Ngày tạo: {formatDateTime(paygateTran.created)} <br />
                  Người tạo: {getUsernameById(paygateTran.created_by)} <br />
                  Ngày cập nhật: {formatDateTime(paygateTran.updated)} <br />
                  Người cập nhật: {getUsernameById(
                    paygateTran?.updated_by
                  )}{' '}
                  <br />
                </Item>
                <Item style={{ width: 500 }}>
                  <h2>Thanh toán:</h2>
                  <br />
                  <form onSubmit={onSubmit}>
                    <Stack spacing={2}>
                      <Controller
                        name="payment_date"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            {...field}
                            readOnly={paygateTran.is_paid}
                            label="Ví - Ngày thanh toán"
                            labelId="payment_date_label"
                            inputFormat={defaultDateFormat}
                            mask={defaultDateMask}
                            onChange={date => {
                              field.onChange(date);
                            }}
                            renderInput={params => (
                              <TextField
                                {...params}
                                style={{ width: 400 }}
                                size={defaultSize}
                                error={!!errors.payment_date}
                                helperText={errors.payment_date?.message}
                              />
                            )}
                          />
                        )}
                      />
                      <Controller
                        name="wallet_tran_code"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Mã giao dịch"
                            disabled={paygateTran.is_paid}
                            variant="outlined"
                            style={{ width: 400 }}
                            error={!!errors.wallet_tran_code}
                            helperText={errors.wallet_tran_code?.message}
                            size={defaultSize}
                          />
                        )}
                      />
                      <Controller
                        name="wallet_paytype"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Hình thức thanh toán"
                            disabled={paygateTran.is_paid}
                            variant="outlined"
                            style={{ width: 400 }}
                            size={defaultSize}
                          />
                        )}
                      />
                      <Controller
                        name="wallet_status"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Ví - Trạng thái"
                            type="number"
                            disabled={paygateTran.is_paid}
                            variant="outlined"
                            style={{ width: 400 }}
                            size={defaultSize}
                          />
                        )}
                      />
                      <Controller
                        name="wallet_response"
                        control={control}
                        render={({ field }) => (
                          <DatePicker
                            {...field}
                            readOnly={paygateTran.is_paid}
                            label="Ví - Ngày phản hồi"
                            inputFormat={defaultDateFormat}
                            mask={defaultDateMask}
                            onChange={date => {
                              field.onChange(date);
                            }}
                            renderInput={params => (
                              <TextField
                                {...params}
                                style={{ width: 400 }}
                                size={defaultSize}
                                error={!!errors.wallet_response}
                                helperText={errors.wallet_response?.message}
                              />
                            )}
                          />
                        )}
                      />
                      <TextField
                        id="wallet_data"
                        multiline
                        rows={5}
                        disabled
                        label="Ví - Dữ liệu"
                        defaultValue={paygateTran?.wallet_data ?? ''}
                        style={{ height: 170, width: 400 }}
                      />
                    </Stack>
                    <Button
                      id="update_paygate_tran"
                      type="Submit"
                      style={{ display: 'none' }}
                    />
                  </form>
                </Item>
                <Item style={{ width: 400 }}>
                  <h2>Trạng thái:</h2>
                  <br />
                  <TextField
                    defaultValue={paygateTran?.error_msg ?? ''}
                    multiline
                    rows={5}
                    disabled
                    label="Nội dung lỗi"
                    style={{ height: 150, width: 350 }}
                  />
                  <Stack direction="row">
                    <ItemCompact>
                      <FormGroup>
                        <FormControlLabel
                          control={
                            <Checkbox checked={paygateTran.is_error ?? false} />
                          }
                          label="Có lỗi"
                        />
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={paygateTran?.is_credit_card ?? false}
                            />
                          }
                          label="Thẻ tính dụng"
                        />
                        <FormControlLabel
                          control={
                            <Checkbox checked={paygateTran.is_paid ?? false} />
                          }
                          label="Đã thanh toán"
                        />
                        <FormControlLabel
                          control={
                            <Checkbox checked={paygateTran.is_done ?? false} />
                          }
                          label="Hoàn tất"
                        />
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={paygateTran.is_refunded ?? false}
                            />
                          }
                          label="Đã hủy"
                        />
                      </FormGroup>
                    </ItemCompact>
                    <ItemCompact>
                      <Stack spacing={2}>
                        <TextField
                          id="total_process"
                          defaultValue={paygateTran.total_process}
                          disabled={true}
                          size={defaultSize}
                          label="Số lần xử lý"
                        />
                        <DatePicker
                          id="next_process"
                          defaultValue={paygateTran?.next_process ?? null}
                          readOnly
                          onChange={() => 0}
                          renderInput={params => (
                            <TextField
                              {...params}
                              label="Thời gian xử lý kế tiếp"
                              size={defaultSize}
                            />
                          )}
                        />
                      </Stack>
                    </ItemCompact>
                  </Stack>
                </Item>
              </Stack>
            )}
            <Stack direction="row">
              <Button
                style={{ width: 200 }}
                variant="contained"
                disabled={loading}
                size={defaultSize}
                onClick={() => {
                  router.back();
                }}
              >
                Quay lại
              </Button>
              {paygateTran !== undefined && (
                <Button
                  style={{ width: 200, marginLeft: '70%' }}
                  variant="contained"
                  disabled={paygateTran.is_paid || paygateTran.is_refunded}
                  size={defaultSize}
                  onClick={() => {
                    document.getElementById('update_paygate_tran').click();
                  }}
                >
                  Xác nhận thanh toán
                </Button>
              )}
            </Stack>
          </Stack>
        </Box>
      </MainContent>
    </>
  );
};

export default PaygateTranDetails;
