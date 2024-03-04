import React from 'react';
import { CssIconButton } from './style';
import PropTypes from 'prop-types';

const propTypes = {
  onClick: PropTypes.func,
  icon: PropTypes.element
};

const V2IconButton = ({ onClick, icon }) => {
  return (
    <CssIconButton onClick={onClick}>
      {icon ? icon : <AddIcon onClick={onClick} />}
    </CssIconButton>
  );
};

V2IconButton.propTypes = propTypes;

export { V2IconButton };
