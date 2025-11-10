import V2Dialog from 'components/v2/common/dialog';
import React, { useState } from 'react';
import { Checkbox, FormControlLabel, Stack, Typography } from '@mui/material';
import { Box } from 'components/layout/common';
import { CustomButton, SimpleTable } from 'components/common';
import { toast } from 'react-toastify';
import { CellTypes, defaultDateFormat, formatDateTime, MSG_TYPES } from 'utils';
import { taxInvoicesServices } from 'services';
import InfoVatUser from './info-user';
import { deepEqualObject } from 'utils/object';

const columnDefault = [
  { label: 'Mã giao dịch', id: 'code', minWidth: 50 },
  {
    label: 'Ngày phát sinh',
    id: 'tran_date',
    align: 'left',
    minWidth: 80,
    render: row => (
      <div>{formatDateTime(row?.tran_date, defaultDateFormat)}</div>
    )
  },
  {
    label: 'Số tiền',
    id: 'amount',
    align: 'left',
    minWidth: 80,
    type: CellTypes.Money
  },
  {
    label: 'Cổng thanh toán',
    id: 'paygate_name',
    align: 'left',
    minWidth: 80
  }
];

export const AddTransaction = ({ open, setModal, list, onSuccess, detail }) => {
  const [itemSelected, setItemSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChangeCheckbox = row => {
    const isChecked = itemSelected.some(item => item.id === row.id); // Giả sử mỗi item có id duy nhất
    if (isChecked) {
      const newItems = itemSelected.filter(item => item.id !== row.id);
      setItemSelected(newItems);
    } else {
      setItemSelected([...itemSelected, row]);
    }
  };

  const onAdd = async () => {
    if (itemSelected?.length <= 0) {
      toast('Bạn chưa chọn hóa đơn', { type: MSG_TYPES.ERROR });
      return;
    }
    setLoading(true);
    const params = {
      tax_id: [detail.id],
      status: detail?.invoice_info?.status,
      is_tax_infor: false,
      is_trans: true,
      trans: [...detail.trans, ...itemSelected]
    };

    const resp = await taxInvoicesServices.updateDetailInvoice(params);
    if (resp.success) {
      onSuccess();
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setLoading(false);
  };

  const columns = [
    ...columnDefault,
    {
      id: 'selection',
      label: 'Thêm',
      align: 'center',
      width: 60,
      maxWidth: 60,
      render: row => (
        <FormControlLabel
          sx={{
            marginRight: '0'
          }}
          control={
            <Checkbox
              checked={itemSelected.some(item => item.id === row.id)}
              onChange={() => handleChangeCheckbox(row)}
              sx={{
                '&.Mui-checked': {
                  color: '#D14200'
                }
              }}
            />
          }
          label=""
        />
      )
    }
  ];
  const renderContent = () => {
    if (list?.length <= 0) {
      return (
        <Typography variant="subtitle1">Không có giao dịch nào</Typography>
      );
    }
    return (
      <Box fullWidth align="center" cssBox={'padding: 0px;'}>
        <SimpleTable columns={columns} rows={list} />
      </Box>
    );
  };
  return (
    <V2Dialog
      open={open}
      setModal={setModal}
      title="Chọn giao dịch muốn thêm"
      typeScroll={'paper'}
      renderContent={renderContent()}
      width="640"
      height="445"
      contentFooterButton={list?.length > 0 ? 'Xong' : ''}
      onClick={() => onAdd()}
      actionStyles={`
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 16px 16px 24px;
         .button-content {
          width: 260px;
         }
        `}
      loadingButton={loading}
    />
  );
};

export const ModalInfoVATUser = ({
  open,
  vatInfo,
  setModal,
  getInfoVatByUser,
  setOpenModalDetail
}) => {
  const [loading, setLoading] = useState();

  const handleUpdateVATInfo = async values => {
    setLoading(true);
    const isDeepEqual = deepEqualObject(values, vatInfo?.vat);
    const { item } = vatInfo;
    //  Cập nhật thông tin
    if (!isDeepEqual) {
      const resp = await taxInvoicesServices.updateVatByUser({
        request_user_id: item.user_id,
        phone: item.user_phone,
        ...values
      });
      if (resp.success) {
        const { success, response } = await getInfoVatByUser(item);
        if (success) {
          await exportVAT(response);
        }
      } else {
        toast(resp.response?.message, { type: MSG_TYPES.ERROR });
      }
    } else {
      await exportVAT(vatInfo.vat);
    }
    setLoading(false);
  };

  const exportVAT = async data => {
    const params = {
      user_tax_id: data.id,
      trans_id: [vatInfo.item.id]
    };
    const resp = await taxInvoicesServices.exportInvoicesVAT(params);
    if (resp.success) {
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setModal(false);
    setOpenModalDetail(false);
  };

  const renderContent = () => {
    return (
      <Box
        fullWidth
        align="center"
        cssBox={'padding: 0px;border-radius:0px;box-shadow:none;'}
      >
        <InfoVatUser
          data={vatInfo?.vat || {}}
          handleUpdate={handleUpdateVATInfo}
          nonAction={true}
          form="vat-trans"
        />
      </Box>
    );
  };
  return (
    <V2Dialog
      open={open}
      setModal={setModal}
      title="Thông tin xuất hóa đơn GTGT"
      typeScroll={'paper'}
      renderContent={renderContent()}
      width="560"
      height="530"
      renderAction={
        <Stack sx={{ width: '100%' }}>
          <CustomButton
            content="Xác nhận yêu cầu xuất hoá đơn"
            type="submit"
            form="vat-trans"
            sx={{ width: '100%' }}
            disabled={loading}
          />
        </Stack>
      }
      cssContent={`padding: 0 !important;`}
    />
  );
};
