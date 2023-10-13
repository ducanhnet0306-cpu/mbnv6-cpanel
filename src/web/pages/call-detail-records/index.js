import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  Link,
  MenuItem,
  Select,
  Stack,
  Typography
} from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  NVCSSelection,
  PhoneInput,
  SelectFilter,
  SimpleTable
} from 'components/common';
import FilterButton from 'components/common/filter-button';
import { BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import React, { useEffect, useRef, useState } from 'react';
import {
  AppTypes,
  CauseTypes,
  DATE_RANGE_TYPES,
  DirectionTypes,
  FilterKeys,
  StatusTypes,
  dateOnlyFormat,
  defaultDateFormat,
  formatDateTime,
  getAppType,
  getCauseType,
  getDirectionType,
  getStatusTypes
} from 'utils';
import { Controller, useForm } from 'react-hook-form';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { useDispatch, useSelector } from 'react-redux';
import { callDetailRecordAction } from 'redux/actions';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { downloadLink } from 'utils/download';
import { stringify } from 'query-string';
import { toast } from 'react-toastify';

const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const defaultLimit = 20;
const defaultSpacing = 2;
const defaultSize = 'small';
const defaultSxFilter = { width: 250, background: 'white' };

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const keyword_types = [
  { label: 'Số điện thoại', value: 'phone' },
  { label: 'Số tổng đài', value: 'extension' }
];

const dateTypes = [
  { label: 'Bắt đầu cuộc gọi', value: 'time_started' },
  { label: 'Thời gian kết nối', value: 'time_answered' },
  { label: 'Kết thúc cuộc gọi', value: 'time_ended' }
];

const causeTypes = [
  { label: 'Tất cả', value: 0 },
  { label: 'Bình thường', value: CauseTypes.NORMAL_CLEARING },
  { label: 'Không trả lời', value: CauseTypes.NO_ANSWER },
  { label: 'Bận', value: CauseTypes.USER_BUSY },
  { label: 'Chưa đăng ký', value: CauseTypes.SUBSCRIBER_ABSENT },
  { label: 'Không xác định', value: CauseTypes.NORMAL_UNSPECIFIED },
  { label: 'Người gọi hủy', value: CauseTypes.ORIGINATOR_CANCEL },
  { label: 'Phục hồi khi hết hạn', value: CauseTypes.RECOVERY_ON_TIMER_EXPIRE }
];

const statusTypes = [
  { label: 'Tất cả', value: 0 },
  { label: 'Trả lời', value: StatusTypes.ANSWERED },
  { label: 'Không trả lời', value: StatusTypes.NO_ANSWER },
  { label: 'Bận cuộc gọi khác', value: StatusTypes.BUSY_LINE },
  { label: 'Bận', value: StatusTypes.BUSY },
  { label: 'Số không tồn tại', value: StatusTypes.NOT_AVAILABLE },
  { label: 'Cuộc gọi nhở', value: StatusTypes.FAILED },
  { label: 'Phản hồi', value: StatusTypes.IVR },
  { label: 'Hủy', value: StatusTypes.CANCEL },
  { label: 'Thư thoại', value: StatusTypes.VOICEMAIL },
  { label: 'Sai số', value: StatusTypes.INVALID_NUMBER },
  { label: 'Số bị chặn', value: StatusTypes.PHONE_BLOCK },
  { label: 'Tắt nghẽn mạng', value: StatusTypes.CONGESTION },
  { label: 'Nhỡ cuộc gọi', value: StatusTypes.DROP }
];

const directionTypes = [
  { label: 'Tất cả', value: 0 },
  { label: 'Trong nước', value: DirectionTypes.INBOUND },
  { label: 'Ngoài nước', value: DirectionTypes.OUTBOUND },
  { label: 'Địa phương', value: DirectionTypes.LOCAL }
];

const appTypes = [
  { label: 'Tất cả', value: 0 },
  { label: 'Gọi tự dộng', value: AppTypes.AUTOCALL },
  { label: 'Quay số tự động', value: AppTypes.AUTODIALER },
  { label: 'Chọn để gọi', value: AppTypes.CLICKTOCALL },
  { label: 'Quay số', value: AppTypes.DIAL }
];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const defaultValues = {
  app_id: appTypes[0].value,
  cause_id: causeTypes[0].value,
  date_type: dateTypes[0].value,
  direction_id: directionTypes[0].value,
  end_date: formatDateTime(Date.now(), dateOnlyFormat),
  start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  keyword: '',
  keyword_type: keyword_types[0].value,
  status_id: statusTypes[0].value,
  manage_data: { type: 0, ext_user_id: NaN, ext_group_id: NaN },
  offset: 0,
  limit: defaultLimit
};

const CallDetailRecords = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const currentParamsRef = useRef({});

  const [openModalFilter, setOpenModalFilter] = useState(false);

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const { callDetailRecords, loading, total, message } = useSelector(
    state => state.callDetailRecord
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
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.CallDetailRecords)
    );
    const paramsDataFilter = {
      ...dataFilter,
      manage_data: watch('manage_data'),
      ext_user_id: dataFilter?.manage_data?.manage_id,
      ext_group_id: dataFilter?.manage_data?.manage_group_id
    };

    const data = getValues();
    const paramsData = {
      ...data,
      manage_data: watch('manage_data'),
      ext_user_id: data?.manage_data?.manage_id,
      ext_group_id: data?.manage_data?.manage_group_id
    };

    if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        ...defaultRangeDate
      });

      fetchData(
        paramsDataFilter,
        paramsDataFilter.offset,
        paramsDataFilter.limit
      );
    } else {
      fetchData(paramsData, paramsData.offset, paramsData.limit);
    }
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    return () => dispatch(callDetailRecordAction.cleanMessage());
  }, []);

  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      dispatch(callDetailRecordAction.cleanMessage());
    }
  }, [message]);

  const handleOpenModal = () => {
    setOpenModalFilter(true);
  };
  const handleCloseModal = () => {
    setOpenModalFilter(false);
  };

  const onSubmit = data => {
    fetchData(data, 0, defaultLimit);
  };

  const columns = [
    { id: 'index', label: 'Stt', minWidth: 30 },
    { id: 'from_phone', label: 'Gọi từ' },
    { id: 'to_phone', label: 'Gọi đến' },
    { id: 'phone', label: 'SĐT' },
    {
      id: 'cause',
      label: 'Nguyên nhân',
      minWidth: 100,
      render: item => {
        return <>{getCauseType[item?.cause] ?? 'Chưa xác định'}</>;
      }
    },
    { id: 'duration_display', label: 'TG thực hiện', minWidth: 100 },
    {
      id: 'direction',
      label: 'Chiều cuộc gọi',
      minWidth: 100,
      render: item => {
        return <>{getDirectionType[item?.direction] ?? 'Chưa xác định'}</>;
      }
    },
    {
      id: 'recording_url',
      label: 'File ghi âm',
      minWidth: 100,
      render: item => {
        return (
          <Link href="#" underline="none" target="_blank">
            {item.recording_url}
          </Link>
        );
      }
    },
    {
      id: 'extension_display',
      label: 'Tổng đài',
      render: item => {
        return item?.extension_display === 0 ? '' : item?.extension_display;
      }
    },
    { id: 'receive_dest', label: 'Nhóm chuông' },
    { id: 'time_started_display', label: 'TG bắt đầu', minWidth: 70 },
    {
      id: 'time_answered_display',
      label: 'TG kết nối',
      minWidth: 80
    },
    { id: 'time_ended_display', label: 'TG kết thúc', minWidth: 70 },
    {
      id: 'time_ringging_display',
      label: 'TG đổ chuông',
      minWidth: 70
    },
    {
      id: 'update',
      label: 'TG cập nhật',
      minWidth: 80,
      type: 'datetime'
    },
    {
      id: 'status_name',
      label: 'Trạng thái',
      minWidth: 80,
      render: item => {
        return <>{getStatusTypes[item?.status_name] ?? 'Chưa xác định'}</>;
      }
    },
    {
      id: 'bill_seconds_display',
      label: 'TG đàm thoại',
      minWidth: 80
    },
    {
      id: 'app',
      label: 'Phương thức',
      minWidth: 80,
      render: item => {
        return <>{getAppType[item?.app_id] ?? 'Chưa xác định'}</>;
      }
    }
  ];

  const handleFilterModal = useDefault => {
    const data = getValues();

    if (useDefault) {
      setRangeDate(defaultRangeDate);
      reset({
        ...defaultValues,
        manage_data: watch('manage_data'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate
      });
    }
    if (!useDefault) {
      fetchData(data, 0, defaultLimit);
      setOpenModalFilter(false);
    }
  };

  const handleDownload = () => {
    var data = getValues();
    const start_date = formatDateTime(data.start_date, defaultDateFormat);
    const end_date = formatDateTime(data.end_date, defaultDateFormat);

    const params = {
      ...data,
      manage_data: watch('manage_data'),
      ext_user_id: data.manage_data?.ext_user_id,
      ext_group_id: data.manage_data?.ext_group_id
    };

    currentParamsRef.current = params;

    downloadLink(
      IDENTITY_API_URL +
        'exports/cdrs-statistics?' +
        stringify(currentParamsRef.current),
      'Danh sách lịch sử cuộc gọi [từ ' +
        start_date +
        ' đến ' +
        end_date +
        '].xlsx'
    );
  };

  const fetchData = (params, offset, limit) => {
    if (offset <= 0 || undefined) offset = 0;
    setValue('offset', offset);
    const builtParams = {
      ...params,
      offset: offset,
      limit: limit,
      manage_data: watch('manage_data'),
      ext_user_id: params.manage_data?.manage_id,
      ext_group_id: params.manage_data?.manage_group_id
    };

    dispatch(callDetailRecordAction.getCallDetailRecords.request(builtParams));
    dispatch(
      callDetailRecordAction.getCallDetailRecordsTotal.request(builtParams)
    );

    localStorage.setItem(
      FilterKeys.CallDetailRecords,
      JSON.stringify(builtParams)
    );
  };

  const onPageChange = () => {
    const data = getValues();
    const params = {
      ...data,
      manage_data: watch('manage_data'),
      ext_user_id: data.manage_data?.manage_id,
      ext_group_id: data.manage_data?.manage_group_id
    };
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const renderContent = () => {
    return (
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

        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
          <InputLabel id="cause_label">Nguyên nhân</InputLabel>
          <Controller
            name="cause_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="cause_label" label="Nguyên nhân">
                {causeTypes.map(item => (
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
          <InputLabel id="direction_label">Chiều cuộc gọi</InputLabel>
          <Controller
            name="direction_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="direction_label"
                label="Chiều cuộc gọi"
              >
                {directionTypes.map(item => (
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
          <InputLabel id="app_label">Phương thức gọi</InputLabel>
          <Controller
            name="app_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="app_label" label="Phương thức gọi">
                {appTypes.map(item => (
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
          <InputLabel id="status_label">Trạng thái gọi </InputLabel>
          <Controller
            name="status_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="status_label" label="Trạng thái gọi ">
                {statusTypes.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>
      </Stack>
    );
  };

  const renderFilterItem = () => {
    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack mb={1}>
          <Dialog
            fullWidth={isMobile ? false : true}
            fullScreen={isMobile ? true : false}
            scroll="body"
            open={openModalFilter}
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
                      onClick={() => handleCloseModal()}
                      sx={{ cursor: 'pointer' }}
                    />
                  ) : (
                    <div></div>
                  )}
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{ padding: '6px 8px' }}
                  >
                    Bộ lọc
                  </Typography>

                  <Typography
                    component="span"
                    variant="subtitle1"
                    onClick={() => handleFilterModal(true)}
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

              <DialogContent>{renderContent()}</DialogContent>

              <DialogActions sx={{ justifyContent: 'center' }}>
                <CustomButton
                  content="Áp dụng"
                  width={
                    !isMobile ? defaultSxFilterInput.width : defaultSx.width
                  }
                  onClick={() => handleFilterModal(false)}
                  sx={{ borderRadius: '24px' }}
                />
              </DialogActions>
            </Stack>
          </Dialog>

          <Stack
            direction={!isMobile ? 'row' : 'column'}
            spacing={2}
            alignItems={'center'}
          >
            {!isMobile && <FilterButton onClick={() => handleOpenModal()} />}
            <NVCSSelection
              value={watch('manage_data')}
              onChange={v => setValue('manage_data', v)}
              size={defaultSize}
              direction={!isMobile ? 'row' : 'column'}
              managerSx={!isMobile ? defaultSxFilter : defaultSx}
              managerTypeSx={!isMobile ? defaultSxFilter : defaultSx}
              managerGroupSx={!isMobile ? defaultSxFilter : defaultSx}
              spacing={defaultSpacing}
            />

            <SelectFilter
              label="Loại từ khóa"
              value={watch('keyword_type')}
              onChange={v => setValue('keyword_type', v)}
              dataSource={keyword_types}
              sx={!isMobile ? defaultSxFilter : defaultSx}
              size={defaultSize}
            />

            <FormControl
              sx={!isMobile ? defaultSxFilter : defaultSx}
              margin="normal"
            >
              <Controller
                name="keyword"
                control={control}
                render={({ field }) => (
                  <PhoneInput
                    {...field}
                    id="keyword"
                    label="Từ khóa"
                    size={defaultSize}
                    sx={!isMobile ? defaultSxFilter : defaultSx}
                    error={!!errors.keyword}
                    helperText={errors.keyword ? errors.keyword?.message : ''}
                  />
                )}
              />
            </FormControl>

            <Stack direction={!isMobile ? 'row' : 'column'} spacing={2}>
              <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
                {isMobile && <FilterButton onClick={() => handleOpenModal()} />}

                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                />

                <CustomButton
                  width={70}
                  onClick={handleDownload}
                  disabled={callDetailRecords.length <= 0}
                  content={<FileDownloadIcon />}
                />
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </form>
    );
  };

  const renderTable = () => {
    return (
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable
          columns={columns}
          rows={callDetailRecords}
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          onPageChange={onPageChange()}
          total={total}
        />
      </Box>
    );
  };

  return (
    <>
      <Head>
        <title>Quản lý cuộc gọi</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Quản lý cuộc gọi' }]} />
        }
      >
        <BackdropLoading loading={loading} />
        {renderFilterItem()}

        {renderTable()}
      </Page>
    </>
  );
};

export default CallDetailRecords;
