import {
  MenuItem,
  Stack,
  TextareaAutosize,
  TextField,
  useMediaQuery
} from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  DateFilterForm
} from 'components/common';
import CustomButton from 'components/common/custom-button';
import MoneyTextBox from 'components/common/money-textbox';
import SimpleTable from 'components/common/simple-table-design';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { paygateTransferAction } from 'redux/actions';
import { resources } from 'resources';
import {
  DATE_RANGE_TYPES,
  defaultDateTimeFormat,
  DeviceWidth,
  formatDateTime,
  MSG_TYPES,
  PAYGATE_TRANSFER_STATUS
} from 'utils';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 200 };
const defaultLimit = 20;

const statuses = [
  { label: 'Tất cả', value: 0 },
  { label: 'Chưa nhận', value: PAYGATE_TRANSFER_STATUS.NOT_RECEIVED },
  { label: 'Đã nhận', value: PAYGATE_TRANSFER_STATUS.ACCEPTED },
  { label: 'Đã hủy', value: PAYGATE_TRANSFER_STATUS.DELETED },
  { label: 'Không nhận', value: PAYGATE_TRANSFER_STATUS.REJECT }
];

const formDefaultValues = {
  status: statuses[1].value,
  start_date: '',
  end_date: '',
  is_date_error: false,
  offset: 0,
  limit: defaultLimit
};

const PaygateTransferSend = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    getPaygateTransferSends: {
      total,
      paygateTransferSends,
      message: getPaygateTransferSendsMessage,
      loading
    },
    rejectSend: rejectSendMessage
  } = useSelector(state => state.paygateTransfer);

  const [openConfirm, setOpenConfirm] = useState(false);
  const [itemToReject, setItemToReject] = useState(null);
  const [dateRangeType, setDateRangeType] = useState(
    DATE_RANGE_TYPES.CURRENT_MONTH
  );

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  const { control, handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  // Lấy params từ hash route.
  useEffect(() => {
    if (location.hash) {
      const data = parse(location.hash, { parseNumbers: true });
      reset(data);
      filterData(data);
    }
  }, []);

  // Clean reducer when unmount.
  useEffect(() => {
    return () =>
      dispatch(paygateTransferAction.clearAllGetPaygateTransferSends());
  }, []);

  // Get data message.
  useEffect(() => {
    if (getPaygateTransferSendsMessage.content) {
      const { content, type } = getPaygateTransferSendsMessage;
      toast(content, { type });
    }
  }, [getPaygateTransferSendsMessage]);

  // Reject message.
  useEffect(() => {
    if (rejectSendMessage.content) {
      const { content, type } = rejectSendMessage;
      toast(content, { type });
      // Fetch lại data.
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        pushRouteAndGetData(data);
      }
    }
  }, [rejectSendMessage]);

  const filterData = data => {
    dispatch(paygateTransferAction.getPaygateTransferSends.request(data));
  };

  const onSubmit = data => {
    if (!data.is_date_error) {
      const { is_date_error, ...rest } = data;
      // Reset trang đầu tiên.
      pushRouteAndGetData({ ...rest, offset: 0 });
    }
  };

  /** router.push có hash, sau đó dispatch lấy data. */
  const pushRouteAndGetData = data => {
    router.push({ hash: stringify(data) }, undefined, { shallow: true });
    filterData(data);
  };

  const onAdd = () => {
    router.push({ pathname: router.pathname + '/add' }, undefined, {
      shallow: true
    });
  };

  const onReject = item => {
    setOpenConfirm(true);
    setItemToReject(item);
  };

  const onConfirmReject = item => {
    setOpenConfirm(false);
    setItemToReject(null);
    const { id, to_comment } = item;
    dispatch(paygateTransferAction.rejectSend.request({ id, to_comment }));
  };

  const onCancelReject = () => {
    setOpenConfirm(false);
    setItemToReject(null);
  };

  const pageChangeHandler = type => {
    return v => onPageChange((v - 1) * getValues('limit'));
  };
  const onPageChange = offset => {
    let data = getValues();
    data = { ...data, offset: offset };
    reset(data);
    pushRouteAndGetData(data);
  };

  const onDateChange = ({ error, beginDate, endDate, keyDate }) => {
    if (!error) {
      setValue('start_date', beginDate);
      setValue('end_date', endDate);
      setDateRangeType(keyDate);
    }
    setValue('is_date_error', error);
  };

  const columns = useMemo(
    () => [
      { label: 'Stt', id: 'index', type: 'index', minWidth: 70 },
      { label: 'Người nhận', id: 'to_paygate_name', minWidth: 170 },
      {
        label: 'Số tiền',
        id: 'amount',
        minWidth: 70,
        type: 'money',
        align: 'left'
      },
      { label: 'Ngày nộp', id: 'created', minWidth: 70, type: 'datetime' },
      { label: 'Trạng thái', id: 'status_name', minWidth: 70 },
      {
        label: 'Ngày xử lý',
        id: 'transfer_date',
        minWidth: 70,
        type: 'datetime'
      },
      { label: 'Ghi chú', id: 'from_comment', minWidth: 170 },
      {
        id: 'functions',
        label: 'Thao tác',
        align: 'right',
        minWidth: 100,
        render: item => {
          const { status } = item;
          return (
            <Stack alignItems="flex-end">
              {status === PAYGATE_TRANSFER_STATUS.NOT_RECEIVED && (
                <CustomButton content="Hủy" onClick={() => onReject(item)} />
              )}
            </Stack>
          );
        }
      }
    ],
    []
  );

  return (
    <>
      <Head>
        <title>Nộp công nợ</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={<BreadCrumb options={[{ label: 'Nộp công nợ' }]} />}
      >
        <CustomButton
          onClick={onAdd}
          theme="buttonCreateSm"
          content="Thêm mới"
          sx={{ marginBottom: '10px' }}
        />

        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
              justifyContent={isMobile ? 'center' : ''}
            >
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    size={defaultSize}
                    label="Trạng thái"
                    sx={defaultSx}
                  >
                    {statuses.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />

              <DateFilterForm
                size={defaultSize}
                width={200}
                value={{
                  error: watch('is_date_error'),
                  keyDate: dateRangeType,
                  beginDate: watch('start_date'),
                  endDate: watch('end_date')
                }}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                onChange={onDateChange}
              />

              <CustomButton
                theme="buttonSearchSm"
                content="Tìm kiếm"
                type="submit"
              />
            </Stack>
          </form>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{
            marginBottom: -14,
            overflow: 'visible'
          }}
        >
          <SimpleTable
            total={total}
            columns={columns}
            rows={paygateTransferSends || []}
            page={1 + Math.floor(getValues('offset') / defaultLimit)}
            count={Math.ceil(total / defaultLimit)}
            onPageChange={pageChangeHandler('page')}
          />
        </Box>

        {itemToReject && (
          /* Confirmations */
          <Confirmation
            title="Xác nhận hủy"
            cancelTitle="Bỏ qua"
            content={
              <Stack spacing={defaultSpacing}>
                <TextField
                  disabled
                  value={itemToReject.to_paygate_name}
                  label="Người nhận"
                />
                <TextField
                  disabled
                  value={formatDateTime(
                    itemToReject.created,
                    defaultDateTimeFormat
                  )}
                  label="Ngày nộp"
                />
                <MoneyTextBox
                  disabled
                  value={itemToReject.amount}
                  label="Số tiền"
                  size="medium"
                  width={200}
                />
                <TextField
                  id="to_comment"
                  label="Chú thích"
                  multiline
                  maxRows={5}
                  value={itemToReject.to_comment}
                  onChange={e =>
                    setItemToReject({
                      ...itemToReject,
                      to_comment: e.target.value
                    })
                  }
                  InputProps={{
                    inputComponent: TextareaAutosize,
                    inputProps: {
                      minRows: 3,
                      style: {
                        resize: 'auto'
                      }
                    }
                  }}
                />
              </Stack>
            }
            open={openConfirm}
            data={itemToReject}
            onConfirm={onConfirmReject}
            onCancel={onCancelReject}
          />
        )}
      </Page>
    </>
  );
};

export default PaygateTransferSend;
