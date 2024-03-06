import PropTypes from 'prop-types';
import styled from 'styled-components';

const V2Box = styled.div`
  ${props => props.isPadding && 'padding: 20px;'}
  gap: 10px;
  background: white;
  border-radius: 12px;
  box-shadow: rgb(16 24 40 / 10%) 0px 1px 3px,
    rgb(16 24 40 / 10%) 0px 1px 2px -1px;
  margin-bottom: 10px !important;
  align-self: ${props =>
    props.fullWidth
      ? 'auto'
      : props.align === 'left'
      ? 'start'
      : props.align === 'right'
      ? 'end'
      : 'center'};
`;
V2Box.propTypes = {
  fullWidth: PropTypes.bool,
  isPadding: PropTypes.bool,
  align: PropTypes.oneOf(['left', 'right', 'center'])
};
V2Box.defaultProps = {
  fullWidth: false,
  isPadding: true,
  align: 'center'
};

export { V2Box };
