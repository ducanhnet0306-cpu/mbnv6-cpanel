import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  Link,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  SelectFilter,
  SimpleTable
} from 'components/common';
import FilterButton from 'components/common/filter-button';
import {
  BreadCrumb,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import React, { useEffect, useState } from 'react';
import { dataCDRs } from './data';
import {
  DATE_RANGE_TYPES,
  DIRECTION_TYPE,
  FilterKeys,
  dateOnlyFormat,
  formatDateTime,
  getAppType,
  getCauseType,
  getDirectionType,
  getStatusTypes
} from 'utils';
import { Controller, useForm } from 'react-hook-form';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import * as yup from 'yup';
import { useSelector } from 'react-redux';

const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const defaultPage = 1;
const defaultLimit = 20;
const defaultSize = 'small';
const defaultSxForMobile = { width: 180 };

const keyword_types = [
  { label: 'Số điện thoại', value: 'phone' },
  { label: 'Thời gian thực hiện', value: 'extension' }
];

const dateTypes = [
  { label: 'Bắt đầu cuộc gọi', value: 'time_started' },
  { label: 'Cuộc gọi kết thúc', value: 'time_answered' },
  { label: 'Kết thúc cuộc gọi', value: 'time_ended' }
];

const causeTypes = [
  { label: 'Không trả lời', value: 166 },
  { label: 'Bình thường', value: 165 },
  { label: 'Bận', value: 167 }
];

const statusTypes = [
  { label: 'Trả lời', value: 1 },
  { label: 'Bận', value: 4 },
  { label: 'Bận cuộc gọi khác', value: 3 },
  { label: 'Hủy', value: 8 },
  { label: 'Tắt nghẽn', value: 12 },
  { label: 'nhở', value: 6 },
  { label: 'Sai số', value: 10 },
  { label: 'ivr', value: 7 },
  { label: 'Không trả lời', value: 2 },
  { label: 'Số không tồn tại', value: 5 },
  { label: 'Số bị chặn', value: 11 },
  { label: 'Thư thoại', value: 9 }
];

const directionTypes = [
  { label: 'inbound', value: 63 },
  { label: 'outbound', value: 64 },
  { label: 'local', value: 65 }
];

const appTypes = [
  { label: 'autocall', value: 117 },
  { label: 'autodialer', value: 118 },
  { label: 'click to call', value: 116 }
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
  end_date: '',
  start_date: '',
  keyword: '',
  keyword_type: keyword_types[0].value,
  status_id: statusTypes[0].value
};

const schema = yup
  .object({
    app_id: yup.number(),
    cause_id: yup.number(),
    date_type: yup.string(),
    direction_id: yup.number(),
    end_date: yup.string(),
    start_date: yup.string(),
    keyword: yup.string(),
    keyword_type: yup.number(),
    status_id: yup.number()
  })
  .required();

const CallDetailRecords = () => {
  const isMobile = useIsMobile();
  const [openModalFilter, setOpenModalFilter] = useState(false);

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const { callDetailRecords, loading } = useSelector(
    state => state.callDetailRecords
  );

  useEffect(() => {
    console.log('callDetailRecords', callDetailRecords);
    console.log('loading', loading);
  }, [callDetailRecords]);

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
    // resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  useEffect(() => {
    const dataFilter = localStorage.getItem(FilterKeys.CallDetailRecords);
    const dataFilterParse = JSON.parse(dataFilter);
    if (dataFilterParse) {
      // dispatch(userAction.filterUsers.request(dataFilterParse));
      reset({ ...defaultValues, ...dataFilterParse });
    }
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  const handleOpenModal = () => {
    setOpenModalFilter(true);
  };
  const handleCloseModal = () => {
    setOpenModalFilter(false);
    console.log('ninh');
  };

  const onSubmit = data => {
    // e.preventDefault();
    console.log('onSubmit data >>>>>', data);
  };

  console.log('errors: ', errors);

  const columns = [
    { id: 'index', type: 'index', label: 'Stt', minWidth: 30 },
    { id: 'from_number', label: 'Gọi từ' },
    { id: 'to_number', label: 'Gọi đến' },
    { id: 'phone', label: 'SĐT' },
    {
      id: 'cause',
      label: 'Nguyên nhân',
      minWidth: 100,
      render: item => {
        return <>{getCauseType[item?.cause] ?? 'Chưa xác định'}</>;
      }
    },
    { id: 'duration', label: 'TG thực hiện', minWidth: 100 },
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
    { id: 'extension', label: 'Extension ' },

    { id: 'receive_dest', label: 'receive_dest' },
    { id: 'time_started', label: 'TG bắt đầu', minWidth: 70, type: 'datetime' },
    {
      id: 'time_answered',
      label: 'TG kết nối',
      minWidth: 80,
      type: 'datetime'
    },
    { id: 'time_ended', label: 'TG kết thúc', minWidth: 70, type: 'datetime' },
    {
      id: 'time_ringging',
      label: 'TG đổ chuông',
      minWidth: 70,
      type: 'datetime'
    },
    {
      id: 'update',
      label: 'TG cập nhật',
      minWidth: 80,
      type: 'datetime'
    },
    {
      id: 'status',
      label: 'Trạng thái',
      minWidth: 80,
      render: item => {
        return <>{getStatusTypes[item?.cause] ?? 'Chưa xác định'}</>;
      }
    },
    {
      id: 'bill_seconds',
      label: 'TG đàm thoại',
      minWidth: 80
    },
    {
      id: 'app_id',
      label: 'Phương thức',
      minWidth: 80,
      render: item => {
        return <>{getAppType[item?.app_id] ?? 'Chưa xác định'}</>;
      }
    },
    { id: 'ext_user_name', label: 'Mã tổng đài', minWidth: 80 },
    { id: 'ext_user_id', label: 'Tên tổng đài', minWidth: 80 },
    { id: 'crm_lead_id', label: 'crm_lead_id' },
    { id: 'crm_user_id', label: 'crm_user_id' },
    { id: 'manage_id', label: 'manage_id' },
    { id: 'manage_name', label: 'manage_name' }
  ];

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
            isFormatDateTime={true}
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
              <Select
                {...field}
                labelId="cause_label"
                label="Trạng thái cuộc gọi"
              >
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
          <InputLabel id="status_label">Trạng thái cuộc gọi</InputLabel>
          <Controller
            name="status_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="status_label" label="Trạng thái">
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
                  onClick={() => {
                    console.log('getValues()', getValues());
                  }}
                  sx={{ borderRadius: '24px' }}
                />
              </DialogActions>
            </Stack>
          </Dialog>

          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={isMobile ? 1 : 2}
            alignItems={'center'}
          >
            {!isMobile && <FilterButton onClick={() => handleOpenModal()} />}
            <SelectFilter
              label="Loại từ khóa"
              value={watch('keyword_type')}
              onChange={v => setValue('keyword_type', v)}
              dataSource={keyword_types}
              sx={defaultSx}
              size={defaultSize}
            />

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
              />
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
        <SimpleTable columns={columns} rows={dataCDRs} />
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
