import { FormControl, InputLabel, Stack, Typography } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  MultiSelect,
  SimpleTable
} from 'components/common';
import RenderCardMobile from 'components/common/card-design';
import { BreadCrumb, Page } from 'components/layout/common';
import { V2Box } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { userSegmentsServices } from 'services';

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const mobileFilterSx = { width: '100%', background: 'white' };

const defaultValues = {
  ranking_times: [],
  from_segment_ids: [],
  to_segment_ids: [],
  manage_ids: []
};

const colorSegments = {
  Champions: '#27AE60',
  Champion: '#27AE60',
  Loyal: '#2D6A9F',
  Potential: '#8E44AD',
  'At Risk': '#E74C3C',
  'At risk': '#E74C3C',
  'New/Recent': '#F39C12',
  'New/recent': '#F39C12',
  'New / Recent': '#F39C12',
  Lost: '#7F8C8D',
  Others: '#95A5A6'
};

const ReportSegmentTransition = () => {
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    ranking_periods: [],
    segments: [],
    manages: []
  });
  const [rows, setRows] = useState([]);

  const { control, handleSubmit, reset, setValue } = useForm({
    defaultValues,
    mode: 'onBlur'
  });

  const getInitialFormValues = () => ({
    ...defaultValues,
    ranking_times: filters.ranking_periods.length
      ? [filters.ranking_periods[0].code]
      : []
  });

  const buildParams = values => ({
    ranking_times: values.ranking_times || [],
    from_segment_ids: values.from_segment_ids || [],
    to_segment_ids: values.to_segment_ids || [],
    manage_ids: values.manage_ids || []
  });

  const fetchFilters = async () => {
    const reportFilterResp = await userSegmentsServices.getReportFilters();
    const reportData = reportFilterResp?.response?.data || {};

    const nextFilters = {
      ranking_periods: reportData.ranking_periods || [],
      segments: reportData.segments || [],
      manages: reportData.manages || []
    };

    setFilters(nextFilters);

    const initialValues = {
      ...defaultValues,
      ranking_times: nextFilters.ranking_periods.length
        ? [nextFilters.ranking_periods[0].code]
        : []
    };
    setValue('ranking_times', initialValues.ranking_times);

    if (!reportFilterResp?.success) {
      toast.error('Không tải được bộ lọc');
    }

    return initialValues;
  };

  const fetchData = async values => {
    setLoading(true);
    const resp = await userSegmentsServices.getReportSegmentTransition(
      buildParams(values)
    );
    setLoading(false);

    if (resp?.success) {
      const apiRows = resp?.response?.data || [];
      if (apiRows.length > 0) {
        setRows(apiRows);
      } else {
        setRows([]);
        toast.error('Không tìm thấy dữ liệu');
      }
    } else {
      toast.error(resp?.response?.message || 'Không tải được dữ liệu');
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      const initialValues = await fetchFilters();
      fetchData(initialValues);
    };

    loadInitialData();
  }, []);

  const onSubmit = values => {
    fetchData(values);
  };

  const onClearFilters = () => {
    const initialValues = getInitialFormValues();
    reset(initialValues);
    fetchData(initialValues);
  };

  const columns = [
    {
      id: 'index',
      label: 'STT',
      minWidth: 50,
      render: (_, index) => index + 1
    },
    {
      id: 'from_segment',
      label: 'TỪ',
      minWidth: 150,
      render: row => (
        <Typography
          sx={{
            display: 'inline-block',
            color: '#fff',
            backgroundColor:
              colorSegments[row?.from_segment?.name] || '#909090',
            borderRadius: '16px',
            px: 1.25,
            py: 0.25
          }}
        >
          {row?.from_segment?.name || ''}
        </Typography>
      )
    },
    {
      id: 'to_segment',
      label: 'ĐẾN',
      minWidth: 150,
      render: row => (
        <Typography
          sx={{
            display: 'inline-block',
            color: '#fff',
            backgroundColor: colorSegments[row?.to_segment?.name] || '#909090',
            borderRadius: '16px',
            px: 1.25,
            py: 0.25
          }}
        >
          {row?.to_segment?.name || ''}
        </Typography>
      )
    },
    {
      id: 'users',
      label: 'Số lượng',
      minWidth: 130,
      align: 'right',
      render: row => row?.users
    },
    {
      id: 'users_percent',
      label: '%',
      minWidth: 100,
      align: 'right',
      render: row => row?.users_percent
    },
    {
      id: 'monetary',
      label: 'Doanh thu',
      minWidth: 160,
      align: 'right',
      render: row => row?.monetary
    },
    {
      id: 'manage_name',
      label: 'NVCS',
      minWidth: 160
    }
  ];

  const mobileTitles = [
    {
      id: 'from_segment',
      label: 'Từ',
      render: row => (
        <Typography
          sx={{
            display: 'inline-block',
            color: '#fff',
            backgroundColor:
              colorSegments[row?.from_segment?.name] || '#909090',
            borderRadius: '16px',
            px: 1.25,
            py: 0.25
          }}
        >
          {row?.from_segment?.name || ''}
        </Typography>
      )
    },
    {
      id: 'to_segment',
      label: 'Đến',
      render: row => (
        <Typography
          sx={{
            display: 'inline-block',
            color: '#fff',
            backgroundColor: colorSegments[row?.to_segment?.name] || '#909090',
            borderRadius: '16px',
            px: 1.25,
            py: 0.25
          }}
        >
          {row?.to_segment?.name || ''}
        </Typography>
      )
    },
    { id: 'users', label: 'Số lượng' },
    { id: 'users_percent', label: 'Tỷ lệ' },
    { id: 'monetary', label: 'Doanh thu' },
    { id: 'manage_name', label: 'NVCS' }
  ];

  return (
    <>
      <Head>
        <title>Thống kê chuyển dịch nhóm khách hàng</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb
            options={[{ label: 'Thống kê chuyển dịch nhóm khách hàng' }]}
          />
        }
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            direction={isMobile ? 'column' : 'row'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            mb={1}
            alignItems={isMobile ? 'stretch' : 'center'}
          >
            <FormControl
              sx={isMobile ? mobileFilterSx : defaultSx}
              size={defaultSize}
            >
              <InputLabel id="ranking_times_label">Đợt xếp hạng</InputLabel>
              <Controller
                name="ranking_times"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    {...field}
                    labelId="ranking_times_label"
                    label="Đợt xếp hạng"
                    data={filters.ranking_periods}
                    valueKey="code"
                    clearable
                    scrollOnOverflow
                    removableValues
                  />
                )}
              />
            </FormControl>

            <FormControl
              sx={isMobile ? mobileFilterSx : defaultSx}
              size={defaultSize}
            >
              <InputLabel id="from_segment_ids_label">Từ nhóm</InputLabel>
              <Controller
                name="from_segment_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    {...field}
                    labelId="from_segment_ids_label"
                    label="Từ nhóm"
                    data={filters.segments}
                    clearable
                    scrollOnOverflow
                    removableValues
                  />
                )}
              />
            </FormControl>

            <FormControl
              sx={isMobile ? mobileFilterSx : defaultSx}
              size={defaultSize}
            >
              <InputLabel id="to_segment_ids_label">Đến nhóm</InputLabel>
              <Controller
                name="to_segment_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    {...field}
                    labelId="to_segment_ids_label"
                    label="Đến nhóm"
                    data={filters.segments}
                    clearable
                    scrollOnOverflow
                    removableValues
                  />
                )}
              />
            </FormControl>

            <FormControl
              sx={isMobile ? mobileFilterSx : defaultSx}
              size={defaultSize}
            >
              <InputLabel id="manage_ids_label">Nhân viên</InputLabel>
              <Controller
                name="manage_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    {...field}
                    labelId="manage_ids_label"
                    label="Nhân viên"
                    data={filters.manages}
                    clearable
                    scrollOnOverflow
                    removableValues
                  />
                )}
              />
            </FormControl>

            <Stack
              direction="row"
              spacing={1}
              sx={isMobile ? { width: '100%' } : undefined}
            >
              <CustomButton
                type="submit"
                content="Tìm kiếm"
                theme="buttonSearchSm"
                sx={isMobile ? { flex: 1 } : { width: 120 }}
              />
              <CustomButton
                type="button"
                content="Xóa lọc"
                theme="buttonResetSm"
                onClick={onClearFilters}
                sx={isMobile ? { flex: 1 } : { width: 120 }}
              />
            </Stack>
          </Stack>
        </form>

        {rows.length > 0 && (
          <>
            {isMobile ? (
              <RenderCardMobile values={rows} titles={mobileTitles} />
            ) : (
              <V2Box fullWidth>
                <SimpleTable columns={columns} rows={rows} />
              </V2Box>
            )}
          </>
        )}
      </Page>
    </>
  );
};

export default ReportSegmentTransition;
