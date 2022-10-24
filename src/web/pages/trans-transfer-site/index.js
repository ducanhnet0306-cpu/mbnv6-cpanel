import { Divider, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { CustomButton, Loading } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { transAction, userAction } from 'redux/actions';
import { resources } from 'resources';
import { transServices, userServices } from 'services';
import { formatNumber, PAY_SOURCES, websites } from 'utils';
const siteOptions = [{ label: '...', value: 0 }, ...websites];

const messageNotFound = [
  'Không tìm thấy tài khoản Muaban.net',
  'Không tìm thấy tài khoản Mogi.vn'
];

const fetchData = async (serviceAction, params) => {
  const { response, success } = await serviceAction(params);
  if (success) {
    return response;
  }
  return undefined;
};

function TransTransferSite() {
  const [fromSiteId, setFromSiteId] = useState(siteOptions[0].value);
  const [toSiteId, setToSiteId] = useState(siteOptions[0].value);
  const [userPhone, setUserPhone] = useState('');

  const [fromUser, setFromUser] = useState(undefined);
  const [fromAccount, setFromAccount] = useState(undefined);

  const [toUser, setToUser] = useState(undefined);
  const [toAccount, setToAccount] = useState(undefined);

  const [isLoading, setIsLoading] = useState(false);
  const [isTranferring, setIsTranferring] = useState(false);
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState('');

  useEffect(() => {
    let toSiteId = siteOptions[0].value;
    if (fromSiteId !== siteOptions[0].value) {
      toSiteId =
        fromSiteId === siteOptions[1].value
          ? siteOptions[2].value
          : siteOptions[1].value;
    }
    setToSiteId(toSiteId);
    clearData();
  }, [fromSiteId]);

  useEffect(() => {
    if (isLoading) {
      handleCheck(fromSiteId, setFromUser, setFromAccount);
      handleCheck(toSiteId, setToUser, setToAccount);
      setIsLoading(false);
    }
  }, [isLoading]);

  async function handleCheck(siteId, setUser, setAccount) {
    let user = await fetchData(userServices.getByPhone, {
      phone: userPhone,
      site_id: siteId
    });

    if (user) {
      setUser(user);

      let account = await fetchData(userServices.getUserAccount, {
        user_id: user.id,
        site_id: siteId
      });

      if (account) {
        setAccount(account);
        return;
      }
    }

    setUser(undefined);
    setAccount(undefined);
    toast.error(messageNotFound[siteId - 1]);
  }

  useEffect(() => {
    if (isTranferring) {
      console.log('TEST');
      tranferSite();
    }
  }, [isTranferring]);

  async function tranferSite() {
    let params = {
      amount: amount,
      from_site_id: fromSiteId,
      to_site_id: toSiteId,
      to_phone: userPhone,
      to_user_id: toUser.id,
      description: description,
      source_id: PAY_SOURCES.STAFF,
      from_phone: userPhone,
      from_user_id: fromUser.id
    };
    let { response, success } = await transServices.transferSite(params);
    if (success) {
      toast.success(resources.common.addSuccess);
    } else {
      let message = response?.message;
      if (message) {
        toast.error(message);
      } else {
        toast.error(resources.generalError);
      }
    }
    setAmount(0);
    setDescription('');
    setIsTranferring(false);
  }

  function handleChangeUserPhone(phone) {
    setUserPhone(phone);

    clearData();
  }

  function clearData() {
    setFromUser(undefined);
    setToUser(undefined);
    setFromAccount(undefined);
    setToAccount(undefined);
    setAmount(0);
    setDescription('');
  }
  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb options={[{ label: 'Chuyển tiền Site' }]} />
      }
    >
      <br />
      <Stack spacing={2}>
        <Stack width="100%" direction="row" spacing={2}>
          <TextField
            select
            sx={{ width: '25ch' }}
            variant="outlined"
            label="Site chuyển tiền đi"
            color="primary"
            value={fromSiteId}
            size="small"
            onChange={event => setFromSiteId(event.target.value)}
          >
            {siteOptions.map(x => (
              <MenuItem key={x.value} value={x.value}>
                {x.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            sx={{ width: '25ch' }}
            variant="outlined"
            label="Site chuyển tiền đến"
            color="primary"
            value={toSiteId}
            size="small"
            disabled
          >
            {siteOptions.map(x => (
              <MenuItem key={x.value} value={x.value}>
                {x.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
        <Stack width="100%" direction="row" spacing={2}>
          <TextField
            inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
            label="Số điện thoại"
            variant="outlined"
            size="small"
            sx={{ width: 405 }}
            placeholder="Nhập số điện thoại"
            onChange={event => handleChangeUserPhone(event.target.value)}
          />
          <CustomButton
            content="Kiểm tra"
            onClick={() => setIsLoading(true)}
            disabled={fromSiteId === 0}
          />
        </Stack>
        <Loading loading={isLoading || isTranferring} />
        {fromAccount && toAccount && (
          <>
            <Typography variant="h5">
              Thông tin tài khoản chuyển tiền đi (Site{' '}
              {siteOptions[fromSiteId].label})
            </Typography>
            <TextField
              label="Tên tài khoản"
              variant="outlined"
              value={fromUser?.name ?? ''}
              disabled
            />
            <TextField
              label="TKC"
              value={
                fromAccount?.account_amount !== undefined
                  ? formatNumber(fromAccount.account_amount, 0, true)
                  : formatNumber(0, 0, true)
              }
              disabled
            />
            <Stack
              direction="row"
              flexWrap="wrap"
              width="100%"
              justifyContent="center"
              mt={4}
              gap={2}
            >
              <TextField
                value={amount === 0 ? '' : amount}
                type="number"
                InputProps={{ inputProps: { min: 0 } }}
                sx={{ flex: '1 0 200px', background: 'white' }}
                size="small"
                label="Số tiền chuyển"
                variant="outlined"
                onChange={event => setAmount(Number(event.target.value))}
              />
              <TextField
                value={description}
                sx={{ flex: '1 1 400px', background: 'white' }}
                size="small"
                label="Nội dung chuyển"
                variant="outlined"
                onChange={event => setDescription(event.target.value)}
              />

              <CustomButton
                content="Chuyển tiền"
                onClick={() => setIsTranferring(true)}
                disabled={amount <= 0 || isTranferring}
              />
            </Stack>
          </>
        )}
      </Stack>
    </Page>
  );
}
export default TransTransferSite;
