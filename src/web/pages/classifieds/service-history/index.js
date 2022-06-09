import { useDispatch, useSelector } from 'react-redux';
import { classifiedAction, classifiedScheduleAction } from 'redux/actions';
import { useEffect, useState } from 'react';
import {
  DataTable,
  Title,
  RenderDate,
  ButtonCells,
  Confirmation,
  NumberInput,
  BackdropLoading
} from 'components/common';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { defaultDateFormat, isDateValid, MSG_TYPES } from 'utils';
import { Button, Stack, TextField } from '@mui/material';
import { useRouter } from 'next/router';
import { DatePicker } from '@mui/lab';
import { addDays } from 'date-fns';

const defaultSize = 'small';
// const defaultSx = { width: 300 };

const ServiceHistory = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [id, setId] = useState();

  const [restoreItem, setRestoreItem] = useState({ invoice_code: '' });
  const [restoreItemError, setRestoreItemError] = useState({
    invoice_code: ''
  });
  const [openRestore, setOpenRestore] = useState(false);

  const [transferItem, setTransferItem] = useState({
    id: 0,
    to_classified_id: ''
  });
  const [transferItemError, setTransferItemError] = useState({
    id: 0,
    to_classified_id: ''
  });
  const [openTransfer, setOpenTransfer] = useState(false);

  const [editItem, setEditItem] = useState({
    start_date: '',
    end_date: '',
    days: ''
  });
  const [editItemError, setEditItemError] = useState({ start_date: '' });
  const [openEdit, setOpenEdit] = useState(false);

  const [idToDelete, setIdToDelete] = useState(null);
  const [openDelete, setOpenDelete] = useState(false);

  const {
    getServiceHistory: {
      pageCount,
      items,
      loading,
      page,
      message: getServicesHistoryMessage
    },
    defaultLimit
  } = useSelector(state => state.classified);
  const { restore, active, transferService, update, deleteClassifiedSchedule } =
    useSelector(state => state.classifiedSchedule);

  useEffect(() => {
    return () => {
      dispatch(classifiedAction.clearAllGetServiceHistory());
      dispatch(classifiedScheduleAction.resetState());
    };
  }, []);

  useEffect(() => {
    const params = parse(location.hash, { parseNumbers: true });
    getServicesHistory(params.id, params.offset, params.limit);
    setId(params.id);
  }, []);

  useEffect(() => {
    if (getServicesHistoryMessage.content) {
      const { content, type } = getServicesHistoryMessage;
      toast(content, { type });
    }
  }, [getServicesHistoryMessage]);

  // Restore message.
  useEffect(() => {
    const { type, content } = restore.message;
    if (content) {
      toast(content, { type });
    }

    // Khôi phục tin thành công thì reload data.
    if (type === MSG_TYPES.SUCCESS) {
      reloadServiceHistory(page);
    }
  }, [restore.message]);

  // Active message.
  useEffect(() => {
    const { type, content } = active.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      reloadServiceHistory(page);
    }
  }, [active.message]);

  // Transfer service message.
  useEffect(() => {
    const { type, content } = transferService.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      reloadAfterRemoveItem();
    }
  }, [transferService.message]);

  // Update message.
  useEffect(() => {
    const { type, content } = update.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      reloadServiceHistory();
    }
  }, [update.message]);

  // Delete message.
  useEffect(() => {
    const { type, content } = deleteClassifiedSchedule.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      reloadAfterRemoveItem();
    }
  }, [deleteClassifiedSchedule.message]);

  // Được gọi khi có 1 item bị xóa (transfer, delete,...).
  const reloadAfterRemoveItem = () => {
    let curPage = page;
    // Nếu đang là trang cuối (> 1) và chỉ có 1 items, thì lấy data trang trước nó.
    if (curPage > 1 && curPage === pageCount && items.length === 1) {
      curPage--;
    }
    reloadServiceHistory(curPage);
  };

  const reloadServiceHistory = page => {
    const offset = page > 1 ? (page - 1) * defaultLimit : 0;
    getServicesHistory(id, offset, defaultLimit);
  };

  const getServicesHistory = (id, offset, limit) => {
    dispatch(classifiedAction.getServiceHistory.request({ id, offset, limit }));
  };

  const onPageChange = (e, page) => {
    let offset = page === 1 ? 0 : (page - 1) * defaultLimit;
    getServicesHistory(id, offset, defaultLimit);
  };

  const onBackToList = () => {
    router.back();
  };

  const onClickRestore = () => {
    setOpenRestore(true);
  };

  const onConfirmRestore = () => {
    if (restoreItem.invoice_code === '') {
      setRestoreItemError({
        ...restoreItemError,
        invoice_code: 'Thiếu thông tin Mã hóa đơn'
      });
    } else {
      const restoreParams = {
        invoice_code: restoreItem.invoice_code,
        classified_id: id
      };
      dispatch(
        classifiedScheduleAction.restoreClassifiedSchedule.request(
          restoreParams
        )
      );
      resetRestoreItem();
      setOpenRestore(false);
    }
  };

  const onCancelRestore = () => {
    resetRestoreItem();
    setOpenRestore(false);
  };

  const resetRestoreItem = () => {
    setRestoreItem({ invoice_code: '' });
    setRestoreItemError({ invoice_code: '' });
  };

  const onActive = id => {
    dispatch(classifiedScheduleAction.activeClassifiedSchedule.request({ id }));
  };

  const onClickTransferService = id => {
    setTransferItem({ ...transferItem, id });
    setOpenTransfer(true);
  };

  const onConfirmTransfer = () => {
    if (transferItem.to_classified_id === '') {
      setTransferItemError({
        ...transferItemError,
        to_classified_id: 'Thiếu thông tin Mã tin được chuyển'
      });
    } else {
      dispatch(classifiedScheduleAction.transferService.request(transferItem));
      resetTransferItem();
      setOpenTransfer(false);
    }
  };

  const onCancelTransfer = () => {
    resetTransferItem();
    setOpenTransfer(false);
  };

  const resetTransferItem = () => {
    setTransferItem({ id: 0, to_classified_id: '' });
    setTransferItemError({ to_classified_id: '' });
  };

  const onClickEdit = item => {
    let start_date = '';
    if (item.start_date) {
      start_date = new Date(item.start_date);
    }
    setEditItem({ ...item, start_date });
    setOpenEdit(true);
  };

  const onConfirmEdit = () => {
    const { start_date } = editItem;
    if (start_date === null) {
      setEditItemError({
        ...editItemError,
        start_date: 'Thiếu thông tin Ngày bắt đầu'
      });
    } else if (!isDateValid(start_date)) {
      setEditItemError({
        ...editItemError,
        start_date: 'Ngày bắt đầu không hợp lệ'
      });
    } else {
      const editParams = { id: editItem.id, start_date: editItem.start_date };
      dispatch(
        classifiedScheduleAction.updateClassifiedSchedule.request(editParams)
      );
      resetEditItem();
      setOpenEdit(false);
    }
  };

  const onCancelEdit = () => {
    resetEditItem();
    setOpenEdit(false);
  };

  const resetEditItem = () => {
    setEditItem({ start_date: '', days: '', end_date: '' });
    setEditItemError({});
  };

  const onStartDateChange = start_date => {
    let { end_date, days } = editItem;
    if (start_date && isDateValid(start_date)) {
      end_date = addDays(start_date, days);
    }
    setEditItem({ ...editItem, start_date, end_date });
  };

  const onClickDelete = id => {
    setIdToDelete(id);
    setOpenDelete(true);
  };

  const onConfirmDelete = () => {
    dispatch(
      classifiedScheduleAction.deleteClassifiedSchedule.request({
        id: idToDelete
      })
    );
    setIdToDelete(null);
    setOpenDelete(false);
  };

  const onCancelDelete = () => {
    setIdToDelete(null);
    setOpenDelete(false);
  };

  const columns = [
    {
      Header: 'STT',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 20
    },
    { Header: 'Tên dịch vụ', accessor: 'service_name', width: 70 },
    { Header: 'Mã hóa đơn', accessor: 'invoice_code', width: 70 },
    {
      Header: 'Ngày thanh toán',
      accessor: 'payment_date',
      width: 70,
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    { Header: 'Số ngày', accessor: 'days', width: 30 },
    {
      Header: 'Ngày bắt đầu',
      accessor: 'start_date',
      width: 70,
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    {
      Header: 'Ngày kết thúc',
      accessor: 'end_date',
      width: 70,
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    { id: 'actions', Header: '', Cell: cell => renderActions(cell) }
  ];

  const renderActions = cell => {
    const values = cell.row.original;
    // id là classified_schedules.id.
    const { id } = values;

    return (
      <>
        <ButtonCells
          variant="outlined"
          color="success"
          buttons={[
            <Button
              color="success"
              size="small"
              variant="outlined"
              onClick={() => onActive(id)}
            >
              Kích hoạt
            </Button>,
            <Button
              color="success"
              size="small"
              variant="outlined"
              onClick={() => onClickTransferService(id)}
            >
              Chuyển
            </Button>,
            <Button
              color="warning"
              size="small"
              variant="outlined"
              onClick={() => onClickEdit(values)}
            >
              Sửa
            </Button>,
            <Button
              color="error"
              size="small"
              variant="outlined"
              onClick={() => onClickDelete(id)}
            >
              Hủy
            </Button>
          ]}
        />
      </>
    );
  };

  return (
    <>
      <Title name="Danh sách lịch sử dịch vụ" />

      <BackdropLoading
        loading={
          loading ||
          restore.loading ||
          active.loading ||
          transferService.loading ||
          update.loading ||
          deleteClassifiedSchedule.loading
        }
      />

      <Stack direction="row" spacing={1}>
        <Button size={defaultSize} variant="outlined" onClick={onBackToList}>
          Quay lại
        </Button>
        <Button size={defaultSize} variant="outlined" onClick={onClickRestore}>
          Khôi phục
        </Button>
      </Stack>

      <DataTable
        columns={columns}
        items={items}
        limit={defaultLimit}
        stickyHeader
        mode="normal"
        onChange={onPageChange}
        page={page}
        pageCount={pageCount}
      />

      <Confirmation
        title="Khôi phục dịch vụ tin đăng"
        cancelTitle="Đóng"
        open={openRestore}
        onConfirm={onConfirmRestore}
        onCancel={onCancelRestore}
        content={
          <Stack spacing={2}>
            <TextField
              value={restoreItem.invoice_code}
              label="Mã hóa đơn"
              error={!!restoreItemError?.invoice_code}
              helperText={restoreItemError?.invoice_code}
              onChange={e =>
                setRestoreItem({ ...restoreItem, invoice_code: e.target.value })
              }
            />
          </Stack>
        }
      />

      <Confirmation
        title="Chuyển dịch vụ tin đăng"
        cancelTitle="Đóng"
        open={openTransfer}
        onConfirm={onConfirmTransfer}
        onCancel={onCancelTransfer}
        content={
          <Stack spacing={2}>
            <NumberInput
              showFormattedValue={false}
              value={transferItem.to_classified_id}
              label="Mã tin được chuyển"
              error={!!transferItemError?.to_classified_id}
              helperText={transferItemError?.to_classified_id}
              onChange={e =>
                setTransferItem({
                  ...transferItem,
                  to_classified_id: +e.target.value
                })
              }
            />
          </Stack>
        }
      />

      <Confirmation
        title="Sửa dịch vụ tin đăng"
        cancelTitle="Đóng"
        open={openEdit}
        onConfirm={onConfirmEdit}
        onCancel={onCancelEdit}
        content={
          <Stack spacing={2}>
            <DatePicker
              label="Ngày bắt đầu"
              value={editItem.start_date}
              onChange={onStartDateChange}
              inputFormat={defaultDateFormat}
              renderInput={props => (
                <TextField
                  {...props}
                  error={!!editItemError?.start_date}
                  helperText={editItemError?.start_date}
                />
              )}
            />

            <TextField disabled label="Số ngày" value={editItem.days} />

            <DatePicker
              disabled
              label="Ngày kết thúc"
              value={editItem.end_date}
              inputFormat={defaultDateFormat}
              onChange={() => void 0}
              renderInput={props => <TextField {...props} />}
            />
          </Stack>
        }
      />

      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa dịch vụ tin đăng chứ?"
        open={openDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};

export default ServiceHistory;
