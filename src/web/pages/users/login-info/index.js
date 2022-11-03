import { yupResolver } from '@hookform/resolvers/yup';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { DatePicker, TabContext, TabList, TabPanel } from '@mui/lab';
import {
  Avatar,
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  Icon,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Tab,
  TextField,
  useMediaQuery
} from '@mui/material';
import { Loading, SnackbarWrapper } from 'components/common';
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
  dateOnlyFormat,
  defaultDateFormat,
  defaultDateMask,
  formatDateTime,
  formatNumber,
  MSG_TYPES
} from 'utils';
import * as yup from 'yup';
import { BreadCrumb, Page } from 'components/layout/common';
import CustomButton from 'components/common/custom-button';
import { SimpleAlert } from 'components/common/simple-alert';

const defaultSpacing = 3;
const defaultSx = { width: 300, background: 'white' };
const defaultSize = 'small';
const defaultCheckBoxSx = { width: 50 };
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
    updateLockState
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

  useEffect(() => {
    return () => dispatch(userAction.clearMyState);
  }, []);

  useEffect(() => {
    setUserName(user.user_name);
  }, [user.user_name]);

  useEffect(() => {
    setEmail(user.email);
  }, [user.email]);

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

  return (
    <Page
      title="Chi tiết tài khoản"
      BreadcrumbRender={<BreadCrumb options={BC_data} />}
    >
      <Head>
        <title>Quản lý tài khoản</title>
      </Head>
      <Loading
        loading={
          getById.loading ||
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

      <TabContext value={currentTab}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <TabList onChange={handleChangeTab} aria-label="login-info">
            <Tab
              label="Thông tin đăng nhập"
              value={'1'}
              style={isMobile ? { width: '70px' } : undefined}
            />
            <Tab
              label="Thông tin tài khoản"
              value={'2'}
              style={isMobile ? { width: '70px' } : undefined}
            />
            <Tab
              label="Thông tin cá nhân"
              value={'3'}
              style={isMobile ? { width: '70px' } : undefined}
            />
          </TabList>
        </Box>

        <TabPanel value={'1'}>
          <Stack spacing={defaultSpacing}>
            <div className={styles.image}>
              <span>Hình đại diện</span>
              <Avatar variant="rounded" src={user.image_url} />
            </div>

            <TextField
              label="Mã tài khoản"
              value={`${user.id} / ${user.user_uid}`}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
            <Stack flexDirection="row" gap={1}>
              <TextField
                label="Số điện thoại đăng nhập"
                value={user.phone}
                InputProps={{
                  endAdornment: (
                    <Icon>
                      {user.phone_verified ? (
                        <CheckIcon color="success" />
                      ) : (
                        <CloseIcon color="warning" />
                      )}
                    </Icon>
                  )
                }}
                helperText={
                  user.phone_verified
                    ? 'Số điện thoại đã xác thực'
                    : 'Số điện thoại chưa xác thực'
                }
                sx={defaultSx}
                size={defaultSize}
                disabled
              />
              <CustomButton
                content="Cập nhật"
                onClick={() => router.push(`/users/phone#id=${user.id}`)}
              />
            </Stack>
            <Stack flexDirection="row" gap={1}>
              <TextField
                sx={defaultSx}
                size={defaultSize}
                label="Tên đăng nhập"
                value={username}
                onChange={e => setUserName(e.target.value)}
              />
              <CustomButton
                content="Cập nhật"
                onClick={ChangeUserNameSubmit}
                disabled={username == user.user_name}
              />
            </Stack>
            <Stack flexDirection="row" gap={1}>
              <TextField
                label="Email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                }}
                InputProps={{
                  endAdornment: (
                    <Icon>
                      {user.email_verified ? (
                        <CheckIcon color="success" />
                      ) : (
                        <CloseIcon color="warning" />
                      )}
                    </Icon>
                  )
                }}
                helperText={
                  user.email_verified
                    ? 'Email đã xác thực'
                    : 'Email chưa xác thực'
                }
                sx={defaultSx}
                size={defaultSize}
              />
              <CustomButton
                content="Cập nhật"
                disabled={email == user.email}
                onClick={changeEmailSubmit}
              />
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
                    {'Ngày khóa'}
                    {formatDateTime(user.locked_end, dateOnlyFormat)}
                  </span>
                )}
              </FormGroup>
            </div>

            <TextField
              label="Ngày tạo"
              value={formatDateTime(user.created)}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />

            <TextField
              label="Ngày cập nhật"
              value={formatDateTime(user.updated)}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
          </Stack>
        </TabPanel>

        <TabPanel value={'2'}>
          <Stack spacing={defaultSpacing}>
            {/* // Thông tin hiện không sử dụng nên comment
            {user.is_agent ? (
              <>
                <TextField
                  label="Loại đại lý"
                  value={user.agent_type_name}
                  sx={defaultSx}
                  disabled
                />
                <TextField
                  label="Tên đại lý"
                  value={user.agent_name}
                  sx={defaultSx}
                  disabled
                />
                <Button href={`/user/agent#id=${user.agent_id}`} sx={defaultSx}>
                  Chi tiết thông tin đại lý
                </Button>
              </>
            ) : (
              user.is_cpanel && (
                <>
                  <TextField
                    label="Tên đăng nhập"
                    value={user.user_name}
                    sx={defaultSx}
                    disabled
                  />
                  <TextField
                    label="Số điện thoại"
                    value={user.phone}
                    sx={defaultSx}
                    disabled
                  />
                  <Button href={`/user/cpanel#id=${user.id}`} sx={defaultSx}>
                    Chi tiết thông tin nhân viên
                  </Button>
                </>
              )
            )} */}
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
            <TextField
              label="Loại gói"
              value={
                userSetting !== null
                  ? userTypes.find(
                      type => type.id == userSetting?.user_type_id
                    ) !== undefined
                    ? userTypes.find(
                        type => type.id == userSetting.user_type_id
                      ).name
                    : ''
                  : ''
              }
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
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
            <TextField
              label="Thời hạn dịch vụ"
              value={
                userSetting !== null
                  ? userSetting.service_expired_at !== undefined
                    ? formatDateTime(userSetting.service_expired_at)
                    : ''
                  : ''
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
            />
            <TextField
              label="post_free"
              value={userSetting !== null ? userSetting.post_free : 0}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
            <TextField
              label="post_limit"
              value={userSetting !== null ? userSetting.post_limit : 0}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
            <TextField
              label="post_spam_score"
              value={userSetting !== null ? userSetting.post_spam_score : 0}
              sx={defaultSx}
              size={defaultSize}
              disabled
            />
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
            {/* Tạm thời ẩn khỏi trang chưa sử dụng
            <FormControlLabel
              control={
                <Checkbox
                  checked={inputUserSetting.is_bulletin}
                  onChange={onUserSettingChange('is_bulletin')}
                  inputProps={{ 'aria-label': 'controlled' }}
                  sx={defaultCheckBoxSx}
                />
              }
              label="receive_bulletin"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={inputUserSetting.is_indexed}
                  onChange={onUserSettingChange('is_indexed')}
                  inputProps={{ 'aria-label': 'controlled' }}
                  sx={defaultCheckBoxSx}
                />
              }
              label="post_indexed"
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={
                    userSetting !== null
                      ? userSetting.post_auto_approved
                      : false
                  }
                  disabled
                  inputProps={{ 'aria-label': 'controlled' }}
                  sx={defaultCheckBoxSx}
                />
              }
              label="post_auto_approved"
            /> */}
            <CustomButton
              content="Cập nhật"
              onClick={handleUpdateUserSetting}
            />
          </Stack>
        </TabPanel>

        <TabPanel value={'3'}>
          <form onSubmit={handleSubmit(saveHandler)}>
            <Stack spacing={defaultSpacing}>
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

              <Stack direction="row" spacing={2}>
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
                />
              </Stack>
              <TextField
                label="Thời gian bắt đầu chăm sóc"
                value={formatDateTime(user.manage_at)}
                sx={defaultSx}
                size={defaultSize}
                disabled
              />
            </Stack>

            <Stack
              spacing={defaultSpacing}
              direction="row"
              sx={{ marginTop: 3 }}
            >
              <CustomButton
                content="Lưu"
                type="submit"
                disabled={isSubmitting || !isDirty}
              />
            </Stack>
          </form>
        </TabPanel>
      </TabContext>
      <SimpleAlert
        title="Thông báo"
        content={'Bạn không phải NVCS của tài khoản này'}
        onClick={() => {
          router.back();
        }}
        open={getById.forbidden}
        buttonTitle="Quay lại"
      />
    </Page>
  );
};

export default LoginInfo;
