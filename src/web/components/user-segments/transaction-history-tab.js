import {
  Box,
  CircularProgress,
  IconButton,
  Modal,
  Stack,
  Typography
} from '@mui/material';
import { SimpleTable } from 'components/common';
import React, { useMemo, useState } from 'react';
import {
  copyToClipboard,
  defaultDateTimeFormat,
  formatCurrency,
  formatDateTime,
  getTranTypes,
  websitesV2
} from 'utils';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { toast } from 'react-toastify';
import { ModalInfoVATUser } from 'components/vat/modal';
import { BreadCrumb } from 'components/layout/common';
import { device } from 'styles/break-points';
import { useIsMobile } from 'hooks';

const TransactionHistoryTab = ({ items, loading }) => {
  const isMobile = useIsMobile();

  const [openModal, setOpenModal] = useState(false);
  const [detailById, setDetailById] = useState(0);
  const [openVAT, setOpenVAT] = useState(false);
  const [vatInfo, setVatInfo] = useState({ item: {}, vat: {} });

  const onCopy = item => {
    copyToClipboard(item);
    toast.success('Copy thành công!');
  };

  const handleShow = id => {
    setOpenModal(true);
    setDetailById(id);
  };

  const handleOpenVAT = async item => {
    await getInfoVatByUser(item);
    setOpenVAT(true);
  };

  // Lấy thông tin xuất hóa đơn
  const getInfoVatByUser = async item => {
    const { user_id } = item;
    let result = {};
    const resp = await taxInvoicesServices.getVatByUser({
      request_user_id: user_id
    });
    if (resp.success) {
      result = resp.response;
      setVatInfo({
        item,
        vat: { ...resp.response }
      });
    } else {
      setVatInfo({ item, vat: {} });
    }
    return { success: resp.success, response: result };
  };

  const handleUrlWebsite = item => {
    const { site_id } = item;
    const foundSite = websitesV2.find(site => site.value === site_id);
    return <a>{foundSite.label}</a>;
  };

  const renderTranType = tranTypeId => {
    return <>{getTranTypes(tranTypeId)}</>;
  };

  const columns = useMemo(() => {
    const actions = id => {
      return (
        <>
          <Stack alignItems="flex-end">
            <CustomButton content="Chi tiết" onClick={() => handleShow(id)} />
          </Stack>
        </>
      );
    };

    const renderAmount = (amount, bonus) => {
      return (
        <>
          <p>TKC: {formatCurrency(amount)}</p>
          <p>KM: {formatCurrency(bonus)}</p>
        </>
      );
    };

    const RenderPayment = ({ item }) => {
      const date = formatDateTime(item?.bank_date, defaultDateTimeFormat);
      return (
        <Stack direction={'column'}>
          <div>{item?.paygate_name}</div>
          <div>
            {item?.bank_code && item?.bank_code}{' '}
            {item?.bank_date && ` - ${date}`}
          </div>
        </Stack>
      );
    };

    return [
      {
        id: 'index',
        type: 'index',
        label: 'Stt',
        minWidth: 50
      },
      {
        label: 'Mã GD',
        id: 'code',
        minWidth: 50,
        render: row => (
          <Stack spacing={1} direction="row" alignItems="center">
            <Typography
              component="span"
              //   onClick={() => handleShow(row.id)}
              sx={{
                fontSize: '12px',
                cursor: 'pointer',
                color: 'blue'
                // textDecoration: 'underline'
              }}
            >
              {row.code}
            </Typography>
            <IconButton
              onClick={() => onCopy(row.code)}
              sx={{ padding: isMobile ? 0 : 1 }}
            >
              <ContentCopyIcon sx={{ color: 'blue' }} fontSize="small" />
            </IconButton>
          </Stack>
        )
      },
      {
        id: 'site_id',
        label: 'Website',
        minWidth: 70,
        render: item => handleUrlWebsite(item)
      },
      {
        label: 'Số tiền',
        id: 'total',
        minWidth: 100,
        render: (row, index) => {
          return renderAmount(row.amount, row.bonus);
        }
      },
      {
        label: 'Loại GD',
        id: 'tran_type_id',
        minWidth: 50,
        render: (row, index) => renderTranType(row.tran_type_id)
      },
      {
        label: 'Ngày GD',
        id: 'tran_date',
        minWidth: 50,
        type: 'datetime'
      },
      {
        label: 'Mã HĐ',
        id: 'invoice_code',
        minWidth: 50
      },
      {
        label: 'Thụ hưởng',
        id: 'commission_by',
        minWidth: 50
      },
      {
        label: 'Từ TK đến TK',
        id: 'from_account_no',
        minWidth: 150,
        render: item => (
          <>
            <span>
              Từ {item.from_account_no} <br /> đến {item.to_account_no}
            </span>
          </>
        )
      },
      {
        label: 'Cổng thanh toán',
        id: 'paygate_name',
        minWidth: 100,
        render: item => {
          return <RenderPayment item={item} />;
        }
      }
    ];
  }, []);

  if (items?.length && loading)
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress size={24} sx={{ mb: 1 }} />
        <Box>Đang tải dữ liệu...</Box>
      </Box>
    );
  if (!items?.length)
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>Không có giao dịch nào.</Box>
    );
  return (
    <>
      <SimpleTable columns={columns} rows={items?.slice(0, 6) || []} page={0} />
      <Modal
        isVisible={openModal}
        isShowButtonClose={true}
        renderHeader={() => (
          <BreadCrumb
            options={[{ label: 'Danh sách giao dịch' }, { label: 'Chi tiết' }]}
          />
        )}
        onClose={() => setOpenModal(false)}
        cssBody={`
                  ${device.down.sm`
                    max-width: px;
                  `}
                  max-width: 750px;
                `}
        renderContent={() =>
          openModal ? (
            <GetTransaction
              isOpen={openModal}
              id={detailById}
              handleOpenVAT={handleOpenVAT}
            />
          ) : (
            <></>
          )
        }
      />
      {openVAT && (
        <ModalInfoVATUser
          open={openVAT}
          vatInfo={vatInfo}
          setModal={setOpenVAT}
          getInfoVatByUser={getInfoVatByUser}
          setOpenModalDetail={setOpenModal}
        />
      )}
    </>
  );
};

export default TransactionHistoryTab;
