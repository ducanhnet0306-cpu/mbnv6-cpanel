import Link from 'next/link';
import {
  SubMenuItemWrapper,
  SubMenuListWrapper,
  TopbarItemWrapper,
  TopbarParentWrapper
} from './styles';

export const TopbarItem = ({
  name,
  items,
  selected,
  showIcon,
  icon,
  subItemSelectedId
}) => {
  return (
    <TopbarItemWrapper>
      <TopbarParentWrapper selected={selected}>
        {showIcon ? icon : null}
        {name}
      </TopbarParentWrapper>
      <SubMenuListWrapper className="sub-menu">
        {items.map(item => (
          <SubMenuItemWrapper
            key={item.id}
            selected={subItemSelectedId === item.id}
          >
            <Link href={item.url || ''} passHref>
              {item.name}
            </Link>
          </SubMenuItemWrapper>
        ))}
      </SubMenuListWrapper>
    </TopbarItemWrapper>
  );
};
