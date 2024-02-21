import { Stack } from '@mui/material';
import { CustomButton } from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React from 'react';

const BC = [{ label: 'Loyalties' }];

const Loyalties = () => {
  const router = useRouter();
  const isMobile = useIsMobile();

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
        <Box fullWidth>
          <Stack
            direction={!isMobile ? 'row' : 'column'}
            alignItems={!isMobile ? 'center' : 'flex-start'}
            justifyContent={'flex-start'}
            spacing={!isMobile ? 2 : 1}
          >
            {Action.map((item, index) => {
              return (
                <div key={index}>
                  <CustomButton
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
