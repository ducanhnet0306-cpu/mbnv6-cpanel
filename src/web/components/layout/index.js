import { useEffect } from 'react';
import { useLayoutContext } from './common';
import { LayoutType } from 'resources';
import { HorizontalLayout, VerticalLayout } from './types';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import { useIsMobile } from 'hooks';

export const layoutMainId = 'layout_main_id';

export const Layout = ({ children }) => {
  const layoutContext = useLayoutContext();
  const isMobile = useIsMobile();

  const { menuConfig } = useSelector(state => state.menu);

  useEffect(() => {
    // Lấy path (k bao gồm query, hash).
    const currentPath = location.pathname;
    if (currentPath === '/') {
      layoutContext.setSelectedMenu(null);
    } else if (
      currentPath.length > 1 &&
      currentPath !== layoutContext.selectedMenu?.url &&
      menuConfig
    ) {
      let selectedMenu = null;
      // active menu là menu có url trùng currentPath
      // hoặc slug đầu tiên của currentPath trùng url (case sub-page vd /add, /edit, /review).
      const firstSlug = '/' + currentPath.split('/')[1];
      for (const [key, menu] of Object.entries(menuConfig)) {
        if (menu.url === currentPath || menu.url === firstSlug) {
          selectedMenu = menu;
          break;
        }
      }

      if (selectedMenu) {
        layoutContext.setSelectedMenu(selectedMenu);
      } else {
        layoutContext.setSelectedMenu(null);
      }
    }
  }, [location.pathname, menuConfig]);

  const renderLayout = () => {
    switch (layoutContext.theme) {
      case LayoutType.horizontal: {
        return <HorizontalLayout>{children}</HorizontalLayout>;
      }
      case LayoutType.vertical: {
        return (
          <VerticalLayout defaultOpen={!isMobile}>{children}</VerticalLayout>
        );
      }
      // case LayoutType.minimal: {
      //   return <VerticalLayout defaultOpen={false}>{children}</VerticalLayout>;
      // }
      default: {
        return null;
      }
    }
  };

  return (
    <>
      <Head>
        <title>{layoutContext.selectedMenu?.name}</title>
      </Head>
      {renderLayout()}
    </>
  );
};
