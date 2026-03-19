import { useDispatch, useSelector } from 'react-redux';
import { classifiedAction, classifiedScheduleAction } from 'redux/actions';
import { useEffect, useState } from 'react';
import {
  Confirmation,
  NumberInput,
  BackdropLoading,
  SimpleTable,
  CustomButton,
  SimpleButtonGroup
} from 'components/common';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { defaultDateFormat, isDateValid, MSG_TYPES } from 'utils';
import { Stack, TextField } from '@mui/material';
import { useRouter } from 'next/router';
import { DatePicker } from '@mui/lab';
import { addDays } from 'date-fns';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import UpHistoriesPopup from './up-histories-popup';

const defaultSize = 'small';
// Case: Việc làm
const Jobs = 2;
const JOB_RV = 9001;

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

  const [openUpHistories, setOpenUpHistories] = useState(false);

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
  const {
    restore,
    active,
    transferService,
    transferServiceJob,
    update,
    deleteClassifiedSchedule
  } = useSelector(state => state.classifiedSchedule);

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

  useEffect(() => {
    const { type, content } = transferServiceJob.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      reloadAfterRemoveItem();
    }
  }, [transferServiceJob.message]);

  // Update message.
  useEffect(() => {
    const { type, content } = update.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      reloadServiceHistory(page);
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

  const onOpenUpHistories = () => {
    setOpenUpHistories(true);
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

  const onClickTransferService = item => {
    setTransferItem({ ...transferItem, id: item.id, code: item.invoice_code });
    setOpenTransfer(true);
  };

  const onConfirmTransfer = () => {
    const { category_id, id } = parse(location.hash, { parseNumbers: true });

    if (!transferItem.to_classified_id) {
      setTransferItemError({
        ...transferItemError,
        to_classified_id: 'Thiếu thông tin Mã tin được chuyển'
      });
      return;
    }

    const ids = getIdsByCode(items, transferItem.code);

    if (category_id !== Jobs) {
      dispatch(
        classifiedScheduleAction.transferService.request({
          from_classified_id: id,
          to_classified_id: transferItem.to_classified_id,
          ids: ids
        })
      );
    } else {
      dispatch(
        classifiedScheduleAction.transferServiceJob.request({
          from_classified_id: id,
          to_classified_id: transferItem.to_classified_id,
          ids: ids
        })
      );
    }

    resetTransferItem();
    setOpenTransfer(false);
  };

  const getIdsByCode = (items, code) => {
    return items.filter(item => item.invoice_code == code).map(item => item.id);
  };

  const onCancelTransfer = () => {
    resetTransferItem();
    setOpenTransfer(false);
  };

  const resetTransferItem = () => {
    setTransferItem({ id: 0, to_classified_id: '' });
    setTransferItemError({ to_classified_id: '' });
  };

  const mergeDateKeepTime = (newDate, oldDate) => {
    if (!newDate || !oldDate) return newDate;

    const merged = new Date(newDate);
    merged.setHours(
      oldDate.getHours(),
      oldDate.getMinutes(),
      oldDate.getSeconds(),
      oldDate.getMilliseconds()
    );

    return merged;
  };

  const onClickEdit = item => {
    let start_date = '';
    let end_date = '';

    if (item.start_date) {
      start_date = new Date(item.start_date);
    }
    if (item.end_date) {
      end_date = new Date(item.end_date);
    }

    setEditItem({
      ...item,
      start_date,
      end_date
    });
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

  const onStartDateChange = selectedDate => {
    const { start_date: oldStartDate, end_date: oldEndDate, days } = editItem;

    let newStartDate = selectedDate;
    let newEndDate = oldEndDate;

    if (selectedDate && isDateValid(selectedDate) && oldStartDate) {
      newStartDate = mergeDateKeepTime(selectedDate, oldStartDate);
      const calculatedEndDate = addDays(newStartDate, days);
      newEndDate =
        oldEndDate && isDateValid(oldEndDate)
          ? mergeDateKeepTime(calculatedEndDate, oldEndDate)
          : calculatedEndDate;
    }

    setEditItem({
      ...editItem,
      start_date: newStartDate,
      end_date: newEndDate
    });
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

  const isRunningService = item => {
    const now = new Date();
    const start = item.start_date ? new Date(item.start_date) : null;
    const end = item.end_date ? new Date(item.end_date) : null;

    return (
      start && end && start <= now && now <= end && item.service_id !== JOB_RV
    );
  };

  const columns = [
    {
      label: 'STT',
      align: 'center',
      id: 'index',
      minWidth: 20
    },
    { label: 'Tên dịch vụ', id: 'service_name', minWidth: 70 },
    { label: 'Mã hóa đơn', id: 'invoice_code', minWidth: 70 },
    {
      label: 'Trạng thái',
      id: 'is_active',
      minWidth: 70,
      render: item => renderStatus(item)
    },
    {
      label: 'Ngày thanh toán',
      id: 'payment_date',
      minWidth: 70,
      type: 'datetime'
    },
    { label: 'Số ngày', id: 'days', minWidth: 30 },
    {
      label: 'Ngày bắt đầu',
      id: 'start_date',
      minWidth: 70,
      type: 'datetime'
    },
    {
      label: 'Ngày kết thúc',
      id: 'end_date',
      minWidth: 70,
      type: 'datetime'
    },
    {
      id: 'actions',
      label: 'Thao tác',
      align: 'right',
      render: item => renderActions(item)
    }
  ];

  const buttonGroup = item => {
    const { id } = item;
    const buttons = [
      {
        nameButton: 'Sửa',
        onClick: () => onClickEdit(item)
      },

      {
        nameButton: 'Hủy',
        onClick: () => onClickDelete(id)
      }
    ];

    return buttons;
  };

  const renderActions = item => {
    // id là classified_schedules.id.
    const { id, is_expired, service_id } = item;
    const isRunning = isRunningService(item);

    return (
      <>
        <Stack
          direction="row"
          spacing={2}
          alignItems="center"
          justifyContent="flex-end"
        >
          {service_id !== JOB_RV && !isRunning && !item.is_active && (
            <CustomButton content="Kích hoạt" onClick={() => onActive(id)} />
          )}

          {!is_expired && service_id !== JOB_RV && (
            <CustomButton
              content="Chuyển"
              onClick={() => onClickTransferService(item)}
            />
          )}

          {service_id !== JOB_RV && (
            <SimpleButtonGroup buttonGroup={buttonGroup(item)} />
          )}
        </Stack>
      </>
    );
  };

  const renderStatus = item => {
    const { is_active } = item;
    const isRunning = isRunningService(item);

    return (
      <>
        {is_active || isRunning ? (
          <span
            style={{
              backgroundColor: '#078959',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '16px',
              fontSize: '12px',
              display: 'inline-block'
            }}
          >
            Đang chạy
          </span>
        ) : null}
      </>
    );
  };

  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={[{ label: 'Danh sách tin' }, { label: 'Lịch sử dịch vụ' }]}
        />
      }
    >
      <BackdropLoading
        loading={
          loading ||
          restore.loading ||
          active.loading ||
          transferService.loading ||
          transferServiceJob.loading ||
          update.loading ||
          deleteClassifiedSchedule.loading
        }
      />

      <Stack direction="row" spacing={1} sx={{ mb: '10px' }}>
        <CustomButton
          content="Quay lại"
          theme="buttonBackSm"
          onClick={onBackToList}
        />

        <CustomButton content="Khôi phục" onClick={onClickRestore} />

        <CustomButton content="Lịch sử đẩy tin" onClick={onOpenUpHistories} />
      </Stack>

      <Box fullWidth isPadding={false} style={{ mb: -14, overflow: 'visible' }}>
        <SimpleTable
          columns={columns}
          rows={items}
          onChange={onPageChange}
          page={page}
          pageCount={pageCount}
        />
      </Box>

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
              size={defaultSize}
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

      {openUpHistories && (
        <UpHistoriesPopup id={id} onClose={() => setOpenUpHistories(false)} />
      )}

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
              disableOpenPicker={false}
              renderInput={props => (
                <TextField
                  {...props}
                  onClick={e => e.preventDefault()}
                  inputProps={{
                    ...props.inputProps,
                    readOnly: true
                  }}
                  error={!!editItemError?.start_date}
                  helperText={editItemError?.start_date}
                  size={defaultSize}
                />
              )}
            />

            <TextField
              disabled
              label="Số ngày"
              value={editItem.days}
              size={defaultSize}
            />

            <DatePicker
              disabled
              label="Ngày kết thúc"
              value={editItem.end_date}
              inputFormat={defaultDateFormat}
              onChange={() => void 0}
              renderInput={props => <TextField {...props} size={defaultSize} />}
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
    </Page>
  );
};

export default ServiceHistory;
