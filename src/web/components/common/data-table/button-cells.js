import {
  Button,
  ButtonGroup,
  ClickAwayListener,
  Grow,
  Paper,
  Popper,
  Stack
} from '@mui/material';
import { Fragment, useRef, useState } from 'react';

const defaultProps = {
  buttons: [],
  variant: 'contained',
  color: 'primary',
  justifyContent: 'center',
  style: undefined,
  startIcon: undefined
};
const MAX_SHOW_BUTTONS = 2;
const defaultSx = { width: 150 };

const ButtonCells = ({
  buttons,
  variant,
  color,
  justifyContent,
  style,
  startIcon
}) => {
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
    <Stack
      direction="row"
      spacing={1}
      justifyContent={justifyContent}
      alignItems="center"
    >
      {showButtons.map((button, index) => {
        return <Fragment key={index}>{button}</Fragment>;
      })}
      {showMore && (
        <ButtonGroup
          style={{ display: 'flex' }}
          color={color}
          variant={variant}
          ref={anchorRef}
          aria-label="split button"
        >
          <Button
            size="small"
            style={style !== undefined ? style : undefined}
            aria-controls={open ? 'split-button-menu' : undefined}
            aria-expanded={open ? 'true' : undefined}
            aria-label="select merge strategy"
            aria-haspopup="menu"
            variant={variant}
            onClick={handleToggle}
          >
            {startIcon !== undefined ? startIcon : <>...</>}
          </Button>
        </ButtonGroup>
      )}
      {open && (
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
                    variant="outlined"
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
      )}
    </Stack>
  );
};

ButtonCells.defaultProps = defaultProps;

export { ButtonCells };
