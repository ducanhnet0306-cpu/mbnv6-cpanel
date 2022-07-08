import { useContext, useEffect } from 'react';
import { LayoutContext } from './common';
import { LayoutType } from 'resources';
import { HorizontalLayout, VerticalLayout } from './types';
import { useSelector } from 'react-redux';
import Head from 'next/head';
import { useIsMobile } from 'hooks';

export const Layout = ({ children }) => {
  const layoutContext = useContext(LayoutContext);
  const isMobile = useIsMobile();

  const { menuConfig } = useSelector(state => state.menu);

  useEffect(() => {
    // Lấy route đầu tiên trong path, theo quy tắc hiện tại đó là
    // menu được chọn.
    const currentPath = '/' + location.pathname.split('/')[1];
    if (currentPath === '/' && layoutContext.selectedMenu !== null) {
      layoutContext.setSelectedMenu(null);
    } else if (
      currentPath.length > 1 &&
      currentPath !== layoutContext.selectedMenu?.url &&
      menuConfig
    ) {
      let selectedMenu = null;
      // Hiện tại menu chỉ có 2 cấp. Nếu tăng số cấp lên phải
      // chỉnh lại code đọc menu cha để biết menu nào được chọn.
      for (const [key, menu] of Object.entries(menuConfig)) {
        if (menu.url === currentPath) {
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
