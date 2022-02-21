import { Button, Stack, TextField } from '@mui/material';
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { classifiedAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { phonePattern } from 'utils';
import { resources } from 'resources';
import Head from 'next/head';

const defaultSx = { width: 350 };

const TransferClassified = () => {
  const dispatch = useDispatch();

  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [phoneToTransfer, setPhoneToTransfer] = useState('');
  const [phoneToTransferError, setPhoneToTransferError] = useState('');

  const { getClassifiedNotExpired, transfer } = useSelector(
    state => state.classified
  );

  const clickCheckHandler = () => {
    if (phonePattern.test(phone)) {
      setPhoneError('');
      dispatch(classifiedAction.getClassifiedNotExpired.request());
    } else {
      setPhoneError(resources.common.phoneIsInvalidLength);
    }
  };

  const clickConfirmTransferHandler = () => {
    if (phonePattern.test(phoneToTransfer)) {
      setPhoneToTransferError('');
      dispatch(classifiedAction.transfer.request({ phone: phoneToTransfer }));
    } else {
      setPhoneToTransferError(resources.common.phoneIsInvalidLength);
    }
  };

  useEffect(() => {
    if (getClassifiedNotExpired.error) {
      toast(getClassifiedNotExpired.error.message, { type: 'error' });
    }
  }, [getClassifiedNotExpired.error]);

  useEffect(() => {
    if (transfer.error) {
      toast(transfer.error.message, { type: 'error' });
    } else if (transfer.response) {
      toast(transfer.response.message);
    }
  }, [transfer.error, transfer.response]);

  return (
    <>
      <Head>
        <title>
          {`${resources.classified.pageTitle} | ${resources.classified.transferTitle}`}
        </title>
      </Head>
      <Stack spacing={2}>
        <TextField
          label="Số điện thoại"
          variant="outlined"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          error={phoneError.length > 0}
          helperText={phoneError}
          inputProps={{ maxLength: 10 }}
          sx={defaultSx}
        />

        <Button variant="outlined" onClick={clickCheckHandler} sx={defaultSx}>
          Kiểm tra
        </Button>

        {getClassifiedNotExpired.total > 0 && (
          <>
            <TextField
              label="Chuyển số điện thoại"
              variant="outlined"
              value={phoneToTransfer}
              onChange={e => setPhoneToTransfer(e.target.value)}
              error={phoneToTransferError.length > 0}
              helperText={phoneToTransferError}
              inputProps={{ maxLength: 10 }}
              sx={defaultSx}
            />
            <Button
              variant="outlined"
              onClick={clickConfirmTransferHandler}
              sx={defaultSx}
            >
              Xác nhận
            </Button>
          </>
        )}
      </Stack>
    </>
  );
};

export default TransferClassified;
