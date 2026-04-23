import React, { useEffect, useState } from 'react';
import { SimpleTable } from 'components/common';
import {
  Box,
  CircularProgress,
  IconButton,
  Link,
  Modal,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { paygateAction } from 'redux/actions';
import { BreadCrumb } from 'components/layout/common';
import { device } from 'styles/break-points';
import InvoiceDetails from 'pages/invoices/details';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { copyToClipboard, formatDateTime } from 'utils';
import { toast } from 'react-toastify';

const InvoiceHistoryTab = ({ items, loading }) => {
  const dispatch = useDispatch();
  const { paygates } = useSelector(state => state.paygate);
  useEffect(() => {
    dispatch(paygateAction.getPaygates.request());
  }, []);
  const [openModal, setOpenModal] = useState(false);
  const [invoiceIdForModal, setInvoiceIdForModal] = useState(0);
  const VLN_SERVICES = [7001, 7002, 7004, 7008, 7016, 6999, 8001, 8002, 8004];

  const onCopyCode = content => {
    copyToClipboard(content);
    toast.success(`Đã sao chép mã hóa đơn: "${content}"`);
  };

  const handleUrlWebsite = item => {
    const { service_id } = item;
    if (VLN_SERVICES.includes(service_id)) {
      return <a>Vieclam.net</a>;
    } else {
      return <a>Muaban.net</a>;
    }
  };

  const renderPaymentDate = row =>
    row.is_paid ? (
      <>{formatDateTime(row.payment_date)}</>
    ) : (
      <Link href={`/invoices/details#id=${row.id}`}>
        <a style={{ color: '#1976d2' }}>Thanh toán</a>
      </Link>
    );

  const renderQuantity = row => {
    return (
      <>
        {row?.service_cart ? (
          row?.service_cart.map(service => (
            <p key={service.service_id}>{service.quantity}</p>
          ))
        ) : (
          <p>{row.quantity}</p>
        )}
      </>
    );
  };

  const renderServiceName = row => {
    return (
      <>
        {row?.service_cart ? (
          row?.service_cart.map(service => (
            <>
              <p>{service.service_name}</p>
            </>
          ))
        ) : (
          <p>{row.service_name}</p>
        )}
      </>
    );
  };

  const openDetail = row => {
    setOpenModal(true);
    setInvoiceIdForModal(row.id);
  };

  const renderCode = (row, callback) => (
    <Typography variant="subtitle2" sx={{ color: '#1976d2' }} noWrap>
      <span style={{ cursor: 'pointer' }} onClick={() => callback(row)}>
        {row.code}{' '}
      </span>
      <IconButton onClick={() => onCopyCode(row.code)} sx={{ padding: '4px' }}>
        <ContentCopyIcon sx={{ color: '#1976d2' }} fontSize="small" />
      </IconButton>
    </Typography>
  );

  const columns = (paygates, onOpenDetail) => [
    {
      label: 'Stt',
      id: 'index',
      type: 'index',
      minWidth: 20
    },
    {
      label: 'Mã hóa đơn',
      id: 'code',
      minWidth: 70,
      render: row => renderCode(row, onOpenDetail)
    },
    {
      id: 'site_id',
      label: 'Website',
      minWidth: 70,
      render: item => handleUrlWebsite(item)
    },
    {
      label: 'Số tiền',
      id: 'amount',
      minWidth: 70,
      type: 'money',
      align: 'right'
    },
    {
      label: 'Loại dịch vụ',
      id: 'service_name',
      minWidth: 70,
      render: row => renderServiceName(row)
    },
    {
      label: 'Số ngày',
      id: 'quantity',
      minWidth: 50,
      render: row => renderQuantity(row)
    },
    {
      label: 'Mã tin',
      id: 'classified_id',
      minWidth: 70
    },
    {
      label: 'Tài khoản',
      id: 'user_name',
      minWidth: 70
    },
    {
      label: 'NVCS',
      id: 'manage_name',
      minWidth: 70
    },
    {
      label: 'Ngày tạo',
      id: 'created',
      minWidth: 70,
      type: 'datetime'
    },
    {
      label: 'Ngày thanh toán',
      id: 'payment_date',
      minWidth: 70,
      render: row => renderPaymentDate(row)
    },
    {
      label: 'Cổng thanh toán',
      id: 'paygate_id',
      minWidth: 70,
      render: item => (
        <>
          {paygates.find(p => p.id == item.paygate_id) !== undefined
            ? paygates.find(p => p.id == item.paygate_id)?.name
            : ''}
        </>
      )
    }
  ];

  if (loading)
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress size={24} sx={{ mb: 1 }} />
        <Box>Đang tải dữ liệu...</Box>
      </Box>
    );
  if (!items?.length)
    return <Box sx={{ p: 3, textAlign: 'center' }}>Không có hóa đơn nào.</Box>;
  return (
    <>
      <SimpleTable
        columns={columns(paygates, openDetail)}
        rows={items}
        page={0}
      />
      <Modal
        isVisible={openModal}
        isShowButtonClose={true}
        renderHeader={() => (
          <BreadCrumb options={[{ label: 'Hóa đơn' }, { label: 'Chi tiết' }]} />
        )}
        onClose={() => {
          setOpenModal(false);
          setInvoiceIdForModal(0);
        }}
        cssBody={`
            ${device.down.sm`
              max-width: px;
            `}
            max-width: 1000px;
          `}
        renderContent={() => {
          return openModal ? (
            <InvoiceDetails isModal={true} invoiceId={invoiceIdForModal} />
          ) : (
            <></>
          );
        }}
      />
    </>
  );
};

export default InvoiceHistoryTab;
