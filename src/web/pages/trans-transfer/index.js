import {
  Checkbox,
  Divider,
  FormControlLabel,
  FormGroup,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { CustomButton } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { transAction } from 'redux/actions';
import { PAY_SOURCES } from 'utils';
import { v4 } from 'uuid';

const defaultSize = 'small';
const defaultSx = { background: 'white' };

const columnSchema = [
  { field: 'type', headerName: 'Tên', width: 200 },
  { field: 'value', headerName: 'Giá trị', width: 300 }
];

const site_id = process.env.SITE_ID || 1;

function TransTransfer() {
  // state
  const dispatch = useDispatch();

  const { fromUser, toUser, trans, transfer } = useSelector(
    state => state.trans
  );

  const { loading, message } = transfer;

  const [input, setInput] = useState({
    amount: '',
    bonus: '',
    description: ''
  });

  const isReady = fromUser && toUser;

  // callback function
  function handleBlur(type) {
    return e => setInput({ ...input, [type]: e.target.value });
  }

  function processTransfer() {
    let text = 'Bạn có chắc sẽ thực hiện chuyển tiền chứ?';
    if (!confirm(text)) {
      return;
    }
    const builderParams = {
      ...input,
      request_id: v4(),
      site_id,
      source_id: PAY_SOURCES.STAFF,
      created_by: 0,
      from_user_id: fromUser.id,
      from_phone: fromUser.phone,
      to_user_id: toUser.id,
      to_phone: toUser.phone,
      agent_user_id: toUser.agent_user_id,
      amount: +input.amount,
      bonus: +input.bonus,
      description: input.description
    };
    dispatch(transAction.transfer.request(builderParams));
  }

  function handleClick() {
    if (fromUser.agent_user_id * toUser.agent_user_id == 0) {
      if (
        fromUser.agent_user_id == toUser.id ||
        toUser.agent_user_id == fromUser.id
      ) {
        processTransfer();
        return;
      }
    }

    toast.info('Chỉ cho phép tài khoản gửi và nhận có quan hệ cha con');
  }

  // effect
  const [row, setRow] = useState([]);
  useEffect(() => {
    if (trans) {
      let newRow = Object.entries(trans).map(([type, value]) => {
        return { id: type, type, value };
      });
      setRow(newRow);
    }
  }, [trans]);

  useEffect(() => {
    if (!loading && message.type) {
      toast.error(message.message);
    }
  }, [loading]);

  return (
    <Page
      BreadcrumbRender={<BreadCrumb options={[{ label: 'Chuyển tiền' }]} />}
    >
      <Stack>
        <Stack
          width="100%"
          justifyContent="center"
          direction="row"
          divider={<Divider orientation="vertical" flexdiv />}
          spacing={2}
        >
          <AccountBox type="from" />
          <AccountBox type="to" />
        </Stack>

        {isReady && (
          <>
            <Stack
              direction="row"
              flexWrap="wrap"
              width="100%"
              justifyContent="center"
              mt={4}
              gap={2}
            >
              <TextField
                inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                sx={{ flex: '1 0 200px', background: 'white' }}
                size={defaultSize}
                label="Số tiền tài khoản chính"
                variant="outlined"
                onBlur={handleBlur('amount')}
              />
              <TextField
                sx={{ flex: '1 0 200px', background: 'white' }}
                size={defaultSize}
                label="Khuyến mãi"
                variant="outlined"
                onBlur={handleBlur('bonus')}
              />
              <TextField
                sx={{ flex: '1 1 400px', background: 'white' }}
                size={defaultSize}
                label="Nội dung chuyển"
                variant="outlined"
                onBlur={handleBlur('description')}
              />

              <CustomButton
                content="Chuyển tiền"
                onClick={handleClick}
                disabled={loading}
              />
            </Stack>
            {trans && (
              <>
                <br />

                <div style={{ height: 500 }}>
                  <DataGrid rows={row} columns={columnSchema} />
                </div>
              </>
            )}
          </>
        )}
      </Stack>
    </Page>
  );
}

function AccountBox({ type }) {
  // state
  const { fromUser, toUser, getUserInfo, transfer } = useSelector(
    state => state.trans
  );
  const { loading, message } = getUserInfo;

  const dispatch = useDispatch();

  let currentUser, label, typeUser;
  if (type === 'from') {
    label = 'gửi';
    currentUser = fromUser;
    typeUser = 'fromUser';
  } else {
    label = 'nhận';
    currentUser = toUser;
    typeUser = 'toUser';
  }

  const [phone, setPhone] = useState('');

  // callback function
  function handleClick() {
    dispatch(transAction.getUserByPhone.request({ phone, typeUser }));
  }

  const HandleBlur = useCallback(function HandleBlur(e) {
    setPhone(e.target.value);
  }, []);

  // effect
  useEffect(() => {
    if (!loading && getUserInfo.typeUser == typeUser && message.type) {
      toast.error(`Tài khoản ${label}: ${message.message}`);
    }
  }, [loading]);

  return (
    <Stack spacing={2} flex="1">
      <TextField
        label={'Tài khoản ' + label}
        variant="outlined"
        size={defaultSize}
        sx={defaultSx}
        placeholder={'Số điện thoại của tài khoản ' + label}
        onBlur={HandleBlur}
      />

      <CustomButton
        content="Tìm kiếm"
        onClick={handleClick}
        disabled={loading || transfer.loading}
      />

      {currentUser && (
        <>
          <Typography variant="h5">Thông tin tài khoản {label}:</Typography>
          <TextField
            label="Mã tài khoản"
            variant="outlined"
            size={defaultSize}
            sx={defaultSx}
            value={currentUser.id}
            disabled
          />
          <TextField
            label="Tên tài khoản"
            variant="outlined"
            size={defaultSize}
            sx={defaultSx}
            value={currentUser.name}
            disabled
          />
          <FormGroup>
            <FormControlLabel
              sx={{ display: 'flex', justifyContent: 'center' }}
              control={
                <Checkbox checked={currentUser.agent_user_id > 0} disabled />
              }
              label="Là tài khoản đại lý"
            />
          </FormGroup>
        </>
      )}
    </Stack>
  );
}

export default TransTransfer;
