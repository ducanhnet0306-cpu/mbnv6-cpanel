// import { useContext } from 'react';
// import { LayoutType } from 'resources';
// import { IconButton, Typography } from '@mui/material';
// import {
//   LayoutPickerWrapper,
//   LayoutPickerContent,
//   LayoutPickerHeader
// } from './styles';
// import CloseIcon from '@mui/icons-material/Close';
// import { LayoutThumbnail } from './layout-thumbnail';
// import { LayoutContext } from '../../context';

// export const LayoutPicker = ({ onClick }) => {
//   const layoutContext = useContext(LayoutContext);

//   return (
//     <LayoutPickerWrapper>
//       <LayoutPickerHeader>
//         <Typography variant="h6">Chọn bố cục</Typography>
//         <IconButton size="small" onClick={onClick}>
//           <CloseIcon />
//         </IconButton>
//       </LayoutPickerHeader>

//       <LayoutPickerContent>
//         <LayoutThumbnail
//           src="/images/horizontal.png"
//           alt="Horizontal Layout"
//           name="Horizontal"
//           onClick={() => layoutContext.changeTheme(LayoutType.horizontal)}
//         />

//         <LayoutThumbnail
//           src="/images/vertical.png"
//           alt="Vertical Layout"
//           name="Vertical"
//           onClick={() => layoutContext.changeTheme(LayoutType.vertical)}
//         />

//         <LayoutThumbnail
//           src="/images/minimal.png"
//           alt="Minimal Layout"
//           name="Minimal"
//           onClick={() => layoutContext.changeTheme(LayoutType.minimal)}
//         />
//       </LayoutPickerContent>
//     </LayoutPickerWrapper>
//   );
// };
