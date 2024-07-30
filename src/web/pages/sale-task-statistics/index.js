import {
  Button,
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
  ComboBox,
  CustomButton,
  DateFilterForm,
  Manage_Enum,
  NVCSSelection,
  SimpleTable
} from 'components/common';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import FilterButton from 'components/common/filter-button';
import { BreadCrumb, Page } from 'components/layout/common';
import { V2Box } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { saleTaskStatisticsAction, statTypeAction } from 'redux/actions';
import {
  DATE_RANGE_TYPES,
  dateOnlyFormat,
  FilterKeys,
  formatDateTime
} from 'utils';
import { downloadLink } from 'utils/download';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { toast } from 'react-toastify';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const statTypeNVCS = 43;
const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  // Ngày default cho ô Ngày bắt đầu
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  // Ngày default cho ô Ngày ngày kết thúc
  endDate: formatDateTime(Date.now(), dateOnlyFormat)
};
const defaultLimit = 20;
const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const defaultValues = {
  key_date: DATE_RANGE_TYPES.THIRTY_DAYS,
  start_date: '',
  end_date: '',
  manage_data: { type: 0, manage_id: NaN, manage_group_id: NaN },
  stat_type_id: 0,
  offset: 0,
  limit: defaultLimit
};

const SaleTaskStatistics = () => {
  const { statTypes } = useSelector(x => x.statType);
  const { saleTaskStatistics, loading, message, total, totals } = useSelector(
    x => x.saleTaskStatistics
  );
  const { self } = useSelector(state => state.user);

  const newStatTypes = [{ id: 0, name: 'Tất cả' }, ...statTypes];

  const [openFilter, setOpenFilter] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);
  const [statTypesList, setStatTypesList] = useState([]);

  const { handleSubmit, setValue, watch, control, getValues, reset } = useForm({
    defaultValues,
    mode: 'onBlur'
  });
  const router = useRouter();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  //----------------Effects-----------------
  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    dispatch(statTypeAction.getStatTypes.request());
  }, []);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.SaleTaskStatistics)
    );
    const dataDefault = getValues();

    if (dataFilter) {
      fetchData(dataFilter);
      setRangeDate({
        keyDate: dataFilter.key_date,
        beginDate: dataFilter.start_date,
        endDate: dataFilter.end_date
      });
      reset({ ...dataFilter });
    } else {
      fetchData(dataDefault);
    }
  }, []);

  useEffect(() => {
    // filter loại công việc không lấy loại Chăm sóc khách hàng.
    const types = newStatTypes.filter(item => item.id !== statTypeNVCS);
    setStatTypesList([...types]);
  }, [statTypes]);

  useEffect(() => {
    if (message?.content) {
      const { type, content } = message;
      toast(content, { type });
      dispatch(saleTaskStatisticsAction.cleanMessage());
    }
  }, [message]);

  //----------------Functions-----------------
  const onSubmit = data => {
    fetchData({ ...data, offset: 0, limit: defaultLimit });
  };

  const onRedirect = (url, params) => {
    router.push({ pathname: url, hash: stringify(params) }, null, {
      shallow: true
    });
  };

  const handleFilter = useDefaultParams => {
    let params = getValues();

    if (useDefaultParams) {
      params = {
        ...defaultValues,
        manage_data: watch('manage_data'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate,
        key_date: defaultRangeDate.keyDate
      };
      setRangeDate(defaultRangeDate);
      reset(params);
    } else {
      fetchData(params);
      setOpenFilter(false);
    }
  };

  const fetchData = params => {
    if (params.offset < 0) params.offset = 0;
    setValue('offset', params.offset);

    let buildParams = {
      ...params,
      manage_id: params.manage_data.manage_id,
      manage_group_id: params.manage_data.manage_group_id
    };

    dispatch(
      saleTaskStatisticsAction.getSaleTaskStatistics.request(buildParams)
    );
    localStorage.setItem(
      FilterKeys.SaleTaskStatistics,
      JSON.stringify(buildParams)
    );
  };

  const onPageChange = () => {
    const params = getValues();
    return v =>
      fetchData({
        ...params,
        offset: (v - 1) * defaultLimit,
        limit: defaultLimit
      });
  };

  const handleDownload = () => {
    const params = getValues();
    const buildParams = {
      ...params,
      manage_id: params.manage_data.manage_id,
      manage_group_id: params.manage_data.manage_group_id
    };
    delete buildParams.manage_data;
    delete buildParams.offset;
    delete buildParams.limit;
    delete buildParams.key_date;
    downloadLink(
      IDENTITY_API_URL + 'exports/sale-job?' + stringify(buildParams),
      'Thống kê công việc của Sale.xlsx'
    );
  };

  /**
   * columns and rows for table
   */
  const columnsTotal = [
    { id: 'total_type', label: '#', minWidth: 100 },
    {
      id: 'accounts_active',
      label: 'Tổng số TK đang CS',
      align: 'center',
      minWidth: 120
    },
    {
      id: 'leads_holding',
      label: 'Tổng số lead đang giữ',
      align: 'center',
      minWidth: 120
    },
    {
      id: 'accounts_total',
      label: 'Tổng TK cần CS',
      align: 'center',
      minWidth: 120
    },
    {
      id: 'new_leads',
      label: 'Tổng Lead mới cần CS',
      align: 'center',
      minWidth: 120
    },
    {
      id: 'outbound_calls',
      label: 'Tổng số cuộc gọi ra',
      align: 'center',
      minWidth: 120
    },
    {
      id: 'jobs_done',
      label: 'Tổng CV đã làm',
      align: 'center',
      minWidth: 120
    },
    {
      id: 'jobs_in_progress',
      label: 'Tổng CV chưa làm',
      align: 'center',
      minWidth: 120
    }
  ];

  const renderTableTotal = useMemo(() => {
    const rowTotal = [{ total_type: 'Số lượng', ...totals }];

    return (
      <V2Box fullWidth>
        <SimpleTable columns={columnsTotal} rows={rowTotal} />
      </V2Box>
    );
  }, [saleTaskStatistics, totals]);

  const columns = [
    { id: 'index', label: 'STT', minWidth: 30 },
    { id: 'user_name', label: 'Tên tài khoản', align: 'center', minWidth: 150 },
    { id: 'crm_role', label: 'Nhóm', align: 'center', minWidth: 120 },
    {
      id: 'accounts_active',
      label: 'Số TK đang chăm sóc',
      align: 'center',
      minWidth: 100,
      render: row => (
        <Button
          onClick={() =>
            onRedirect('/loyalty-statistics', {
              manage_id: row.user_id,
              manage_type:
                row.user_id == self.id ? Manage_Enum.MY : Manage_Enum.OTHER,
              offset: 0
            })
          }
        >
          {row.accounts_active}
        </Button>
      )
    },
    {
      id: 'leads_holding',
      label: 'Số Lead đang giữ',
      align: 'center',
      minWidth: 100
    },
    {
      id: 'accounts_total',
      label: 'Tài khoản cần CS',
      align: 'center',
      minWidth: 100,
      render: row => (
        <Button
          onClick={() =>
            onRedirect('/worker-statistic', {
              manage_id: row.user_id,
              manage_type:
                row.user_id == self.id ? Manage_Enum.MY : Manage_Enum.OTHER,
              offset: 0,
              key_date: watch('key_date'),
              start_date: watch('start_date'),
              end_date: watch('end_date'),
              stat_type_id: watch('stat_type_id')
            })
          }
        >
          {row.accounts_total}
        </Button>
      )
    },
    {
      id: 'new_leads',
      label: 'Lead mới cần CS',
      align: 'center',
      minWidth: 100,
      render: row => (
        <Button
          onClick={() =>
            onRedirect('/leads', {
              manage_id: row.user_id,
              manage_type:
                row.user_id == self.id ? Manage_Enum.MY : Manage_Enum.OTHER,
              offset: 0,
              status_id: 151,
              key_date: watch('key_date'),
              start_date: watch('start_date'),
              end_date: watch('end_date')
            })
          }
        >
          {row.new_leads}
        </Button>
      )
    },
    {
      id: 'outbound_calls',
      label: 'Số cuộc gọi ra',
      align: 'center',
      minWidth: 100,
      render: row => (
        <Button
          onClick={() =>
            onRedirect('/cdr-statistics', {
              manage_id: row.user_id,
              manage_type:
                row.user_id == self.id ? Manage_Enum.MY : Manage_Enum.OTHER,
              offset: 0,
              direction_id: 64,
              status_id: 1,
              key_date: watch('key_date'),
              start_date: watch('start_date'),
              end_date: watch('end_date')
            })
          }
        >
          {row.outbound_calls}
        </Button>
      )
    },
    {
      id: 'jobs_done',
      label: 'CV đã làm',
      align: 'center',
      minWidth: 100
    },
    {
      id: 'jobs_in_progress',
      label: 'CV chưa làm',
      align: 'center',
      minWidth: 120,
      render: row => (
        <Typography fontSize={14} color="#fa7873">
          {row.jobs_in_progress}
        </Typography>
      )
    }
  ];

  const renderTable = () => {
    return (
      <V2Box fullWidth>
        <SimpleTable
          columns={columns}
          rows={saleTaskStatistics}
          total={total}
          count={Math.ceil(total / defaultLimit)}
          page={1 + Math.floor(watch('offset') / defaultLimit)}
          onPageChange={onPageChange()}
        />
      </V2Box>
    );
  };

  const renderFilter = () => {
    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <Dialog
          fullWidth={isMobile ? '80%' : true}
          scroll="body"
          open={openFilter}
          onClose={() => setOpenFilter(false)}
          onBackdropClick={false}
        >
          <DialogTitle>
            <Stack
              direction="row"
              spacing={2}
              justifyContent="space-between"
              alignContent="center"
            >
              <Typography variant="h6" fontWeight="bold">
                Bộ lọc
              </Typography>

              <Typography
                component="span"
                onClick={() => handleFilter(true)}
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

          <DialogContent>
            <Stack spacing={2} mt={2}>
              <Controller
                name="stat_type_id"
                control={control}
                render={({ field }) => (
                  <ComboBox
                    {...field}
                    options={statTypesList}
                    label="Loại công việc"
                    labelAttribute="name"
                    valueAttribute="id"
                    isOptionEqualToValue={(option, value) =>
                      option.id === value.id
                    }
                    size={defaultSize}
                  />
                )}
              />

              <FormControl>
                <DateFilterForm
                  width="100%"
                  spacing={2}
                  direction={'column'}
                  size={defaultSize}
                  value={rangeDate}
                  onChange={setRangeDate}
                />
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'center' }}>
            <CustomButton
              content="Áp dụng"
              width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
              onClick={() => {
                handleFilter(false);
              }}
              sx={{ borderRadius: '24px' }}
            />
          </DialogActions>
        </Dialog>

        <Stack
          direction={isMobile ? 'column' : 'row'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
          mb={2}
        >
          {!isMobile && <FilterButton onClick={() => setOpenFilter(true)} />}

          <NVCSSelection
            value={watch('manage_data')}
            onChange={v => setValue('manage_data', v)}
            size={defaultSize}
            spacing={isMobile ? 1 : 2}
            direction={isMobile ? 'column' : 'row'}
            managerTypeSx={defaultSx}
            managerSx={defaultSx}
          />

          <Stack spacing={2} justifyContent="center" direction="row">
            {isMobile && <FilterButton onClick={() => setOpenFilter(true)} />}

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
            />

            <CustomButton
              width={70}
              onClick={handleDownload}
              disabled={saleTaskStatistics.length < 1}
              content={<FileDownloadIcon />}
            />
          </Stack>
        </Stack>
      </form>
    );
  };

  return (
    <>
      <Head>
        <title>Thống kê công việc Sale</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Thống kê công việc Sale' }]} />
        }
      >
        {renderFilter()}
        {saleTaskStatistics.length > 0 && (
          <>
            {renderTableTotal}
            {renderTable()}
          </>
        )}
      </Page>
    </>
  );
};

export default SaleTaskStatistics;
