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
  AppTypesName,
  CauseTypes,
  CauseTypesName,
  DATE_RANGE_TYPES,
  DirectionTypes,
  DirectionTypesName,
  FilterKeys,
  StatusTypes,
  StatusTypesName,
  dateOnlyFormat,
  defaultDateFormat,
  formatDateTime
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
import VideoFileOutlinedIcon from '@mui/icons-material/VideoFileOutlined';

const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const defaultLimit = 20;
const defaultSpacing = 2;
const defaultSize = 'small';
const defaultSxFilter = { width: 250, background: 'white' };

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const keyword_types = [
  { label: 'Phone', value: 'phone' },
  { label: 'Mobile', value: 'from_phone' },
  { label: 'Hotline', value: 'to_phone' },
  { label: 'Extension', value: 'extension' }
];

const dateTypes = [
  { label: 'Time Start', value: 'time_started' },
  { label: 'Time Answer', value: 'time_answered' },
  { label: 'Time End', value: 'time_ended' }
];

const causeTypes = [
  { label: 'All', value: 0 },
  { label: CauseTypesName.NORMAL_CLEARING, value: CauseTypes.NORMAL_CLEARING },
  { label: CauseTypesName.NO_ANSWER, value: CauseTypes.NO_ANSWER },
  { label: CauseTypesName.USER_BUSY, value: CauseTypes.USER_BUSY },
  {
    label: CauseTypesName.SUBSCRIBER_ABSENT,
    value: CauseTypes.SUBSCRIBER_ABSENT
  },
  {
    label: CauseTypesName.NORMAL_UNSPECIFIED,
    value: CauseTypes.NORMAL_UNSPECIFIED
  },
  {
    label: CauseTypesName.ORIGINATOR_CANCEL,
    value: CauseTypes.ORIGINATOR_CANCEL
  },
  {
    label: CauseTypesName.RECOVERY_ON_TIMER_EXPIRE,
    value: CauseTypes.RECOVERY_ON_TIMER_EXPIRE
  }
];

const statusTypes = [
  { label: 'All', value: 0 },
  { label: StatusTypesName.ANSWERED, value: StatusTypes.ANSWERED },
  { label: StatusTypesName.NO_ANSWER, value: StatusTypes.NO_ANSWER },
  { label: StatusTypesName.BUSY_LINE, value: StatusTypes.BUSY_LINE },
  { label: StatusTypesName.BUSY, value: StatusTypes.BUSY },
  { label: StatusTypesName.NOT_AVAILABLE, value: StatusTypes.NOT_AVAILABLE },
  { label: StatusTypesName.FAILED, value: StatusTypes.FAILED },
  { label: StatusTypesName.IVR, value: StatusTypes.IVR },
  { label: StatusTypesName.CANCEL, value: StatusTypes.CANCEL },
  { label: StatusTypesName.VOICEMAIL, value: StatusTypes.VOICEMAIL },
  { label: StatusTypesName.INVALID_NUMBER, value: StatusTypes.INVALID_NUMBER },
  { label: StatusTypesName.PHONE_BLOCK, value: StatusTypes.PHONE_BLOCK },
  { label: StatusTypesName.CONGESTION, value: StatusTypes.CONGESTION },
  { label: StatusTypesName.DROP, value: StatusTypes.DROP }
];

const directionTypes = [
  { label: 'All', value: 0 },
  { label: DirectionTypesName.INBOUND, value: DirectionTypes.INBOUND },
  { label: DirectionTypesName.OUTBOUND, value: DirectionTypes.OUTBOUND },
  { label: DirectionTypesName.LOCAL, value: DirectionTypes.LOCAL }
];

const appTypes = [
  { label: 'All', value: 0 },
  { label: AppTypesName.AUTOCALL, value: AppTypes.AUTOCALL },
  { label: AppTypesName.AUTODIALER, value: AppTypes.AUTODIALER },
  { label: AppTypesName.CLICKTOCALL, value: AppTypes.CLICKTOCALL },
  { label: AppTypesName.DIAL, value: AppTypes.DIAL }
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
      ext_user_id: dataFilter?.ext_user_id,
      ext_group_id: dataFilter?.ext_group_id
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
    { id: 'index', label: 'Index', minWidth: 30 },
    { id: 'from_phone', label: 'Mobile' },
    { id: 'to_phone', label: 'Hotline' },
    { id: 'phone', label: 'Phone' },
    {
      id: 'extension_display',
      label: 'Extension',
      minWidth: 60,
      render: item => {
        return item?.extension_display === 0 ? '' : item?.extension_display;
      }
    },
    { id: 'time_started_display', label: 'Time Start', minWidth: 150 },
    { id: 'time_ended_display', label: 'Time End', minWidth: 150 },
    {
      id: 'time_answered_display',
      label: 'Time Answer',
      minWidth: 150
    },
    {
      id: 'time_ringging_display',
      label: 'Time Ring',
      minWidth: 150
    },
    {
      id: 'direction',
      label: 'Direction ',
      minWidth: 120
    },
    {
      id: 'status_name',
      label: 'Status',
      minWidth: 150
    },

    {
      id: 'app',
      label: 'Application  ',
      minWidth: 90
    },
    {
      id: 'cause',
      label: 'Cause',
      minWidth: 150
    },
    {
      id: 'recording_url',
      label: '#',
      render: item => {
        return (
          <>
            {item.recording_url ? (
              <Link href={`${item.recording_url}`} target="_blank">
                <VideoFileOutlinedIcon />
              </Link>
            ) : (
              ''
            )}
          </>
        );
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
          <InputLabel id="cause_label">Cause</InputLabel>
          <Controller
            name="cause_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="cause_label" label="Cause">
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
          <InputLabel id="direction_label">Direction</InputLabel>
          <Controller
            name="direction_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="direction_label" label="Direction">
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
          <InputLabel id="app_label">Application</InputLabel>
          <Controller
            name="app_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="app_label" label="Application">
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
          <InputLabel id="status_label">Status</InputLabel>
          <Controller
            name="status_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="status_label" label="Status">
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
