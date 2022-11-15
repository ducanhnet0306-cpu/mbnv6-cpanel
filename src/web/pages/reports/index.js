import { Stack } from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { reportAction } from 'redux/actions/report-action';

const BC_data = [{ label: 'Báo cáo tích hợp' }];
const defaultLimit = 20;

const Reports = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  const { reports, total, loading, message, onDeleteSuccess } = useSelector(
    x => x.report
  );

  const { reset, getValues, setValue, watch } = useForm({
    defaultValues: { offset: 0, limit: defaultLimit },
    mode: 'onBlur'
  });

  // ---------------Effect--------------
  useEffect(() => {
    //fetch data
    const data = getValues();
    getReports(data.offset, data.limit);
  }, []);

  // Get message
  useEffect(() => {
    if (message.content) {
      const { content, type } = message;
      toast(content, { type });
      handleClean();
    }
  }, [message]);

  // Fetch data after delete
  useEffect(() => {
    const data = getValues();
    if (onDeleteSuccess) {
      let page = 1 + Math.floor(total / defaultLimit);
      let numberOfRecord = total % defaultLimit;
      let offset = data.offset;

      if (page > 1 && numberOfRecord === 1) {
        offset = data.offset - defaultLimit;
      }

      getReports(offset, data.limit);
    }
  }, [onDeleteSuccess]);

  // ---------------Function--------------
  // Create
  const onAdd = () => {
    router.push({ pathname: '/reports/add' }, undefined, { shallow: true });
  };

  // Edit
  const onUpdate = (e, id) => {
    e.preventDefault();
    router.push(
      { pathname: '/reports/edit', hash: stringify({ id: id }) },
      null,
      { shallow: true }
    );
  };

  // Delete
  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };

  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(reportAction.deleteReport.request({ id: id }));
  };

  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  const getReports = (offset, limit, isTotal = true) => {
    if (offset < 0) offset = 0;

    setValue('offset', offset);

    router.push(
      {
        pathname: '/reports',
        hash: stringify({ offset, limit })
      },
      undefined,
      { shallow: true }
    );

    dispatch(reportAction.getReports.request({ offset, limit }));

    if (isTotal) {
      dispatch(reportAction.getTotalReports.request());
    }
  };

  const onPageChange = () => {
    return v =>
      getReports({
        limit: defaultLimit,
        offset: (v - 1) * defaultLimit,
        isTotal: false
      });
  };

  const handleClean = () => {
    dispatch(reportAction.clearAllGetReport());
  };

  const renderFunction = row => {
    const { id } = row;
    return (
      <Stack direction="row" justifyContent="flex-end" spacing={2}>
        <CustomButton content="Sửa" onClick={e => onUpdate(e, id)} />
        <CustomButton content="Xóa" onClick={() => onDelete(id)} />
      </Stack>
    );
  };

  const columns = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
    { id: 'visitor', label: 'Số lượng truy cập', minWidth: 100 },
    { id: 'seller', label: 'Số người bán', minWidth: 100 },
    { id: 'new_seller', label: 'Số người bán mới', minWidth: 100 },
    { id: 'product', label: 'Tổng số sản phẩm', minWidth: 70 },
    { id: 'new_product', label: 'Số sản phẩm mới', minWidth: 70 },
    { id: 'quantity', label: 'Số lượng giao dịch', minWidth: 70 },
    { id: 'tran_succeed', label: 'Tổng số đơn hàng thành công', minWidth: 130 },
    {
      id: 'tran_failed',
      label: 'Tổng số đơn hàng không thành công',
      minWidth: 150
    },
    { id: 'amount', label: 'Tổng giá trị giao dịch', minWidth: 130 },
    {
      id: 'functions',
      label: 'Thao tác',
      align: 'right',
      render: row => renderFunction(row)
    }
  ];

  return (
    <>
      <Head>
        <title>Báo cáo tích hợp</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          content="Thêm mới"
          theme="buttonCreateSm"
          onClick={onAdd}
          sx={{ mb: 1 }}
        />

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: 14, overflow: 'visible' }}
        >
          <SimpleTable
            columns={columns}
            rows={reports}
            count={Math.ceil(total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={total}
            onPageChange={onPageChange}
          />
        </Box>
      </Page>

      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </>
  );
};

export default Reports;
