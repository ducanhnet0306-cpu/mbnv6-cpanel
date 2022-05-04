import { TableBody, TableHead, TableRow } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { Loading } from '../loading';
import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { useTable } from 'react-table';
import { formatDateTime, formatNumber } from 'utils';
import { Paginator } from './paginator';
import {
  BodyCellWrapper,
  BoxWrapper,
  HeaderCellWrapper,
  TableRowWrapper,
  TableWrapper
} from './styles';

export const RenderCurrency = ({ cell }) => (
  <>{formatNumber(cell.value, 0, true)}</>
);

export const RenderDate = ({ cell, dateFormat }) => {
  return <>{formatDateTime(cell.value, dateFormat)}</>;
};

export const RenderIsActive = ({ cell }) => {
  const isActive = cell.value;
  return isActive ? (
    <CheckIcon fontSize="large" color="success" />
  ) : (
    <CloseIcon fontSize="large" color="error" />
  );
};

const DataTable = props => {
  const { columns, items, loading, hiddenColumns, stickyHeader } = props;

  //TODO: Resizable columns
  const defaultColumn = useMemo(
    () => ({
      minWidth: 50, // minWidth is only used as a limit for resizing
      width: 100, // width is used for both the flex-basis and flex-grow
      maxWidth: 400 // maxWidth is only used as a limit for resizing
    }),
    []
  );

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    useTable({
      columns,
      data: items,
      defaultColumn,
      initialState: {
        hiddenColumns: [...(hiddenColumns || []), 'id']
      }
    });
  const show = items && items.length > 0;

  return (
    <>
      <Loading loading={loading} />
      <BoxWrapper>
        {show && (
          <TableWrapper {...getTableProps()} stickyHeader={stickyHeader}>
            <TableHead>
              {headerGroups.map(headerGroup => (
                <TableRow {...headerGroup.getHeaderGroupProps()}>
                  {headerGroup.headers.map(column => (
                    <HeaderCellWrapper
                      {...column.getHeaderProps({
                        align: column.headerAlign,
                        width: column.width || 100
                      })}
                    >
                      {column.render('Header')}
                    </HeaderCellWrapper>
                  ))}
                </TableRow>
              ))}
            </TableHead>
            <TableBody {...getTableBodyProps()}>
              {rows.map(row => {
                prepareRow(row);
                return (
                  <TableRowWrapper {...row.getRowProps()}>
                    {row.cells.map(cell => (
                      <BodyCellWrapper
                        {...cell.getCellProps({
                          align: cell.column.align,
                          width: cell.column.width || 100
                        })}
                      >
                        {cell.render('Cell')}
                      </BodyCellWrapper>
                    ))}
                  </TableRowWrapper>
                );
              })}
            </TableBody>
          </TableWrapper>
        )}
      </BoxWrapper>
      {show && <Paginator {...props} />}
    </>
  );
};

export { DataTable };

DataTable.propTypes = {
  loading: PropTypes.bool,
  stickyHeader: PropTypes.bool,
  /**
   * Mode của Pagination, nhận 1 trong 2 giá trị 'normal' hoặc 'unlimited'.
   */
  mode: PropTypes.oneOf(['normal', 'unlimited', 'none']),
  columns: PropTypes.array.isRequired,
  items: PropTypes.array,
  limit: PropTypes.number,
  /**
   * Trang hiện tại.
   * Mode 'normal': trang bắt đầu từ 1. Mode 'unlimited': trang bắt đầu từ 0.
   */
  page: PropTypes.number,
  /**
   * Tổng số trang (mode 'normal').
   */
  pageCount: PropTypes.number,
  onChange: PropTypes.func
};

DataTable.defaultProps = {
  loading: false,
  limit: 20,
  mode: 'normal',
  onChange: () => void 0
};
