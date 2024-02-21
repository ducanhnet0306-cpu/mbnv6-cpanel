import { CustomButton, SimpleTable } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React, { useMemo } from 'react';

import { Stack } from '@mui/material';
import { useIsMobile } from 'hooks';
import { CellTypes } from 'utils';

const BC = [
  { label: 'Loyalties', uri: '/loyalties' },
  { label: 'Lịch sử quy đổi điểm' }
];

const LoyaltyRedeems = () => {
  const isMobile = useIsMobile();

  const renderAction = item => {
    return (
      <Stack spacing={1} direction="row" justifyContent="flex-end">
        <CustomButton content="Xóa" />
        <CustomButton content="Sửa" />
      </Stack>
    );
  };

  const columns = [
    { id: 'index', label: 'STT', minWidth: 30 },
    { id: 'account_id', label: 'Số tài khoản', minWidth: 70 },
    { id: 'phone', label: 'Số điện thoại', minWidth: 70 },
    {
      id: 'redeem_type_id',
      label: 'Hình thức đổi điểm',
      align: 'right',
      minWidth: 70
    },
    {
      id: 'refer_id',
      label: 'Id liên quan đổi điểm',
      align: 'right',
      minWidth: 70
    },
    {
      id: 'refer_code',
      label: 'Code liên quan đổi điểm',
      align: 'right',
      minWidth: 70
    },
    {
      id: 'amount',

      label: 'Giá trị được quy đổi',
      align: 'right',
      minWidth: 50
    },
    {
      id: 'points',
      label: 'Số điểm được sử dụng để quy đổi',
      align: 'right',
      minWidth: 100
    },
    {
      id: 'remain_points',
      label: 'Số điểm còn lại sau quy đổi',
      align: 'right',
      minWidth: 100
    }
  ];

  const renderListing = useMemo(() => {
    return (
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable columns={columns} rows={loyalties} />
      </Box>
    );
  }, []);

  return (
    <>
      <Head>
        <title>Lịch sử quy đổi điểm</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <Box fullWidth>
          <CustomButton
            content="Thêm mới"
            theme="buttonCreateSm"
            showOnlyStartIcon={isMobile}
          />
        </Box>
        {renderListing}
      </Page>
    </>
  );
};

export default LoyaltyRedeems;
