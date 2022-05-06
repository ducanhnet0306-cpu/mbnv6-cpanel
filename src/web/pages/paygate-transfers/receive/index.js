import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField
} from '@mui/material';
import { Title } from 'components/common';
import { Controller, useForm } from 'react-hook-form';
import { DateFilterForm } from 'components/common/date-filter';
import { useMemo, useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { paygateTransferAction, walletPaygateAction } from 'redux/actions';
import { DataTable, RenderDate } from 'components/common';
import { useRouter } from 'next/router';
import { stringify, parse } from 'query-string';
import { toast } from 'react-toastify';
import {
  defaultDateFormat,
  MSG_TYPES,
  PAYGATE_TRANSFER_STATUS,
  DATE_RANGE_TYPES
} from 'utils';
import { format } from 'date-fns';

const defaultSpacing = 3;
const defaultWidth = { width: 200 };
const defaultLimit = 20;
const defaultPage = 1;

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

const user_send = [
  { label: 'Tất cả', value: 0 },
  { label: 'Tôi nhận', value: -1 }
];

const formDefaultValues = {
  from_paygate_id: 0,
  to_paygate_id: user_send[1].value,
  status: status[1].value,
  start_date: '',
  end_date: ''
};

const PaygateTransfers = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [openReceive, setOpenReceive] = useState(false);
  const [openReject, setOpenReject] = useState(false);
  const [toComment, setToComment] = useState('');
  const [curPage, setCurPage] = useState(defaultPage);
  const [errorToComment, setErrorToComment] = useState(false);
  const [dateRangeType, setDateRangeType] = useState(
    DATE_RANGE_TYPES.CURRENT_MONTH
  );

  const [paygateTransfersItem, setPaygateTransferItem] = useState({
    fromPaygate: '',
    transferDate: '',
    amount: 0,
    fromComment: '',
    toComment: '',
    id: ''
  });

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const {
    GetPaygateTransfers: {
      pageCount,
      paygateTransfers,
      loading,
      message: getPaygateTransfersMessage
    },
    updateReceive: updateReceiveMessage,
    updateReject: updateRejectMessage
  } = useSelector(state => state.paygateTransfer);

  const { paygatesStaffs } = useSelector(state => state.walletPaygate);

  const handleChange = event => {
    setToComment(event.target.value);
  };

  const handleClickOpenReceive =
    (id, from_paygate_name, transfer_date, amount) => event => {
      setOpenReceive(true);

      setPaygateTransferItem({
        ...paygateTransfersItem,
        fromPaygate: from_paygate_name,
        transferDate: format(new Date(transfer_date), 'HH:mm dd/MM/yyyy'),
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
        transferDate: format(new Date(transfer_date), 'HH:mm dd/MM/yyyy'),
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

  const pushRouteAndGetPaygateTransfers = (data, page) => {
    data.offset = page > 1 ? (page - 1) * defaultLimit : 0;
    data.limit = defaultLimit;
    router.push(
      { pathname: '/paygate-transfers/receive', hash: stringify(data) },
      undefined,
      {
        shallow: true
      }
    );
    filterPaygateTransfers(data);
  };

  const onSubmit = data => {
    setCurPage(defaultPage);
    pushRouteAndGetPaygateTransfers(data, defaultPage);
  };

  const pageChangeHandler = (e, page) => {
    setCurPage(page);
    const data = getValues();
    pushRouteAndGetPaygateTransfers(data, page);
  };

  const onDateChange = ({ error, beginDate, endDate, keyDate }) => {
    if (!error) {
      setValue('start_date', beginDate);
      setValue('end_date', endDate);
      setDateRangeType(keyDate);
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
        let page = curPage;
        if (page > 1 && page === pageCount && paygateTransfers.length === 1) {
          page--;
          setCurPage(page);
        }
        pushRouteAndGetPaygateTransfers(data, page);
      }
    }
  }, [updateReceiveMessage]);

  useEffect(() => {
    if (updateRejectMessage.content) {
      const { content, type } = updateRejectMessage;
      toast(content, { type });
      if (type === MSG_TYPES.SUCCESS) {
        const data = getValues();
        let page = curPage;
        if (page > 1 && page === pageCount && paygateTransfers.length === 1) {
          page--;
          setCurPage(page);
        }
        pushRouteAndGetPaygateTransfers(data, page);
      }
    }
  }, [updateRejectMessage]);

  useEffect(() => {
    if (getPaygateTransfersMessage.content) {
      const { content, type } = getPaygateTransfersMessage;
      toast(content, { type });
    }
  }, [getPaygateTransfersMessage]);

  const renderActions = cell => {
    const {
      id,
      from_paygate_name,
      transfer_date,
      amount,
      from_comment,
      to_comment
    } = cell.row.original;
    return (
      <>
        <Stack direction="row" spacing={2}>
          <Button
            color="info"
            size="small"
            variant="contained"
            onClick={handleClickOpenReceive(
              id,
              from_paygate_name,
              transfer_date,
              amount
            )}
          >
            Nhận tiền
          </Button>
          <Button
            color="primary"
            size="small"
            variant="contained"
            onClick={handleClickOpenNotReceive(
              id,
              from_paygate_name,
              transfer_date,
              amount,
              from_comment,
              to_comment
            )}
          >
            Không nhận
          </Button>
        </Stack>
      </>
    );
  };

  const columns = useMemo(() => [
    {
      Header: '#',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 50
    },
    { Header: 'Người nộp', accessor: 'from_paygate_name', width: 170 },
    { Header: 'Người nhận', accessor: 'to_paygate_name', width: 170 },
    { Header: 'Số tiền', accessor: 'amount', width: 170 },
    {
      Header: 'Ngày nộp',
      accessor: 'transfer_date',
      width: 170,
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    { Header: 'Trạng thái', accessor: 'status_name', width: 170 },
    {
      Header: 'Ngày xử lý',
      accessor: 'accepted_at',
      width: 170,
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    { Header: 'Ghi chú', accessor: 'from_comment', width: 170 },
    {
      id: 'actions',
      Header: 'Thao tác',
      width: 50,
      Cell: cell => renderActions(cell)
    }
  ]);

  return (
    <Box m={4}>
      <Title name="Danh sách nhận tiền" />
      <Paper sx={{ padding: 2 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} direction="row">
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
                    sx={defaultWidth}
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
              <InputLabel id="user_send_label">Người nộp</InputLabel>
              <Controller
                name="user_send"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <Select
                    labelId="user_send_id"
                    label="Người nộp"
                    value={value || 0}
                    sx={defaultWidth}
                    MenuProps={MenuProps}
                  >
                    <MenuItem key={0} value={0}>
                      Tất cả
                    </MenuItem>
                    {paygatesStaffs.map(option => (
                      <MenuItem key={option.user_id} value={option.user_id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              ></Controller>
            </FormControl>

            <FormControl>
              <InputLabel id="to_paygate_id_label">Người nhận</InputLabel>
              <Controller
                name="to_paygate_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <Select
                    id={name}
                    labelId="to_paygate_id"
                    label="Người nhận"
                    sx={defaultWidth}
                    MenuProps={MenuProps}
                    value={value}
                    onChange={onChange}
                  >
                    {user_send.map(item => (
                      <MenuItem key={item.value} value={item.value}>
                        {item.label}
                      </MenuItem>
                    ))}
                    {paygatesStaffs.map(option => (
                      <MenuItem key={option.user_id} value={option.user_id}>
                        {option.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              ></Controller>
            </FormControl>

            <DateFilterForm
              width={200}
              spacing={2}
              direction="row"
              value={{
                error: watch('is_date_error'),
                keyDate: dateRangeType,
                beginDate: watch('start_date'),
                endDate: watch('end_date')
              }}
              onChange={onDateChange}
            />

            <Button style={{ width: 150 }} variant="contained" type="Submit">
              Tìm kiếm
            </Button>
          </Stack>
        </form>
      </Paper>

      <DataTable
        stickyHeader
        columns={columns}
        items={paygateTransfers}
        limit={defaultLimit}
        loading={loading}
        mode="normal"
        page={curPage}
        pageCount={pageCount}
        onChange={pageChangeHandler}
      />

      <Dialog open={openReceive}>
        <DialogTitle>Nhận tiền</DialogTitle>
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
            <TextField
              id="amount"
              label="Số tiền"
              disabled
              value={paygateTransfersItem.amount}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={updateReceive}>Xác nhận</Button>
          <Button onClick={handleCloseReceive}>Bỏ qua</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openReject}>
        <DialogTitle>Không nhận</DialogTitle>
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
            <TextField
              id="amount"
              label="Số tiền"
              disabled
              value={paygateTransfersItem.amount}
            />
            <TextField
              error={errorToComment}
              id="note_id"
              label="Ghi chú"
              multiline
              maxRows={4}
              value={toComment}
              helperText={errorToComment ? 'Vui lòng nhâp lý do' : ''}
              onChange={handleChange}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button type="submit" onClick={updateReject}>
            Từ chối nhận
          </Button>
          <Button onClick={handleCloseNotReceive}>Bỏ qua</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
export default PaygateTransfers;
