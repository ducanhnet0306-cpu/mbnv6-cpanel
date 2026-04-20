import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useMediaQuery
} from '@mui/material';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  DATE_RANGE_TYPES_V2,
  dateOnlyFormat,
  DeviceWidth,
  FilterKeys,
  formatDateTime,
  formatOnlyNumber
} from 'utils';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { userSegmentsAction } from 'redux/actions';
import FilterButton from 'components/common/filter-button';
import { DateFilterFormV2 } from 'components/common/date-filter-v2';
import { toast } from 'react-toastify';
import { V2Box } from 'components/v2/layout';
import RenderCardMobile from 'components/common/card-design';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const BC_data = [{ label: 'Danh sách khách hàng' }];

const keywordTypes = [
  { label: 'Số điện thoại', value: 'phone' },
  { label: 'Mã tài khoản', value: 'userid' }
];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES_V2.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const sortTypes = [
  { label: 'Mặc định', value: 'p' },
  { label: 'Tương tác', value: 'e' },
  { label: 'Mua gần đây', value: 'r' },
  { label: 'Số lần mua', value: 'f' },
  { label: 'Số tiền', value: 'm' },
  { label: 'Ngày chăm sóc', value: 'manage_at' },
  { label: 'Ngày tạo', value: 'created_at' }
];

const dateTypes = [
  { label: 'Ngày tạo', value: 'created' },
  { label: 'Ngày cập nhật', value: 'updated' },
  { label: 'Ngày chăm sóc', value: 'contacted' }
];

const defaultValues = {
  keyword_type: keywordTypes[0].value,
  keyword: '',
  date_type: dateTypes[0].value,
  date_preset: 'last_30_days',
  from_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  to_date: formatDateTime(new Date(), dateOnlyFormat),
  segments_ids: 0,
  loyalty_ids: 0,
  manage_ids: 0,
  sort_by: sortTypes[0].value,
  sort_order: 'asc',
  page_size: 20,
  cursor: ''
};

const UserSegments = () => {
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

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
    mode: 'onBlur'
  });
  const dispatch = useDispatch();
  const router = useRouter();

  const { filters, segments, loading, message } = useSelector(
    state => state.userSegments
  );

  useEffect(() => {
    if (rangeDate) {
      setValue('date_preset', rangeDate.keyDate);
      setValue('from_date', rangeDate.beginDate);
      setValue('to_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    dispatch(userSegmentsAction.getUserSegmentsFilters.request());
  }, []);

  useEffect(() => {
    let { content, type } = message;
    if (type) {
      toast(content, { type });
      handleCleanMessage();
    }
  }, [message]);

  useEffect(() => {
    const dataDefault = getValues();

    fetchData(dataDefault);
  }, []);

  const handleCleanMessage = () => {
    dispatch(userSegmentsAction.clearAllUserSegments());
  };

  const fetchData = params => {
    dispatch(userSegmentsAction.getUserSegments.request(params));
    localStorage.setItem(FilterKeys.UserSegments, JSON.stringify(params));
  };

  const onSubmit = params => {
    fetchData(params);
  };

  const handleCloseModal = () => {
    setOpenFilterModal(false);
  };

  const handleOpenModal = () => {
    setOpenFilterModal(true);
  };

  const handleFilterModal = useDefault => {
    let params = getValues();

    // set default for filters
    if (useDefault) {
      params = {
        ...defaultValues,
        keyword: getValues('keyword'),
        keyword_type: getValues('keyword_type'),
        from_date: defaultRangeDate.beginDate,
        to_date: defaultRangeDate.endDate,
        date_preset: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    }

    if (!useDefault) {
      fetchData(params);
      setOpenFilterModal(false);
    }
  };

  const onLoadMore = () => {
    const params = getValues();
    return v =>
      fetchData({
        ...params,
        cursor: segments?.meta?.next_cursor || ''
      });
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
          content="Chi tiết"
          sx={{ background: '#0096FF' }}
          onClick={() => router.push(`/user-segments/detail#id=${row.id}`)}
        />
      </Stack>
    );
  };

  const columns = [
    { id: 'phone', label: 'SĐT', minWidth: 150 },
    { id: 'full_name', label: 'Tên khách', minWidth: 150 },
    {
      id: 'group',
      label: 'Nhóm',
      minWidth: 100,
      render: row => {
        const segment = row?.segment;
        return (
          <Stack spacing={0.5}>
            <Stack direction="row" justifyContent="space-between">
              <Typography>{segment?.name}</Typography>

              {segment?.trend === 'up' && (
                <img alt="up" src="/images/icons/arrow-trending-up.svg" />
              )}
              {segment?.trend === 'down' && (
                <img alt="down" src="/images/icons/arrow-trending-down.svg" />
              )}
            </Stack>

            <Typography variant="caption">
              ({segment?.next_segment?.name})
            </Typography>
          </Stack>
        );
      }
    },
    {
      id: 'loyalty',
      label: 'Hạng',
      minWidth: 100,
      render: row => row?.loyalty?.name
    },
    {
      id: 'p',
      label: 'Điểm ưu tiên (P)',
      minWidth: 100,
      render: row => row?.scores?.p,
      align: 'center'
    },
    {
      id: 'e',
      label: 'Điểm tương tác (E)',
      minWidth: 100,
      render: row => row?.scores?.e,
      align: 'center'
    },
    {
      id: 'r',
      label: 'Điểm mua gần đây (R)',
      minWidth: 100,
      render: row => row?.scores?.r,
      align: 'center'
    },
    {
      id: 'f',
      label: 'Số lần mua (F)',
      minWidth: 100,
      render: row => row?.scores?.f,
      align: 'center'
    },
    {
      id: 'm',
      label: 'Số tiền',
      minWidth: 120,
      align: 'center',
      render: row => formatOnlyNumber(row?.scores?.m)
    },
    {
      id: 'amount',
      label: 'Thanh toán',
      minWidth: 180,
      render: row => {
        const payment = row?.payment;
        return (
          <Stack spacing={0.5}>
            <Typography variant="caption">
              Lần cuối: {payment?.new_paid_at}
            </Typography>
            <Typography variant="caption">Số lần: {payment?.count}</Typography>
            <Typography variant="caption">
              Số tiền: {formatOnlyNumber(payment?.amount)}
            </Typography>
          </Stack>
        );
      }
    },
    {
      id: 'contacted_at',
      label: 'Ngày chăm sóc',
      minWidth: 120,
      render: row => row?.contacted_at
    },
    {
      id: 'NVCS',
      label: 'NVCS',
      minWidth: 120,
      render: row => row?.manage?.name
    }
  ];

  const renderContent = () => {
    return (
      <>
        <Stack
          direction="column"
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          mt={1}
        >
          <SelectFilter
            label="Nhóm"
            value={watch('segments_ids')}
            onChange={v => setValue('segments_ids', v)}
            dataSource={[
              { id: 0, name: 'Tất cả' },
              ...(filters.segments || [])
            ]}
            attribute={{ value: 'id', label: 'name' }}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            label="Hạng"
            value={watch('loyalty_ids')}
            onChange={v => setValue('loyalty_ids', v)}
            dataSource={[
              { id: 0, name: 'Tất cả' },
              ...(filters.loyalties || [])
            ]}
            attribute={{ value: 'id', label: 'name' }}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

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

          <FormControl>
            <DateFilterFormV2
              width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
              spacing={{ xs: 1, sm: 2, md: 2 }}
              direction={'column'}
              size={defaultSize}
              value={rangeDate}
              onChange={setRangeDate}
            />
          </FormControl>

          <SelectFilter
            label="Nhân viên"
            value={watch('manage_ids')}
            onChange={v => setValue('manage_ids', v)}
            dataSource={filters.manages}
            attribute={{ value: 'id', label: 'name' }}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            label="Sắp xếp"
            value={watch('sort_by')}
            onChange={v => setValue('sort_by', v)}
            dataSource={sortTypes}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />
        </Stack>
      </>
    );
  };

  return (
    <>
      <Head>
        <title>Danh sách khách hàng</title>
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
          <form onSubmit={handleSubmit(onSubmit)}>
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
              </Stack>
            </Stack>
          </form>
        </Stack>

        {segments?.data?.length > 0 && (
          <>
            {isMobile ? (
              <RenderCardMobile
                values={segments?.data}
                titles={[
                  ...columns,
                  {
                    id: 'button',
                    render: row => renderButtonFunction(row)
                  }
                ]}
                onPageChange={onLoadMore()}
                data={segments}
                loadMore={true}
              />
            ) : (
              <V2Box fullWidth>
                <SimpleTable
                  columns={[
                    {
                      id: 'index',
                      type: 'index',
                      label: 'Stt',
                      minWidth: 30
                    },
                    ...columns,
                    {
                      id: 'function',
                      label: 'Thao tác',
                      minWidth: 100,
                      width: 100,
                      align: 'right',
                      render: row => renderButtonFunction(row)
                    }
                  ]}
                  rows={segments?.data}
                  total={segments?.data?.length}
                  count={0}
                  page={0}
                  onPageChange={onLoadMore()}
                  data={segments}
                  loadMore={true}
                />
              </V2Box>
            )}
          </>
        )}
      </Page>
    </>
  );
};

export default UserSegments;
