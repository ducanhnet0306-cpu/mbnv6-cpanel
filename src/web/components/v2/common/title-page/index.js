import React from 'react';
import PropTypes from 'prop-types';
import { useIsMobile } from 'hooks';
import { useRouter } from 'next/router';
import { Description, TopLeft } from './style';
import { IconButton } from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';

const propTypes = {
  description: PropTypes.string,
  backPage: PropTypes.bool,
  onBackPage: PropTypes.func
};

const V2TitlePage = props => {
  const { description, backPage, onBackPage } = props;
  const isMobile = useIsMobile();

  const router = useRouter();

  const onBack = () => {
    if (onBackPage) {
      onBackPage();
    } else {
      router.back();
    }
  };
  return (
    <TopLeft>
      {backPage && (
        <IconButton
          sx={{
            backgroundColor: 'transparent',
            width: '24px',
            height: '24px',
            '&:hover': {
              backgroundColor: 'transparent'
            },
            '&:focus': {
              backgroundColor: 'transparent'
            }
          }}
          onClick={onBack}
        >
          <ArrowBackIosNewIcon
            sx={{
              width: '20px',
              height: '20px',
              padding: '2px',
              color: '#000000',
              height: '24px',
              '&:hover': {
                backgroundColor: 'transparent'
              },
              '&:focus': {
                backgroundColor: 'transparent'
              },
              marginBottom: !isMobile ? '' : '10px'
            }}
          />
        </IconButton>
      )}
      {description && (
        <Description sx={{ marginBottom: !isMobile ? '' : '10px' }}>
          {description}
        </Description>
      )}
    </TopLeft>
  );
};

V2TitlePage.prototype = propTypes;

export { V2TitlePage };
