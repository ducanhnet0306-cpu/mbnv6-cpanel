import { Button, Stack } from '@mui/material';
import { Fragment, useState } from 'react';

const defaultProps = { buttons: [] };
const MAX_SHOW_BUTTONS = 2;

const ButtonCells = ({ buttons }) => {
  const showMore = buttons.length > MAX_SHOW_BUTTONS;
  const showButtons = buttons.slice(0, MAX_SHOW_BUTTONS);
  const hiddenButtons = buttons.slice(MAX_SHOW_BUTTONS);

  const [open, setOpen] = useState(false);

  return (
    <Stack direction="row" spacing={1}>
      {showButtons.map((button, index) => {
        return <Fragment key={index}>{button}</Fragment>;
      })}
      {showMore && (
        <Button variant="outlined" onClick={() => setOpen(!open)}>
          ...
        </Button>
      )}
      {open && (
        <Stack direction="row" spacing={1}>
          {hiddenButtons.map((button, index) => {
            return <Fragment key={index}>{button}</Fragment>;
          })}
        </Stack>
      )}
    </Stack>
  );
};

ButtonCells.defaultProps = defaultProps;

export { ButtonCells };
