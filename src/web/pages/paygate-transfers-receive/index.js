import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextareaAutosize,
  TextField
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { DateFilterForm } from 'components/common/date-filter';
import { useMemo, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { paygateTransferAction, walletPaygateAction } from 'redux/actions';
import { useRouter } from 'next/router';
import { stringify, parse } from 'query-string';
import { toast } from 'react-toastify';
import {
  defaultDateTimeFormat,
  MSG_TYPES,
  PAYGATE_TRANSFER_STATUS,
  DATE_RANGE_TYPES
} from 'utils';
import { format } from 'date-fns';
import { walletPaygateServices } from 'services';
import ComboBox from 'components/common/combobox';
import MoneyTextBox from 'components/common/money-textbox';
import SimpleTable from 'components/common/simple-table-design';
import { BreadCrumb, Page } from 'components/layout/common';
import { Box } from 'components/layout/common';
import CustomButton from 'components/common/custom-button';
import Head from 'next/head';
import { useIsMobile } from 'hooks';
import { BackdropLoading } from 'components/common';

const defaultSpacing = 2;
const defaultSx = { width: 200 };
const defaultLimit = 20;
const defaultSize = 'small';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 100
    }
  }
};

const status = [
  { label: 'Tất cả', value: 0 },
  { label: 'Chưa nhận', value: PAYGATE_TRANSFER_STATUS.NOT_RECEIVED },
  { label: 'Đã nhận', value: PAYGATE_TRANSFER_STATUS.ACCEPTED },
  { label: 'Đã hủy', value: PAYGATE_TRANSFER_STATUS.DELETED },
  { label: 'Không nhận', value: PAYGATE_TRANSFER_STATUS.REJECT }
];

const dateTypes = [
  { label: 'Ngày nộp', value: 0 },
  { label: 'Ngày xử lí', value: 1 }
];

const option_all = { name: 'Tất cả', paygate_id: 0 };
const option_send_my_self = { name: 'Tôi nộp', paygate_id: -1 };
const option_receive_my_self = { name: 'Tôi nhận', paygate_id: -1 };

const formDefaultValues = {
  from_paygate_id: 0,
  to_paygate_id: 0,
  date_type: 0,
  status: status[1].value,
  start_date: '',
  end_date: '',
  key_date: DATE_RANGE_TYPES.CURRENT_MONTH,
  is_date_error: false,
  offset: 0,
  limit: defaultLimit
};

const PaygateTransfers = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [openReceive, setOpenReceive] = useState(false);
  const [openReject, setOpenReject] = useState(false);
  const [toComment, setToComment] = useState('');
  const [errorToComment, setErrorToComment] = useState(false);
  const [senders, setSenders] = useState([]);
  const [receiver, setReceiver] = useState([]);
  const [unmounted, setUnmounted] = useState(false);

  const [paygateTransfersItem, setPaygateTransferItem] = useState({
    fromPaygate: '',
    transferDate: '',
    amount: 0,
    fromComment: '',
    toComment: '',
    id: ''
  });

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useIsMobile();

  const { control, handleSubmit, getValues, setValue, reset, watch } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const {
    GetPaygateTransfers: {
      total,
      amount_total: amountTotal,
      paygateTransfers,
      message: getPaygateTransfersMessage,
      loading
    },
    updateReceive: updateReceiveMessage,
    updateReject: updateRejectMessage
  } = useSelector(state => state.paygateTransfer);

  const handleClickOpenReceive =
    (id, from_paygate_name, transfer_date, amount) => event => {
      setOpenReceive(true);

      setPaygateTransferItem({
        ...paygateTransfersItem,
        fromPaygate: from_paygate_name,
        transferDate: format(new Date(transfer_date), defaultDateTimeFormat),
        amount: amount,
        id: id
      });
    };

  const handleCloseReceive = () => {
    setOpenReceive(false);
  };

  const handleClickOpenNotReceive =
    (id, from_paygate_name, transfer_date, amount, from_comment, to_comment) =>
    event => {
      setOpenReject(true);
      setPaygateTransferItem({
        ...paygateTransfersItem,
        fromPaygate: from_paygate_name,
        transferDate: format(new Date(transfer_date), defaultDateTimeFormat),
        amount: amount,
        id: id,
        from_comment: from_comment,
        to_comment: to_comment
      });
    };

  const handleCloseNotReceive = () => {
    setOpenReject(false);
  };

  const updateReceive = () => {
    setOpenReceive(false);
    dispatch(
      paygateTransferAction.updateReceive.request({
        id: paygateTransfersItem.id
      })
    );
  };

  const updateReject = () => {
    if (toComment == '' || toComment == undefined) {
      setErrorToComment(true);
      return;
    } else {
      setErrorToComment(false);
    }
    setOpenReject(false);
    dispatch(
      paygateTransferAction.updateReject.request({
        id: paygateTransfersItem.id,
        to_comment: toComment
      })
    );
  };

  const filterPaygateTransfers = data => {
    dispatch(paygateTransferAction.getPaygateTransfers.request(data));
  };

  const getPaygatesStaffs = () => {
    dispatch(walletPaygateAction.getPaygatesStaffs.request());
  };

  const pushRouteAndGetPaygateTransfers = (data, offset) => {
    if (offset < 0) offset = 0;
    data = { ...data, offset: offset };
    reset(data);
    router.push(
      { pathname: '/paygate-transfers-receive', hash: stringify(data) },
      undefined,
      {
        shallow: true
      }
    );
    filterPaygateTransfers(data);
  };

  const onSubmit = data => {
    pushRouteAndGetPaygateTransfers(data, 0);
  };

  function pageChangeHandler(type) {
    const data = getValues();
    return v => pushRouteAndGetPaygateTransfers(data, (v - 1) * defaultLimit);
  }

  const onDateChange = ({ error, beginDate, endDate, keyDate }) => {
    if (!error) {
      setValue('start_date', beginDate);
      setValue('end_date', endDate);
      setValue('key_date', keyDate);
    }
    setValue('is_date_error', error);
  };

  useEffect(() => {
    if (location.hash) {
      let params = parse(location.hash, { parseNumbers: true });
      reset(params);
      filterPaygateTransfers(params);
    }
    getPaygatesStaffs();
  }, []);

  useEffect(() => {
    if (updateReceiveMessage.content) {
      const { content, type } = updateReceiveMessage;
      toast(content, { type });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        pushRouteAndGetPaygateTransfers(data, data.offset);
      }
    }
  }, [updateReceiveMessage]);

  useEffect(() => {
    if (updateRejectMessage.content) {
      const { content, type } = updateRejectMessage;
      toast(content, { type });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        pushRouteAndGetPaygateTransfers(data, data.offset);
      }
    }
  }, [updateRejectMessage]);

  useEffect(() => {
    if (getPaygateTransfersMessage.content) {
      const { content, type } = getPaygateTransfersMessage;
      toast(content, { type });
    }
  }, [getPaygateTransfersMessage]);

  // Clear all when unmount.
  useEffect(() => {
    return () => {
      setUnmounted(true);
    };
  }, []);

  // Gọi api lấy data cho Select.
  useEffect(() => {
    getSenders();
    getReceivers();
  }, []);

  const getSenders = async () => {
    const { response, success } = await walletPaygateServices.getSenders();
    if (unmounted === false) {
      if (success) {
        setSenders([option_all, option_send_my_self, ...response]);
      }
    }
  };

  const getReceivers = async () => {
    const { response, success } = await walletPaygateServices.getReceivers();
    if (unmounted === false) {
      if (success) {
        setReceiver([option_all, option_receive_my_self, ...response]);
      }
    }
  };

  const renderActions = item => {
    const {
      id,
      from_paygate_name,
      transfer_date,
      amount,
      from_comment,
      to_comment,
      status
    } = item;
    return (
      <Stack direction="row" spacing={defaultSpacing}>
        {status === PAYGATE_TRANSFER_STATUS.NOT_RECEIVED && (
          <>
            <CustomButton
              content="Nhận tiền"
              onClick={handleClickOpenReceive(
                id,
                from_paygate_name,
                transfer_date,
                amount
              )}
            />
            <CustomButton
              content="Không nhận"
              onClick={handleClickOpenNotReceive(
                id,
                from_paygate_name,
                transfer_date,
                amount,
                from_comment,
                to_comment
              )}
            />
          </>
        )}
      </Stack>
    );
  };

  const columns = useMemo(() => [
    { label: 'Stt', id: 'index', type: 'index', minWidth: 50 },
    { label: 'Người nộp', id: 'from_paygate_name', minWidth: 100 },
    { label: 'Người nhận', id: 'to_paygate_name', minWidth: 170 },
    {
      label: 'Số tiền',
      id: 'amount',
      minWidth: 100,
      type: 'money',
      align: 'left'
    },
    { label: 'Ngày nộp', id: 'transfer_date', minWidth: 100, type: 'datetime' },
    { label: 'Trạng thái', id: 'status_name', minWidth: 150 },
    { label: 'Ngày xử lý', id: 'accepted_at', minWidth: 170, type: 'datetime' },
    { label: 'Ghi chú', id: 'from_comment', minWidth: 170 },
    {
      id: 'actions',
      align: 'right',
      label: 'Thao tác',
      minWidth: 50,
      render: item => renderActions(item)
    }
  ]);

  return (
    <>
      <Head>
        <title>Nhận công nợ</title>
      </Head>
      <Page
        BreadcrumbRender={<BreadCrumb options={[{ label: 'Nhận công nợ' }]} />}
      >
        <BackdropLoading loading={loading} />
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={{ xs: 1, sm: 2, md: 2 }}>
              <Stack
                direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                alignItems="center"
              >
                <FormControl>
                  <InputLabel id="status_label">Trạng thái</InputLabel>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="status"
                        label="Trạng thái"
                        sx={defaultSx}
                        size={defaultSize}
                        MenuProps={MenuProps}
                      >
                        {status.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  ></Controller>
                </FormControl>

                <FormControl>
                  <Controller
                    name="from_paygate_id"
                    control={control}
                    render={({ field: { onChange, value, onBlur } }) => (
                      <ComboBox
                        size={defaultSize}
                        labelAttribute="name"
                        valueAttribute="paygate_id"
                        value={value}
                        onChange={onChange}
                        options={senders}
                        label="Người nộp"
                        onBlur={onBlur}
                        sx={defaultSx}
                      />
                    )}
                  />
                </FormControl>

                <FormControl>
                  <InputLabel id="to_paygate_id_label">Người nhận</InputLabel>
                  <Controller
                    name="to_paygate_id"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="to_paygate_id"
                        label="Người nhận"
                        sx={defaultSx}
                        MenuProps={MenuProps}
                        size={defaultSize}
                      >
                        {receiver.map(item => (
                          <MenuItem
                            key={item.paygate_id}
                            value={item.paygate_id}
                          >
                            {item.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  ></Controller>
                </FormControl>
                <FormControl>
                  <InputLabel id="status_label">Loại ngày</InputLabel>
                  <Controller
                    name="date_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="date_type"
                        label="Loại ngày"
                        sx={defaultSx}
                        size={defaultSize}
                        MenuProps={MenuProps}
                      >
                        {dateTypes.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  ></Controller>
                </FormControl>
              </Stack>

              <Stack
                direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                alignItems="center"
                justifyContent={isMobile ? 'center' : ''}
              >
                <DateFilterForm
                  width={200}
                  size="small"
                  spacing={{ xs: 1, sm: 2, md: 2 }}
                  direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
                  value={{
                    error: watch('is_date_error'),
                    keyDate: watch('key_date'),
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
            </Stack>
          </form>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            total={total}
            amountTotal={amountTotal}
            columns={columns}
            rows={paygateTransfers}
            page={1 + Math.floor(getValues('offset') / 20)}
            count={Math.ceil(total / 20)}
            onPageChange={pageChangeHandler('page')}
          />
        </Box>
      </Page>
      <Dialog open={openReceive}>
        <DialogTitle>Thông tin người nộp</DialogTitle>
        <DialogContent>
          <Stack spacing={2} style={{ padding: '10px' }}>
            <TextField
              id="user_send"
              label="Người nộp"
              disabled
              value={paygateTransfersItem.fromPaygate}
            />
            <TextField
              id="transfer_date"
              label="Ngày nộp"
              disabled
              value={paygateTransfersItem.transferDate}
            />
            <MoneyTextBox
              disabled
              value={paygateTransfersItem.amount}
              label="Số tiền"
              size="medium"
              width={200}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            style={{ flex: 1 }}
            justifyContent="space-between"
          >
            <CustomButton content="Bỏ qua" onClick={handleCloseReceive} />
            <CustomButton content="Xác nhận" onClick={updateReceive} />
          </Stack>
        </DialogActions>
      </Dialog>

      <Dialog open={openReject}>
        <DialogTitle>Thông tin người nộp</DialogTitle>
        <DialogContent>
          <Stack spacing={2} style={{ padding: '10px' }}>
            <TextField
              id="user_send"
              label="Người nộp"
              disabled
              value={paygateTransfersItem.fromPaygate}
            />
            <TextField
              id="transfer_date"
              label="Ngày nộp"
              disabled
              value={paygateTransfersItem.transferDate}
            />
            <MoneyTextBox
              disabled
              value={paygateTransfersItem.amount}
              label="Số tiền"
              size="medium"
              width={200}
            />
            <TextField
              error={errorToComment}
              id="note_id"
              label="Ghi chú"
              multiline
              maxRows={5}
              value={toComment}
              helperText={errorToComment ? 'Vui lòng nhâp lý do' : ''}
              onChange={e => setToComment(e.target.value)}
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
        </DialogContent>
        <DialogActions>
          <Stack
            direction="row"
            style={{ flex: 1 }}
            justifyContent="space-between"
          >
            <CustomButton content="Bỏ qua" onClick={handleCloseNotReceive} />
            <CustomButton
              content="Từ chối nhận"
              type="submit"
              onClick={updateReject}
            />
          </Stack>
        </DialogActions>
      </Dialog>
    </>
  );
};
export default PaygateTransfers;
