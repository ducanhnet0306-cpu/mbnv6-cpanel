import { List, ListItem } from '@mui/material';
import styled from 'styled-components';

export const TopbarItemWrapper = styled('div')`
  display: inline-block;
  position: relative;
  &:hover {
    .sub-menu {
      display: block;
    }
    .top-bar-parent {
      background-color: ${props => (props.selected ? '#ECF6FE' : '#F4F3F6')};
    }
  }
`;

export const TopbarParentWrapper = styled('div')`
  display: flex;
  direction: column;
  gap: 5.67px;
  height: 100%;
  width: fit-content;
  padding: 8px;
  border-radius: 6px;
  background-color: ${props => (props.selected ? '#ECF6FE' : 'inherit')};
  color: ${props => (props.selected ? '#0671CA' : '#717375')};
  &:hover {
    background-color: ${props => (props.selected ? '#ECF6FE' : '#F4F3F6')};
  }
`;

export const SubMenuListWrapper = styled(List)`
  display: none;
  position: absolute;
  z-index: 10;
  width: 224px;
  border-radius: 6px;
  background-color: #ffffff;
  box-shadow: 0px 10px 15px -3px rgba(0, 0, 0, 0.1),
    0px 4px 6px -2px rgba(0, 0, 0, 0.05), 0px 0px 0px 1px rgba(0, 0, 0, 0.05);
`;

export const RightSubmenuListWrapper = styled(SubMenuListWrapper)`
  right: 0;
`;

export const SubMenuItemWrapper = styled(ListItem)`
  cursor: pointer;
  gap: 13.87px;
  color: ${props => (props.selected ? '#0671CA' : '#454749')};
  background-color: ${props => (props.selected ? '#ECF6FE' : 'inherit')};
  &:hover {
    background-color: ${props => (props.selected ? '#ECF6FE' : '#F4F3F6')};
  }
`;

export const LayoutTopbar = styled.div`
  margin-left: 40px;
  display: flex;
  gap: 24px;
  align-items: center;
  width: 100%;
  height: 36px;
`;

export const SettingWrapper = styled(TopbarParentWrapper)`
  width: 36px;
  height: 36px;
  border-radius: 18px;
  background-color: #f4f3f6;
  color: #0671ca;
`;

export const RightTopbarWrapper = styled.div`
  margin-left: auto;
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-right: 16px;
  gap: 4px;
`;

export const PhoneWrapper = styled('div')`
  color: #0671ca;
  font-weight: 400;
`;

export const TopbarItemDivider = styled('div')`
  height: 3px;
  background-color: #ecedef;
  align-self: stretch;
  flex-grow: 0;
  margin-top: 7px;
  margin-bottom: 7px;
`;
