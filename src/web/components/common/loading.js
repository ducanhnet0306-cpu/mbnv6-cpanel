import { Backdrop, Box, CircularProgress, LinearProgress } from '@mui/material';
import PropTypes from 'prop-types';
import styles from './data-grid.module.scss';

export const Loading = props => {
  return (
    <Box className={styles.loading}>{props.loading && <LinearProgress />}</Box>
  );
};

Loading.propTypes = {
  loading: PropTypes.bool
};

export const LoadingBox = ({open}) => {
  return (
    <Backdrop
      sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }}
      open={open}
    >
      <CircularProgress color="inherit" />
    </Backdrop>
  );
};
