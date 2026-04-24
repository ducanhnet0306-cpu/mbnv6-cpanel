import { FormControl, InputLabel, Stack, Typography } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  MultiSelect,
  SimpleTable
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import { V2Box } from 'components/v2/layout';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { userSegmentsServices } from 'services';
import { formatOnlyNumber } from 'utils';

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };

const defaultValues = {
  ranking_ids: [],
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

  const { control, handleSubmit, setValue } = useForm({
    defaultValues,
    mode: 'onBlur'
  });

  const buildParams = values => ({
    ranking_ids: values.ranking_ids || [],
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

    if (nextFilters.ranking_periods.length > 0) {
      setValue('ranking_ids', [nextFilters.ranking_periods[0].id]);
    }

    if (!reportFilterResp?.success) {
      toast.error('Không tải được bộ lọc');
    }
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
    fetchFilters();
    fetchData(defaultValues);
  }, []);

  const onSubmit = values => {
    fetchData(values);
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
      render: row =>
        `${formatOnlyNumber(row?.total_users || 0)} (${
          row?.user_percentage || '0%'
        })`
    },
    {
      id: 'total_in',
      label: 'Vào',
      minWidth: 90,
      align: 'right',
      render: row => formatOnlyNumber(row?.total_in || 0)
    },
    {
      id: 'total_out',
      label: 'Rời',
      minWidth: 90,
      align: 'right',
      render: row => formatOnlyNumber(row?.total_out || 0)
    },
    {
      id: 'net_change',
      label: 'KH thay đổi',
      minWidth: 130,
      align: 'right',
      render: row =>
        `${formatOnlyNumber(row?.net_change || 0)} (${
          row?.change_percentage || '0%'
        })`
    },
    {
      id: 'revenue',
      label: 'Doanh thu',
      minWidth: 160,
      align: 'right',
      render: row =>
        `${formatOnlyNumber(row?.revenue || 0)} (${
          row?.revenue_percentage || '0%'
        })`
    },
    {
      id: 'revenue_change',
      label: 'Doanh thu thay đổi',
      minWidth: 180,
      align: 'right',
      render: row =>
        `${formatOnlyNumber(row?.revenue_change || 0)} (${
          row?.revenue_change_percentage || '0%'
        })`
    },
    {
      id: 'r',
      label: 'Recency',
      minWidth: 95,
      align: 'right',
      render: row => row?.avg_scores?.r || 0
    },
    {
      id: 'f',
      label: 'Frequency',
      minWidth: 95,
      align: 'right',
      render: row => row?.avg_scores?.f || 0
    },
    {
      id: 'p',
      label: 'Priority',
      minWidth: 95,
      align: 'right',
      render: row => row?.avg_scores?.p || 0
    },
    {
      id: 'e',
      label: 'Engage',
      minWidth: 95,
      align: 'right',
      render: row => row?.avg_scores?.e || 0
    },
    {
      id: 'm',
      label: 'Monetary',
      minWidth: 100,
      align: 'right',
      render: row => row?.avg_scores?.m || 0
    },
    {
      id: 'avg_monetary',
      label: 'AVG M',
      minWidth: 120,
      align: 'right',
      render: row => formatOnlyNumber(row?.avg_monetary || 0)
    },
    {
      id: 'manage_name',
      label: 'NVCS',
      minWidth: 160
    }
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
            <FormControl sx={defaultSx} size={defaultSize}>
              <InputLabel id="ranking_ids_label">Đợt xếp hạng</InputLabel>
              <Controller
                name="ranking_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    {...field}
                    labelId="ranking_ids_label"
                    label="Đợt xếp hạng"
                    data={filters.ranking_periods}
                    clearable
                    scrollOnOverflow
                    removableValues
                  />
                )}
              />
            </FormControl>

            <FormControl sx={defaultSx} size={defaultSize}>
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

            <FormControl sx={defaultSx} size={defaultSize}>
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

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
            />
          </Stack>
        </form>

        {rows.length > 0 && (
          <V2Box fullWidth>
            <SimpleTable columns={columns} rows={rows} />
          </V2Box>
        )}
      </Page>
    </>
  );
};

export default ReportSegments;
