import Head from 'next/head';
import React from 'react';
import PropTypes from 'prop-types';

import { useIsMobile } from 'hooks';

import { useRouter } from 'next/router';

const propTypes = {
  title: PropTypes.string,
  children: PropTypes.element
};

const V2Page = ({ title, children }) => {
  const isMobile = useIsMobile();

  const router = useRouter();

  const onBack = () => {
    router.back();
  };
  return (
    <>
      <Head>
        <title>{title ? title : ''}</title>
      </Head>

      {children}
    </>
  );
};

V2Page.prototypes = propTypes;

export { V2Page };
