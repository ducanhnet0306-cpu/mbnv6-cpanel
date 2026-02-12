import { yupResolver } from '@hookform/resolvers/yup';
import { DatePicker } from '@mui/lab';
import {
  Avatar,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  useMediaQuery
} from '@mui/material';
import {
  BackdropLoading,
  CollapseList,
  CollapseListItem,
  Confirmation,
  SnackbarWrapper
} from 'components/common';
import ComboBox from 'components/common/combobox';
import Head from 'next/head';
import { useRouter } from 'next/router';
import styles from 'pages/users/login-info/login-info.module.scss';
import { parse, stringify } from 'query-string';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { UrlConst } from 'resources';
import { userAction, userSettingAction } from 'redux/actions';
import {
  defaultDateFormat,
  defaultDateMask,
  formatDateTime,
  formatNumber,
  formatOnlyNumber,
  getLoyaltyType,
  MSG_TYPES
} from 'utils';
import * as yup from 'yup';
import { BreadCrumb, Page } from 'components/layout/common';
import CustomButton from 'components/common/custom-button';
import { SimpleAlert } from 'components/common/simple-alert';
import { taxInvoicesServices, walletServices } from 'services';
import InfoVatUser from 'components/vat/info-user';

const defaultSpacing = 3;
const defaultSx = { width: '100%', background: 'white' };
const defaultSize = 'small';
const defaultCheckBoxSx = { width: 50 };
const collapseWidth = 500;
const genders = [
  { label: 'Nam', value: 0 },
  { label: 'Nữ', value: 1 },
  { label: 'Khác', value: 2 }
];
const BC_data = [{ uri: '/users', label: 'Tài khoản' }, { label: 'Chi tiết' }];
const schema = yup
  .object({
    full_name: yup.string().required('Thiếu thông tin Họ & Tên'),
    gender: yup.number(),
    birthday: yup.date().nullable().typeError('Ngày sinh không hợp lệ')
  })
  .required();

const defaultValues = {
  id: '',
  user_uid: '',
  image_url: '',
  phone: '',
  phone_verified: false,
  user_name: '',
  email: '',
  email_verified: false,
  oauths: [],
  is_locked: false,
  locked_end: null,
  created: null,
  updated: null,
  is_agent: false,
  is_cpanel: false,
  manage_by: '',
  manage_at: '',
  full_name: '',
  gender: '',
  birthday: null
};

const LoginInfo = () => {
  const dispatch = useDispatch();
  const isMobile = useMediaQuery(`(max-width:600px)`);
  const {
    getById,
    updateInfo,
    userType,
    compactCpanels,
    refesh,
    changeManage,
    getUserAccount,
    updateLockState,
    loading: loadingScreen
  } = useSelector(state => state.user);

  const { getById: getUserSetting, putById } = useSelector(
    state => state.userSetting
  );

  const { result: userSetting } = getUserSetting;
  const { loading: updatingLockState, message: resultUpdateLockState } =
    updateLockState;

  const {
    loading: userSettingUpdating,
    message: userSettingMessage,
    result: userSettingUpdated
  } = putById;

  const { userTypes } = userType;
  const { loading: updated, message: statusOfUpdate } = changeManage;
  const { userAccount } = getUserAccount;

  const [currentTab, setCurrentTab] = useState('1');
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [currentManage, setCurrentManage] = useState(null);
  const [inputUserSetting, setInputUserSetting] = useState({
    is_microsite: false,
    is_phone: false,
    is_indexed: false,
    is_bulletin: false
  });

  const handleChangeTab = (e, tabIndex) => {
    setCurrentTab(tabIndex);
  };

  const onUserSettingChange = value => e => {
    setInputUserSetting({ ...inputUserSetting, [value]: e.target.checked });
  };

  const {
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isDirty, isSubmitting }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  useEffect(() => {
    const values = getValues();

    let birthday = null;
    if (getById.user) {
      if (!getById.forbidden) {
        dispatch(
          userAction.getUserAccount.request({ user_id: getById.user.id })
        );
        dispatch(userSettingAction.getById.request({ id: getById.user.id }));
      } else {
        return;
      }
      if (getById.user.birthday) {
        birthday = new Date(getById.user.birthday);
      }
      setCurrentManage(getById.user.manage_by);
    }

    reset({ ...values, ...getById.user, birthday });
  }, [getById.user]);

  useEffect(() => {
    const { id } = parse(location.hash, { parseNumbers: true });
    if (id) {
      dispatch(userAction.getById.request({ id }));
      getVatInfo(id);
    }
    dispatch(userAction.getUserTypes.request());
  }, []);

  useEffect(() => {
    if (updateInfo.message?.content?.length > 0) {
      let { type, content } = updateInfo.message;
      toast(content, { type });
      dispatch(userAction.cleanUpdateInfoMessage());
    }
  }, [updateInfo.message]);

  // handle after updated
  useEffect(() => {
    if (refesh) {
      dispatch(userAction.getById.request({ id: getById.user.id }));
    }
  }, [refesh]);

  // get status update
  useEffect(() => {
    if (statusOfUpdate) {
      let { type, content } = statusOfUpdate;
      if (type !== null) {
        toast(content, { type });
        dispatch(userAction.cleanMessageChangeManageMessage());
      }
    }
  }, [statusOfUpdate]);

  const saveHandler = values => {
    const body = {
      id: values.id,
      full_name: values.full_name,
      gender: values.gender,
      birthday: formatDateTime(values.birthday, 'MM/dd/yyyy')
    };

    dispatch(userAction.updateInfo.request(body));

    // Reset form values để trigger isDirty = false (disable button Save).
    reset({ ...values });
  };

  const user = getValues();

  // Bổ sung thêm
  const router = useRouter();
  const { changeUserName } = useSelector(state => state.user);
  const { changeUserEmail } = useSelector(state => state.user);

  const [username, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [vatInfo, setVatInfo] = useState({});
  const [confirmAsync, setConfirmAsync] = useState(false);

  useEffect(() => {
    return () => dispatch(userAction.clearMyState);
  }, []);

  useEffect(() => {
    setUserName(user.user_name);
  }, [user.user_name]);

  useEffect(() => {
    if (getById.user?.email) {
      setEmail(getById.user.email);
    } else {
      setEmail('');
      setValue('email', '');
    }
  }, [getById.user?.email]);

  function ChangeUserNameSubmit() {
    dispatch(
      userAction.changeUserName.request({
        id: user.id,
        user_name: username
      })
    );
  }
  function changeEmailSubmit() {
    dispatch(
      userAction.changeUserEmail.request({
        id: user.id,
        email: email
      })
    );
  }

  useEffect(() => {
    if (changeUserEmail.result !== null) {
      const { type, content } = changeUserEmail.result;
      if (!changeUserEmail.loading && type !== null) {
        toast(content, { type });
        dispatch(userAction.cleanChangeEmailMessage());
      }
      dispatch(userAction.getById.request({ id: user.id }));
    }
  }, [changeUserEmail.result]);

  useEffect(() => {
    const { type, content } = changeUserEmail.message;
    if (!changeUserEmail.loading && type !== null) {
      toast(content, { type });
      dispatch(userAction.cleanChangeEmailMessage());
    }
  }, [changeUserEmail.message]);

  // Handle error of changeUserName action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = changeUserName;
    if (!loading && type) {
      toast.error(message);
    }
  }, [changeUserName.loading]);

  // Handle success of changeUserName action
  useEffect(() => {
    const { result } = changeUserName;
    if (result) {
      const { message } = result;
      toast.success(message);
      dispatch(userAction.getById.request({ id: user.id }));
    }
  }, [changeUserName.result]);

  // init user setting
  useEffect(() => {
    if (userSetting !== null) {
      setInputUserSetting({
        is_microsite: userSetting.post_hidden_microsite,
        is_phone: userSetting.post_hidden_phone,
        is_indexed: userSetting.post_indexed,
        is_bulletin: userSetting.receive_bulletin
      });
    }
  }, [userSetting]);

  // update user setting

  const handleUpdateUserSetting = () => {
    dispatch(
      userSettingAction.putById.request({
        ...inputUserSetting,
        id: getById.user.id
      })
    );
  };

  // update user setting success

  useEffect(() => {
    if (userSettingUpdated !== null) {
      toast(userSettingUpdated.message, { type: MSG_TYPES.SUCCESS });
      dispatch(userSettingAction.getById.request({ id: getById.user.id }));
      dispatch(userSettingAction.cleanUpdateUserSettingMessage());
    }
  }, [userSettingUpdated]);

  // update user setting failure

  useEffect(() => {
    if (userSettingMessage) {
      if (userSettingMessage.type == MSG_TYPES.ERROR) {
        let { message, type } = userSettingMessage;
        toast(message, { type });
        dispatch(userSettingAction.cleanUpdateUserSettingMessage());
      }
    }
  }, [userSettingMessage]);

  // Kết thúc

  // lock/ unlock user
  const handleUpdateLockState = () => {
    let currentState = getValues('is_locked');
    dispatch(
      userAction.updateLockState.request({
        id: user.id,
        is_lock: !currentState
      })
    );
  };

  useEffect(() => {
    if (resultUpdateLockState.type !== null) {
      let { content, type } = resultUpdateLockState;
      toast(content, { type });
      dispatch(userAction.clearUpdateLockStateMsg());
      if (type === MSG_TYPES.SUCCESS) {
        dispatch(userAction.getById.request({ id: user.id }));
      }
    }
  }, [resultUpdateLockState]);

  const getVatInfo = async id => {
    const resp = await taxInvoicesServices.getVatInfoByUser({
      user_id: id
    });
    if (resp.success) {
      setVatInfo(resp.response);
    } else {
      setVatInfo({});
    }
  };

  const handleUpdateVATInfo = async values => {
    const { id } = parse(location.hash, { parseNumbers: true });
    const resp = await taxInvoicesServices.updateVatInfoByUser({
      user_id: id,
      ...values
    });
    if (resp.success) {
      toast(resp.response?.message, { type: MSG_TYPES.SUCCESS });
      getVatInfo(user.id);
    }
  };

  const onConfirmAsync = async () => {
    dispatch(userAction.setLoading());
    const resp = await walletServices.asyncAccount({
      site_id: 1,
      account_user_id: user.id
    });
    if (resp.success) {
      if (getById.user) {
        dispatch(
          userAction.getUserAccount.request({ user_id: getById.user.id })
        );
      }
    } else {
      toast(resp.response?.message, { type: MSG_TYPES.ERROR });
    }
    setConfirmAsync(false);
    dispatch(userAction.clearLoading());
  };

  return (
    <Page
      title="Chi tiết tài khoản"
      BreadcrumbRender={<BreadCrumb options={BC_data} />}
    >
      <Head>
        <title>Quản lý tài khoản</title>
      </Head>

      <BackdropLoading
        loading={
          getById.loading ||
          loadingScreen ||
          (userSettingUpdating === null ? false : userSettingUpdating) ||
          updatingLockState
        }
      />

      <SnackbarWrapper
        open={openSnackbar}
        handleClose={() => setOpenSnackbar(false)}
        content={updateInfo.message.content}
        color={updateInfo.message.type}
      />
      <Stack gap={2}>
        <CollapseList title="Thông tin đăng nhập" maxWidth={collapseWidth}>
          <CollapseListItem>
            <div className={styles.image}>
              <span>Hình đại diện</span>
              <Avatar variant="rounded" src={user.image_url} />
            </div>
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Mã tài khoản"
              value={`${user.id} / ${user.user_uid}`}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <Stack direction="row" spacing={1} sx={defaultSx}>
              <TextField
                label="Số điện thoại đăng nhập"
                value={user.phone}
                sx={defaultSx}
                size={defaultSize}
                disabled
              />
              <CustomButton
                content="Cập nhật"
                onClick={() => router.push(`/users/phone#id=${user.id}`)}
                sx={{ width: 115 }}
              />
            </Stack>
          </CollapseListItem>

          <CollapseListItem>
            <Stack flexDirection="row" gap={1} sx={defaultSx}>
              <TextField
                sx={defaultSx}
                size={defaultSize}
                label="Tên đăng nhập"
                value={username}
                onChange={e => setUserName(e.target.value)}
              />

              {username != user.user_name && (
                <CustomButton
                  content="Cập nhật"
                  onClick={ChangeUserNameSubmit}
                  sx={{ width: 115 }}
                />
              )}
            </Stack>
          </CollapseListItem>

          <Stack sx={{ paddingLeft: '16px' }}>
            <FormControlLabel
              label="Xác thực Email"
              control={
                <Checkbox
                  checked={user.email_verified}
                  disabled={user.email_verified}
                  onChange={() => {
                    if (user.email_verified || !user.email) {
                      return;
                    }
                    changeEmailSubmit();
                  }}
                  sx={{
                    '&.Mui-disabled': {
                      color: '#1976d2'
                    }
                  }}
                />
              }
            />
          </Stack>
          <CollapseListItem>
            <Stack flexDirection="row" gap={1} sx={defaultSx}>
              <TextField
                label="Email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                }}
                sx={defaultSx}
                size={defaultSize}
              />

              {email != user.email && (
                <CustomButton
                  content="Cập nhật"
                  onClick={changeEmailSubmit}
                  sx={{ width: 115 }}
                />
              )}
            </Stack>

            {user.oauths?.map(oauth => (
              <TextField
                key={oauth.id}
                label={oauth.provider_id}
                value={oauth.id}
                sx={defaultSx}
                size={defaultSize}
                disabled
              />
            ))}
          </CollapseListItem>

          <CollapseListItem>
            <div>
              <FormGroup>
                <FormControlLabel
                  label="Trạng thái khóa"
                  control={
                    <Checkbox
                      checked={user.is_locked}
                      onChange={() => handleUpdateLockState()}
                    />
                  }
                />
                {user.is_locked && (
                  <span>
                    {'Ngày khóa '}
                    {formatDateTime(user.locked_end, defaultDateFormat)}
                  </span>
                )}
              </FormGroup>
            </div>
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Ngày tạo"
              value={formatDateTime(user.created)}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Ngày cập nhật"
              value={formatDateTime(user.updated)}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>
        </CollapseList>

        <CollapseList title="Thông tin tài khoản" maxWidth={collapseWidth}>
          <CollapseListItem>
            <Stack
              width="100%"
              sx={{
                justifyContent: 'flex-end',
                alignItems: 'flex-end'
              }}
            >
              <CustomButton
                onClick={() => setConfirmAsync(true)}
                content="Đồng bộ"
                sx={{ width: 93, background: 'red' }}
              />
            </Stack>
          </CollapseListItem>

          <CollapseListItem>
            <Stack direction="row" spacing={1} sx={defaultSx}>
              <TextField
                label="TKC"
                value={
                  userAccount !== undefined
                    ? formatNumber(
                        userAccount.account_amount !== undefined
                          ? userAccount.account_amount
                          : 0,
                        0,
                        true
                      )
                    : formatNumber(0, 0, true)
                }
                sx={defaultSx}
                size={defaultSize}
                disabled
              />

              <CustomButton
                onClick={() =>
                  router.push({
                    pathname: UrlConst.DepositCash,
                    hash: stringify({ phone: user.phone })
                  })
                }
                content="Nạp tiền"
                sx={{ width: 115 }}
              />
            </Stack>
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="KM"
              value={
                userAccount !== undefined
                  ? formatNumber(
                      userAccount.account_bonus !== undefined
                        ? userAccount.account_bonus
                        : 0,
                      0,
                      true
                    )
                  : formatNumber(0, 0, true)
              }
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Thời hạn tài khoản"
              value={
                userSetting !== null
                  ? userSetting.account_expired_at !== undefined
                    ? formatDateTime(userSetting.account_expired_at)
                    : ''
                  : ''
              }
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Mã ví"
              value={userAccount?.id ?? ''}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Hạng thành viên hiện tại"
              value={getLoyaltyType(userAccount?.loyalty_id) ?? ''}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Point"
              value={formatOnlyNumber(userAccount.loyalty_points ?? 0)}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Hạn sử dụng điểm"
              value={formatDateTime(userAccount?.loyalty_expired) ?? ''}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Tổng thanh toán kỳ này"
              value={formatNumber(userAccount?.loyalty_payment ?? 0, 0, true)}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Hạng thành viên dự kiến"
              value={getLoyaltyType(userAccount?.next_loyalty) ?? ''}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>
        </CollapseList>

        <CollapseList
          title="Thông tin xuất hóa đơn GTGT"
          maxWidth={collapseWidth}
        >
          <InfoVatUser data={vatInfo} handleUpdate={handleUpdateVATInfo} />
        </CollapseList>

        <CollapseList title="Thông tin cài đặt" maxWidth={collapseWidth}>
          <CollapseListItem>
            <TextField
              label="post_free"
              value={userSetting !== null ? userSetting.post_free : 0}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="post_limit"
              value={userSetting !== null ? userSetting.post_limit : 0}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="post_spam_score"
              value={userSetting !== null ? userSetting.post_spam_score : 0}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>

          <CollapseListItem>
            <FormControlLabel
              control={
                <Checkbox
                  checked={inputUserSetting.is_phone}
                  onChange={onUserSettingChange('is_phone')}
                  inputProps={{ 'aria-label': 'controlled' }}
                  sx={defaultCheckBoxSx}
                />
              }
              label="Ẩn số điện thoại"
            />
          </CollapseListItem>

          <CollapseListItem>
            <FormControlLabel
              control={
                <Checkbox
                  checked={inputUserSetting.is_microsite}
                  onChange={onUserSettingChange('is_microsite')}
                  inputProps={{ 'aria-label': 'controlled' }}
                  sx={defaultCheckBoxSx}
                />
              }
              label="Ẩn thông tin chi tiết"
            />
          </CollapseListItem>

          <CollapseListItem>
            <CustomButton
              content="Cập nhật"
              onClick={handleUpdateUserSetting}
              sx={{ width: 115 }}
            />
          </CollapseListItem>
        </CollapseList>

        <CollapseList title="Thông tin cá nhân" maxWidth={collapseWidth}>
          <form onSubmit={handleSubmit(saveHandler)}>
            <CollapseListItem>
              <Controller
                control={control}
                name="full_name"
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Họ &amp; Tên"
                    inputProps={{ maxLength: 50 }}
                    sx={defaultSx}
                    size={defaultSize}
                    error={!!errors.full_name}
                    helperText={errors.full_name?.message}
                  />
                )}
              />
            </CollapseListItem>

            <CollapseListItem>
              <FormControl size={defaultSize} sx={defaultSx}>
                <InputLabel id="gender_label">Giới tính</InputLabel>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <Select {...field} labelId="gender_label" label="Giới tính">
                      {genders.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
            </CollapseListItem>

            <CollapseListItem>
              <Controller
                name="birthday"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    label="Ngày sinh"
                    inputFormat={defaultDateFormat}
                    mask={defaultDateMask}
                    maxDate={new Date()}
                    renderInput={params => (
                      <TextField
                        {...params}
                        sx={defaultSx}
                        size={defaultSize}
                        error={!!errors.birthday}
                        helperText={errors.birthday?.message}
                      />
                    )}
                  />
                )}
              />
            </CollapseListItem>

            <CollapseListItem>
              <CustomButton
                content="Lưu"
                type="submit"
                disabled={isSubmitting || !isDirty}
                sx={{ width: 115 }}
              />
            </CollapseListItem>
          </form>
        </CollapseList>

        <CollapseList title="Nhân viên chăm sóc" maxWidth={collapseWidth}>
          <CollapseListItem>
            <Stack direction="row" spacing={2} sx={defaultSx}>
              <ComboBox
                sx={defaultSx}
                size={defaultSize}
                options={compactCpanels}
                label="Nhân viên chăm sóc"
                labelAttribute="user_name"
                valueAttribute="id"
                value={currentManage}
                onChange={value => setCurrentManage(value)}
              />
              <CustomButton
                content={
                  currentManage === user.manage_by && currentManage !== 0
                    ? 'Xóa'
                    : 'Thay đổi'
                }
                onClick={() => {
                  if (currentManage === user.manage_by) {
                    setCurrentManage(null);
                  }
                  dispatch(
                    userAction.changeManage.request({
                      id: user.id,
                      manage_by:
                        currentManage !== user.manage_by
                          ? currentManage === null
                            ? 0
                            : currentManage
                          : 0
                    })
                  );
                }}
                disabled={updated}
                sx={{ width: 115 }}
              />
            </Stack>
          </CollapseListItem>

          <CollapseListItem>
            <TextField
              label="Thời gian bắt đầu chăm sóc"
              value={formatDateTime(user.manage_at)}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </CollapseListItem>
        </CollapseList>
      </Stack>
      <SimpleAlert
        title="Thông báo"
        content={'Bạn không phải NVCS của tài khoản này'}
        onClick={() => {
          router.back();
        }}
        open={getById.forbidden}
        buttonTitle="Quay lại"
      />

      {confirmAsync && (
        <Confirmation
          content={
            <div>
              <p>{`Bạn có muốn đồng bộ lại thông tin tài khoản?`}</p>
            </div>
          }
          open={confirmAsync}
          onConfirm={() => onConfirmAsync()}
          onCancel={() => setConfirmAsync(false)}
        />
      )}
    </Page>
  );
};

export default LoginInfo;
