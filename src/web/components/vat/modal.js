import V2Dialog from 'components/v2/common/dialog';
import React, { useState } from 'react';

import {
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography
} from '@mui/material';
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
    id: 'bank_code',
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
      tax_id: itemSelected.map(i => +i.id),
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

export const SendMailModal = ({ open, setModal, detail }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const onSendMail = async () => {
    if (!email || !isEmail(email)) {
      setError(!email ? 'Vui lòng nhập email' : 'Địa chỉ email không hợp lệ');
      return;
    }
    setLoading(true);
    const resp = await taxInvoicesServices.sendMail({
      tax_id: detail.id,
      email
    });
    if (resp.success) {
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setLoading(false);
    setModal(false);
  };

  const onChange = e => {
    e.preventDefault();
    const value = e.target.value;
    setEmail(value);
    if (isEmail(value)) {
      setError('');
    } else {
      setError('Địa chỉ email không hợp lệ');
    }
  };

  const isEmail = value => {
    const regex = /^([a-zA-Z0-9_\-\.]+)@([a-zA-Z0-9_\-\.]+)\.([a-zA-Z]{2,5})$/;
    return regex.test(value);
  };

  const renderContent = () => (
    <Stack direction="column" gap={2}>
      <Typography variant="subtitle1">
        Nhập email mà khách hàng muốn nhận hoá đơn
      </Typography>
      <TextField
        required
        size="small"
        variant="outlined"
        label="Email nhận hóa đơn"
        color="primary"
        value={email}
        onChange={e => onChange(e)}
        error={!!error}
        helperText={error}
      />
    </Stack>
  );
  return (
    <V2Dialog
      open={open}
      setModal={setModal}
      title="Gửi hóa đơn về email"
      typeScroll={'paper'}
      renderContent={renderContent()}
      contentFooterButton="Gửi email"
      onClick={() => onSendMail()}
      width="560"
      actionStyles={`
            display: flex;
            justify-content: center;
            align-items: center;
             .button-content {
              width: 120px;
             }
            `}
      loadingButton={loading}
    />
  );
};
