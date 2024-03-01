import { createTheme } from '@mui/material';
// import AddIcon from '@mui/icons-material/Add';
import { Add, ArrowBack, FilterAlt, Search, Update } from '@mui/icons-material';

const buttonSm = {
  boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)',
  borderRadius: '6px',
  width: '115px',
  height: '34px',
  fontFamily: 'Arial',
  fontStyle: 'normal',
  fontWeight: 400,
  fontSize: '14px',
  lineHeight: '16px',
  background: '#1F7CF7',
  '&:hover': {
    background: '#0671CA'
  },
  color: '#FFFFFF',
  textTransform: 'none'
};

const setupTheme = (style, icon) => {
  if (icon) {
    return {
      components: {
        MuiButton: {
          styleOverrides: {
            root: {
              ...style
            }
          },
          defaultProps: {
            startIcon: icon
          }
        }
      }
    };
  }

  return {
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            ...style
          }
        }
      }
    }
  };
};
const buttonTheme = {
  buttonCreateSm: setupTheme(buttonSm, <Add />),
  buttonSearchSm: setupTheme(buttonSm, <Search />),
  buttonFilterSm: setupTheme(buttonSm, <FilterAlt />),
  popular: setupTheme(buttonSm, undefined),
  popular: setupTheme(buttonSm, undefined),
  buttonBackSm: setupTheme(buttonSm, <ArrowBack />),
  buttonUpdateSm: setupTheme(buttonSm, <Update />)
};

export function getButtonTheme(nameOfTheme, width, height, showOnlyStartIcon) {
  let theme = buttonTheme[nameOfTheme];
  if (theme === undefined) {
    return {
      theme: createTheme({ ...buttonTheme['popular'] }),
      icon: undefined
    };
  }
  return {
    theme: createTheme(
      setupTheme(
        {
          ...theme.components.MuiButton.styleOverrides.root,
          width:
            width > 0
              ? `${width}px`
              : theme.components.MuiButton.styleOverrides.root.width,
          height:
            height > 0
              ? `${height}px`
              : theme.components.MuiButton.styleOverrides.root.height
        },
        !showOnlyStartIcon
          ? theme.components.MuiButton.defaultProps?.startIcon
          : undefined
      )
    ),
    icon: theme.components.MuiButton.defaultProps?.startIcon
  };
}
