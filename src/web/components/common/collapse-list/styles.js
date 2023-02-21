import { List } from '@mui/material';
import styled from 'styled-components';

export const CollapseListWrapper = styled(List)`
  border-radius: 0 0 2px 2px;
  border: 1px solid #d9d9d9;
`;

export const ListSubheaderWrapper = styled('div')`
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  padding: 12px 16px;
  color: rgba(0, 0, 0, 0.85);
  background-color: rgba(203, 203, 203, 0.08);
  line-height: 1.5715;
  cursor: pointer;
  border-bottom: 1px solid #d9d9d9;
`;

export const CollapseTitleWrapper = styled('span')`
  font-weight: bold;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
