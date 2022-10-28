import { MenuItem, Stack, TextField, Typography } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  MoneyTextBox,
  PhoneInput,
  Textarea
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { resources } from 'resources';
import { userServices, walletServices } from 'services';
import { formatNumber, PAY_SOURCES, phonePattern, websites } from 'utils';
const siteOptions = [{ label: '...', value: 0 }, ...websites];

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };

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
  const isMobile = useIsMobile();

  const [fromSiteId, setFromSiteId] = useState(siteOptions[0].value);
  const [toSiteId, setToSiteId] = useState(siteOptions[0].value);
  const [userPhone, setUserPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [isTransfering, setIsTransfering] = useState(false);
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState('');

  const [fromUser, setFromUser] = useState(undefined);
  const [fromAccount, setFromAccount] = useState(undefined);

  const [toUser, setToUser] = useState(undefined);
  const [toAccount, setToAccount] = useState(undefined);

  const [isLoading, setIsLoading] = useState(false);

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

  async function handleCheck(siteId, setUser, setAccount) {
    let user = await fetchData(userServices.getByPhone, {
      phone: userPhone,
      site_id: siteId
    });

    if (user) {
      setUser(user);

      let balance = await fetchData(walletServices.getBalance, {
        user_id: user.id,
        site_id: siteId
      });

      if (balance) {
        setAccount(balance);
        return;
      }
    }

    setUser(undefined);
    setAccount(undefined);
    toast.error(messageNotFound[siteId - 1]);
  }

  async function transferSite() {
    setIsTransfering(true);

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
    let { response, success } = await walletServices.transferSite(params);
    if (success) {
      toast.success('Chuyển tiền thành công');
      clearData();
    } else {
      let message = response?.message;
      if (message) {
        toast.error(message);
      } else {
        toast.error(resources.generalError);
      }
    }

    setIsTransfering(false);
  }

  function handleChangeUserPhone(phone) {
    setUserPhone(phone);
  }

  function clearData() {
    setFromUser(undefined);
    setToUser(undefined);
    setFromAccount(undefined);
    setToAccount(undefined);
    setAmount(0);
    setDescription('');
  }

  const onCheckPhone = async phone => {
    setIsLoading(true);

    if (phonePattern.test(phone)) {
      setPhoneError('');
      await handleCheck(fromSiteId, setFromUser, setFromAccount);
      await handleCheck(toSiteId, setToUser, setToAccount);
    } else {
      setPhoneError(resources.common.phoneIsInvalidLength);
    }

    setIsLoading(false);
  };

  return (
    <Page
      BreadcrumbRender={
        <BreadCrumb options={[{ label: 'Chuyển tiền Site' }]} />
      }
    >
      <BackdropLoading loading={isLoading || isTransfering} />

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
            size={defaultSize}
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
            size={defaultSize}
            disabled
          >
            {siteOptions.map(x => (
              <MenuItem key={x.value} value={x.value}>
                {x.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        <Stack direction={!isMobile ? 'row' : 'column'} spacing={2}>
          <PhoneInput
            label="Số điện thoại"
            // sx={!isMobile ? defaultSx : defaultMaxSx}
            error={!!phoneError}
            helperText={phoneError}
            size={defaultSize}
            value={userPhone}
            onChange={e => handleChangeUserPhone(e.target.value)}
            onEnter={() => onCheckPhone(userPhone)}
          />

          <CustomButton
            content="Kiểm tra"
            onClick={() => onCheckPhone(userPhone)}
            disabled={fromSiteId === 0}
          />
        </Stack>

        {fromAccount && toAccount && (
          <Stack spacing={2}>
            <Typography variant="h5">
              Thông tin tài khoản chuyển tiền đi (Site{' '}
              {siteOptions[fromSiteId].label})
            </Typography>

            <TextField
              label="Tên tài khoản"
              variant="outlined"
              value={fromUser?.name ?? ''}
              disabled
              sx={defaultSx}
              size={defaultSize}
            />

            <TextField
              label="TKC"
              value={formatNumber(fromAccount?.amount || 0, 0, true)}
              disabled
              sx={defaultSx}
              size={defaultSize}
            />

            <MoneyTextBox
              label="Số tiền chuyển"
              value={amount === 0 ? '' : amount}
              onChange={v => setAmount(v)}
              sx={defaultSx}
              size={defaultSize}
            />

            <Textarea
              label="Nội dung chuyển"
              minRows={5}
              variant="outlined"
              sx={defaultSx}
              value={description}
              onChange={event => setDescription(event.target.value)}
            />

            <CustomButton
              content="Chuyển tiền"
              onClick={transferSite}
              disabled={amount <= 0 || isTransfering}
            />
          </Stack>
        )}
      </Stack>
    </Page>
  );
}
export default TransTransferSite;
