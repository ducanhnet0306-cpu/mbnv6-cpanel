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
  segment_ids: [],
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

const ReportSegments = () => {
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
    segment_ids: values.segment_ids || [],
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
    const resp = await userSegmentsServices.getReportSegments(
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
      id: 'segment',
      label: 'Nhóm',
      minWidth: 140,
      render: row => (
        <Typography
          sx={{
            display: 'inline-block',
            color: '#fff',
            backgroundColor: colorSegments[row?.segment?.name] || '#909090',
            borderRadius: '16px',
            px: 1.25,
            py: 0.25
          }}
        >
          {row?.segment?.name || ''}
        </Typography>
      )
    },
    {
      id: 'total_users',
      label: 'Khách hàng',
      minWidth: 130,
      render: row => `${row?.users ?? ''} (${row?.users_percent ?? ''})`
    },
    {
      id: 'total_in',
      label: 'Vào',
      align: 'right',
      render: row => row?.total_in
    },
    {
      id: 'total_out',
      label: 'Rời',
      align: 'right',
      render: row => row?.total_out
    },
    {
      id: 'net_change',
      label: 'KH thay đổi',
      minWidth: 130,
      align: 'right',
      render: row => `${row?.net_change ?? ''} (${row?.change_percent ?? ''})`
    },
    {
      id: 'monetary',
      label: 'Doanh thu',
      minWidth: 160,
      align: 'right',
      render: row => row?.monetary
    },
    {
      id: 'monetary_change',
      label: 'Doanh thu thay đổi',
      minWidth: 180,
      align: 'right',
      render: row => row?.monetary_change
    },
    {
      id: 'r',
      label: 'Recency',
      minWidth: 95,
      align: 'right',
      render: row => row?.avg_scores?.r
    },
    {
      id: 'f',
      label: 'Frequency',
      minWidth: 95,
      align: 'right',
      render: row => row?.avg_scores?.f
    },
    {
      id: 'p',
      label: 'Priority',
      minWidth: 95,
      align: 'right',
      render: row => row?.avg_scores?.p
    },
    {
      id: 'e',
      label: 'Engage',
      minWidth: 95,
      align: 'right',
      render: row => row?.avg_scores?.e
    },
    {
      id: 'm',
      label: 'Monetary',
      minWidth: 100,
      align: 'right',
      render: row => row?.avg_scores?.m
    },
    {
      id: 'avg_monetary',
      label: 'AVG M',
      minWidth: 120,
      align: 'right',
      render: row => row?.avg_monetary
    },
    {
      id: 'manage_name',
      label: 'NVCS',
      minWidth: 160
    }
  ];

  const mobileTitles = [
    {
      id: 'segment',
      label: 'Nhóm',
      render: row => (
        <Typography
          sx={{
            display: 'inline-block',
            color: '#fff',
            backgroundColor: colorSegments[row?.segment?.name] || '#909090',
            borderRadius: '16px',
            px: 1.25,
            py: 0.25
          }}
        >
          {row?.segment?.name || ''}
        </Typography>
      )
    },
    {
      id: 'total_users',
      label: 'Khách hàng',
      render: row => `${row?.users ?? ''} (${row?.users_percent ?? ''})`
    },
    { id: 'total_in', label: 'Vào' },
    { id: 'total_out', label: 'Rời' },
    {
      id: 'net_change',
      label: 'KH thay đổi',
      render: row => `${row?.net_change ?? ''} (${row?.change_percent ?? ''})`
    },
    {
      id: 'monetary',
      label: 'Doanh thu',
      render: row => row?.monetary
    },
    {
      id: 'monetary_change',
      label: 'Doanh thu thay đổi',
      render: row => row?.monetary_change
    },
    { id: 'r', label: 'Recency', render: row => row?.avg_scores?.r },
    { id: 'f', label: 'Frequency', render: row => row?.avg_scores?.f },
    { id: 'p', label: 'Priority', render: row => row?.avg_scores?.p },
    { id: 'e', label: 'Engage', render: row => row?.avg_scores?.e },
    { id: 'm', label: 'Monetary', render: row => row?.avg_scores?.m },
    { id: 'avg_monetary', label: 'AVG M' },
    { id: 'manage_name', label: 'NVCS' }
  ];

  return (
    <>
      <Head>
        <title>Thống kê nhóm khách hàng</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Thống kê nhóm khách hàng' }]} />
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
              <InputLabel id="segment_ids_label">Nhóm</InputLabel>
              <Controller
                name="segment_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    {...field}
                    labelId="segment_ids_label"
                    label="Nhóm"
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

export default ReportSegments;
