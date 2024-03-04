import Head from 'next/head';
import React from 'react';
import PropTypes from 'prop-types';

const propTypes = {
  title: PropTypes.string,
  children: PropTypes.element
};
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
V2Page.propTypes = propTypes;

export { V2Page };
