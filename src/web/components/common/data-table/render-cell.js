import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import * as MuiIcon from '@mui/icons-material';

import { formatDateTime, formatNumber } from 'utils';

export const RenderCurrency = ({ cell }) => (
  <>{formatNumber(cell.value, 0, true)}</>
);

export const RenderDate = ({ cell, dateFormat }) => {
  return <>{formatDateTime(cell.value, dateFormat)}</>;
};

export const RenderIsActive = ({ cell }) => {
  const isActive = cell.value;
  return isActive ? (
    <CheckIcon fontSize="large" color="success" />
  ) : (
    <CloseIcon fontSize="large" color="error" />
  );
};

export const RenderMuiIcon = ({ cell }) => {
  const Icon = MuiIcon[cell.value];
  return <Icon />;
};
