import { yupResolver } from '@hookform/resolvers/yup';
import { Stack, TextField } from '@mui/material';
import { CustomButton } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { paygateBankAction } from 'redux/actions';
import { resources } from 'resources';
import { FilterKeys } from 'utils';
import * as yup from 'yup';
const minWidth = 250;
const defaultSize = 'small';

const defaultValues = {
  phone: '',
  invoice_code: '',
  description: ''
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
  const router = useRouter();
  const dispatch = useDispatch();
  const [isDisabled, setIsDisabled] = useState(false);
  const { filterPaygateBanks, updatePaygateBank } = useSelector(
    x => x.paygateBanks
  );
  const { result } = filterPaygateBanks;

  const BC_data = [
    { uri: '/paygate-banks', label: 'Danh sách bank' },
    { label: isAdd ? 'Thêm mới' : 'Chỉnh sửa' }
  ];

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const { id } = parse(location.hash, { parseNumbers: true });

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.PaygateBanks)
    );
    dispatch(paygateBankAction.filterPaygateBank.request({ ...dataFilter }));
  }, []);

  const data = useMemo(() => {
    if (!isAdd) {
      return result?.items.find(item => (item.code = id));
    }
  }, [result]);
  console.log(data);

  useEffect(() => {
    if (!isAdd) {
      const val = { ...defaultValues, ...data };
      reset(val);
    }
  }, [data]);

  useEffect(() => {
    if (updatePaygateBank.message.type)
      toast(updatePaygateBank.message.content);
  }, [updatePaygateBank.message.type]);

  //   useEffect(() => {
  //     const { invoice_code, phone, description } = defaultValues;
  //     setIsDisabled(
  //       !(
  //         invoice_code !== data.invoice_code ||
  //         phone !== data.phone ||
  //         description !== data.description
  //       )
  //     );
  //   }, [defaultValues, data?.invoice_code, data?.phone, data?.description]);

  const handleSubmitForm = (data, e) => {
    e.preventDefault();
    if (!isAdd) {
      dispatch(paygateBankAction.editPaygateBank.request({ id: id, ...data }));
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
              name="user_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="paygate_id"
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
                  label="Mã hóa đơn"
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
          </Stack>
          <Stack direction="row" gap={2} flexWrap="wrap" mb={5}>
            <Controller
              name="user_id"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="User_id"
                  size={defaultSize}
                  variant="outlined"
                  disabled
                />
              )}
            />
            <Controller
              name="start_date"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={{ minWidth, flex: 1 }}
                  label="Ngày bắt đầu"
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
              disabled={!isDirty || isSubmitting || isDisabled}
              type="submit"
            />
          </Stack>
        </form>
      </Box>
    </Page>
  );
}
