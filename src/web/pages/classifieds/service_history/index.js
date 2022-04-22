import { MainContent } from 'components/layout/common';
import { useDispatch, useSelector } from 'react-redux';
import { classifiedAction } from 'redux/actions';
import { useEffect, useState, useRef } from 'react';
import { DataTable, Title, RenderDate } from 'components/common';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { defaultDateFormat } from 'utils';
import { Button } from '@mui/material';
import { useRouter } from 'next/router';

const defaultSize = 'small';
const defaultSx = { width: 300 };

const ServiceHistory = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const ref = useRef();
  const [id, setId] = useState();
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

  useEffect(() => {
    return () => dispatch(classifiedAction.clearAllGetServiceHistory());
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

  const columns = [
    {
      Header: 'STT',
      headerAlign: 'center',
      align: 'center',
      accessor: 'index',
      width: 70
    },
    {
      Header: 'Tên dịch vụ',
      accessor: 'service_name',
      width: 70
    },
    {
      Header: 'Mã hóa đơn',
      accessor: 'invoice_code',
      width: 70
    },
    {
      Header: 'Ngày thanh toán',
      accessor: 'payment_date',
      width: 70,
      Cell: ({ cell }) => RenderDate({ cell, dateFormat: defaultDateFormat })
    },
    {
      Header: 'Số ngày giới hạn',
      accessor: 'days',
      width: 70
    },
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
    }
  ];
  return (
    <MainContent>
      <Title name="Danh sách lịch sử dịch vụ" />
      <Button
        sx={defaultSx}
        size={defaultSize}
        variant="outlined"
        onClick={onBackToList}
      >
        Quay lại
      </Button>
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
    </MainContent>
  );
};

export default ServiceHistory;
