import styled from 'styled-components';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  styled as muiStyled
} from '@mui/material';

export const LayoutSideBar = styled.div`
  display: flex;
  flex-direction: column;
  /* max-width: ${props => (props.minimal ? '80px' : '256px')}; */
  max-width: 256px;
  padding: 20px 8px;
  box-shadow: 0px 10px 15px -3px rgba(0, 0, 0, 0.1),
    0px 4px 6px -2px rgba(0, 0, 0, 0.05);
  height: 100%;
  overflow: clip scroll;
  &::-webkit-scrollbar {
    width: 5px;
  }
`;

// export const LayoutSideBarHeader = styled.div`
//   display: flex;
//   flex-direction: column;
//   flex-shrink: 0;
//   justify-content: space-around;
//   align-items: center;
//   min-height: 15%;
//   padding: 5px;
// `;

export const MenuItem = styled('li')`
  cursor: pointer;
  padding-left: 10.5px;
  margin-top: ${props => (props.firstItem ? '8px' : '24px')};
  margin-bottom: ${props => (props.lastItem ? '24px' : '')};
  color: ${props => (props.selected ? '#212325' : '#717375')};
  &::marker {
    list-style-type: circle;
    color: ${props => (props.selected ? '#FF641E' : '#ECEDEF')};
    font-size: 20px;
  }
  &:hover {
    color: #212325;
  }
`;

export const MenuItemText = styled('span')`
  margin-left: 1.5px;
`;

export const ParentItem = styled('div')`
  display: flex;
  padding: ${props => (props.minimal ? '10.25px 22.25px' : '8px 4px')};
  height: 40px;
  width: 100%;
  border-radius: 6px;
  align-items: center;
  color: ${props => (props.selected ? '#0671CA' : '#717375')};
  background-color: ${props => (props.selected ? '#ECF6FE' : 'inherit')};
  &:hover {
    color: #212325;
  }
`;

export const ParentItemText = styled('span')`
  padding-left: 14.25px;
`;

export const ExpandIcon = styled('div')`
  margin-left: auto;
  display: flex;
`;

export const MenuItemWrapper = styled('ul')`
  list-style-position: inside;
  width: 100%;
`;

export const MenuDivider = styled('div')`
  height: 3px;
  background-color: #ecedef;
  align-self: stretch;
  flex-grow: 0;
  margin-top: 14px;
  margin-bottom: 14px;
`;

// Custom accordion (mui).
const MuiAccordion = muiStyled(props => (
  <Accordion disableGutters elevation={0} {...props} />
))(({ theme }) => ({
  '&:before': {
    display: 'none'
  },
  '& .MuiAccordionSummary-root': {
    justifyContent: 'start',
    padding: 0
  }
}));

export const CustomAccordion = styled(MuiAccordion)`
  &:hover .custom-parent-item {
    color: ${props => (props.selected ? '#0671CA' : '#212325')};
  }
`;

export const CustomAccordionSummary = muiStyled(props => (
  <AccordionSummary {...props} />
))(({ theme }) => ({
  '& .MuiAccordionSummary-content': {
    alignItems: 'center',
    display: 'flex',
    margin: 0,
    padding: 0
  }
}));

export const CustomAccordionDetails = muiStyled(AccordionDetails)(
  ({ theme }) => ({
    display: 'flex',
    padding: '0 0 0 15px'
  })
);
// End of custom accordion (mui).
