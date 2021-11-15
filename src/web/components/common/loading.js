import PropTypes from 'prop-types';
import styled from 'styled-components';
import { Box, LinearProgress } from '@mui/material';
export const LoadingWrapper = styled.div`
  display: flex;
  height: 2px;
  flex-basis: 2px;
`;

export const Loading = props => {
  return (
    <LoadingWrapper>
      {props.loading && (
        <Box>
          <LinearProgress />
        </Box>
      )}
    </LoadingWrapper>
  );
};

Loading.propTypes = {
  loading: PropTypes.bool
};
