import V2Dialog from 'components/v2/common/dialog';
import React, { useState } from 'react';
import { columnDefault } from '.';
import {
  Checkbox,
  FormControlLabel,
  IconButton,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Box } from 'components/layout/common';
import { SimpleTable } from 'components/common';
import { toast } from 'react-toastify';
import { MSG_TYPES } from 'utils';
import { taxInvoicesServices } from 'services';

export const AddTransaction = ({ open, setModal, list, onSuccess }) => {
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
    const resp = await taxInvoicesServices.addTransactions({});
    if (resp.success) {
      onSuccess();
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    onSuccess();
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
      contentFooterButton="Xong"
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

export const SendMailModal = ({ open, setModal }) => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const onSendMail = async () => {
    if (!email || !isEmail(email)) {
      setError(!email ? 'Vui lòng nhập email' : 'Địa chỉ email không hợp lệ');
      return;
    }
    setLoading(true);
    const resp = await taxInvoicesServices.sendMail({});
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
