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
  DialogContent,
  DialogContentText,
  DialogTitle,
  DialogActions,
  Button,
  Typography
} from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  DateFilterForm,
  SelectFilter
} from 'components/common';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { taskTypeStatusAction, userAction } from 'redux/actions';
import {
  DATE_RANGE_TYPES,
  formatDateTime,
  dateOnlyFormat,
  DeviceWidth,
  FilterKeys,
  LOYALTY_TYPES,
  getLoyaltyType,
  getBeforeDate
} from 'utils';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import Head from 'next/head';
import SimpleButtonGroup from 'components/common/simple-button-group';
import { addDays, format } from 'date-fns';
import {
  defaultTranParams,
  defaultClassifiedParams,
  defaultCouponParams,
  defaultInvocieParams
} from 'utils/defaultParams';
import { UrlConst } from 'resources';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import SimpleTable from 'components/common/simple-table-design';
import CustomButton from 'components/common/custom-button';
import {
  thirtyDaysAgo,
  getAfterDate
} from 'components/common/date-filter/date';
import { ChangeUserType } from 'components/users/change-user-type';
import RenderCardMobile from 'components/common/card-design';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import FilterButton from 'components/common/filter-button';
import styled from 'styled-components';
import { V2IconButton } from 'components/v2/common';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { thirtyDaysAfter } from 'components/v2/common/date-filter/date';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const BC_data = [{ label: 'Tài khoản' }];
const SiteMuaBan = 1;
const nextThirtyDays = getAfterDate(30);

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
  { label: 'Tất cả', value: 'all' },
  { label: 'Ngày tạo', value: 'created' },
  { label: 'Ngày cập nhật', value: 'updated' },
  { label: 'Ngày công việc', value: 'job' },
  { label: 'Ngày hết hạn', value: 'expired' }
];

const manageTypes = [
  { label: 'Tôi chăm sóc, Chưa chăm sóc, Khác', value: 'manage_by_my_self' },
  { label: 'Chưa chăm sóc', value: 'not_manage' },
  { label: 'Khác', value: 'others' }
];

const MUABAN_URL = process.env.MBNV6_FE_ROOT;
const VIECLAM_URL = process.env.NEXT_PUBLIC_VIECLAM_URL;

const defaultLimit = 20;
const defaultPage = 0;

const schema = yup
  .object({
    keyword_type: yup.string(),
    keyword: yup.string(),
    is_agent: yup.string(),
    is_cpanel: yup.string(),
    manage_by: yup.number(),
    date_type: yup.string(),
    job_type: yup.string(),
    start_date: yup.string(),
    end_date: yup.string(),
    manage_type: yup.string()
  })
  .required();

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const loyaltyTypes = [
  { label: 'Tất cả', value: 0 },
  { label: 'Thường', value: LOYALTY_TYPES.ORDINARY },
  { label: 'Đồng', value: LOYALTY_TYPES.BRONZE },
  { label: 'Bạc', value: LOYALTY_TYPES.SILVER },
  { label: 'Vàng', value: LOYALTY_TYPES.GOLD },
  { label: 'Bạch Kim', value: LOYALTY_TYPES.PLATINUM },
  { label: 'Kim Cương', value: LOYALTY_TYPES.DIAMOND }
];

const sortTypes = [
  { label: 'Mặc định', value: 1 },
  { label: 'Thanh toán giảm dần', value: 2 },
  { label: 'Tổng tiền giảm dần', value: 3 }
];

const defaultValues = {
  keyword_type: keywordTypes[0].value,
  keyword: '',
  is_agent: agentTypes[0].value,
  is_cpanel: cpanelTypes[0].value,
  manage_by: 0,
  date_type: dateTypes[0].value,
  job_type: 0,
  key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  end_date: formatDateTime(new Date(), dateOnlyFormat),
  manage_type: manageTypes[0].value,
  loyalty_id: loyaltyTypes[0].value,
  sort: sortTypes[0].value
};

const CssText = styled.div`
  max-width: ${props => (props.ismobile ? 160 : 200)}px;
  overflow-wrap: break-word;
`;

const LabelsModalRequired = {
  full_name: 'Thiếu tên tài khoản do đó không thể đăng tin hộ được.',
  phone: 'Thiếu số điện thoại do đó không thể đăng tin hộ được.'
};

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

  const { compactCpanels, self } = useSelector(x => x.user);
  const { taskTypes } = useSelector(x => x.taskTypeStatus);

  const [curPage, setCurPage] = useState(defaultPage);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [userToChangeType, setUserToChangeType] = useState(null);

  const [open, setOpen] = useState(false);

  const handleOpen = async row => {
    setLabelWarningModal(row);
    setOpen(true);
  };
  const handleClose = () => setOpen(false);

  const [openPhone, setOpenPhone] = useState(false);
  const [labelModal, setLabelModal] = useState('');

  const handleOpenPhone = () => setOpenPhone(true);
  const handleClosePhone = () => setOpenPhone(false);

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

  const {
    warm_up,
    service_offer,
    managed_by,
    expired,
    phone,
    order,
    loyalty_statistics_detail,
    stat_time
  } = parse(location.hash, {
    parseBooleans: true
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
    localStorage.setItem(FilterKeys.Users, JSON.stringify(params));
  };

  // Clear redux when unmount.
  useEffect(() => {
    return () => dispatch(userAction.clearChangeUserTypeMsg());
  }, []);

  // Dispatch fetch user types.
  useEffect(() => {
    dispatch(userAction.getUserTypes.request());
  }, []);

  // fetch task types
  useEffect(() => {
    dispatch(taskTypeStatusAction.getTaskTypes.request());
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  // fetch data with warm_up, service_offer
  useEffect(() => {
    const data = getValues();
    const manageBy = compactCpanels.find(x => x.id == self.id)?.id;

    let dataFilter = {
      ...data,
      keyword_type: keywordTypes[0].value,
      is_agent: agentTypes[0].value,
      is_cpanel: cpanelTypes[0].value,
      manage_by: manageBy,
      date_type: dateTypes[3].value,
      job_type: 2,
      key_date:
        order == 0
          ? DATE_RANGE_TYPES.TODAY
          : order == 1
          ? DATE_RANGE_TYPES.YESTERDAY
          : order == -1
          ? DATE_RANGE_TYPES.TOMORROW
          : DATE_RANGE_TYPES.FROM_TO,
      manage_type: manageTypes[0].value,
      start_date: formatDateTime(getBeforeDate(order), dateOnlyFormat),
      end_date: formatDateTime(getBeforeDate(order), dateOnlyFormat),
      offset: 0,
      limit: defaultLimit
    };
    if (warm_up) {
      localStorage.setItem(
        FilterKeys.Users,
        JSON.stringify({ ...dataFilter, job_type: 2 })
      );
      setRangeDate({
        error: false,
        keyDate: dataFilter.key_date,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date
      });
      reset({ ...dataFilter, job_type: 2 });
    } else if (service_offer) {
      localStorage.setItem(
        FilterKeys.Users,
        JSON.stringify({ ...dataFilter, job_type: 1 })
      );
      setRangeDate({
        error: false,
        keyDate: dataFilter.key_date,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date
      });
      reset({ ...dataFilter, job_type: 1 });
    } else if (managed_by) {
      localStorage.setItem(
        FilterKeys.Users,
        JSON.stringify({ ...dataFilter, job_type: 6 })
      );
      setRangeDate({
        error: false,
        keyDate: dataFilter.key_date,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date
      });
      reset({ ...dataFilter, job_type: 6 });
    } else if (expired) {
      const startDate = new Date(stat_time);
      const endDate = addDays(startDate, 29);

      dataFilter = {
        ...dataFilter,
        key_date: DATE_RANGE_TYPES.FROM_TO,
        job_type: 5,
        date_type: dateTypes[3].value,
        start_date: formatDateTime(startDate, dateOnlyFormat),
        end_date: formatDateTime(endDate, dateOnlyFormat)
      };

      localStorage.setItem(
        FilterKeys.Users,
        JSON.stringify({ ...dataFilter, job_type: 5, sort: 3 })
      );
      setRangeDate({
        error: false,
        keyDate: DATE_RANGE_TYPES.FROM_TO,
        beginDate: formatDateTime(startDate, dateOnlyFormat),
        endDate: formatDateTime(endDate, dateOnlyFormat)
      });
      reset({ ...dataFilter, job_type: 5, sort: 3 });
    } else if (phone) {
      localStorage.setItem(
        FilterKeys.Users,
        JSON.stringify({
          ...data,
          keyword: phone,
          offset: 0,
          limit: defaultLimit
        })
      );
      reset({ ...data, keyword: phone });
    } else if (loyalty_statistics_detail) {
      let params = {};
      params = {
        ...data,
        offset: 0,
        limit: defaultLimit,
        keyword: phone
      };
      setRangeDate({
        ...defaultRangeDate,
        keyDate: defaultRangeDate.keyDate,
        beginDate: defaultRangeDate.beginDate,
        endDate: defaultRangeDate.endDate
      });
      localStorage.setItem(FilterKeys.Users, JSON.stringify(params));
      reset({ ...params });
    }
  }, []);

  useEffect(() => {
    if (watch('date_type') != 'job') {
      setValue('job_type', 0);
    }
    if (watch('date_type') === 'expired') {
      setRangeDate({
        error: false,
        keyDate: 1,
        beginDate: formatDateTime(new Date(), dateOnlyFormat),
        endDate: formatDateTime(nextThirtyDays, dateOnlyFormat)
      });
    }
  }, [watch('date_type')]);

  //fetch data from params save in localStorage
  useEffect(() => {
    const dataFilter = localStorage.getItem(FilterKeys.Users);
    const dataFilterParse = JSON.parse(dataFilter);
    const params = { ...defaultValues, ...dataFilterParse };
    if (dataFilterParse) {
      setRangeDate({
        ...defaultRangeDate,
        error: false,
        keyDate: dataFilterParse.key_date,
        beginDate: dataFilterParse.start_date,
        endDate: dataFilterParse.end_date
      });
      fetchUsers(params, dataFilterParse?.offset, dataFilterParse?.limit);
      reset(params);
    }
  }, []);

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

  const setLabelWarningModal = row => {
    const { phone, full_name } = row;
    if (!phone) {
      setLabelModal(LabelsModalRequired['phone']);
    }
    if (!full_name) {
      setLabelModal(LabelsModalRequired['full_name']);
    }
  };

  const buttonGroup = (row, changeUserTypeCallback) => {
    const { phone, is_agent, id, full_name, manage_by } = row;

    const buttons = [
      {
        nameButton: 'Hóa đơn',
        path: {
          pathname: UrlConst.Invoices,
          hash: stringify({ ...defaultInvocieParams, keyword: phone })
        },
        isRouter: true
      },
      {
        nameButton: 'Tin Đăng T-1',
        path: {
          pathname: UrlConst.Classifieds,
          hash: stringify({
            ...defaultClassifiedParams,
            keyword: phone,
            keyword_type: 'phone',
            key_date: 2,
            start_date: format(new Date(), 'yyyy-MM-dd'),
            end_date: format(new Date(), 'yyyy-MM-dd'),
            date_type: 'service_end'
          })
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
      }
    ];

    if (!is_agent) {
      buttons.push({
        nameButton: 'Đổi gói',
        onClick: () => changeUserTypeCallback(row)
      });
    }

    if (phone) {
      buttons.push({
        nameButton: 'Nạp tiền',
        path: { pathname: UrlConst.DepositCash, hash: stringify({ phone }) },
        isRouter: true
      });
    } else {
      buttons.push({
        nameButton: 'Nạp tiền',
        onClick: () => {
          handleOpenPhone();
        }
      });
    }

    if (manage_by == self.id) {
      buttons.push({
        nameButton: 'Công việc',
        path: {
          pathname: '/user-task',
          hash: stringify({
            user_id: id,
            phone: phone,
            is_user: true,
            site_id: SiteMuaBan,
            full_name: full_name
          })
        },
        isRouter: true
      });
    }

    if (full_name) {
      if (!phone) {
        buttons.push({
          nameButton: 'Đăng tin',
          onClick: async () => handleOpen(row)
        });
      } else {
        buttons.push({
          nameButton: 'Đăng tin',
          isLink: true,
          path: `${MUABAN_URL}/dang-tin#user_id=${row.id}`,
          subItems: [
            {
              nameButton: 'Đăng tin Muaban.net',
              onClick: () =>
                window.open(
                  `${MUABAN_URL}/dang-tin#user_id=${row.id}`,
                  '_blank'
                )
            },
            {
              nameButton: 'Đăng tin Vieclam.net',
              onClick: () =>
                window.open(
                  `${VIECLAM_URL}/dang-tin#user_id=${row.id}`,
                  '_blank'
                )
            }
          ]
        });
      }
    } else {
      buttons.push({
        nameButton: 'Đăng tin',
        onClick: () => handleOpen(row)
      });
    }

    return buttons;
  };

  const copyToClipboard = phone => {
    navigator.clipboard.writeText(phone);
  };

  const renderButtonFunction = row => {
    return (
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        justifyContent="center"
      >
        <CustomButton
          content="Tin đăng"
          sx={{ background: '#0096FF' }}
          onClick={() =>
            router.push(
              {
                pathname: UrlConst.Classifieds,
                hash: stringify({
                  ...defaultClassifiedParams,
                  keyword: row.phone
                })
              },
              null,
              { shallow: true }
            )
          }
        />
        <CustomButton
          content="Giao dịch"
          sx={{ background: '#47B5FF' }}
          onClick={() =>
            router.push(
              {
                pathname: UrlConst.Trans,
                hash: stringify({ ...defaultTranParams, phone: row.phone })
              },
              null,
              { shallow: true }
            )
          }
        />

        <SimpleButtonGroup
          buttonGroup={buttonGroup(row, setUserToChangeType)}
          menuWidth={'277px'}
        />
      </Stack>
    );
  };

  const renderPhone = row => {
    return (
      <Stack direction={'row'} spacing={1}>
        <Button
          sx={{
            backgroundColor: 'transparent',
            '&.MuiButton-root:hover': {
              backgroundColor: 'transparent'
            },
            minHeight: 0,
            minWidth: 0,
            padding: 0,
            textTransform: 'capitalize'
          }}
          disableRipple={true}
          onClick={() => linkToLoginInfo(row)}
        >
          {row.phone ? (
            <div>{row.phone}</div>
          ) : (
            <font color="red">Chưa có</font>
          )}
        </Button>
        {row?.phone && (
          <V2IconButton
            onClick={() => copyToClipboard(row.phone)}
            icon={<ContentCopyIcon />}
          />
        )}
      </Stack>
    );
  };

  const titles = [
    {
      id: 'phone',
      label: 'Điện thoại',
      render: row => renderPhone(row)
    },
    {
      id: 'full_name',
      label: 'Tên tài khoản',
      render: row => (
        <CssText ismobile={isMobile && 'ismobile'}>
          {row.full_name ?? ''}
        </CssText>
      )
    },
    {
      id: 'loyalty_id',
      label: 'Hạng',
      minWidth: 115,
      render: item => getLoyaltyType(item.account_loyalty_id)
    },
    {
      label: 'Ngày hết hạn',
      id: 'account_expired_at',
      minWidth: 115,
      type: 'datetime'
    },

    {
      label: 'Ngày tạo',
      id: 'created',
      type: 'datetime'
    },
    {
      label: 'Ngày sửa',
      id: 'updated',
      type: 'datetime'
    },
    {
      id: 'manage_user_name',
      label: 'NVCS',
      render: item => {
        return <>{item.manage_user_name ?? ''}</>;
      }
    },
    {
      label: 'Đại lý',
      id: 'agent_type_name'
    },
    {
      id: 'button',
      render: row => renderButtonFunction(row)
    }
  ];

  const columns = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
    {
      label: 'Điện thoại',
      id: 'phone',
      minWidth: 120,
      render: row => renderPhone(row)
    },
    {
      label: 'Tên tài khoản',
      id: 'full_name',
      render: row => (
        <CssText ismobile={isMobile && 'ismobile'}>
          {row.full_name ?? ''}
        </CssText>
      )
    },

    {
      label: 'Hạng',
      id: 'account_loyalty_id',
      minWidth: 115,
      render: item => getLoyaltyType(item.account_loyalty_id)
    },

    {
      label: 'Ngày hết hạn',
      id: 'account_expired_at',
      minWidth: 115,
      type: 'datetime'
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
      label: 'NVCS',
      id: 'manage_user_name',
      minWidth: 70,
      render: item => {
        return <>{item.manage_user_name ?? ''}</>;
      }
    },
    {
      label: 'Đại lý',
      id: 'agent_type_name',
      minWidth: 50,
      width: 80
    },
    {
      id: 'function',
      label: 'Thao tác',
      minWidth: 100,
      width: 100,
      align: 'right',
      render: row => renderButtonFunction(row)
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

  const linkToLoginInfo = item => {
    const { id } = item;
    router.push(
      {
        pathname: '/users/login-info',
        hash: stringify({ id })
      },
      null,
      { shallow: true }
    );
  };

  const renderContent = () => {
    return (
      <>
        <Stack
          direction="column"
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          mt={1}
        >
          <FormControl
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          >
            <InputLabel id="date_type_label">Loại thời gian</InputLabel>
            <Controller
              name="date_type"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="date_type_label"
                  label="Loại thời gian"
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

          {watch('date_type') == 'job' && (
            <FormControl
              sx={!isMobile ? defaultSxFilterInput : defaultSx}
              size={defaultSize}
            >
              <ComboBox
                options={taskTypes}
                label="Loại công việc"
                labelAttribute="name"
                valueAttribute="id"
                value={watch('job_type')}
                onChange={v => {
                  setValue('job_type', v);
                }}
                size={defaultSize}
              />
            </FormControl>
          )}
          <FormControl>
            <DateFilterForm
              width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              direction={'column'}
              size={defaultSize}
              value={rangeDate}
              onChange={setRangeDate}
            />
          </FormControl>

          <Controller
            name="loyalty_id"
            control={control}
            render={({ field }) => (
              <ComboBox
                {...field}
                options={loyaltyTypes}
                label="Hạng thành viên"
                isOptionEqualToValue={(option, value) => option.id === value.id}
                onChange={v => setValue('loyalty_id', v)}
                value={watch('loyalty_id')}
                sx={!isMobile ? defaultSxFilterInput : defaultSx}
                size={defaultSize}
              />
            )}
          />

          <SelectFilter
            label="Sắp xếp"
            value={watch('sort')}
            onChange={v => setValue('sort', v)}
            dataSource={sortTypes}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <FormControl sx={!isMobile ? defaultSxFilterInput : defaultSx}>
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

          <FormControl
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          >
            <InputLabel id="agent_type_label">Đại lý</InputLabel>
            <Controller
              name="is_agent"
              control={control}
              render={({ field }) => (
                <Select {...field} labelId="agent_type_label" label="Đại lý">
                  {agentTypes.map(item => (
                    <MenuItem key={item.value} value={item.value}>
                      {item.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          <FormControl
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          >
            <InputLabel id="cpanel_type_label">Nhân viên</InputLabel>
            <Controller
              name="is_cpanel"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  labelId="cpanel_type_label"
                  label="Nhân viên"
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
        <Stack>
          <Dialog
            fullWidth={isMobile ? false : true}
            fullScreen={isMobile ? true : false}
            scroll="body"
            open={openFilterModal}
            onClose={handleCloseModal}
          >
            <Stack p="0 16px 0 16px">
              <DialogTitle sx={{ padding: '8px 16px' }}>
                <Stack
                  spacing={2}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  {isMobile ? (
                    <ArrowBackIosIcon
                      onClick={handleCloseModal}
                      sx={{ cursor: 'pointer' }}
                    />
                  ) : (
                    <div></div>
                  )}

                  <Typography
                    variant="h6"
                    sx={{ padding: '6px 8px' }}
                    fontWeight="bold"
                  >
                    Bộ lọc
                  </Typography>

                  <Typography
                    component="span"
                    onClick={() => handleFilterModal(true)}
                    variant="subtitle1"
                    fontSize="16px"
                    sx={{
                      color: '#ff641e',
                      cursor: 'pointer'
                    }}
                  >
                    Xóa bộ lọc
                  </Typography>
                </Stack>
              </DialogTitle>

              <DialogContent sx={{ maxHeight: 450 }}>
                {renderContent()}
              </DialogContent>

              <DialogActions sx={{ justifyContent: 'center' }}>
                <CustomButton
                  content="Áp dụng"
                  width={
                    !isMobile ? defaultSxFilterInput.width : defaultSx.width
                  }
                  onClick={() => {
                    handleFilterModal(false);
                  }}
                  sx={{ borderRadius: '24px' }}
                />
              </DialogActions>
            </Stack>
          </Dialog>
          <form onSubmit={onSubmit}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              alignItems="center"
              mb={1}
            >
              {!isMobile && <FilterButton onClick={() => handleOpenModal()} />}

              <FormControl sx={defaultSx} size={defaultSize}>
                <InputLabel id="keyword_type_label">Loại từ khóa</InputLabel>
                <Controller
                  name="keyword_type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      labelId="keyword_type_label"
                      label="Loại từ khóa"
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
              <FormControl sx={defaultSx} margin="normal">
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} label="Từ khóa" size={defaultSize} />
                  )}
                />
              </FormControl>

              <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
                {isMobile && <FilterButton onClick={() => handleOpenModal()} />}

                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  disabled={
                    loading || (rangeDate !== undefined && rangeDate.error)
                  }
                />

                <CustomButton
                  theme="buttonCreateSm"
                  content="Thêm mới"
                  onClick={() => router.push(router.pathname + '/creation')}
                  sx={{ marginBottom: '10px' }}
                />
              </Stack>
            </Stack>
          </form>
        </Stack>

        {!isMobile ? (
          <Box
            fullWidth
            isPadding={false}
            style={{ marginBottom: -14, overflow: 'visible' }}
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
          <>
            {error !== undefined && (
              <Alert severity="warning">{error.message}</Alert>
            )}

            <RenderCardMobile
              values={users}
              titles={titles}
              hasNext={hasNext}
              dynamicPage={true}
              limit={defaultLimit}
              onPageChange={onPageChange('page')}
              page={
                1 + Math.floor(parseInt(getValues('offset')) / defaultLimit)
              }
            />
          </>
        )}
      </Page>

      {/* Dialog thay đổi gói thành viên. */}
      <ChangeUserType
        user={userToChangeType}
        open={!!userToChangeType}
        onClose={onCloseChangeUserType}
      />

      {/** Dialog thông báo */}
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Thông báo</DialogTitle>
        <DialogContent>
          <DialogContentText>{labelModal}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Thoát</Button>
        </DialogActions>
      </Dialog>

      {/** Dialog thông báo khi không có số điện thoại */}
      <Dialog open={openPhone} onClose={handleClosePhone}>
        <DialogTitle>Thông báo</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Thiếu số điện thoại không thể nạp tiền được.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePhone}>Thoát</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Account;
