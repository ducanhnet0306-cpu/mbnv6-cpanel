import { BackdropLoading } from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import React from 'react';

const DepositLevel = () => {
  return (
    <>
      <Head>
        <title>Thống kê theo mức nạp</title>
      </Head>

      <BackdropLoading loading={false} />

      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Thống kê theo mức nạp' }]} />
        }
      ></Page>
    </>
  );
};

export default DepositLevel;
