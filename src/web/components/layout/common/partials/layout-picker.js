import { useContext } from 'react';
import { LayoutType } from 'resources';
import { IconButton, Typography } from '@mui/material';
import {
  LayoutContext,
  LayoutIcon,
  LayoutImage,
  LayoutName,
  LayoutPicker,
  LayoutPickerContent,
  LayoutPickerHeader,
  LayoutTypeFrame
} from '..';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';

export const Picker = ({ onClick }) => {
  const layoutContext = useContext(LayoutContext);

  const LayoutComponent = ({ src, alt, name, onClick }) => {
    return (
      <LayoutTypeFrame onClick={onClick}>
        <LayoutImage src={src} alt={alt} />
        {name === layoutContext.theme && (
          <LayoutIcon as={CheckCircleIcon} color="success" />
        )}
        <LayoutName>{name}</LayoutName>
      </LayoutTypeFrame>
    );
  };

  return (
    <LayoutPicker>
      <LayoutPickerHeader>
        <Typography variant="h6">Theme Settings</Typography>
        <IconButton size="small" onClick={onClick}>
          <CloseIcon />
        </IconButton>
      </LayoutPickerHeader>

      <LayoutPickerContent>
        <LayoutComponent
          src="/images/horizontal.png"
          alt="Horizontal Layout"
          name="Horizontal"
          onClick={() => layoutContext.changeTheme(LayoutType.horizontal)}
        />
        <LayoutComponent
          src="/images/vertical.png"
          alt="Vertical Layout"
          name="Vertical"
          onClick={() => layoutContext.changeTheme(LayoutType.vertical)}
        />
        <LayoutComponent
          src="/images/minimal.png"
          alt="Minimal Layout"
          name="Minimal"
          onClick={() => layoutContext.changeTheme(LayoutType.minimal)}
        />
      </LayoutPickerContent>
    </LayoutPicker>
  );
};
