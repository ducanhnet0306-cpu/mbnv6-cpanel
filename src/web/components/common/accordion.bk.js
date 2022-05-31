// import { LayoutTextEllipsis } from '../layout/common';
// import styled from 'styled-components';
// import {
//   List,
//   ListItemButton,
//   Tooltip,
//   Typography,
//   styled as muiStyled
// } from '@mui/material';
// import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
// import MuiAccordion from '@mui/material/Accordion';
// import MuiAccordionSummary from '@mui/material/AccordionSummary';
// import MuiAccordionDetails from '@mui/material/AccordionDetails';
// import Link from 'next/link';
// import styles from 'styles/styles.module.scss';

// const GroupIcon = styled.div`
//   margin: 0 20px 0 0;
// `;

// const Accordion = muiStyled(props => (
//   <MuiAccordion disableGutters elevation={0} square {...props} />
// ))(({ theme }) => ({
//   '&:before': {
//     display: 'none'
//   },
//   padding: '0 10px 0 0',
//   '& .MuiAccordionSummary-root': {
//     justifyContent: 'start',
//     padding: 0
//   }
// }));

// const AccordionSummary = muiStyled(props => <MuiAccordionSummary {...props} />)(
//   ({ theme }) => ({
//     '& .MuiAccordionSummary-content': {
//       alignItems: 'center',
//       display: 'flex',
//       margin: 0,
//       padding: 0
//     }
//   })
// );

// const AccordionDetails = muiStyled(MuiAccordionDetails)(({ theme }) => ({
//   display: 'flex',
//   padding: '0 0 0 15px'
// }));

// export const CustomAccordion = props => {
//   const { expanded, group, icon, items, onChange } = props;

//   return (
//     <>
//       <Accordion expanded={expanded} onChange={onChange}>
//         <AccordionSummary expandIcon={<ExpandMoreIcon />}>
//           <ListItemButton>
//             <GroupIcon>{icon}</GroupIcon>
//             <Typography>{group}</Typography>
//           </ListItemButton>
//         </AccordionSummary>

//         <AccordionDetails>
//           <List disablePadding sx={{ width: '100%' }}>
//             {items.map((x, index) => (
//               <Link key={index} href={x.url || ''} passHref>
//                 <ListItemButton className={styles['styled-icon']}>
//                   <Tooltip title={x.name} placement="right-start">
//                     <LayoutTextEllipsis>{x.name}</LayoutTextEllipsis>
//                   </Tooltip>
//                 </ListItemButton>
//               </Link>
//             ))}
//           </List>
//         </AccordionDetails>
//       </Accordion>
//     </>
//   );
// };
