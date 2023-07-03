import React from 'react';
import Link from 'next/link';

const color = '#1976d2';

const LinkCustom = ({ name, url, target = '' }) => {
  return (
    <>
      <Link href={url} passHref>
        <a target={target}>
          <span style={{ color: color }}>{name}</span>
        </a>
      </Link>
    </>
  );
};

export default LinkCustom;
