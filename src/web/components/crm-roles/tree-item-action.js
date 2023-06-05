import Popover from '@mui/material/Popover';
import { useState } from 'react';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { IconButton, Menu, MenuItem } from '@mui/material';

export default function TreeItemAction({ actions }) {
  const [anchorEl, setAnchorEl] = useState(null);

  const handleClick = event => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;

  return (
    <div>
      <IconButton onClick={handleClick} size="small">
        <MoreVertIcon color="info" />
      </IconButton>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left'
        }}
      >
        <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
          {actions?.map((action, index) => (
            <MenuItem
              key={index}
              onClick={() => {
                // Khi click menu item thì ẩn menu.
                action.onClick();
                handleClose();
              }}
            >
              {action.name}
            </MenuItem>
          ))}
        </Menu>
      </Popover>
    </div>
  );
}
