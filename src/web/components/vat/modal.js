import V2Dialog from 'components/v2/common/dialog';
import React, { useState } from 'react';
import { Checkbox, FormControlLabel, Typography } from '@mui/material';
import { Box } from 'components/layout/common';
import { SimpleTable } from 'components/common';
import { toast } from 'react-toastify';
import { CellTypes, defaultDateFormat, formatDateTime, MSG_TYPES } from 'utils';
import { taxInvoicesServices } from 'services';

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

export const AddProduct = ({ open, setModal, list, onSuccess, detail }) => {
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

  const onAddProduct = async () => {
    if (itemSelected?.length <= 0) {
      toast('Bạn chưa chọn sản phẩm', { type: MSG_TYPES.ERROR });
      return;
    }
    setLoading(true);
    const params = {
      tax_id: [detail.id],
      status: detail?.invoice_info?.status,
      is_tax_infor: false,
      is_trans: false,
      is_invoice: false,
      is_products: true,
      products: [...(detail.products || []), ...itemSelected]
    };

    const resp = await taxInvoicesServices.updateDetailInvoice(params);
    if (resp.success) {
      onSuccess();
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setLoading(false);
  };

  const columnsProduct = [
    {
      label: 'Mã',
      id: 'code',
      minWidth: 120,
      width: 120
    },
    {
      label: 'Tên',
      id: 'name',
      minWidth: 150,
      maxWidth: 250,
      width: 200
    },
    { label: 'Số lượng', id: 'quantity', minWidth: 100, width: 100 },
    {
      label: 'Đơn giá',
      id: 'unit_price',
      align: 'left',
      minWidth: 150,
      maxWidth: 200,
      width: 150,
      type: CellTypes.Money
    },
    {
      label: 'Đơn vị tính',
      id: 'unit_name',
      minWidth: 150,
      maxWidth: 200,
      width: 150
    },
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
      return <Typography variant="subtitle1">Không có sản phẩm nào</Typography>;
    }
    return (
      <Box fullWidth align="center" cssBox={'padding: 0px;'}>
        <SimpleTable columns={columnsProduct} rows={list} />
      </Box>
    );
  };

  return (
    <V2Dialog
      open={open}
      setModal={setModal}
      title="Chọn sản phẩm muốn thêm"
      typeScroll={'paper'}
      renderContent={renderContent()}
      width="800"
      height="445"
      contentFooterButton={list?.length > 0 ? 'Thêm' : ''}
      onClick={() => onAddProduct()}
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
