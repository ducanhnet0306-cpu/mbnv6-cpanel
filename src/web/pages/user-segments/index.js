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
  MultiSelect,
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
import { userSegmentsServices } from 'services';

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
  { label: 'Priority', value: 'p' },
  { label: 'Engage', value: 'e' },
  { label: 'Recency', value: 'r' },
  { label: 'Frequency', value: 'f' },
  { label: 'Monetary', value: 'm' },
  { label: 'Ngày chăm sóc', value: 'manage_at' },
  { label: 'Ngày tạo', value: 'created' },
  { label: 'Ngày cập nhật', value: 'updated' }
];

const sortOrders = [
  { label: 'Giảm dần', value: 'desc' },
  { label: 'Tăng dần', value: 'asc' }
];

const dateTypes = [
  { label: 'Ngày tạo', value: 'created' },
  { label: 'Ngày cập nhật', value: 'updated' },
  { label: 'Ngày chăm sóc', value: 'manage_at' }
];

const defaultValues = {
  keyword_type: keywordTypes[0].value,
  keyword: '',
  date_type: dateTypes[0].value,
  date_preset: 'last_30_days',
  from_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  to_date: formatDateTime(new Date(), dateOnlyFormat),
  segment_ids: [],
  loyalty_ids: [],
  manage_ids: [],
  sort_by: sortTypes[0].value,
  sort_order: 'desc',
  page_size: 20,
  cursor: ''
};

const segmentColors = {
  // Champions
  Champions: '#27AE60',
  Champion: '#27AE60',
  // Loyal
  Loyal: '#2D6A9F',
  // Potential
  Potential: '#8E44AD',
  // At Risk
  'At Risk': '#E74C3C',
  'At risk': '#E74C3C',
  // New / Recent
  'New/Recent': '#F39C12',
  'New/recent': '#F39C12',
  'New / Recent': '#F39C12',
  // Lost
  Lost: '#7F8C8D',
  // Others
  Others: '#95A5A6'
};

const UserSegments = () => {
  const [openFilterModal, setOpenFilterModal] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [segmentsData, setSegmentsData] = useState([]);
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);

  const { filters, segments, loading, message } = useSelector(
    state => state.userSegments
  );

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

  const fetchData = async params => {
    const resp = await userSegmentsServices.getUserSegments(params);

    if (resp?.success) {
      setSegmentsData(resp.response);
      localStorage.setItem(FilterKeys.UserSegments, JSON.stringify(params));
      if (resp?.response?.data.length === 0) {
        toast.error('Không tìm thấy dữ liệu');
      }
    } else {
      toast.error(
        resp?.error?.message ||
          'Có lỗi xảy ra trong quá trình xử lý, vui lòng thử lại sau'
      );
    }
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

  const onLoadMore = async () => {
    const params = getValues();
    const resp = await userSegmentsServices.getUserSegments({
      ...params,
      cursor: segmentsData?.meta?.next_cursor
    });

    if (resp?.success) {
      setSegmentsData(prev => ({
        ...resp.response,
        data: [...(prev.data || []), ...(resp.response.data || [])]
      }));
    }
  };

  const columns = [
    {
      id: 'phone',
      label: 'SĐT',
      minWidth: 150,
      render: row => (
        <Typography
          variant="body1"
          color={'blue'}
          style={{ textDecoration: 'underline', cursor: 'pointer' }}
          onClick={() => router.push(`/user-segments/detail#id=${row.id}`)}
        >
          {row.phone}
        </Typography>
      )
    },
    { id: 'full_name', label: 'Tên khách', minWidth: 150 },
    {
      id: 'group',
      label: 'Nhóm',
      minWidth: 100,
      render: row => {
        const segment = row?.segment;
        const nextSegmentName = segment?.next_segment?.name;
        return (
          <Stack spacing={0.5}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography
                backgroundColor={segmentColors[segment?.name] || '#ccc'}
                color="#fff"
                padding="2px 10px"
                borderRadius="16px"
              >
                {segment?.name}
              </Typography>

              {segment?.trend === 'up' && (
                <img alt="up" src="/images/icons/arrow-trending-up.svg" />
              )}
              {segment?.trend === 'down' && (
                <img alt="down" src="/images/icons/arrow-trending-down.svg" />
              )}
            </Stack>

            {nextSegmentName && (
              <Typography variant="caption">({nextSegmentName})</Typography>
            )}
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
      label: 'Priority',
      minWidth: 100,
      render: row => row?.scores?.p,
      align: 'right'
    },
    {
      id: 'e',
      label: 'Engage',
      minWidth: 100,
      render: row => row?.scores?.e,
      align: 'right'
    },
    {
      id: 'rfm',
      label: 'RFM',
      minWidth: 100,
      render: row => row?.scores?.rfm,
      align: 'right'
    },
    {
      id: 'r',
      label: 'Recency',
      minWidth: 100,
      render: row => row?.scores?.r,
      align: 'right'
    },
    {
      id: 'f',
      label: 'Frequency',
      minWidth: 100,
      render: row => row?.scores?.f,
      align: 'right'
    },
    {
      id: 'm',
      label: 'Monetary',
      minWidth: 120,
      align: 'right',
      render: row => row?.scores?.m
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
      id: 'manage_at',
      label: 'Ngày chăm sóc',
      minWidth: 120,
      render: row => row?.manage?.manage_at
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
          <FormControl
            fullWidth
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          >
            <InputLabel id="group_label">Nhóm</InputLabel>
            <Controller
              name="segment_ids"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  {...field}
                  labelId="group_label"
                  label="Nhóm"
                  data={filters.segments}
                />
              )}
            />
          </FormControl>

          <FormControl
            fullWidth
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          >
            <InputLabel id="loyalty_label">Hạng</InputLabel>
            <Controller
              name="loyalty_ids"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  {...field}
                  labelId="loyalty_label"
                  label="Hạng"
                  data={filters.loyalties}
                />
              )}
            />
          </FormControl>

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

          <FormControl
            fullWidth
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          >
            <InputLabel id="manage_label">Nhân viên</InputLabel>
            <Controller
              name="manage_ids"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  {...field}
                  labelId="manage_label"
                  label="Nhân viên"
                  data={filters.manages}
                />
              )}
            />
          </FormControl>

          <SelectFilter
            label="Sắp xếp"
            value={watch('sort_by')}
            onChange={v => setValue('sort_by', v)}
            dataSource={sortTypes}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />
          <SelectFilter
            label="Loại sắp xếp"
            value={watch('sort_order')}
            onChange={v => setValue('sort_order', v)}
            dataSource={sortOrders}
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

        {segmentsData?.data?.length > 0 && (
          <>
            {isMobile ? (
              <RenderCardMobile
                values={segmentsData?.data}
                titles={[...columns]}
                onPageChange={onLoadMore}
                data={segmentsData}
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
                    ...columns
                  ]}
                  rows={segmentsData?.data}
                  total={segmentsData?.data?.length}
                  count={0}
                  page={0}
                  onPageChange={onLoadMore}
                  data={segmentsData}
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
