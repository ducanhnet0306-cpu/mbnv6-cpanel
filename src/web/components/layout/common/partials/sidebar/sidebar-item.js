import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import Link from 'next/link';
import {
  CustomAccordion,
  CustomAccordionDetails,
  CustomAccordionSummary,
  ExpandIcon,
  MenuDivider,
  MenuItem,
  MenuItemText,
  MenuItemWrapper,
  ParentItem,
  ParentItemText
} from './styles';
import { DIVIDER_NAME, getMuiIcon } from 'utils';

export const SidebarItem = props => {
  const {
    expanded,
    name,
    icon,
    items,
    onChange,
    selected,
    minimal,
    subItemSelectedId
  } = props;

  const Icon = getMuiIcon(icon, 'inherit');

  return (
    <CustomAccordion
      expanded={expanded}
      onChange={onChange}
      selected={selected}
    >
      <CustomAccordionSummary>
        <ParentItem
          selected={selected}
          minimal={minimal}
          className="custom-parent-item"
        >
          {Icon}
          {minimal === false && (
            <>
              <ParentItemText>{name}</ParentItemText>
              <ExpandIcon>
                {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </ExpandIcon>
            </>
          )}
        </ParentItem>
      </CustomAccordionSummary>

      {minimal === false && (
        <CustomAccordionDetails sx={{ padding: 0 }}>
          <MenuItemWrapper>
            {items.map((item, index) => {
              if (item.name === DIVIDER_NAME) {
                return <MenuDivider key={item.id} />;
              }

              const firstItem =
                index === 0 || items[index - 1]?.name === DIVIDER_NAME;
              const lastItem = index === items.length - 1;

              return (
                <Link key={item.id} href={item.url || ''} passHref>
                  <a>
                    <MenuItem
                      selected={subItemSelectedId === item.id}
                      firstItem={firstItem}
                      lastItem={lastItem}
                    >
                      <MenuItemText>{item.name}</MenuItemText>
                    </MenuItem>
                  </a>
                </Link>
              );
            })}
          </MenuItemWrapper>
        </CustomAccordionDetails>
      )}
    </CustomAccordion>
  );
};
