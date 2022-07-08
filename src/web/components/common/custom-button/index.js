import { Button, ThemeProvider } from '@mui/material';
import PropTypes from 'prop-types';
import { getButtonTheme } from './button-theme';

function CustomButton({
  type,
  theme,
  content,
  onClick,
  disabled,
  width,
  height,
  hidden
}) {
  return (
    <ThemeProvider theme={getButtonTheme(theme, width, height)}>
      <Button
        type={type}
        onClick={onClick}
        disabled={disabled}
        style={hidden ? { display: 'none' } : undefined}
      >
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
  height: PropTypes.number,
  hidden: PropTypes.bool
};
CustomButton.defaultProps = {
  theme: 'popular',
  type: 'button',
  content: 'Button Text',
  onChange: () => void 0,
  disabled: false,
  startIcon: undefined,
  width: 0,
  height: 0,
  hidden: false
};
export default CustomButton;
