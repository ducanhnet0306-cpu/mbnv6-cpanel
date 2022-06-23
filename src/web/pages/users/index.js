import CheckIcon from '@mui/icons-material/Check';
import {
  Stack,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  CircularProgress,
  Backdrop,
  Alert
} from '@mui/material';
import {
  ComboBox,
  DataTable,
  DateFilterForm,
  RenderDate,
  Title
} from 'components/common';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { userAction } from 'redux/actions';
import { parseHashLocation, DATE_RANGE_TYPES } from 'utils';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import Link from 'next/link';
import Head from 'next/head';
import SimpleButtonGroup from 'components/common/simple-button-group';
import {
  defaultTranParams,
  defaultClassifiedParams,
  defaultCouponParams,
  defaultInvocieParams
} from 'utils/defaultParams';
import { UrlConst } from 'resources';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import SimpleTable from 'components/common/simple-table-design';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 250 };
const BC_data = [{ label: 'Tài khoản' }];

const keywordTypes = [
  { label: 'Số điện thoại', value: 'phone' },
  { label: 'Email', value: 'email' },
  { label: 'CMND', value: 'identity_card' },
  { label: 'UUID', value: 'uuid' },
  { label: 'Mã tài khoản', value: 'userid' },
  { label: 'Tên đăng nhập', value: 'user_name' }
];

const agentTypes = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Đại lý', value: 'is_agent' },
  { label: 'Không phải đại lý', value: 'is_not_agent' }
];

const cpanelTypes = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Nhân viên', value: 'is_cpanel' },
  { label: 'Không phải nhân viên', value: 'is_not_cpanel' }
];

const dateTypes = [
  { label: 'Ngày tạo', value: 'created' },
  { label: 'Ngày cập nhật', value: 'updated' }
];

const manageTypes = [
  { label: 'Tôi chăm sóc, Chưa chăm sóc, Khác', value: 'manage_by_my_self' },
  { label: 'Chưa chăm sóc', value: 'not_manage' },
  { label: 'Khác', value: 'others' }
];
const buttonGroup = phone => [
  {
    nameButton: 'Giao dịch',
    path: {
      pathname: UrlConst.Trans,
      hash: stringify({ ...defaultTranParams, phone: phone })
    },
    isRouter: true
  },
  {
    nameButton: 'Hóa đơn',
    path: {
      pathname: UrlConst.Invoices,
      hash: stringify({ ...defaultInvocieParams, keyword: phone })
    },
    isRouter: true
  },
  {
    nameButton: 'Tin Đăng',
    path: {
      pathname: UrlConst.Classifieds,
      hash: stringify({ ...defaultClassifiedParams, keyword: phone })
    },
    isRouter: true
  },
  {
    nameButton: 'Mã thưởng',
    path: {
      pathname: UrlConst.Coupons,
      hash: stringify({ ...defaultCouponParams, keyword: phone })
    },
    isRouter: true
  },
  {
    nameButton: 'Nạp tiền',
    path: { pathname: UrlConst.DepositCash, hash: stringify({ phone }) },
    isRouter: true
  },
  {
    nameButton: 'Nạp chuyển khoản',
    path: { pathname: UrlConst.DepositBank, hash: stringify({ phone }) },
    isRouter: true
  }
];
const MUABAN_URL = process.env.MBNV6_FE_ROOT;

const defaultLimit = 20;
const defaultPage = 0;
const defaultUserType = 0;

const schema = yup
  .object({
    keyword_type: yup.string(),
    keyword: yup.string(),
    is_agent: yup.string(),
    is_cpanel: yup.string(),
    manage_by: yup.number(),
    date_type: yup.string(),
    start_date: yup.string(),
    end_date: yup.string(),
    user_type: yup.number(),
    manage_type: yup.string()
  })
  .required();

const RenderIsActive = ({ cell }) => {
  const isActive = cell.value;
  return isActive ? <CheckIcon fontSize="large" color="success" /> : <></>;
};

const defaultColumns = [
  { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
  { label: 'Điện thoại đăng nhập', id: 'phone', minWidth: 120 },
  { label: 'Họ và Tên', id: 'full_name', minWidth: 170 },
  { label: 'Loại gói', id: 'user_type_name', minWidth: 70 },
  { label: 'BNet', id: 'is_agent', type: 'checkbox', minWidth: 50 },
  { label: 'CPanel', id: 'is_cpanel', type: 'checkbox', minWidth: 50 },
  { label: 'Khóa', id: 'is_locked', type: 'checkbox', minWidth: 50 },
  { label: 'NVCS', id: 'manage_user_name', minWidth: 120 },
  { label: 'Ngày tạo', id: 'created', type: 'datetime', minWidth: 50 },
  { label: 'Ngày cập nhật', id: 'updated', type: 'datetime', minWidth: 50 }
];

const defaultRangeDate = {
  error: false,
  keyDate: 1,
  beginDate: new Date(), // Ngày default cho ô Ngày bắt đầu
  endDate: new Date() // Ngày default cho ô Ngày ngày kết thúc
};

const Account = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const { users, hasNext, loading, error } = useSelector(
    state => state.user.filteredUser
  );

  const { userTypes } = useSelector(state => state.user.userType);

  const { compactCpanels } = useSelector(x => x.user);

  const [curPage, setCurPage] = useState(defaultPage);

  const [rangeDate, setRangeDate] = useState(undefined);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: {
      keyword_type: keywordTypes[0].value,
      keyword: '',
      is_agent: agentTypes[0].value,
      is_cpanel: cpanelTypes[0].value,
      manage_by: 0,
      date_type: dateTypes[0].value,
      key_date: DATE_RANGE_TYPES.FROM_TO,
      start_date: '',
      end_date: '',
      user_type: defaultUserType,
      manage_type: manageTypes[0].value
    },
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const fetchUsers = (params, offset, limit) => {
    params.offset = offset;
    params.limit = limit;
    setValue('offset', offset);
    // Thêm hash url.
    router.push(
      {
        pathname: '/users',
        hash: stringify(params)
      },
      undefined,
      {
        shallow: true
      }
    );

    dispatch(userAction.filterUsers.request(params));
  };

  // Dispatch fetch user types.
  useEffect(() => {
    dispatch(userAction.getUserTypes.request());
  }, []);

  // Set default userType (1st item.id).
  // useEffect(() => {
  //   if (userTypes && userTypes.length > 0) {
  //     const values = getValues();
  //     reset({
  //       ...values,
  //       user_type:
  //         values.user_type !== defaultUserType
  //           ? values.user_type
  //           : userTypes[0].id
  //     });
  //   }
  // }, [userTypes]);

  // Get hash params.
  useEffect(() => {
    if (location.hash) {
      const params = parseHashLocation(location.hash, ['keyword']);

      if (params.key_date) {
        setRangeDate({
          error: false,
          keyDate: params.key_date,
          beginDate: params.start_date,
          endDate: params.end_date
        });
      } else {
        setRangeDate(defaultRangeDate);
      }

      reset(params);
      setCurPage(params.offset / params.limit);
      fetchUsers(params, params.offset, params.limit);
    } else {
      setRangeDate(defaultRangeDate);
    }
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  function onPageChange(type) {
    const values = getValues();
    return v => fetchUsers(values, (v - 1) * defaultLimit, defaultLimit);
  }

  const onFilterUsers = values => {
    fetchUsers(values, 0, defaultLimit);
    setCurPage(0);
  };

  const onSubmit = e => {
    e.preventDefault();
    handleSubmit(onFilterUsers)();
  };

  const clickAddHandler = () => {
    router.push(
      {
        pathname: '/users/creation',
        hash: ''
      },
      undefined,
      { shallow: true }
    );
  };
  const columns = useMemo(() => {
    return [
      ...defaultColumns,
      {
        id: 'function',
        label: 'Thao tác',
        minWidth: 100,
        align: 'left',
        render: (row, index) => {
          return (
            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                size="small"
                style={{ width: 80, height: 40 }}
                variant="outlined"
                onClick={() =>
                  router.push(
                    {
                      pathname: '/users/login-info',
                      hash: stringify({ id: row.id })
                    },
                    null,
                    { shallow: true }
                  )
                }
              >
                Chi tiết
              </Button>

              <Button
                variant="outlined"
                size="small"
                style={{ width: 80, height: 40 }}
              >
                <Link href={`${MUABAN_URL}/dang-tin#user_id=${row.id}`}>
                  <a target="_blank">Đăng tin</a>
                </Link>
              </Button>

              <SimpleButtonGroup
                buttonGroup={buttonGroup(row.phone)}
                height={40}
                width={50}
              />
            </Stack>
          );
        }
      }
    ];
  });
  return (
    <>
      <Head>
        <title>Quản lý tài khoản</title>
      </Head>
      <Backdrop
        open={loading}
        sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}
      >
        <CircularProgress />
      </Backdrop>
      <Page
        title="Quản lý tài khoản"
        BreadcrumbRender={<BreadCrumb options={BC_data} />}
        handleAdd={() => router.push(router.pathname + '/creation')}
      >
        <Box fullWidth>
          <Stack spacing={defaultSpacing}>
            <form onSubmit={onSubmit}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 4 }}
                alignItems="center"
              >
                <FormControl margin="normal">
                  <InputLabel id="keyword_type_label">Loại từ khóa</InputLabel>
                  <Controller
                    name="keyword_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="keyword_type_label"
                        label="Loại từ khóa"
                        sx={defaultSx}
                        size={defaultSize}
                      >
                        {keywordTypes.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                <FormControl margin="normal">
                  <Controller
                    name="keyword"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        sx={defaultSx}
                        label="Từ khóa"
                        size={defaultSize}
                      />
                    )}
                  />
                </FormControl>

                <FormControl margin="normal">
                  <InputLabel id="agent_type_label">Loại đại lý</InputLabel>
                  <Controller
                    name="is_agent"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="agent_type_label"
                        label="Loại đại lý"
                        sx={defaultSx}
                        size={defaultSize}
                      >
                        {agentTypes.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
              </Stack>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 4 }}
                alignItems="center"
              >
                <FormControl margin="normal">
                  <InputLabel id="cpanel_type_label">Loại nhân viên</InputLabel>
                  <Controller
                    name="is_cpanel"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="cpanel_type_label"
                        label="Loại nhân viên"
                        sx={defaultSx}
                        size={defaultSize}
                      >
                        {cpanelTypes.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                <FormControl margin="normal">
                  <InputLabel id="user_type_label">Loại khách hàng</InputLabel>
                  <Controller
                    name="user_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="user_type_label"
                        label="Loại khách hàng"
                        sx={defaultSx}
                        size={defaultSize}
                      >
                        <MenuItem value={0}>Tất cả</MenuItem>

                        {userTypes.map(item => (
                          <MenuItem key={item.id} value={item.id}>
                            {item.name}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                <FormControl margin="normal">
                  <ComboBox
                    sx={defaultSx}
                    options={compactCpanels}
                    label="Nhân viên chăm sóc"
                    labelAttribute="user_name"
                    valueAttribute="id"
                    value={watch('manage_by')}
                    onChange={v => {
                      setValue('manage_by', v || 0);
                    }}
                    size={defaultSize}
                  />
                </FormControl>
              </Stack>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 4 }}
                alignItems="center"
              >
                <FormControl margin="normal">
                  <InputLabel id="date_type_label">Loại thời gian</InputLabel>
                  <Controller
                    name="date_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="date_type_label"
                        label="Loại thời gian"
                        sx={defaultSx}
                        size={defaultSize}
                      >
                        {dateTypes.map(item => (
                          <MenuItem key={item.value} value={item.value}>
                            {item.label}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
                {rangeDate !== undefined && (
                  <DateFilterForm
                    width={200}
                    spacing={2}
                    direction="row"
                    size={defaultSize}
                    value={rangeDate}
                    onChange={setRangeDate}
                  />
                )}
                <Button
                  type="submit"
                  disabled={
                    loading || (rangeDate !== undefined && rangeDate.error)
                  }
                >
                  Tìm kiếm
                </Button>
              </Stack>
            </form>
          </Stack>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{ maxHeight: 'calc(100vh - 64px)', marginBottom: -32 }}
        >
          {error !== undefined && (
            <Alert severity="warning">{error.message}</Alert>
          )}
          <SimpleTable
            columns={columns}
            rows={users}
            page={1 + Math.floor(parseInt(getValues('offset')) / defaultLimit)}
            hasNext={hasNext}
            dynamicPage={true}
            limit={defaultLimit}
            onPageChange={onPageChange('page')}
          />
        </Box>
      </Page>
    </>
  );
};

export default Account;
