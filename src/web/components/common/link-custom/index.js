import React from 'react';
import Link from 'next/link';
import { Button, Typography } from '@mui/material';

const color = '#1976d2';

const LinkCustom = ({ name, url, target = '', isSeeAll = false }) => {
  return (
    <>
      {isSeeAll ? (
        <Typography
          sx={{
            textAlign: 'center'
          }}
        >
          <Link href={url} passHref>
            <a target={target}>
              <Button>{name}</Button>
            </a>
          </Link>
        </Typography>
      ) : (
        <Link href={url} passHref>
          <a target={target}>
            <span style={{ color: color }}>{name}</span>
          </a>
        </Link>
      )}
    </>
  );
};

export default LinkCustom;
