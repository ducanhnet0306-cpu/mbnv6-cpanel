import { MenuItem, Menu, Button } from '@mui/material/';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/dist/client/link';

export default function SimpleButtonGroup({
  borderRadius,
  buttonGroup,
  height,
  width,
  minWidth,
  startIcon,
  padding
}) {
  const [group, setGroup] = useState(undefined);

  useEffect(() => {
    var buttonComponents = [];
    buttonGroup.map((button, index) => {
      if (button.isRouter !== undefined && button.isRouter === true) {
        buttonComponents.push(
          renderRouter(index, button.nameButton, button.path)
        );
      }

      if (button.isLink !== undefined && button.isLink === true) {
        buttonComponents.push(
          renderLink(index, button.nameButton, button.path)
        );
      }

      if (button.onClick && typeof button.onClick === 'function') {
        buttonComponents.push(
          renderNormal(index, button.nameButton, button.onClick)
        )
      }
      if (button.isAction !== undefined && button.isAction === true) {
        buttonComponents.push(
          renderAction(index, button.nameButton, button.action)
        );
      }
    });

    setGroup(buttonComponents);
  }, []);

  const renderRouter = (index, name, path) => {
    return (
      <MenuItem
        key={index}
        onClick={() => {
          router.push(path, null, { shallow: true });
        }}
        disableRipple
      >
        {name}
      </MenuItem>
    );
  };

  const renderLink = (index, name, path) => {
    return (
      <MenuItem disableRipple key={index}>
        <Link href={path}>
          <a target="_blank">{name}</a>
        </Link>
      </MenuItem>
    );
  };
  const renderAction = (index, name, action) => {
    return (
      <MenuItem disableRipple key={index} onClick={action}>
        {name}
      </MenuItem>
    );
  };

  const renderNormal = (index, name, onClick) => (
    <MenuItem key={index} onClick={onClick}>
      {name}
    </MenuItem>
  );

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = event => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const router = useRouter();
  return (
    <div>
      <Button
        style={{
          background: '#0671CA',
          '&:hover': {
            background: '#0A5999'
          },
          height: height,
          width: width,
          minWidth: minWidth,
          padding: padding,
          borderRadius: borderRadius
        }}
        variant="outlined"
        aria-controls={open ? 'button-group' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleClick}
      >
        {startIcon !== undefined ? startIcon : <>...</>}
      </Button>
      <Menu
        id="button-group"
        aria-labelledby="demo-positioned-button"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'button-group'
        }}
      >
        {group}
      </Menu>
    </div>
  );
}

SimpleButtonGroup.defaultProps = {
  buttonGroup: [],
  height: 50,
  width: 50,
  minWidth: 20,
  startIcon: undefined,
  padding: undefined,
  borderRadius: 0
};
