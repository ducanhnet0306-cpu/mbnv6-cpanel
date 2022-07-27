import { Stack } from '@mui/material';

const EachRowFilterWrapper = ({ isMobile, children }) => (
  <Stack
    direction={isMobile ? 'column' : 'row'}
    spacing={isMobile ? 1 : 2}
    alignItems={isMobile ? 'center' : 'normal'}
  >
    {children}
  </Stack>
);

const ButtonFilterWrapper = ({ children }) => (
  <Stack direction="row" spacing={2} justifyContent="center">
    {children}
  </Stack>
);

export { ButtonFilterWrapper, EachRowFilterWrapper };
