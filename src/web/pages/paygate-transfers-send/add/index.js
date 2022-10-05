import {
  TextareaAutosize,
  Stack,
  Paper,
  TextField,
  useMediaQuery
} from '@mui/material';
import { SimpleAlert } from 'components/common/simple-alert';
import { BackdropLoading, Loading } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { walletPaygateAction } from 'redux/actions';
import { paygateTransferAction } from 'redux/actions/paygate-transfer-action';
import MoneyTextBox from 'components/common/money-textbox';
import Head from 'next/head';
import CustomButton from 'components/common/custom-button';
import { DeviceWidth } from 'utils';

const defaultInput = {
  amount: 0,
  from_comment: ''
};
const Add = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [input, setInput] = useState(defaultInput);
  const [openAlert, setOpenAlert] = useState(false);
  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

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
    return () => dispatch(walletPaygateAction.clearTotalDebt());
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
    <Page
      BreadcrumbRender={
        <BreadCrumb
          options={[{ label: 'Nộp công nợ' }, { label: 'Thêm mới' }]}
        />
      }
    >
      <BackdropLoading loading={paygateTransferLoading} />
      <Head>
        <title>Nộp công nợ | Thêm mới</title>
      </Head>
      <Box align="left" sx={{ padding: 2, maxWidth: 500 }}>
        <Stack spacing={2}>
          <label>
            Người nhận:{' '}
            {receiveInfo?.receive_name ? receiveInfo.receive_name : ''}
          </label>
          <Stack direction="row" gap={2}>
            <MoneyTextBox
              value={input.amount}
              onChange={onAmountChange}
              label="Số tiền nộp"
              size="small"
              sx={isMobile ? { width: '100%' } : { width: 250 }}
            />
            <CustomButton
              content="Tính tổng nợ"
              onClick={onClickCalculateTotalDebt}
            />
          </Stack>
          <Loading loading={paygateLoading} />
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

          <Stack direction="row" justifyContent="space-between">
            <CustomButton
              theme="buttonBackSm"
              content="Quay lại"
              onClick={() => router.back()}
            />
            <CustomButton content="Nộp tiền" onClick={onClickAdd} />
          </Stack>
        </Stack>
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
    </Page>
  );
};

export default Add;
