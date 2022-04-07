import { Box, Pagination, Table, TableCell, TableRow } from '@mui/material';
import styled from 'styled-components';

export const BoxWrapper = styled(Box)`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  width: 100%;
`;

export const TableWrapper = styled(Table)`
  flex-shrink: 0;
  box-shadow: rgba(0, 0, 0, 0.1) 0px 4px 6px -1px;
`;

export const HeaderCellWrapper = styled(TableCell)`
  &&& {
    background: #5f74a0;
    color: #ffffff;
    font-weight: 700;
    padding: 5px;
  }
`;

export const TableRowWrapper = styled(TableRow)`
  &:nth-child(odd) {
    background: #f6f6f6 !important;
  }
  ,
  &:nth-child(even) {
    background: #e9e9e9 !important;
  }
`;

export const BodyCellWrapper = styled(TableCell)`
  padding: 5px;
`;

export const PaginationWrapper = styled(Pagination)`
  display: flex;
  flex-basis: 32px;
  justify-content: center;
  margin: 10px auto;
`;
