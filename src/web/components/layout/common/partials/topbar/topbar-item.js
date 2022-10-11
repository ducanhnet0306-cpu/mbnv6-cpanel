import Link from 'next/link';
import { isMenuDivider } from 'utils';
import {
  SubMenuItemWrapper,
  SubMenuListWrapper,
  TopbarItemDivider,
  TopbarItemWrapper,
  TopbarParentWrapper
} from './styles';

export const TopbarItem = ({
  name,
  items,
  selected,
  showIcon,
  icon,
  subItemSelectedId,
  showIconChild
}) => {
  return (
    <TopbarItemWrapper selected={selected}>
      <TopbarParentWrapper selected={selected} className="top-bar-parent">
        {showIcon ? icon : null}
        {name}
      </TopbarParentWrapper>

      {items.length > 0 && (
        <SubMenuListWrapper className="sub-menu">
          {items.map(item => {
            if (isMenuDivider(item)) {
              return <TopbarItemDivider key={item.id} />;
            }

            return (
              <Link key={item.id} href={item.url || ''} passHref>
                <a>
                  <SubMenuItemWrapper selected={subItemSelectedId === item.id}>
                    {item.name}
                  </SubMenuItemWrapper>
                </a>
              </Link>
            );
          })}
        </SubMenuListWrapper>
      )}
    </TopbarItemWrapper>
  );
};

TopbarItem.defaultProps = {
  items: [],
  name: '',
  onClick: () => void 0
};
