import { Button, createTheme, ThemeProvider } from '@mui/material';
import PropTypes from 'prop-types';
import { getButtonTheme } from './button-theme';

function CustomButton({
  type,
  theme,
  content,
  onClick,
  disabled,
  width,
  height
}) {
  return (
    <ThemeProvider theme={getButtonTheme(theme, width, height)}>
      <Button type={type} onClick={onClick} disabled={disabled}>
        {content}
      </Button>
    </ThemeProvider>
  );
}

CustomButton.propTypes = {
  theme: PropTypes.string,
  type: PropTypes.string,
  content: PropTypes.any,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  startIcon: PropTypes.any,
  width: PropTypes.number,
  height: PropTypes.number
};
CustomButton.defaultProps = {
  theme: 'popular',
  type: 'button',
  content: 'Button Text',
  onChange: () => void 0,
  disabled: false,
  startIcon: undefined,
  width: 0,
  height: 0
};
export default CustomButton;
