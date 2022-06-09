import { Backdrop, CircularProgress } from '@mui/material';

export const BackdropLoading = ({ loading }) => (
  <Backdrop open={loading} sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}>
    <CircularProgress />
  </Backdrop>
);
