import { Search } from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';
import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextareaAutosize,
  TextField
} from '@mui/material';
import {
  Confirmation,
  DateFilterForm,
  DataTable,
  RenderDate,
  RenderCurrency,
  Title
} from 'components/common';
import CustomButton from 'components/common/custom-button';
import MoneyTextBox from 'components/common/money-textbox';
import SimpleTable from 'components/common/simple-table-design';
import { Box, BreadCrumb, MainContent, Page } from 'components/layout/common';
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
  formatCurrency,
  formatDateTime,
  MSG_TYPES,
  PAYGATE_TRANSFER_STATUS,
  timeDateFormat
} from 'utils';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 300 };
const defaultLimit = 20;
const defaultPage = 1;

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
      pageCount,
      paygateTransferSends,
      loading,
      message: getPaygateTransferSendsMessage
    },
    rejectSend: rejectSendMessage
  } = useSelector(state => state.paygateTransfer);

  const [curPage, setCurPage] = useState(defaultPage);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [itemToReject, setItemToReject] = useState(null);
  const [dateRangeType, setDateRangeType] = useState(
    DATE_RANGE_TYPES.CURRENT_MONTH
  );

  const { control, handleSubmit, reset, getValues, watch, setValue } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  // Lấy params từ hash route.
  useEffect(() => {
    if (location.hash) {
      const data = parse(location.hash, { parseNumbers: true });
      reset(data);
      setCurPage(data.offset / data.limit + 1);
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
        pushRouteAndGetData(data, curPage);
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
      setCurPage(defaultPage);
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
      { label: 'Số tiền', id: 'amount', minWidth: 70, type: 'money' },
      { label: 'Ngày nộp', id: 'created', minWidth: 70, type: 'datetime' },
      { label: 'Trạng thái', id: 'status_name', minWidth: 70 },
      {
        label: 'Ngày xử lý',
        id: 'transfer_date',
        minWidth: 70,
        type: 'datetime'
      },
      { label: 'Ghi chú', id: 'from_comment', minWidth: 70 },
      {
        id: 'functions',
        label: 'Thao tác',
        align: 'right',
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
        <title>{`${resources.paygateTransfer.pageTitle} | ${resources.paygateTransfer.listPageTitle}`}</title>
      </Head>

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Nộp tiền' }]} />}>
        <CustomButton
          onClick={onAdd}
          theme="buttonCreateSm"
          content="Thêm mới"
        />
        <br />
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack direction="row" spacing={defaultSpacing}>
              <FormControl fullWidth sx={defaultSx} size={defaultSize}>
                <InputLabel id="status_label">Trạng thái</InputLabel>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="status_label"
                      label="Trạng thái"
                    >
                      {statuses.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>

              <DateFilterForm
                size={defaultSize}
                value={{
                  error: watch('is_date_error'),
                  keyDate: dateRangeType,
                  beginDate: watch('start_date'),
                  endDate: watch('end_date')
                }}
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
          style={{ maxHeight: 'calc(100vh - 64px)', marginBottom: -32 }}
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
