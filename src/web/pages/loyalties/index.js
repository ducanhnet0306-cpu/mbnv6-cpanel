import { Stack } from '@mui/material';
import { CustomButton } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React from 'react';

const BC = [{ label: 'Loyalties' }];
const widthButton = '260px';
const heightButton = '68px';

const Loyalties = () => {
  const router = useRouter();

  const Action = [
    { content: 'Thiết lập', link: '/loyalties/loyalty-settings' },
    { content: 'Lịch sử xét hạng', link: '/loyalties/loyalty-reviews' },
    { content: 'Lịch sử quy đổi điểm', link: '/loyalties/loyalty-redeems' }
  ];

  const toPage = link => {
    router.push(link);
  };

  return (
    <>
      <Head>
        <title>Loyalties</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <Box align="left">
          <Stack direction={'column'} spacing={2}>
            {Action.map((item, index) => {
              return (
                <div key={index}>
                  <CustomButton
                    sx={{ width: widthButton, height: heightButton }}
                    content={item.content}
                    onClick={() => toPage(item.link)}
                  />
                </div>
              );
            })}
          </Stack>
        </Box>
      </Page>
    </>
  );
};

export default Loyalties;
