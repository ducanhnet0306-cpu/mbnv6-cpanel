import {
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  NVCSSelection,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Head from 'next/head';
import Link from 'next/link';
import { useIsMobile } from 'hooks';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import {
  dateOnlyFormat,
  formatDateTime,
  websites,
  DATE_RANGE_TYPES,
  dateTimeFormatForUpdate
} from 'utils';
import { tenDaysAgo } from 'components/common/date-filter/date';
import { useForm } from 'react-hook-form';
import FilterButton from 'components/common/filter-button';
import { crmRoleAction, leadsAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';

const defaultLimit = 20;
const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const defaultSxFilterInput = { width: 550 };

const GROUP = 3;

const DateTypes = [
  { value: 'assigned', label: 'Ngày phân công chăm sóc' },
  { value: 'converted', label: 'Ngày chuyển đổi' },
  { value: 'created', label: 'Ngày tạo' },
  { value: 'updated', label: 'Ngày cập nhật' }
];

const StatusTypes = [
  { value: 151, label: 'Mới' },
  { value: 152, label: 'Đang liên hệ' },
  { value: 153, label: 'Được chuyển đổi' },
  { value: 154, label: 'Mua ngay' },
  { value: 155, label: 'Mua sau' },
  { value: 156, label: 'Thất bại' }
];

const SourceTypes = [
  { value: 100, label: 'Tất cả' },
  { value: 101, label: 'Muaban.net' },
  { value: 102, label: 'Mogi.vn' },
  { value: 103, label: 'Báo giấy' },
  { value: 104, label: 'Khác' }
];

const siteOptions = [{ value: 0, label: 'Tất cả' }, ...websites];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.TEN_DAYS,
  // Ngày default cho ô Ngày bắt đầu
  beginDate: formatDateTime(tenDaysAgo, dateOnlyFormat),
  // Ngày default cho ô Ngày ngày kết thúc
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  site_id: 0,
  status_id: StatusTypes[0].value,
  source_id: SourceTypes[0].value,
  group_id: '',
  date_type: DateTypes[0].value,
  key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date: '',
  end_date: '',
  manage_data: { type: 0, manage_id: NaN },
  offset: 0,
  limit: defaultLimit
};
const Leads = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isMobile = useIsMobile();

  const { leads, loading, message, total } = useSelector(x => x.lead);
  const { crmRoles } = useSelector(x => x.crmRole);

  const [openFilter, setOpenFilter] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [oldFilter, setOldFilter] = useState(null);

  const { control, reset, handleSubmit, watch, setValue, getValues } = useForm({
    defaultValues
  });

  //---------Effects----------
  useEffect(() => {
    dispatch(crmRoleAction.getCrmRoles.request());
  }, []);

  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  // Clean Message
  useEffect(() => {
    return () => {
      dispatch(leadsAction.cleanMessage());
    };
  }, []);

  //Handle message
  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
    }
  }, [message]);

  //---------Functions---------

  const fetchData = (params, isTotal = true) => {
    if (params.offset < 0) params.offset = 0;
    setValue('offset', params.offset);

    let builtParams = {
      ...params,
      assigned_by: params.manage_data.manage_id,
      assigned_type: params.manage_data.type
    };

    dispatch(leadsAction.getLeads.request(builtParams));

    if (isTotal) {
      dispatch(leadsAction.getTotalLeads.request(builtParams));
    }
  };

  const handleFilterModal = useDefault => {
    let params = getValues();

    // set default for filters
    if (useDefault) {
      params = {
        ...defaultValues,
        manage_data: watch('manage_data'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    }

    if (!useDefault) {
      fetchData(params);
      setOpenFilter(false);
    }
  };

  const handleOpenModal = () => {
    setOldFilter(getValues());
    setOpenFilter(true);
  };

  const handleCloseFilter = () => {
    reset(oldFilter);
    setOldFilter(undefined);
    setOpenFilter(false);
  };

  const handlePageChange = () => {
    const data = getValues();
    const params = {
      ...data,
      assigned_by: data.manage_data.manage_id,
      assigned_type: data.manage_data.type
    };
    return v => {
      fetchData({ ...params, offset: (v - 1) * defaultLimit }, false);
    };
  };

  const onSubmit = data => {
    fetchData(data);
  };

  const handleClick = (item, isPhone = true) => (
    <Link href={'/detail#' + stringify({ id: item.id })} passHref>
      <a>
        {isPhone ? <Button>{item.phone}</Button> : <Button>{item.name}</Button>}
      </a>
    </Link>
  );

  console.log('crmRoles', crmRoles);

  //Columns
  const columns = [
    { id: 'index', label: 'Stt', minWidth: 20 },
    {
      id: 'name',
      label: 'Họ và tên',
      minWidth: 100,
      render: item => handleClick(item, false)
    },
    {
      id: 'phone',
      label: 'Điện thoại',
      minWidth: 70,
      render: item => handleClick(item)
    },
    { id: 'email', label: 'Email', minWidth: 70 },
    { id: 'source_name', label: 'Nguồn Lead', minWidth: 70 },
    { id: 'status_name', label: 'Trạng thái', minWidth: 70 },
    { id: 'assigned_total', label: 'Lần phân công', minWidth: 50 },
    { id: 'assigned_to_name', label: 'NVCS', minWidth: 70 },
    {
      id: 'assigned_at',
      label: 'Ngày chăm sóc',
      minWidth: 100,
      render: item => {
        return <>{formatDateTime(item.assigned_at, dateTimeFormatForUpdate)}</>;
      }
    },
    {
      id: 'created',
      label: 'Ngày tạo',
      minWidth: 100,
      render: item => {
        return <>{formatDateTime(item.created, dateTimeFormatForUpdate)}</>;
      }
    },
    {
      id: 'functions',
      label: 'Thao tác',
      align: 'right',
      render: item => renderButtonFunction(item)
    }
  ];

  const renderButtonFunction = item => {
    return <div></div>;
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
          <SelectFilter
            label="Trạng thái"
            value={watch('status_id')}
            onChange={v => setValue('status_id', v)}
            dataSource={StatusTypes}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            label="Nguồn"
            value={watch('source_id')}
            onChange={v => setValue('source_id', v)}
            dataSource={SourceTypes}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            label="Websites"
            value={watch('site_id')}
            onChange={v => setValue('site_id', v)}
            dataSource={siteOptions}
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
          />

          <SelectFilter
            sx={!isMobile ? defaultSxFilterInput : defaultSx}
            size={defaultSize}
            dataSource={DateTypes}
            label="Loại thời gian"
            onChange={v => setValue('date_type', v)}
            value={watch('date_type')}
          />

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
        </Stack>
      </>
    );
  };

  return (
    <>
      <Head>
        <title>Danh sách Leads</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Leads' }]} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Dialog
            fullWidth={isMobile ? false : true}
            fullScreen={isMobile ? true : false}
            scroll="body"
            open={openFilter}
            onClose={handleCloseFilter}
            onBackdropClick={false}
          >
            <Stack p="0 16px 0 16px">
              <DialogTitle sx={{ padding: '8px 16px' }}>
                <Stack
                  spacing={2}
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  {isMobile && (
                    <ArrowBackIosIcon
                      onClick={handleCloseFilter}
                      sx={{ cursor: 'pointer' }}
                    />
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

          <Stack direction="row" spacing={2}>
            <FilterButton onClick={() => handleOpenModal()} />
            <NVCSSelection
              value={watch('manage_data')}
              onChange={v => setValue('manage_data', v)}
              size={defaultSize}
              spacing={isMobile ? 1 : 2}
              direction={'row'}
              managerTypeSx={defaultSx}
              managerSx={defaultSx}
            />

            {watch('manage_data.type') == GROUP && (
              <Autocomplete
                id="group_id"
                name="group_id"
                options={crmRoles}
                renderInput={params => (
                  <TextField {...params} label="Nhóm" variant="outlined" />
                )}
                getOptionLabel={option => option.name}
                isOptionEqualToValue={(option, value) => option.id === value.id}
                style={defaultSx}
                size={defaultSize}
                onChange={(_event, newGroup) => {
                  if (newGroup) {
                    setValue('group_id', newGroup.id);
                  }
                }}
              />
            )}

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
            />
          </Stack>
        </form>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, marginTop: 12, overflow: 'visible' }}
        >
          <SimpleTable
            rows={leads}
            columns={columns}
            count={Math.ceil(total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={total}
            onPageChange={handlePageChange()}
          />
        </Box>
      </Page>
    </>
  );
};

export default Leads;
