import { Collapse, ListItem } from '@mui/material';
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

const CollapseList = props => {
  const { maxWidth, title, children } = props;

  const [open, setOpen] = useState(props.open || true);

  const toggleCollapse = () => setOpen(!open);

  return (
    <CollapseListWrapper
      sx={{ maxWidth: maxWidth || 'none' }}
      disablePadding
      component="nav"
      subheader={
        <ListSubheaderWrapper onClick={toggleCollapse}>
          {open ? <ExpandMore /> : <ChevronRightIcon />}
          <CollapseTitleWrapper>{title}</CollapseTitleWrapper>
        </ListSubheaderWrapper>
      }
    >
      <Collapse in={open} timeout="auto" unmountOnExit>
        {children}
      </Collapse>
    </CollapseListWrapper>
  );
};

CollapseList.propTypes = propTypes;

export { CollapseList };
