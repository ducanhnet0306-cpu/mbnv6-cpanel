import React from 'react';
import { CssIconButton } from './style';
import PropTypes from 'prop-types';

const propTypes = {
  onClick: PropTypes.func,
  icon: PropTypes.element,
  colorIcon: PropTypes.string,
  size: PropTypes.number,
  padding: PropTypes.string
};

const V2IconButton = ({ onClick, icon, colorIcon, size, padding }) => {
  return (
    <CssIconButton
      onClick={onClick}
      colorIcon={colorIcon}
      size={size}
      padding={padding}
    >
      {icon ? icon : <AddIcon />}
    </CssIconButton>
  );
};

V2IconButton.propTypes = propTypes;

export { V2IconButton };
