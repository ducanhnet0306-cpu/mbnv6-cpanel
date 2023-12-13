import { Stack, TextField, Typography } from '@mui/material';
import { CustomButton, SelectFilter, Textarea } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { paygateBankAction } from 'redux/actions';
import { paygateBankService } from 'services/paygate-bank-service';
import { formatDateTime, formatOnlyNumber } from 'utils';

const defaultSize = 'small';
const defaultSxSizeInput = { width: '100%' };
const defaultSxSize = { width: '700px' };
const defaultSizeInfoDetail = { width: '600px' };

const websites = ['Tất cả', 'Muaban', 'Mogi'];

const defaultValueWebsite = [
  { label: 'Muaban', value: 1 },
  { label: 'Mogi', value: 2 }
];

const defaultValues = {
  content: '',
  phone: '',
  invoice_code: '',
  description: '',
  site_id: 0
};

export default function EditPaygateBank({ isAdd }) {
  const [paygateId, setPaygateId] = useState(null);
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { updatePaygateBank, refresh } = useSelector(x => x.paygateBanks);

  const [data, setData] = useState();

  const BC_data = [
    { uri: '/paygate-banks', label: 'Danh sách bank' },
    { label: isAdd ? 'Thêm mới' : 'Cập nhật' }
  ];

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting, isDirty }
  } = useForm({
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
        description: data.description,
        site_id: data.site_id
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
      title={(isAdd ? 'Thêm mới' : 'Cập nhật') + 'Paygate banks'}
      BreadcrumbRender={<BreadCrumb options={BC_data} />}
    >
      <Box align="right" fullWidth>
        <Typography>Thông tin chi tiết</Typography>

        <Stack
          direction={!isMobile ? 'row' : 'column'}
          alignItems="start"
          justifyContent="space-between"
          width={!isMobile ? defaultSizeInfoDetail : defaultSxSizeInput}
        >
          <Stack direction="column" gap={0.3} px={1}>
            <Typography>{`Id:  ${watch('id')}`}</Typography>
            <Typography>{`Ngân hàng:  ${watch('bank_name')}`}</Typography>
            <Typography>{`Mã ngân hàng:  ${watch('code')}`}</Typography>
            <Typography>{`Ngày ngân hàng:  ${formatDateTime(
              watch('bank_date')
            )}`}</Typography>
            <Typography>{`Mã giao dịch:  ${watch('tran_id')}`}</Typography>
            <Typography>{`Số tiền:  ${formatOnlyNumber(
              watch('amount')
            )}`}</Typography>
            <Typography>{`Trạng thái duyệt:  ${
              watch('is_approved') ? 'Đã duyệt' : 'Chưa duyệt'
            }`}</Typography>
          </Stack>

          <Stack direction="column" gap={0.3} px={1}>
            <Typography>{`Trạng thái nạp:  ${
              watch('is_paid') ? 'Đã nạp' : 'Chưa nạp'
            }`}</Typography>
            <Typography>{`Trạng thái xóa:  ${
              watch('is_deleted') ? 'Đã xóa' : 'Chưa xóa'
            }`}</Typography>
            <Typography>{`Mã người quản lý:  ${watch(
              'manage_user_id'
            )}`}</Typography>

            <Typography>{`Người quản lý:  ${
              watch('manage_by') ? watch('manage_by') : ''
            }`}</Typography>
            <Typography>{`Ngày tạo:  ${watch('created_display')}`}</Typography>
            <Typography>{`Người cập nhật:  ${
              watch('updated_by') ? watch('updated_by') : ''
            }`}</Typography>
            <Typography>{`Ngày cập nhật:  ${watch(
              'updated_display'
            )}`}</Typography>
          </Stack>
        </Stack>
      </Box>
      <Box align="left" fullWidth>
        <form
          id="form"
          onSubmit={handleSubmit(handleSubmitForm)}
          style={!isMobile ? defaultSxSize : defaultSxSizeInput}
        >
          <Typography>Thông tin chỉnh sửa</Typography>

          <Stack direction="column" flexWrap="wrap" my={1.5} gap={2}>
            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <SelectFilter
                  {...field}
                  label="Website"
                  dataSource={defaultValueWebsite}
                  size={defaultSize}
                />
              )}
            />
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  label="Mô tả"
                  minRows={5}
                  variant="outlined"
                  width={'100%'}
                  sx={{ background: 'white' }}
                  InputProps={{
                    readOnly: true
                  }}
                />
              )}
            />
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Số điện thoại"
                  size={defaultSize}
                  variant="outlined"
                />
              )}
            />
            <Controller
              name="invoice_code"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Mã hóa đơn"
                  size={defaultSize}
                  variant="outlined"
                />
              )}
            />
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Textarea
                  {...field}
                  label="Ghi chú"
                  variant="outlined"
                  width={'100%'}
                  sx={{ background: 'white' }}
                  value={watch('description')}
                />
              )}
            />
          </Stack>
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            justifyContent="space-between"
            spacing={1}
          >
            <CustomButton
              content="Quay lại"
              theme="buttonBackSm"
              onClick={() => router.push('/paygate-banks')}
            />
            <CustomButton
              content={isAdd ? 'Thêm mới' : 'Cập nhật'}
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
