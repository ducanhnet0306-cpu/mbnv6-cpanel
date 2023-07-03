import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Stack,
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
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Head from 'next/head';
import { useIsMobile } from 'hooks';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import {
  dateOnlyFormat,
  formatDateTime,
  DATE_RANGE_TYPES,
  FilterKeys,
  SiteIds,
  websites
} from 'utils';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { useForm } from 'react-hook-form';
import FilterButton from 'components/common/filter-button';
import { leadsAction, userTaskStatisticsAction } from 'redux/actions';
import { toast } from 'react-toastify';
import Link from 'next/link';
import { stringify } from 'query-string';

const defaultLimit = 20;
const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';
const defaultSxFilterInput = { width: 550 };
const color = '#1976d2';

const DateTypes = [{ value: 'updated', label: 'Ngày thống kê' }];

const siteOptions = [{ value: 0, label: 'Tất cả' }, ...websites];

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.FROM_TO,
  // Ngày default cho ô Ngày bắt đầu
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  // Ngày default cho ô Ngày ngày kết thúc
  endDate: formatDateTime(Date.now(), dateOnlyFormat)
};

const defaultValues = {
  date_type: DateTypes[0].value,
  key_date: DATE_RANGE_TYPES.FROM_TO,
  start_date: '',
  end_date: '',
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  site_id: 0,
  source_id: 0,
  offset: 0,
  limit: defaultLimit
};
const userTaskStatistics = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const { userTaskStatistics, loading, message, total } = useSelector(
    x => x.userTaskStatistics
  );

  const { sourceLead } = useSelector(x => x.lead);

  const [openFilter, setOpenFilter] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [newSourceLead, setNewSourceLead] = useState();

  const { reset, handleSubmit, watch, setValue, getValues } = useForm({
    defaultValues,
    mode: 'onBlur'
  });

  //---------Effects----------
  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.UserTaskStatistics)
    );
    const data = getValues();

    if (dataFilter) {
      fetchData(dataFilter);
      setRangeDate({
        ...defaultRangeDate,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date,
        keyDate: dataFilter.key_date
      });
      reset({ ...dataFilter });
    } else {
      fetchData(data);
      reset(data);
    }
  }, []);

  // Clean Message
  useEffect(() => {
    return () => {
      dispatch(userTaskStatisticsAction.cleanMessage());
    };
  }, []);

  //Handle message
  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
    }
  }, [message]);

  useEffect(() => {
    if (sourceLead) {
      const sourceLeadWithAll = [{ value: 0, label: 'Tất cả' }, ...sourceLead];
      setNewSourceLead(sourceLeadWithAll);
    }
  }, [sourceLead]);

  useEffect(() => {
    dispatch(leadsAction.getSourceLead.request());
  }, []);

  useEffect(() => {
    localStorage.removeItem(FilterKeys.UserTaskStatistics);
  }, []);

  //---------Functions---------

  const fetchData = (params, isTotal = true) => {
    if (params.offset < 0) params.offset = 0;
    setValue('offset', params.offset);

    let builtParams = {
      ...params,
      manage_id: params.manage_data.manage_id,
      manage_group_id: params.manage_data.manage_group_id
    };

    dispatch(
      userTaskStatisticsAction.getUserTaskStatistics.request(builtParams)
    );
    localStorage.setItem(
      FilterKeys.UserTaskStatistics,
      JSON.stringify(builtParams)
    );

    if (isTotal) {
      dispatch(
        userTaskStatisticsAction.getTotalUserTaskStatistics.request(builtParams)
      );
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
      fetchData({ ...params, offset: 0 });
      setOpenFilter(false);
    }
  };

  const handleOpenModal = () => {
    setOpenFilter(true);
  };

  const handleCloseFilter = () => {
    setOpenFilter(false);
  };

  const handlePageChange = () => {
    const data = getValues();
    const params = {
      ...data,
      manage_id: data.manage_data.manage_id,
      manage_group_id: data.manage_data.manage_group_id
    };
    return v => {
      fetchData({ ...params, offset: (v - 1) * defaultLimit }, false);
    };
  };

  const onSubmit = data => {
    fetchData({ ...data, offset: 0 });
  };

  const handleClick = item => (
    <Link
      href={
        '/user-task-manage#' +
        stringify({
          site_id: SiteIds.Muaban,
          user_id: item.user_id,
          phone: item.phone,
          is_lead: true,
          start_date: watch('start_date'),
          end_date: watch('end_date')
        })
      }
    >
      <a>
        <span style={{ color: color }}>{item.user_name}</span>
      </a>
    </Link>
  );

  //Columns
  const columns = [
    { id: 'index', label: 'STT', minWidth: 20 },
    {
      id: 'user_name',
      label: 'Tên nhân viên',
      minWidth: 100,
      render: item => handleClick(item)
    },
    {
      id: 'code',
      label: 'Mã nhân viên',
      minWidth: 120
    },
    {
      id: 'phone',
      label: 'Số điện thoại',
      minWidth: 100
    },
    {
      id: 'quantity',
      label: 'Số lượng khách hàng chăm sóc',
      minWidth: 120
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
            label="Nguồn"
            value={watch('source_id')}
            onChange={v => setValue('source_id', v)}
            dataSource={newSourceLead}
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
        <title>Thống kê Leads Công việc</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Thống kê Leads Công việc' }]} />
        }
      >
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

          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems={isMobile && 'center'}
          >
            {!isMobile && <FilterButton onClick={() => handleOpenModal()} />}

            <NVCSSelection
              value={watch('manage_data')}
              onChange={v => setValue('manage_data', v)}
              size={defaultSize}
              spacing={isMobile ? 1 : 2}
              direction={isMobile ? 'column' : 'row'}
              managerTypeSx={defaultSx}
              managerSx={defaultSx}
            />

            <Stack direction="row" spacing={3}>
              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
                showOnlyStartIcon={isMobile}
              />

              {isMobile && <FilterButton onClick={() => handleOpenModal()} />}
            </Stack>
          </Stack>
        </form>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, marginTop: 12, overflow: 'visible' }}
        >
          <SimpleTable
            rows={userTaskStatistics}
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

export default userTaskStatistics;
