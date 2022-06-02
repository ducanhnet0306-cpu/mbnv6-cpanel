import { createContext, useEffect, useState } from 'react';
import { LayoutType } from 'resources';

export const LayoutContext = createContext();

const themeKey = 'currentTheme';

export const LayoutProvider = ({ children }) => {
  const [theme, setTheme] = useState(null);
  const [selectedMenu, setSelectedMenu] = useState(null);

  const [browserWidth, setBrowserWidth] = useState(0);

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
    if (browserWidth === 0) {
      const windowWidth = window.innerWidth;

      if (windowWidth <= 1024) setTheme(LayoutType.minimal);
      setBrowserWidth(windowWidth);
    }
  }, [browserWidth]);

  const changeTheme = temp => {
    localStorage.setItem(themeKey, temp);
    setTheme(temp);
  };

  const value = {
    browserWidth,
    changeTheme,
    theme,
    selectedMenu,
    setSelectedMenu
  };

  return (
    <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
  );
};
