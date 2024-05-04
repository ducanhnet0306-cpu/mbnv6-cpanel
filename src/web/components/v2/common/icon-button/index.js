import React from 'react';
import { CssIconButton } from './style';
import PropTypes from 'prop-types';
import AddIcon from '@mui/icons-material/Add';

const propTypes = {
  onClick: PropTypes.func,
  icon: PropTypes.element,
  colorIcon: PropTypes.string,
  size: PropTypes.string,
  padding: PropTypes.string
};

const V2IconButton = ({ onClick, icon, colorIcon, size, padding }) => {
  return (
    <CssIconButton
      onClick={onClick}
      iconcolor={colorIcon}
      size={size}
      padding={padding}
    >
      {icon ? icon : <AddIcon />}
    </CssIconButton>
  );
};

V2IconButton.propTypes = propTypes;

export { V2IconButton };
