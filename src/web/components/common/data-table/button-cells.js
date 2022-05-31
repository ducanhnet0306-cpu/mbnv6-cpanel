import { Button, List, ListItemButton, Stack, Typography } from '@mui/material';
import { purple } from '@mui/material/colors';
import { Fragment, useState } from 'react';

const defaultProps = { buttons: [] };
const MAX_SHOW_BUTTONS = 2;
const defaultWidth = { height: 10 };
const defaultSx = { width: 50 };

const ButtonCells = ({ buttons }) => {
  const showMore = buttons.length > MAX_SHOW_BUTTONS;
  const showButtons = buttons.slice(0, MAX_SHOW_BUTTONS);
  const hiddenButtons = buttons.slice(MAX_SHOW_BUTTONS);

  const [open, setOpen] = useState(false);

  return (
    <Stack>
      <List>
        {showButtons.map((button, index) => {
          return <ListItemButton key={index}>{button}</ListItemButton>;
        })}
      </List>
      {showMore && (
        <Typography style={{ margin: '0 0 0 20px', display: 'flex' }}>
          <Button
            variant="outlined"
            style={defaultWidth}
            sx={defaultSx}
            onClick={() => setOpen(!open)}
          >
            ...
          </Button>
        </Typography>
      )}
      {open && (
        <Stack direction="row" spacing={1}>
          <List>
            {hiddenButtons.map((button, index) => {
              return <ListItemButton key={index}>{button}</ListItemButton>;
            })}
          </List>
        </Stack>
      )}
    </Stack>
  );
};

ButtonCells.defaultProps = defaultProps;

export { ButtonCells };
