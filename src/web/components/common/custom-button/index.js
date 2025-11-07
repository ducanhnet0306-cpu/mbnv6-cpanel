import { LoadingButton } from '@mui/lab';
import { Button, ThemeProvider } from '@mui/material';
import PropTypes from 'prop-types';
import { getButtonTheme } from './button-theme';

// showOnlyStartIcon = true trường hợp chỉ muốn hiển thị icon.
function CustomButton({
  showOnlyStartIcon,
  sx,
  type,
  theme,
  content,
  onClick,
  disabled,
  width,
  height,
  hidden,
  loading,
  minHeight,
  endIcon,
  form
}) {
  let { theme: buttonTheme, icon: themeIcon } = getButtonTheme(
    theme,
    width,
    height,
    showOnlyStartIcon
  );
  return (
    <ThemeProvider theme={buttonTheme}>
      {loading ? (
        <LoadingButton loading={loading} sx={sx}>
          {content}
        </LoadingButton>
      ) : (
        <>
          {form ? (
            <Button
              sx={sx}
              type={type}
              onClick={onClick}
              disabled={disabled}
              style={hidden ? { display: 'none' } : { minHeight: minHeight }}
              endIcon={endIcon}
              form={form}
            >
              {showOnlyStartIcon && themeIcon !== undefined
                ? themeIcon
                : content}
            </Button>
          ) : (
            <Button
              sx={sx}
              type={type}
              onClick={onClick}
              disabled={disabled}
              style={hidden ? { display: 'none' } : { minHeight: minHeight }}
              endIcon={endIcon}
            >
              {showOnlyStartIcon && themeIcon !== undefined
                ? themeIcon
                : content}
            </Button>
          )}
        </>
      )}
    </ThemeProvider>
  );
}

CustomButton.propTypes = {
  showOnlyStartIcon: PropTypes.bool,
  sx: PropTypes.any,
  theme: PropTypes.string,
  type: PropTypes.string,
  content: PropTypes.any,
  onChange: PropTypes.func,
  disabled: PropTypes.bool,
  startIcon: PropTypes.any,
  width: PropTypes.number,
  height: PropTypes.number,
  minHeight: PropTypes.number,
  hidden: PropTypes.bool,
  loading: PropTypes.bool,
  form: PropTypes.string
};

CustomButton.defaultProps = {
  showOnlyStartIcon: false,
  sx: { width: 'fit-content' },
  theme: 'popular',
  type: 'button',
  content: '',
  onChange: () => void 0,
  disabled: false,
  startIcon: undefined,
  width: 0,
  height: 0,
  minHeight: 34,
  hidden: false,
  loading: false,
  form: ''
};
export default CustomButton;

export { CustomButton };
