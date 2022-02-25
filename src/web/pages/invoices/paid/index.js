import { parse } from 'date-fns';
import { useEffect, useState } from 'react-redux';
import { useDispatch, useSelector } from 'react-redux';
import { invoiceAction } from 'redux/actions';
import { Button, Stack } from '@mui/material';
import { formatDateTime } from 'utils/datetimeHelper';
import CloseIcon from '@mui/icons-material/Close';
const PaidInvoice = props => {
  return (
    <>
      <div dir="rtl">
        <CloseIcon onClick={() => props.onClose()}></CloseIcon>
      </div>

      <Stack direction="row" spacing={2}>
        <div>
          Mã hóa đơn: <br />
          Cổng thanh toán: <br />
          Mã giao dịch: <br />
          Ngày thanh toán:
          <br />
        </div>
        <div>
          {props.code} <br />
          {props.paygate_id} <br />
          {props.tran_code} <br />
          {formatDateTime(props.payment_date)}
          <br />
        </div>
      </Stack>
      <br />
      <Button variant="contained" fullWidth onClick={() => props.onClick()}>
        Xác nhận
      </Button>
    </>
  );
};

export default PaidInvoice;
