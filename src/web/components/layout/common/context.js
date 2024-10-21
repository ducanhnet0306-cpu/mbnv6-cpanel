import { useIsMobile } from 'hooks';
import { createContext, useContext, useEffect, useState } from 'react';
import { LayoutType } from 'resources';
import { layoutMainId } from '..';

const LayoutContext = createContext();

export const useLayoutContext = () => useContext(LayoutContext);

const themeKey = 'currentTheme';

export const LayoutProvider = ({ children }) => {
  const [theme, setTheme] = useState(null);
  const [selectedMenu, setSelectedMenu] = useState(null);

  const isMobile = useIsMobile();

  // Kiểm tra theme hợp lệ mới set, nếu k thì set mặc định Horizontal.
  const loadSavedTheme = () => {
    let savedTheme = localStorage.getItem(themeKey);
    let isSavedThemeValid = false;

    for (let [, value] of Object.entries(LayoutType)) {
      if (value === savedTheme) {
        isSavedThemeValid = true;
        break;
      }
    }

    if (isSavedThemeValid === false) {
      savedTheme = LayoutType.horizontal;
      localStorage.setItem(themeKey, savedTheme);
    }
    setTheme(savedTheme);
  };

  useEffect(() => {
    loadSavedTheme();
  }, []);

  useEffect(() => {
    if (isMobile) {
      changeTheme(LayoutType.vertical);
    }
  }, [isMobile]);

  const changeTheme = theme => {
    localStorage.setItem(themeKey, theme);
    setTheme(theme);
  };

  const onScrollTop = () => {
    const mainElement = document.getElementById(layoutMainId);
    if (mainElement) {
      mainElement.scrollTop = 0;
    }
  };

  const value = {
    changeTheme,
    theme,
    selectedMenu,
    setSelectedMenu,
    onScrollTop
  };

  return (
    <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
  );
};
