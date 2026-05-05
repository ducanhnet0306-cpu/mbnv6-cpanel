import { createTheme } from '@mui/material';
// import AddIcon from '@mui/icons-material/Add';
import {
  Add,
  ArrowBack,
  FilterAlt,
  RestartAlt,
  Search,
  Update
} from '@mui/icons-material';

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
  background: '#0671CA',
  '&:hover': {
    background: '#0A5999'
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

export const buttonThemes = {
  buttonCreateSm: 'buttonCreateSm',
  buttonSearchSm: 'buttonSearchSm',
  buttonFilterSm: 'buttonFilterSm',
  buttonResetSm: 'buttonResetSm',
  popular: 'popular',
  buttonBackSm: 'buttonBackSm',
  buttonUpdateSm: 'buttonUpdateSm'
};

const buttonTheme = {
  [buttonThemes.buttonCreateSm]: setupTheme(buttonSm, <Add />),
  [buttonThemes.buttonSearchSm]: setupTheme(buttonSm, <Search />),
  [buttonThemes.buttonFilterSm]: setupTheme(buttonSm, <FilterAlt />),
  [buttonThemes.buttonResetSm]: setupTheme(buttonSm, <RestartAlt />),
  [buttonThemes.popular]: setupTheme(buttonSm, undefined),
  [buttonThemes.buttonThemes]: setupTheme(buttonSm, <ArrowBack />),
  [buttonThemes.buttonUpdateSm]: setupTheme(buttonSm, <Update />)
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
