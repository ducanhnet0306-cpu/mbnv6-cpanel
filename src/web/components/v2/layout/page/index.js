import Head from 'next/head';
import React from 'react';

const V2Page = ({ title, children }) => {
  return (
    <>
      <Head>
        <title>{title ? title : ''}</title>
      </Head>
      {children}
    </>
  );
};

export { V2Page };
