import { Stack } from '@mui/material';
import {
  BackdropLoading,
  CustomButton,
  DateFilterForm,
  SimpleTable
} from 'components/common';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { depositAction, userCpanelAction } from 'redux/actions';
import {
  DATE_RANGE_TYPES,
  dateOnlyFormat,
  formatDateTime,
  formatOnlyNumber
} from 'utils';

const defaultSx = { width: 250, background: 'white' };
const defaultSize = 'small';

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(new Date(thirtyDaysAgo), dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const defaultValues = {
  key_date: 1,
  start_date: '',
  end_date: ''
};

const DEPOSIT_TYPE = [
  { id: 1, value: 'Từ 20k', code: '20k' },
  { id: 2, value: 'Từ 50k', code: '50k' },
  { id: 3, value: 'Từ 100k', code: '100k' },
  { id: 4, value: 'Từ 200k', code: '200k' },
  { id: 5, value: 'Từ 500k', code: '500k' },
  { id: 6, value: 'Từ 1 triệu', code: '1tr' },
  { id: 7, value: 'Từ 2 triệu', code: '2tr' },
  { id: 8, value: 'Từ 5 triệu', code: '5tr' },
  { id: 9, value: 'Từ 10 triệu', code: '10tr' },
  { id: 10, value: 'Khác', code: 'other' },
  { id: 0, value: 'Grand total', code: 'total' }
];

const DepositLevel = () => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const {
    getDepositLevel: { depositLevel, message },
    loading
  } = useSelector(state => state.deposit);
  const { getRoles } = useSelector(x => x.userCpanel);
  const { result: roleList } = getRoles;

  const { getValues, setValue } = useForm({
    defaultValues: defaultValues,
    mode: 'onBlur'
  });

  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  //------------------------Effects-----------------------------
  useEffect(() => {
    if (rangeDate) {
      setValue('key_date', rangeDate.keyDate);
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  useEffect(() => {
    const params = getValues();
    fetchData(params);
  }, []);

  useEffect(() => {
    dispatch(userCpanelAction.getRoles.request());

    return () => dispatch(userCpanelAction.resetState);
  }, []);

  // Handle error of getRoles action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getRoles;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getRoles.message]);

  //------------------------Functions-----------------------------
  const columns = [
    { id: 'id', label: '', width: 20 },
    { id: 'level', label: 'Mức nạp', width: 30 },
    { id: 'customer', label: 'SL KH nạp', width: 40, align: 'right' },
    {
      id: 'count',
      label: 'Số lần nạp',
      width: 70,
      format: formatOnlyNumber,
      align: 'right'
    },
    {
      id: 'amount',
      label: 'Tổng tiền',
      width: 100,
      format: formatOnlyNumber,
      align: 'right'
    },
    {
      id: 'percentage',
      label: '%',
      width: 70,
      align: 'right',
      render: row => <>{row.percentage}%</>
    }
  ];

  const rows = useMemo(() => {
    if (!depositLevel) return [];

    return DEPOSIT_TYPE.map(item => {
      const total = 0;
      const sx =
        item.id === total
          ? { fontWeight: 'bold', background: 'aqua', fontSize: '14px' }
          : {};
      if (item.id !== total) {
        return {
          id: item.id,
          level: item.value,
          customer: depositLevel[`customer_${item.code}`] || 0,
          count: depositLevel[`count_${item.code}`] || 0,
          amount: depositLevel[`amount_${item.code}`] || 0,
          percentage: depositLevel[`percentage_${item.code}`] || 0
        };
      } else {
        return {
          id: '',
          level: item.value,
          customer: depositLevel.deposit_customer || 0,
          count: depositLevel.deposit_quantity || 0,
          amount: depositLevel.deposit_total || 0,
          percentage: depositLevel.deposit_percentage || 0,
          sx
        };
      }
    });
  }, [depositLevel]);

  const handleFilter = () => {
    const params = getValues();
    fetchData(params);
  };

  const fetchData = params => {
    delete params.key_date;
    dispatch(depositAction.getDepositLevel.request(params));
  };

  const renderFilter = () => (
    <Stack
      spacing={{ xs: 1, sm: 2, md: 2 }}
      alignItems={isMobile && 'center'}
      direction={isMobile ? 'column' : 'row'}
    >
      <DateFilterForm
        size={defaultSize}
        sx={defaultSx}
        width={defaultSx.width}
        spacing={{ xs: 1, sm: 2, md: 2 }}
        direction={isMobile ? 'column' : 'row'}
        value={rangeDate}
        onChange={setRangeDate}
      />

      <CustomButton
        content="Tìm kiếm"
        theme="buttonSearchSm"
        showOnlyStartIcon={isMobile}
        onClick={handleFilter}
      />
    </Stack>
  );

  // Loading initial
  if (getRoles.loading || !roleList) {
    return <BackdropLoading loading={getRoles.loading} />;
  }

  return (
    <>
      <Head>
        <title>Thống kê theo mức nạp</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Thống kê theo mức nạp' }]} />
        }
      >
        {renderFilter()}
        <Box
          fullWidth
          isPadding={false}
          style={{
            marginBottom: -14,
            marginTop: 12,
            overflow: 'visible',
            boxShadow: 'rgba(0, 0, 0, 0.1) 0px 4px 12px'
          }}
        >
          <SimpleTable columns={columns} rows={rows} />
        </Box>
      </Page>
    </>
  );
};

export default DepositLevel;
