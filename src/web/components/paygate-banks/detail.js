import { yupResolver } from '@hookform/resolvers/yup';
import { Stack, TextField } from '@mui/material';
import { CustomButton } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { paygateBankAction } from 'redux/actions';
import { resources } from 'resources';
import { paygateBankService } from 'services/paygate-bank-service';
import { formatCurrency, formatDateTime } from 'utils';
import * as yup from 'yup';

const minWidth = 250;
const defaultSize = 'small';

const defaultValues = {
  id: 0,
  site_id: 0,
  paygate_id: 0,
  code: '',
  bank_date: new Date(),
  content: '',
  amount: 0,
  user_id: 0,
  tran_id: 0,
  phone: '',
  invoice_id: 0,
  invoice_code: '',
  description: '',
  is_paid: false,
  manage_user_id: 0,
  manage_by: '',
  created: new Date(),
  updated: new Date(),
  updated_by: ''
};

const schema = yup
  .object()
  .shape({
    phone: yup
      .string()
      .matches(/^0\d{9}$/, resources.common.phoneIsInvalidLength),
    invoice_code: yup
      .string()
      .required()
      .typeError('Mã hóa đơn không được để trống')
  })
  .required();

export default function EditPaygateBank({ isAdd }) {
  const [paygateId, setPaygateId] = useState(null);
  const router = useRouter();
  const dispatch = useDispatch();

  const { updatePaygateBank, refresh } = useSelector(x => x.paygateBanks);

  const [data, setData] = useState();

  const BC_data = [
    { uri: '/paygate-banks', label: 'Danh sách bank' },
    { label: isAdd ? 'Thêm mới' : 'Chỉnh sửa' }
  ];

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  useEffect(() => {
    return () => {
      dispatch(paygateBankAction.clearMessage());
    };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const { id } = parse(location.hash, { parseNumbers: true });
      setPaygateId(id);
    }
  }, []);

  // get detail by id
  useEffect(() => {
    if (paygateId) {
      getDetail(paygateId);
    }
  }, [paygateId]);

  useEffect(() => {
    if (!isAdd) {
      const val = { ...defaultValues, ...data };
      reset(val);
    }
  }, [data]);

  //handle notify success
  useEffect(() => {
    const {
      message: { type, content },
      loading
    } = updatePaygateBank;
    if (!loading && type === 'success') {
      toast.success(content);
    }
    if (refresh) {
      getDetail(paygateId);
    }
  }, [updatePaygateBank.message, refresh]);

  //handle notify error
  useEffect(() => {
    const {
      message: { type, content },
      loading
    } = updatePaygateBank;
    if (!loading && type === 'error') {
      toast.error(content);
    }
  }, [updatePaygateBank.message]);

  const handleSubmitForm = (data, e) => {
    e.preventDefault();
    if (!isAdd) {
      const param = {
        id: data.id,
        invoice_code: data.invoice_code,
        phone: data.phone,
        description: data.description
      };
      dispatch(paygateBankAction.editPaygateBank.request(param));
    }
  };

  const getDetail = async paygateId => {
    const param = {
      id: paygateId
    };
    const { response } = await paygateBankService.getDetail(param);
    if (response) {
      setData(response);
    }
  };

  return (
    <Page
      title={(isAdd ? 'Thêm mới' : 'Chỉnh sửa') + 'Paygate banks'}
      BreadcrumbRender={<BreadCrumb options={BC_data} />}
    >
      <Box align="left" fullWidth>
        <form id="form" onSubmit={handleSubmit(handleSubmitForm)}>
          <Stack direction="row" gap={2} flexWrap="wrap" mb={5}>
            <Controller
              name="id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="id"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Website"
                  size={defaultSize}
                  variant="outlined"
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
                  sx={{ minWidth, flex: 1 }}
                  label="Mã ngân hàng"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Code"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="user_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="user_id"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="bank_date"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Ngày thanh toán"
                  size={defaultSize}
                  value={formatDateTime(watch('bank_date'))}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Content"
                  size={defaultSize}
                  variant="outlined"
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
                  sx={{ minWidth, flex: 1 }}
                  label="Tổng giá trị"
                  size={defaultSize}
                  value={formatCurrency(watch('amount'))}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="tran_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Mã giao dịch"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="invoice_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Mã hóa đơn"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Số điện thoại"
                  size={defaultSize}
                  variant="outlined"
                  error={!!errors.phone}
                  helperText={errors.phone?.message}
                />
              )}
            />

            <Controller
              name="invoice_code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Code hóa đơn"
                  size={defaultSize}
                  variant="outlined"
                  error={!!errors.invoice_code}
                  helperText={errors.invoice_code?.message}
                />
              )}
            />
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Mô tả"
                  size={defaultSize}
                  variant="outlined"
                  error={!!errors.description}
                  helperText={errors.description?.message}
                />
              )}
            />
            <Controller
              name="is_paid"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Thanh toán"
                  value={watch('is_paid') ? 'Đã thanh toán' : 'Chưa Thanh toán'}
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="manage_user_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Người dùng quản lý"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="manage_by"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Quản lý bởi"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="created"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Ngày tạo"
                  size={defaultSize}
                  value={formatDateTime(watch('created'))}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="updated"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Ngày cập nhật"
                  value={formatDateTime(watch('updated'))}
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="updated_by"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Cập nhật bởi"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
          </Stack>
          <Stack direction="row" justifyContent="space-between">
            <CustomButton
              content="Quay lại"
              theme="buttonBackSm"
              onClick={() => router.push('/paygate-banks')}
            />
            <CustomButton
              content={isAdd ? 'Thêm mới' : 'Chỉnh sửa'}
              theme="buttonCreateSm"
              disabled={!isDirty || isSubmitting}
              type="submit"
            />
          </Stack>
        </form>
      </Box>
    </Page>
  );
}
