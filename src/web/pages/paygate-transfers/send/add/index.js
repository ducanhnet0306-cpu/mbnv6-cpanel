import {
  TextareaAutosize,
  TextField,
  Box,
  Button,
  Stack,
  Paper,
  CircularProgress,
  Backdrop
} from '@mui/material';
import { NumberInput, Title } from 'components/common';
import { MainContent } from 'components/layout/common';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { walletPaygateAction } from 'redux/actions';
import { paygateTransferAction } from 'redux/actions/paygate-transfer-action';

const defaultInput = {
  amount: 0,
  from_comment: ''
};
const Add = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [input, setInput] = useState(defaultInput);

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
    setInput({
      ...input,
      amount: totalDebt
    });
  }, [totalDebt]);

  const onClickAdd = () => {
    dispatch(paygateTransferAction.addPaygateTranfer.request(input));
  };

  const onClickCalculateTotalDebt = () => {
    dispatch(walletPaygateAction.calculateTotalDebt.request());
  };

  return (
    <MainContent>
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
            <TextField
              label="Người nhận"
              value={receiveInfo?.receive_name ?? ''}
              size="small"
              aria-readonly
              error={!paygateLoading && receiveInfo == undefined}
              helperText={
                !paygateLoading && receiveInfo == undefined
                  ? 'Lỗi lấy dữ liệu'
                  : ' '
              }
            />
            <Stack direction="row" spacing={2}>
              <NumberInput
                value={input.amount}
                label="Số tiền"
                size="small"
                sx={{ width: 300 }}
                error={false}
                helperText=""
                isCurrency={true}
                onChange={onChange('amount')}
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
            <TextareaAutosize
              placeholder="Ghi chú"
              aria-label="minimum height"
              aria-valuemax={250}
              minRows={10}
              value={input.from_comment}
              style={{ border: '1px solid ' }}
              onChange={onChange('from_comment')}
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
    </MainContent>
  );
};

export default Add;
