import {
  Stack,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  useMediaQuery,
  Dialog,
  Card,
  CardContent,
  Typography
} from '@mui/material';
import { BackdropLoading, ComboBox, DateFilterForm } from 'components/common';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { userAction } from 'redux/actions';
import {
  parseHashLocation,
  DATE_RANGE_TYPES,
  formatDateTime,
  dateOnlyFormat,
  DeviceWidth
} from 'utils';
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
import SimpleTable, {
  RenderPagination
} from 'components/common/simple-table-design';
import { Close, MoreVert } from '@mui/icons-material';
import CustomButton from 'components/common/custom-button';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { ChangeUserType } from 'components/users/change-user-type';
import DoneIcon from '@mui/icons-material/Done';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import styled from 'styled-components';
import RenderCardMobile from 'components/common/card-design';

const defaultSize = 'small';
const defaultSx = { width: 250 };
const defaultSxForMobile = { width: 180 };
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

const buttonGroup = (row, changeUserTypeCallback) => {
  const { phone, is_agent } = row;

  const buttons = [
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
    }
  ];

  if (!is_agent) {
    buttons.push({
      nameButton: 'Đổi gói',
      onClick: () => changeUserTypeCallback(row)
    });
  }

  return buttons;
};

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

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const defaultValues = {
  keyword_type: keywordTypes[0].value,
  keyword: '',
  is_agent: agentTypes[0].value,
  is_cpanel: cpanelTypes[0].value,
  manage_by: 0,
  date_type: dateTypes[0].value,
  key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date: '',
  end_date: '',
  user_type: defaultUserType,
  manage_type: manageTypes[0].value
};

const FontSize = styled.span`
  font-weight: bold;
  font-size: 1rem;
`;

const CardDesign = styled(Card)`
  margin-bottom: 10px;
`;

const CardContainer = styled.div`
  width: 100%;
`;

const LayoutCardContent = styled(Typography)`
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  border: 1px solid #dfdfde;
  border-radius: 5px;
  margin-bottom: 5px;
  padding: 5px;
`;

// function RenderCardMobile({
//   users,
//   setUserToChangeType,
//   router,
//   onPageChange,
//   page,
//   count,
//   total = 0,
//   limit,
//   hasNext,
//   dynamicPage
// }) {
//   if (!users || users.length === 0) {
//     return '';
//   }

//   const Pagination = useMemo(
//     () =>
//       RenderPagination(dynamicPage, {
//         total,
//         count,
//         page,
//         onPageChange,
//         limit,
//         hasNext
//       }),
//     [dynamicPage, count, page, onPageChange, limit, hasNext]
//   );

//   return (
//     <>
//       {users &&
//         users.map(user => (
//           <CardDesign key={user.id}>
//             <CardContent>
//               <LayoutCardContent>
//                 Sđt: <FontSize>{user.phone}</FontSize>| Tên tài khoản:{' '}
//                 <FontSize>{user.full_name}</FontSize>
//                 |
//                 <SimpleButtonGroup
//                   buttonGroup={buttonGroup(user, setUserToChangeType)}
//                   height={20}
//                   width={20}
//                   minWidth={1}
//                   padding={0}
//                   borderRadius="50%"
//                   startIcon={<MoreVert sx={{ color: 'white' }} />}
//                 />
//               </LayoutCardContent>
//               <LayoutCardContent>
//                 Loại gói: <FontSize>{user.user_type_name}</FontSize> | NVCS:{' '}
//                 <FontSize>{user.user_name}</FontSize>| Email:{' '}
//                 <FontSize>{user.email}</FontSize>
//               </LayoutCardContent>
//               <LayoutCardContent>
//                 Ngày tạo: <FontSize>{formatDateTime(user.created)}</FontSize>|
//                 Ngày sửa: <FontSize>{formatDateTime(user.updated)}</FontSize>
//               </LayoutCardContent>
//               <LayoutCardContent
//                 sx={{
//                   alignItems: 'center'
//                 }}
//               >
//                 Đại lý:
//                 <FontSize>
//                   {user.is_agent === true ? (
//                     <DoneIcon color="success" />
//                   ) : (
//                     <CheckBoxOutlineBlankIcon />
//                   )}
//                 </FontSize>{' '}
//                 | Nhân viên:{' '}
//                 <FontSize>
//                   {user.is_cpanel === true ? (
//                     <DoneIcon color="success" />
//                   ) : (
//                     <CheckBoxOutlineBlankIcon />
//                   )}
//                 </FontSize>{' '}
//                 | Khóa:{' '}
//                 <FontSize>
//                   {user.is_locked === true ? (
//                     <DoneIcon color="success" />
//                   ) : (
//                     <CheckBoxOutlineBlankIcon />
//                   )}
//                 </FontSize>{' '}
//               </LayoutCardContent>
//               <Typography>
//                 <Stack
//                   direction="row"
//                   spacing={2}
//                   alignItems="center"
//                   justifyContent="center"
//                   sx={{ mt: 2 }}
//                 >
//                   <CustomButton
//                     content="Chi tiết"
//                     onClick={() =>
//                       router.push(
//                         {
//                           pathname: '/users/login-info',
//                           hash: stringify({ id: user.id })
//                         },
//                         null,
//                         { shallow: true }
//                       )
//                     }
//                   />
//                   <CustomButton
//                     content={
//                       <Link href={`${MUABAN_URL}/dang-tin#user_id=${user.id}`}>
//                         <a target="_blank">Đăng tin</a>
//                       </Link>
//                     }
//                   />
//                 </Stack>
//               </Typography>
//             </CardContent>
//           </CardDesign>
//         ))}

//       {page >= 1 && Pagination ? Pagination : <div style={{ height: 8 }} />}
//     </>
//   );
// }

const Account = () => {
  const [openFilterModal, setOpenFilterModal] = useState(false);

  const [oldFilter, setOldFilter] = useState(undefined);
  const [oldRangeDate, setOldRangeDate] = useState(undefined);

  const [useFilter, setUseFilter] = useState(false);
  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  const dispatch = useDispatch();
  const router = useRouter();

  const { users, hasNext, loading, error } = useSelector(
    state => state.user.filteredUser
  );

  const { userTypes } = useSelector(state => state.user.userType);
  const { compactCpanels } = useSelector(x => x.user);

  const [curPage, setCurPage] = useState(defaultPage);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [userToChangeType, setUserToChangeType] = useState(null);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: defaultValues,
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

  // Clear redux when unmount.
  useEffect(() => {
    return () => dispatch(userAction.clearChangeUserTypeMsg());
  }, []);

  // Dispatch fetch user types.
  useEffect(() => {
    dispatch(userAction.getUserTypes.request());
  }, []);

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

  const titles = [
    { id: 'phone', label: 'Sđt' },
    { id: 'full_name', label: 'Tên tài khoản' },
    { id: 'user_type_name', label: 'Loại gói' },
    {
      id: 'manage_user_name',
      label: 'NVCS',
      render: item => {
        return (
          <>
            {item.manage_user_name !== undefined ? (
              item.manage_user_name !== '' && item.manage_user_name !== null ? (
                item.manage_user_name
              ) : (
                <font color="red">Chưa có</font>
              )
            ) : (
              <font color="red">Chưa có</font>
            )}
          </>
        );
      }
    },
    {
      label: 'Email',
      id: 'email',
      render: item => {
        return (
          <>
            {item.email !== undefined ? (
              item.email !== '' && item.email !== null ? (
                item.email
              ) : (
                <font color="red">Chưa có</font>
              )
            ) : (
              <font color="red">Chưa có</font>
            )}
          </>
        );
      }
    },
    {
      label: 'Ngày tạo',
      id: 'created',
      minWidth: 70,
      type: 'datetime'
    },
    {
      label: 'Ngày sửa',
      id: 'updated',
      minWidth: 70,
      type: 'datetime'
    },
    {
      label: 'Đại lý',
      id: 'is_agent',
      type: 'checkbox',
      minWidth: 50,
      width: 80,
      align: 'center'
    },
    {
      label: 'Nhân viên',
      id: 'is_cpanel',
      type: 'checkbox',
      minWidth: 50,
      width: 80,
      align: 'center'
    },
    {
      label: 'Khóa',
      id: 'is_locked',
      type: 'checkbox',
      minWidth: 50,
      width: 80,
      align: 'center'
    }
  ];

  const columns = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
    { label: 'Sđt đăng nhập', id: 'phone', minWidth: 120 },
    { label: 'Tên tài khoản', id: 'full_name', minWidth: 120 },
    {
      label: 'Loại gói',
      id: 'user_type_name',
      minWidth: 80
    },
    {
      label: 'NVCS',
      id: 'manage_user_name',
      minWidth: 70,
      render: item => {
        return (
          <>
            {item.manage_user_name !== undefined ? (
              item.manage_user_name !== '' && item.manage_user_name !== null ? (
                item.manage_user_name
              ) : (
                <font color="red">Chưa có</font>
              )
            ) : (
              <font color="red">Chưa có</font>
            )}
          </>
        );
      }
    },
    {
      label: 'Email',
      id: 'email',
      minWidth: 70,
      render: item => {
        return (
          <>
            {item.email !== undefined ? (
              item.email !== '' && item.email !== null ? (
                item.email
              ) : (
                <font color="red">Chưa có</font>
              )
            ) : (
              <font color="red">Chưa có</font>
            )}
          </>
        );
      }
    },
    {
      label: 'Ngày tạo',
      id: 'created',
      minWidth: 70,
      type: 'datetime'
    },
    {
      label: 'Ngày sửa',
      id: 'updated',
      minWidth: 70,
      type: 'datetime'
    },
    {
      label: 'Đại lý',
      id: 'is_agent',
      type: 'checkbox',
      minWidth: 50,
      width: 80,
      align: 'center'
    },
    {
      label: 'Nhân viên',
      id: 'is_cpanel',
      type: 'checkbox',
      minWidth: 50,
      width: 80,
      align: 'center'
    },
    {
      label: 'Khóa',
      id: 'is_locked',
      type: 'checkbox',
      minWidth: 50,
      width: 80,
      align: 'center'
    },
    {
      id: 'function',
      label: 'Thao tác',
      minWidth: 100,
      width: 100,
      align: 'right',
      render: (row, index) => {
        return (
          <Stack direction="row" spacing={2} alignItems="center">
            <CustomButton
              content="Chi tiết"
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
            />
            <CustomButton
              content={
                <Link href={`${MUABAN_URL}/dang-tin#user_id=${row.id}`}>
                  <a target="_blank">Đăng tin</a>
                </Link>
              }
            />
            <SimpleButtonGroup
              buttonGroup={buttonGroup(row, setUserToChangeType)}
              height={20}
              width={20}
              minWidth={1}
              padding={0}
              borderRadius="50%"
              startIcon={<MoreVert sx={{ color: 'white' }} />}
            />
          </Stack>
        );
      }
    }
  ];

  // handle modal
  useEffect(() => {
    // code ẩn modal khi màng hình lớn.
    if (!isMobile) {
      setOpenFilterModal(false);
    }
  }, [isMobile]);

  // handle filter when open popup
  const handleFilterModal = useDefault => {
    let params = getValues();

    // set default for filters
    if (useDefault) {
      params = {
        ...defaultValues,
        keyword: getValues('keyword'),
        keyword_type: getValues('keyword_type'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    }

    setUseFilter(true);
    if (!useDefault) {
      fetchUsers(params, 0, defaultLimit);
      setOpenFilterModal(false);
    }
  };
  const handleCloseModal = () => {
    if (!useFilter) {
      // if not apply, undo filters
      undo();
    }
    setOpenFilterModal(false);
    setUseFilter(false);
  };

  const handleOpenModal = () => {
    setOldFilter(getValues());
    setOldRangeDate(rangeDate);

    setOpenFilterModal(true);
  };

  const onCloseChangeUserType = (changed = false) => {
    // Xóa thông tin chuyển đổi gói thành viên.
    dispatch(userAction.clearGetChangeUserType());
    // Xóa thông tin user.
    setUserToChangeType(null);

    if (changed) {
      const params = getValues();
      let offset = params.offset;
      // Đang ở trang > 2 và chỉ còn 1 items thì trở về trang trước.
      if (users.lenght === 1 && offset > 0) {
        offset = 0;
      }
      fetchUsers(params, offset, defaultLimit);
    }
  };

  const undo = () => {
    if (oldFilter) reset(oldFilter);
    if (oldRangeDate) setRangeDate(oldRangeDate);

    setOldFilter(undefined);
    setOldRangeDate(undefined);
  };

  const renderContent = () => {
    return (
      <>
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <FormControl sx={defaultSx}>
            <InputLabel id="date_type_label">Loại thời gian</InputLabel>
            <Controller
              name="date_type"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="date_type_label"
                  label="Loại thời gian"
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
          <FormControl>
            <DateFilterForm
              width={250}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
              size={defaultSize}
              value={rangeDate}
              onChange={setRangeDate}
            />
          </FormControl>
        </Stack>

        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          marginTop={3}
        >
          <FormControl sx={defaultSx}>
            <InputLabel id="agent_type_label">Đại lý</InputLabel>
            <Controller
              name="is_agent"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="agent_type_label"
                  label="Đại lý"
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
          <FormControl sx={defaultSx}>
            <InputLabel id="cpanel_type_label">Nhân viên</InputLabel>
            <Controller
              name="is_cpanel"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="cpanel_type_label"
                  label="Nhân viên"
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
          <FormControl sx={defaultSx}>
            <InputLabel id="user_type_label">Loại gói</InputLabel>
            <Controller
              name="user_type"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="user_type_label"
                  label="Loại gói"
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
          <FormControl sx={defaultSx}>
            <ComboBox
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
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 4 }}
          alignItems="center"
          marginTop={3}
        >
          <Stack direction="row" spacing={1}>
            <CustomButton
              content="Xóa bộ lọc"
              hidden={!isMobile}
              onClick={() => handleFilterModal(true)}
            />
            <CustomButton
              content="Áp dụng"
              hidden={!isMobile}
              onClick={() => {
                handleFilterModal(false);
              }}
            />
          </Stack>
        </Stack>
      </>
    );
  };

  return (
    <>
      <Head>
        <title>Quản lý tài khoản</title>
      </Head>
      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          onClick={() => router.push(router.pathname + '/creation')}
        />
        <br />
        <Box fullWidth>
          <Stack>
            <form onSubmit={onSubmit}>
              {isMobile ? (
                <Dialog
                  fullScreen
                  open={openFilterModal}
                  onClose={handleCloseModal}
                >
                  <Stack
                    margin={2}
                    direction="row"
                    justifyContent="space-between"
                  >
                    <>Bộ lọc</>
                    <Close onClick={handleCloseModal} />
                  </Stack>
                  <br />
                  {renderContent()}
                </Dialog>
              ) : (
                <>{renderContent()}</>
              )}
              <Stack
                direction={{ xs: 'row', sm: 'row' }}
                spacing={{ xs: 1, sm: 2, md: 2 }}
                alignItems="center"
              >
                <FormControl sx={!isMobile ? defaultSx : defaultSxForMobile}>
                  <InputLabel id="keyword_type_label">Loại từ khóa</InputLabel>
                  <Controller
                    name="keyword_type"
                    control={control}
                    render={({ field }) => (
                      <Select
                        {...field}
                        labelId="keyword_type_label"
                        label="Loại từ khóa"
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
                <FormControl
                  sx={!isMobile ? { width: 515 } : defaultSxForMobile}
                  margin="normal"
                >
                  <Controller
                    name="keyword"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Từ khóa"
                        size={defaultSize}
                      />
                    )}
                  />
                </FormControl>
                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  disabled={
                    loading || (rangeDate !== undefined && rangeDate.error)
                  }
                  showOnlyStartIcon={isMobile}
                />
                <CustomButton
                  content="Bộ lọc"
                  theme="buttonFilterSm"
                  hidden={!isMobile}
                  onClick={() => handleOpenModal()}
                  showOnlyStartIcon={isMobile}
                />
              </Stack>
            </form>
          </Stack>
        </Box>

        {!isMobile ? (
          <Box
            fullWidth
            isPadding={false}
            style={{ marginBottom: -24, overflow: 'hidden' }}
          >
            {error !== undefined && (
              <Alert severity="warning">{error.message}</Alert>
            )}

            <SimpleTable
              columns={columns}
              rows={users}
              page={
                1 + Math.floor(parseInt(getValues('offset')) / defaultLimit)
              }
              hasNext={hasNext}
              dynamicPage={true}
              limit={defaultLimit}
              onPageChange={onPageChange('page')}
            />
          </Box>
        ) : (
          <CardContainer>
            {error !== undefined && (
              <Alert severity="warning">{error.message}</Alert>
            )}

            <RenderCardMobile
              values={users}
              titles={titles}
              // setUserToChangeType={setUserToChangeType}
              // router={router}
              hasNext={hasNext}
              dynamicPage={true}
              limit={defaultLimit}
              onPageChange={onPageChange('page')}
              page={
                1 + Math.floor(parseInt(getValues('offset')) / defaultLimit)
              }
            />
          </CardContainer>
        )}
      </Page>

      {/* Dialog thay đổi gói thành viên. */}
      <ChangeUserType
        user={userToChangeType}
        open={!!userToChangeType}
        onClose={onCloseChangeUserType}
      />
    </>
  );
};

export default Account;
