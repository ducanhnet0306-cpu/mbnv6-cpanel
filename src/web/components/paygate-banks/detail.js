import { Stack, TextField, Typography } from '@mui/material';
import { CustomButton } from 'components/common';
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

const minWidth = 250;
const defaultSize = 'small';
const defaultSxInput = { width: '50%', background: 'white' };
const defaultSxSizeInput = { width: '100%', background: 'white' };

const websites = ['Tất cả', 'Muaban', 'Mogi'];

const defaultValues = {
  content: '',
  phone: '',
  invoice_code: '',
  description: ''
};

const InfoPayGateBank = ({ label, value }) => {
  const isMobile = useIsMobile();
  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        px={1}
        py={0.5}
        width={!isMobile ? '50%' : '100%'}
      >
        <Typography>{label}</Typography>
        <Typography>{value}</Typography>
      </Stack>
    </>
  );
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
    { label: isAdd ? 'Thêm mới' : 'Chỉnh sửa' }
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
        <form
          id="form"
          onSubmit={handleSubmit(handleSubmitForm)}
          style={!isMobile ? defaultSxInput : defaultSxSizeInput}
        >
          <Typography>Thông tin chỉnh sửa</Typography>

          <Stack direction="column" flexWrap="wrap" my={1.5} gap={2}>
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Diễn giải"
                  size={defaultSize}
                  variant="outlined"
                  multiline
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
                <TextField
                  {...field}
                  label="Ghi chú"
                  size={defaultSize}
                  variant="outlined"
                  multiline
                />
              )}
            />
          </Stack>
          <Stack
            direction={!isMobile ? 'row' : 'coloumn'}
            justifyContent="space-between"
          >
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
        <Stack
          direction="column"
          alignItems="start"
          justifyContent="flex-start"
          mt={2.5}
          width={!isMobile ? '70%' : '100%'}
        >
          <Typography>Thông tin chi tiết</Typography>
          <InfoPayGateBank label="Id:" value={watch('id')} />
          <InfoPayGateBank
            label="Website:"
            value={websites[watch('site_id')]}
          />
          <InfoPayGateBank label="Ngân hàng:" value={watch('bank_name')} />
          <InfoPayGateBank label="Mã ngân hàng:" value={watch('code')} />
          <InfoPayGateBank
            label="Ngày ngân hàng:"
            value={formatDateTime(watch('bank_date'))}
          />
          <InfoPayGateBank label="Mã giao dịch:" value={watch('tran_id')} />
          <InfoPayGateBank
            label="Số tiền:"
            value={formatOnlyNumber(watch('amount'))}
          />
          <InfoPayGateBank
            label="Trạng thái duyệt:"
            value={watch('is_approved') ? 'Đã duyệt' : 'Chưa duyệt'}
          />
          <InfoPayGateBank
            label="Trạng thái thanh toán:"
            value={watch('is_paid') ? 'Đã thanh toán' : 'Chưa thanh toán'}
          />
          <InfoPayGateBank
            label="Trạng thái xóa:"
            value={watch('is_deleted') ? 'Đã xóa' : 'Chưa xóa'}
          />
          <InfoPayGateBank
            label="Mã người quản lý:"
            value={watch('manage_user_id')}
          />
          <InfoPayGateBank label="Người quản lý:" value={watch('manage_by')} />
          <InfoPayGateBank label="Ngày tạo:" value={watch('created_display')} />
          <InfoPayGateBank
            label="Người cập nhật:"
            value={watch('updated_by')}
          />
          <InfoPayGateBank
            label="Ngày cập nhật:"
            value={watch('updated_display')}
          />
        </Stack>
      </Box>
    </Page>
  );
}
