import { MenuItem, Menu, Button } from '@mui/material/';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/dist/client/link';
export default function ButtonGroup({ buttonGroup, height, width }) {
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

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = event => {
    if (anchorEl !== event.currentTarget) {
      setAnchorEl(event.currentTarget);
    }
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const router = useRouter();
  return (
    <div>
      <Button
        style={{ height: height, width: width }}
        variant="outlined"
        id="demo-positioned-button"
        aria-controls={open ? 'demo-positioned-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleClick}
        onMouseOver={handleClick}
      >
        ...
      </Button>
      <Menu
        id="demo-positioned-menu"
        aria-labelledby="demo-positioned-button"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{ onMouseLeave: handleClose }}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left'
        }}
      >
        {group}
      </Menu>
    </div>
  );
}

ButtonGroup.defaultProps = {
  buttonGroup: [],
  height: 50,
  width: 50
};
