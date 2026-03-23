import { MenuItem, Menu, Button } from '@mui/material/';
import { useRouter } from 'next/router';
import { useState } from 'react';
import Link from 'next/dist/client/link';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

export default function SimpleButtonGroup({
  borderRadius,
  buttonGroup,
  height,
  width,
  minWidth,
  padding,
  menuWidth
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [openSubmenuIndex, setOpenSubmenuIndex] = useState(null);

  const open = Boolean(anchorEl);

  const router = useRouter();

  const handleClick = event => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setOpenSubmenuIndex(null);
  };

  const toggleSubmenu = index => {
    setOpenSubmenuIndex(prev => (prev === index ? null : index));
  };

  const renderRouter = (index, name, path) => {
    return (
      <MenuItem
        key={index}
        onClick={() => {
          router.push(path, null, { shallow: true });
          handleClose();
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
          <a target="_blank" onClick={handleClose}>
            {name}
          </a>
        </Link>
      </MenuItem>
    );
  };

  const renderNormal = (index, name, onClick) => (
    <MenuItem
      key={index}
      onClick={() => {
        onClick();
        handleClose();
      }}
    >
      {name}
    </MenuItem>
  );

  const renderSubmenu = (index, name, items) => (
    <>
      <MenuItem key={index} onClick={() => toggleSubmenu(index)} disableRipple>
        <span
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            width: '100%'
          }}
        >
          {name}
          <ExpandMoreIcon
            fontSize="large"
            style={{
              transform:
                openSubmenuIndex === index ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 150ms ease-in-out'
            }}
          />
        </span>
      </MenuItem>
      {openSubmenuIndex === index &&
        items.map((subItem, subIndex) => (
          <div
            key={`subitems-${index}-${subIndex} `}
            style={{ backgroundColor: '#F1F2F3' }}
          >
            {renderSubItem(
              { ...subItem, indent: true },
              `${index}-${subIndex}`
            )}
          </div>
        ))}
    </>
  );

  const renderMenuItem = (button, index) => {
    if (button.subItems && Array.isArray(button.subItems)) {
      return renderSubmenu(index, button.nameButton, button.subItems);
    }

    if (button.isRouter) {
      return renderRouter(index, button.nameButton, button.path);
    }

    if (button.isLink) {
      return renderLink(index, button.nameButton, button.path);
    }

    if (button.onClick && typeof button.onClick === 'function') {
      return renderNormal(index, button.nameButton, button.onClick);
    }

    return null;
  };

  const renderSubItem = (subItem, index) => {
    const indentStyle = subItem.indent ? { paddingLeft: 24 } : {};

    if (subItem.isRouter) {
      return (
        <MenuItem
          key={`sub-${index}`}
          onClick={() => {
            router.push(subItem.path, null, { shallow: true });
            handleClose();
          }}
          disableRipple
          style={indentStyle}
        >
          {subItem.nameButton}
        </MenuItem>
      );
    }

    if (subItem.isLink) {
      return (
        <MenuItem key={`sub-${index}`} disableRipple style={indentStyle}>
          <Link href={subItem.path}>
            <a target="_blank" onClick={handleClose}>
              {subItem.nameButton}
            </a>
          </Link>
        </MenuItem>
      );
    }

    if (subItem.onClick && typeof subItem.onClick === 'function') {
      return (
        <MenuItem
          key={`sub-${index}`}
          onClick={() => {
            subItem.onClick();
            handleClose();
          }}
          disableRipple
          style={indentStyle}
        >
          {subItem.nameButton}
        </MenuItem>
      );
    }

    return (
      <MenuItem
        key={`sub-${index}`}
        onClick={handleClose}
        disableRipple
        style={indentStyle}
      >
        {subItem.nameButton}
      </MenuItem>
    );
  };

  return (
    <div>
      <Button
        style={{
          background: '#47B5FF',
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
        {open ? (
          <ExpandLessIcon sx={{ color: 'white' }} fontSize="large" />
        ) : (
          <ExpandMoreIcon sx={{ color: 'white' }} fontSize="large" />
        )}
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
        PaperProps={{
          style: {
            ...(menuWidth ? { width: menuWidth } : {})
          }
        }}
      >
        {buttonGroup.map((button, index) => renderMenuItem(button, index))}
      </Menu>
    </div>
  );
}

SimpleButtonGroup.defaultProps = {
  buttonGroup: [],
  height: 35,
  width: 35,
  minWidth: 20,
  padding: 1,
  borderRadius: '50%'
};

export { SimpleButtonGroup };
