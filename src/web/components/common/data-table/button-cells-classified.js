import {
  Button,
  ButtonGroup,
  ClickAwayListener,
  Grow,
  Paper,
  Popper,
  Stack,
  Typography
} from '@mui/material';
import { Fragment, useRef, useState } from 'react';

const defaultProps = { buttons: [] };
const MAX_SHOW_BUTTONS = 2;
const defaultSx = { width: 150 };

const ButtonCellsClassified = ({ buttons }) => {
  const showMore = buttons.length > MAX_SHOW_BUTTONS;
  const showButtons = buttons.slice(0, MAX_SHOW_BUTTONS);
  const hiddenButtons = buttons.slice(MAX_SHOW_BUTTONS);

  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);

  const handleToggle = () => {
    setOpen(prevOpen => !prevOpen);
  };

  const handleClose = event => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }

    setOpen(false);
  };

  return (
    <Stack spacing={1} style={{ margin: '0 20px  100px 0', display: 'flex' }}>
      {showMore && (
        <ButtonGroup
          style={{ margin: '0 0 0 50px', display: 'flex' }}
          ref={anchorRef}
          aria-label="split button"
        >
          <Button
            variant="h6"
            size="small"
            aria-controls={open ? 'split-button-menu' : undefined}
            aria-expanded={open ? 'true' : undefined}
            aria-label="select merge strategy"
            aria-haspopup="menu"
            onClick={handleToggle}
            style={{ height: 10, width: '5px' }}
            sx={{
              transform: 'rotate(90deg)',
              mb: 3,
              mt: 1,
              borderRadius: '50%'
            }}
          >
            ┅
          </Button>
        </ButtonGroup>
      )}

      {showButtons.map((button, index) => {
        return <Fragment key={index}>{button}</Fragment>;
      })}

      {open && (
        <Stack direction="row" spacing={1}>
          <Popper
            open={open}
            anchorEl={anchorRef.current}
            role={undefined}
            transition
          >
            {({ TransitionProps, placement }) => (
              <Grow
                {...TransitionProps}
                style={{
                  transformOrigin:
                    placement === 'bottom' ? 'center top' : 'center bottom'
                }}
              >
                <Paper>
                  <ClickAwayListener onClickAway={handleClose}>
                    <ButtonGroup
                      orientation="vertical"
                      aria-label="vertical contained button group"
                      variant="contained"
                      sx={defaultSx}
                      size="small"
                    >
                      {hiddenButtons.map((button, index) => {
                        return <Fragment key={index}>{button}</Fragment>;
                      })}
                    </ButtonGroup>
                  </ClickAwayListener>
                </Paper>
              </Grow>
            )}
          </Popper>
        </Stack>
      )}
    </Stack>
  );
};

ButtonCellsClassified.defaultProps = defaultProps;

export { ButtonCellsClassified };
