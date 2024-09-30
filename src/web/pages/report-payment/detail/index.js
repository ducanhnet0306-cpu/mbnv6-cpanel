import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField
} from '@mui/material';
import {
  BackdropLoading,
  CollapseList,
  CustomButton,
  PhoneInput,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { V2Box } from 'components/v2/layout';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import React, { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { reportPaymentAction } from 'redux/actions';
import {
  CellTypes,
  dateOnlyFormat,
  formatDateTime,
  formatOnlyNumber
} from 'utils';

const defaultLimit = 20;
const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };

const defaultValues = {
  offset: 0,
  limit: defaultLimit,
  site_id: 0,
  phone: ''
};

const siteTypes = [
  {
    value: 0,
    label: 'Tất cả'
  },
  {
    value: 1,
    label: 'Mua bán'
  },
  {
    value: 2,
    label: 'Mogi'
  },
  {
    value: 3,
    label: 'Việc làm'
  }
];

const siteLabel = {
  Muaban: 'mb',
  Mogi: 'mogi',
  Vieclam: 'vln'
};

const ReportPaymentDetail = () => {
  const { user_id, full_name, start_date, end_date } = parse(location.hash, {
    parseNumbers: true
  });
  const BC_data = [
    { uri: '/report-payment', label: 'Thống kê thanh toán sale' },
    { label: `Chi tiết thống kê thanh toán của nhân viên ${full_name}` }
  ];

  const router = useRouter();
  const dispatch = useDispatch();
  const { getValues, reset, control, setValue, watch } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });
  const {
    reportPaymentDetail: { items, totals, total },
    loading
  } = useSelector(state => state.reportPayment);

  //----------------------------Effects-----------------------------
  useEffect(() => {
    dispatch(
      reportPaymentAction.getDetailReportPayment.request({
        user_id: parseInt(user_id),
        start_date: formatDateTime(start_date, dateOnlyFormat),
        end_date: formatDateTime(end_date, dateOnlyFormat),
        offset: 0,
        limit: defaultLimit
      })
    );
    reset({
      ...defaultValues,
      user_id: user_id,
      full_name: full_name,
      start_date: formatDateTime(start_date, dateOnlyFormat),
      end_date: formatDateTime(end_date, dateOnlyFormat)
    });
  }, []);

  //----------------------------Functions-----------------------------
  const handleFilter = () => {
    const params = getValues();
    fetchData({ ...params, offset: 0 });
  };

  const fetchData = params => {
    if (params.offset < 0) params.offset = 0;
    setValue('offset', params.offset);

    router.push({
      pathname: '/report-payment/detail',
      hash: stringify(params)
    });
    dispatch(reportPaymentAction.getDetailReportPayment.request(params));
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

  const columns = [
    { id: 'index', label: 'STT', minWidth: 70 },
    {
      id: 'phone',
      label: 'Số điện thoại',
      minWidth: 90
    },
    {
      id: 'site',
      label: 'Site',
      align: 'center',
      minWidth: 90
    },
    {
      id: 'payment_success',
      type: CellTypes.Money,
      label: 'TT',
      minWidth: 90,
      render: row => (
        <>{formatOnlyNumber(row[siteLabel[row.site] + '_payment_success'])}</>
      )
    },
    {
      id: 'payment_cancel',
      type: CellTypes.Money,
      label: 'Hủy TT',
      minWidth: 90,
      render: row => (
        <>{formatOnlyNumber(row[siteLabel[row.site] + '_payment_cancel'])}</>
      )
    },
    {
      id: 'total_payment',
      type: CellTypes.Money,
      label: 'Tổng TT',
      minWidth: 90,
      render: row => (
        <>{formatOnlyNumber(row[siteLabel[row.site] + '_payment'])}</>
      )
    }
  ];

  const renderTable = () => {
    return (
      <V2Box fullWidth>
        <SimpleTable
          columns={columns}
          rows={items}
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
      <Stack mb={1} sx={{ gap: 2, marginTop: 2 }}>
        <Stack direction="row" sx={{ gap: 2 }}>
          <FormControl sx={defaultSx}>
            <InputLabel id="site_id_label">Website</InputLabel>
            <Controller
              name="site_id"
              control={control}
              render={({ field }) => (
                <Select
                  {...field}
                  label="Website"
                  variant="outlined"
                  size={defaultSize}
                >
                  {siteTypes.map(option => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneInput
                {...field}
                label="Số điện thoại"
                size={defaultSize}
                sx={defaultSx}
              />
            )}
          />
          <CustomButton
            content="Tìm kiếm"
            theme="buttonSearchSm"
            onClick={handleFilter}
          />
        </Stack>
      </Stack>
    );
  };

  const RenderTableTotal = ({ result: totals }) => {
    const SITE_TYPE = [
      { value: 1, label: 'Muaban' },
      { value: 2, label: 'Mogi' },
      { value: 3, label: 'Vieclam' },
      { value: 10, label: 'Tổng cộng' }
    ];
    const INFOCOLUMNSTOTALS = [
      {
        id: 'name',
        label: 'Site',
        minWidth: 120,
        align: 'left'
      },
      {
        id: 'payment_success',
        label: 'Thanh toán',
        minWidth: 100,
        align: 'right',
        format: formatOnlyNumber
      },
      {
        id: 'payment_cancel',
        label: 'Hủy TT',
        minWidth: 100,
        align: 'right',
        format: formatOnlyNumber
      },
      {
        id: 'payment',
        label: 'Tổng thanh toán',
        minWidth: 100,
        format: formatOnlyNumber,
        align: 'right'
      }
    ];

    const rows = useMemo(() => {
      if (!totals) return [];

      return SITE_TYPE.map(x => {
        const TOTAL = 10;
        const sx = x.value === TOTAL ? { fontWeight: 'bold' } : {};
        if (x.value == 1) {
          return {
            id: x.value,
            name: x.label,
            payment_success: totals?.mb_payment_success || 0,
            payment_cancel: totals?.mb_payment_cancel || 0,
            payment: totals?.mb_payment || 0,
            sx
          };
        } else if (x.value == 2) {
          return {
            id: x.value,
            name: x.label,
            payment_success: totals?.mogi_payment_success || 0,
            payment_cancel: totals?.mogi_payment_cancel || 0,
            payment: totals?.mogi_payment || 0,
            sx
          };
        } else if (x.value == 3) {
          return {
            id: x.value,
            name: x.label,
            payment_success: totals?.vln_payment_success || 0,
            payment_cancel: totals?.vln_payment_cancel || 0,
            payment: totals?.vln_payment || 0,
            sx
          };
        } else {
          return {
            id: x.value,
            name: x.label,
            payment_success: totals?.total_payment_success || 0,
            payment_cancel: totals?.total_payment_cancel || 0,
            payment: totals?.total_payment || 0,
            sx
          };
        }
      });
    }, [totals]);

    return (
      <CollapseList title="Tổng">
        <SimpleTable columns={INFOCOLUMNSTOTALS} rows={rows} />
      </CollapseList>
    );
  };

  return (
    <>
      <Head>
        <title>Thống kê thanh toán sale</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <BackdropLoading loading={loading} />
        {renderFilter()}
        {totals && (
          <Box
            fullWidth
            style={{ marginBottom: 10, overflow: 'visible', marginTop: 10 }}
          >
            <RenderTableTotal result={totals} />
          </Box>
        )}
        {items && items.length > 0 && <> {renderTable()}</>}
      </Page>
    </>
  );
};

export default ReportPaymentDetail;
