import CheckIcon from '@mui/icons-material/Check';
import { formatDateTime, formatNumber, getMuiIcon } from 'utils';
import * as React from 'react';
import { styled } from '@mui/material/styles';
import Checkbox from '@mui/material/Checkbox';

export const RenderCurrency = ({ cell }) => (
  <>{formatNumber(cell.value, 0, true)}</>
);

export const RenderDate = ({ cell, dateFormat }) => {
  return <>{formatDateTime(cell.value, dateFormat)}</>;
};

const BpIcon = styled('span')(({ theme }) => ({
  borderRadius: 3,
  width: 16,
  height: 16,
  'input:disabled ~ &': {
    boxShadow: 'none',
    background:
      theme.palette.mode === 'dark'
        ? 'rgba(57,75,89,.5)'
        : 'rgba(206,217,224,.5)'
  }
}));

// Inspired by blueprintjs
function BpCheckbox(props) {
  return (
    <Checkbox
      sx={{
        '&:hover': { bgcolor: 'transparent' }
      }}
      disableRipple
      color="default"
      icon={<BpIcon />}
      {...props}
    />
  );
}

export const RenderIsActive = ({ cell }) => {
  const isActive = cell.value;
  return isActive ? (
    <CheckIcon fontSize="large" color="success" />
  ) : (
    <BpCheckbox disabled />
  );
};

export const RenderMuiIcon = ({ cell }) => getMuiIcon(cell.value);
