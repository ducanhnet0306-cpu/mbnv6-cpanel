import {
  TextareaAutosize,
  Box,
  Button,
  Stack,
  Paper,
  CircularProgress,
  Backdrop,
  TextField
} from '@mui/material';
import { SimpleAlert } from 'components/common/simple-alert';
import { Title } from 'components/common';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { walletPaygateAction } from 'redux/actions';
import { paygateTransferAction } from 'redux/actions/paygate-transfer-action';
import MoneyTextBox from 'components/common/money-textbox';
import Head from 'next/head';

const defaultInput = {
  amount: 0,
  from_comment: ''
};
const Add = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [input, setInput] = useState(defaultInput);
  const [openAlert, setOpenAlert] = useState(false);

  const {
    totalDebt,
    loading: paygateLoading,
    message: paygateMessage
  } = useSelector(state => state.walletPaygate);

  const {
    receiveInfo,
    loading: paygateTransferLoading,
    message: paygateTransferMessage
  } = useSelector(state => state.paygateTransfer);

  const onChange = value => e => {
    setInput({ ...input, [value]: e.target.value });
  };

  useEffect(() => {
    dispatch(paygateTransferAction.receiveInfo.request());
  }, []);

  useEffect(() => {
    if (paygateMessage !== null) {
      let { type, content } = paygateMessage;
      toast(content, { type });
      dispatch(walletPaygateAction.clearMessage());
    }
    if (paygateTransferMessage !== null) {
      let { type, content } = paygateTransferMessage;
      toast(content, { type });
      dispatch(paygateTransferAction.clearMessage());
    }
  }, [paygateMessage, paygateTransferMessage]);

  useEffect(() => {
    setInput({ ...input, amount: totalDebt });
  }, [totalDebt]);

  const onClickAdd = () => {
    if (receiveInfo !== undefined) {
      dispatch(paygateTransferAction.addPaygateTranfer.request(input));
    } else {
      setOpenAlert(true);
    }
  };

  const onClickCalculateTotalDebt = () => {
    dispatch(walletPaygateAction.calculateTotalDebt.request());
  };
  const onAmountChange = amount => {
    setInput({ ...input, amount: amount });
  };

  return (
    <MainContent>
      <Head>
        <title>Nộp Tiền</title>
      </Head>
      <Title name="Nộp Tiền - Thêm mới" />
      <Backdrop
        open={paygateLoading || paygateTransferLoading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      <Box m={4}>
        <Paper sx={{ padding: 2, maxWidth: 500 }}>
          <Stack spacing={2}>
            <label>
              Người nhận:{' '}
              {receiveInfo?.receive_name ? receiveInfo.receive_name : ''}
            </label>
            <Stack direction="row" spacing={2}>
              <MoneyTextBox
                value={input.amount}
                onChange={onAmountChange}
                label="Số tiền nộp"
              />
              <Button
                variant="contained"
                color="primary"
                size="small"
                style={{ maxHeight: 40 }}
                onClick={onClickCalculateTotalDebt}
              >
                Tính tổng nợ
              </Button>
            </Stack>
            <TextField
              id="note_id"
              label="Ghi chú"
              multiline
              maxRows={5}
              value={input.from_comment}
              onChange={onChange('from_comment')}
              InputProps={{
                inputComponent: TextareaAutosize,
                inputProps: {
                  minRows: 10,
                  style: {
                    resize: 'auto'
                  }
                }
              }}
            />

            <Button
              variant="contained"
              color="warning"
              size="small"
              onClick={onClickAdd}
            >
              Nộp tiền
            </Button>
            <Button
              variant="contained"
              color="primary"
              size="small"
              onClick={() => router.back()}
            >
              Quay lại
            </Button>
          </Stack>
        </Paper>
      </Box>
      <SimpleAlert
        title="Thông báo"
        content={'Tài khoản của bạn chưa được thiếp lập để thực hiện nộp tiền'}
        onClick={() => {
          setOpenAlert(false);
          router.back();
        }}
        open={openAlert}
        buttonTitle="Quay lại"
      />
    </MainContent>
  );
};

export default Add;
