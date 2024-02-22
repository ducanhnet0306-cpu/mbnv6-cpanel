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
  CdrRole,
  CustomButton,
  DateFilterForm,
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
  DATE_RANGE_TYPES,
  FilterKeys,
  dateOnlyFormat,
  dateStatisticFormat,
  formatDateTime
} from 'utils';
import { Controller, useForm } from 'react-hook-form';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { useDispatch, useSelector } from 'react-redux';
import { cdrsAction } from 'redux/actions';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { downloadLink } from 'utils/download';
import { parse, stringify } from 'query-string';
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
  { label: 'Số khách', value: 'phone' },
  { label: 'Tới số', value: 'to_phone' },
  { label: 'Từ số', value: 'from_phone' },
  { label: 'Line', value: 'extension' }
];

const dateTypes = [
  { label: 'Thời gian gọi', value: 'time_started' },
  { label: 'Thời gian trả lời', value: 'time_answered' },
  { label: 'Thời gian kết thúc', value: 'time_ended' }
];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat), // Ngày default cho ô Ngày bắt đầu
  endDate: formatDateTime(new Date(), dateOnlyFormat) // Ngày default cho ô Ngày ngày kết thúc
};

const CallDetailRecords = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const currentParamsRef = useRef({});

  const [openModalFilter, setOpenModalFilter] = useState(false);

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const {
    callDetailRecords,
    loading,
    total,
    message,
    listOfTypes: { directionTypes, appTypes, statusTypes }
  } = useSelector(state => state.cdrs);

  useEffect(() => {
    dispatch(cdrsAction.getListOfTypes.request());
  }, []);

  const defaultValues = {
    app_id: 0,
    date_type: dateTypes[0].value,
    direction_id: 0,
    end_date: formatDateTime(Date.now(), dateOnlyFormat),
    start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
    key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
    keyword: '',
    keyword_type: keyword_types[0].value,
    status_id: 0,
    manage_data: { type: 0, ext_user_id: NaN, ext_group_id: NaN },
    offset: 0,
    limit: defaultLimit
  };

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
    //Params for localStorage
    const dataFilter = JSON.parse(localStorage.getItem(FilterKeys.Cdrs));
    const paramsDataFilter = {
      ...dataFilter,
      ext_user_id: dataFilter?.ext_user_id,
      ext_group_id: dataFilter?.ext_group_id
    };

    //Params default
    const data = getValues();
    const paramsData = {
      ...data,
      manage_data: watch('manage_data'),
      ext_user_id: data?.manage_data?.ext_user_id,
      ext_group_id: data?.manage_data?.ext_group_id
    };

    // params khi có localStorage
    const dataLocalHash = parse(location.hash);
    const dataLocalHashFilter = {
      ...paramsDataFilter,
      ...dataLocalHash
    };

    // params khi không có localStorage
    const dataParamsHashFilter = {
      ...paramsData,
      ...dataLocalHash
    };

    if (dataLocalHash) {
      if (dataFilter) {
        reset(dataLocalHashFilter);
        setRangeDate({
          ...defaultRangeDate,
          beginDate: dataLocalHashFilter.start_date,
          endDate: dataLocalHashFilter.end_date,
          keyDate: dataLocalHashFilter.key_date
        });

        fetchData(dataLocalHashFilter, 0, defaultLimit);
      } else {
        reset(dataParamsHashFilter);
        setRangeDate({
          ...defaultRangeDate,
          beginDate: dataParamsHashFilter.start_date,
          endDate: dataParamsHashFilter.end_date,
          keyDate: dataParamsHashFilter.key_date
        });

        fetchData(dataParamsHashFilter, 0, defaultLimit);
      }
      return;
    } else if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        ...defaultRangeDate,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date,
        keyDate: dataFilter.key_date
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
      setValue('key_date', rangeDate.keyDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    return () => dispatch(cdrsAction.cleanMessage());
  }, []);

  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      dispatch(cdrsAction.cleanMessage());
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
    { id: 'index', label: 'STT', minWidth: 30 },
    {
      id: 'ext_user_name',
      label: 'User Name',
      minWidth: 200
    },
    { id: 'phone', label: 'Số khách' },
    {
      id: 'recording_url',
      label: 'Ghi âm',
      align: 'center',
      render: item => {
        return (
          <>
            {item.recording_url ? (
              <Link href={`${item.recording_url}`}>
                <VideoFileOutlinedIcon />
              </Link>
            ) : (
              ''
            )}
          </>
        );
      }
    },
    {
      id: 'time_started_display',
      label: 'Thời gian gọi',
      minWidth: 150
    },
    {
      id: 'bill_seconds',
      label: 'Thời gian thoại (s)',
      align: 'center',
      minWidth: 100
    },
    {
      id: 'direction',
      label: 'Loại cuộc gọi',
      align: 'right',
      minWidth: 100
    },
    {
      id: 'status_name',
      label: 'Trạng thái',
      align: 'right',
      minWidth: 100
    },
    {
      id: 'app',
      label: 'Ứng dụng',
      align: 'right',
      minWidth: 110
    },
    { id: 'from_phone', label: 'Từ số' },
    { id: 'to_phone', label: 'Tới số' }
  ];

  const handleFilterModal = useDefault => {
    const data = getValues();
    if (useDefault) {
      setRangeDate(defaultRangeDate);
      reset({
        ...defaultValues,
        manage_data: watch('manage_data'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      });
    }
    if (!useDefault) {
      fetchData(data, 0, defaultLimit);
      setOpenModalFilter(false);
    }
  };

  const handleDownload = () => {
    var data = getValues();
    const start_date = formatDateTime(data.start_date, dateStatisticFormat);
    const end_date = formatDateTime(data.end_date, dateStatisticFormat);

    const params = {
      ...data,
      manage_data: watch('manage_data'),
      ext_user_id: data.manage_data?.ext_user_id,
      ext_group_id: data.manage_data?.ext_group_id
    };

    currentParamsRef.current = params;

    downloadLink(
      IDENTITY_API_URL +
        'exports/cdrs-listing?' +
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
      ext_user_id: params.manage_data?.ext_user_id,
      ext_group_id: params.manage_data?.ext_group_id
    };
    dispatch(cdrsAction.getCallDetailRecords.request(builtParams));
    dispatch(cdrsAction.getCallDetailRecordsTotal.request(builtParams));

    localStorage.setItem(FilterKeys.Cdrs, JSON.stringify(builtParams));
  };

  const onPageChange = () => {
    const data = getValues();
    const params = {
      ...data,
      ext_user_id: data.manage_data?.ext_user_id,
      ext_group_id: data.manage_data?.ext_group_id
    };
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const renderTypesFilter = () => {
    return (
      <>
        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
          <InputLabel id="direction_label">Loại cuộc gọi</InputLabel>
          <Controller
            name="direction_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="direction_label"
                label="Loại cuộc gọi"
              >
                {directionTypes?.map(item => (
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
          <InputLabel id="app_label">Ứng dụng</InputLabel>
          <Controller
            name="app_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="app_label" label="Ứng dụng">
                {appTypes?.map(item => (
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
          <InputLabel id="status_label">Trạng thái</InputLabel>
          <Controller
            name="status_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="status_label" label="Trạng thái">
                {statusTypes?.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>
      </>
    );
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
        {renderTypesFilter()}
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
            <CdrRole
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
        <title>Lịch sử cuộc gọi</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Lịch sử cuộc gọi' }]} />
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
