import { Collapse, ListItem, Stack, Tooltip } from '@mui/material';
import { useState } from 'react';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  CollapseListWrapper,
  CollapseTitleWrapper,
  ListSubheaderWrapper
} from './styles';
import PropTypes from 'prop-types';

const propTypes = {
  /** Title. */
  title: PropTypes.string.isRequired,
  /** Độ rộng tối đa. */
  maxWidth: PropTypes.string
};

export const CollapseListItem = ({ children }) => {
  return <ListItem>{children}</ListItem>;
};

const CollapseList = ({
  open: propOpen,
  maxWidth,
  title,
  children,
  extras
}) => {
  const [open, setOpen] = useState(propOpen || true);

  const toggleCollapse = () => setOpen(!open);

  return (
    <CollapseListWrapper
      sx={{ maxWidth: maxWidth || 'none' }}
      disablePadding
      component="nav"
      subheader={
        <ListSubheaderWrapper>
          <Stack
            spacing={1}
            direction="row"
            onClick={toggleCollapse}
            style={{ flex: 1, maxWidth: '95%' }}
          >
            {open ? <ExpandMore /> : <ChevronRightIcon />}
            <Tooltip title={title}>
              <CollapseTitleWrapper>{title}</CollapseTitleWrapper>
            </Tooltip>
          </Stack>
          <div style={{ marginLeft: 'auto' }}>{extras}</div>
        </ListSubheaderWrapper>
      }
    >
      <Collapse in={open} timeout="auto">
        {children}
      </Collapse>
    </CollapseListWrapper>
  );
};

CollapseList.propTypes = propTypes;

export { CollapseList };
