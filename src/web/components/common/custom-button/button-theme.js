import { createTheme } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Search } from '@mui/icons-material';
const buttonSm = {
  boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)',
  borderRadius: '6px',
  width: '93px',
  height: '34px',
  fontFamily: 'Arial',
  fontStyle: 'normal',
  fontWeight: 400,
  fontSize: '14px',
  lineHeight: '16px'
};
export const buttonTheme = {
  buttonCreateSm: createTheme({
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            ...buttonSm,
            background: '#FFFFFF',
            border: '1px solid #DADCDF',
            '&:hover': {
              background: '#F9F9F9'
            },
            color: '#454749',
            textTransform: 'none'
          }
        },
        defaultProps: {
          startIcon: <AddIcon />
        }
      }
    }
  }),
  buttonSearchSm: createTheme({
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            ...buttonSm,
            background: '#ECF6FE',
            '&:hover': {
              background: '#B2DAFA'
            },
            color: '#0671CA',
            textTransform: 'none'
          }
        },
        defaultProps: {
          startIcon: <Search />
        }
      }
    }
  }),
  popular: createTheme({
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            ...buttonSm,
            background: '#0671CA',
            '&:hover': {
              background: '#0A5999'
            },
            color: '#FFFFFF',
            textTransform: 'none'
          }
        }
      }
    }
  })
};
