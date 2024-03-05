import { Backdrop, CircularProgress } from '@mui/material';

const V2BackdropLoading = ({ loading }) => (
  <Backdrop open={loading} sx={{ zIndex: theme => theme.zIndex.drawer + 1 }}>
    <CircularProgress />
  </Backdrop>
);

export { V2BackdropLoading };
