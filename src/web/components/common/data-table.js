import {
  Box,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow
} from '@mui/material';
import { useResizeColumns, useTable } from 'react-table';

import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { Loading } from './loading';
import styles from './data-grid.module.scss';
import { useMemo } from 'react';

export const RenderIsActive = ({ cell }) => {
  const { is_active } = cell.row.values;
  return is_active ? (
    <CheckIcon fontSize='large' color='success' />
  ) : (
    <CloseIcon fontSize='large' color='error' />
  );
};

export const RenderHeader = props => {
  return <label className={styles.header}>{props && props.name}</label>;
};

const DataTable = props => {
  const { columns, items, page, pageCount, onChange, loading, hiddenColumns } =
    props;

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
      data: [...items],
      defaultColumn,
      useResizeColumns,
      initialState: {
        hiddenColumns: [...(hiddenColumns || []), 'id']
      }
    });
  const show = items && items.length > 0;

  return (
    <>
      <Loading loading={loading} />
      <Box className={styles.dataGridWrapper}>
        {show && (
          <Table
            padding='none'
            {...getTableProps()}
            className={styles.dataGrid}
          >
            <TableHead>
              {headerGroups.map(headerGroup => (
                <TableRow {...headerGroup.getHeaderGroupProps()}>
                  {headerGroup.headers.map(column => (
                    <TableCell
                      sx={{ padding: '5px' }}
                      className={styles.header}
                      {...column.getHeaderProps({
                        align: column.headerAlign,
                        width: column.width || 100
                      })}
                    >
                      {column.render('Header')}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableHead>
            <TableBody {...getTableBodyProps()}>
              {rows.map(row => {
                prepareRow(row);
                return (
                  <TableRow {...row.getRowProps()}>
                    {row.cells.map(cell => {
                      return (
                        <TableCell
                          sx={{ padding: '5px' }}
                          className={
                            row.values.index % 2 == 0
                              ? styles.evenRow
                              : styles.oddRow
                          }
                          {...cell.getCellProps({
                            align: cell.column.align,
                            width: cell.column.width || 100
                          })}
                        >
                          {cell.render('Cell')}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </Box>
      {show && (
        <Pagination
          boundaryCount={0}
          className={styles.pagination}
          color='primary'
          count={pageCount}
          onChange={onChange}
          page={page}
          showFirstButton
          showLastButton
          siblingCount={2}
          size='medium'
        />
      )}
    </>
  );
};

export default DataTable;
