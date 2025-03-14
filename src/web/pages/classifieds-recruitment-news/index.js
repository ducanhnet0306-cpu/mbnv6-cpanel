import Classified, { ClassifiedType } from 'components/classified';
import Head from 'next/head';
import React from 'react';

const classifiedsRecruitmentNews = () => {
  return (
    <>
      <Head>
        <title>Tin chờ duyệt việc làm</title>
      </Head>
      <Classified classifiedType={ClassifiedType.RecruitmentNews} />
    </>
  );
};

export default classifiedsRecruitmentNews;
