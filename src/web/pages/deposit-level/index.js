import { Stack, Typography } from '@mui/material';
import { BackdropLoading, SimpleTable } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React, { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { depositAction } from 'redux/actions';
import { CellTypes, formatOnlyNumber, formatPercentage } from 'utils';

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

  const {
    getDepositLevel: { depositLevel, message },
    loading
  } = useSelector(state => state.deposit);

  //------------------------Effects-----------------------------
  useEffect(() => {
    dispatch(depositAction.getDepositLevel.request());
  }, []);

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
      format: formatPercentage,
      align: 'right'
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
          customer: depositLevel[`customer_${item.code}`] || '',
          count: depositLevel[`count_${item.code}`],
          amount: depositLevel[`amount_${item.code}`],
          percentage: depositLevel[`percentage_${item.code}`]
        };
      } else {
        return {
          id: '',
          level: item.value,
          customer: depositLevel.deposit_customer,
          count: depositLevel.deposit_quantity,
          amount: depositLevel.deposit_total,
          percentage: depositLevel.deposit_percentage,
          sx
        };
      }
    });
  }, [depositLevel]);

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
        <SimpleTable columns={columns} rows={rows} />
      </Page>
    </>
  );
};

export default DepositLevel;
