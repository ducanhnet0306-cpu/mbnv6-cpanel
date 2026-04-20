import { CheckBoxOutlineBlank } from '@mui/icons-material';
import CheckIcon from '@mui/icons-material/Check';
import { Stack, TablePagination, Typography } from '@mui/material';
import Pagination from '@mui/material/Pagination';
import { styled } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';
import { useMemo } from 'react';
import {
  CellTypes,
  dateOnlyFormat,
  defaultDateFormat,
  formatDateTime,
  formatOnlyNumber
} from 'utils';
const {
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TableBody,
  TableCell
} = require('@mui/material');

const StyledTableCell = styled(TableCell)(({}) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: 'white',
    textTransform: 'none',
    fontWeight: 700,
    fontSize: 12,
    color: '#717375'
  }
}));

const StyledTableRow = styled(TableRow)(({}) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: '#F4F3F6'
  },
  '&:last-child': {
    fontWeight: 'bold'
  }
}));

function RenderGroup(groups, size) {
  const newGroups = [];
  let id = 0;
  groups.forEach(x => {
    const colSpan = x.start - id - 1;
    if (colSpan > 0) {
      newGroups.push({
        id: '_entry_' + id,
        start: id + 1,
        end: x.start - 1
      });
    }
    newGroups.push(x);
    id = x.end;
  });
  if (id < size) {
    newGroups.push({
      id: '_entry_' + id,
      start: id + 1,
      end: size
    });
  }
  return newGroups.map(column => (
    <StyledTableCell
      key={column.id}
      align={column.align}
      colSpan={column.end - column.start + 1}
    >
      <div style={{ fontWeight: 700, color: column.color }}>{column.label}</div>
    </StyledTableCell>
  ));
}

function RenderColumn(columns, top) {
  return columns.map(column => (
    <StyledTableCell
      key={column.id}
      align={column.align}
      style={{
        minWidth: column.minWidth,
        width: column.width,
        top
      }}
    >
      <div style={{ fontWeight: 700, color: column.color }}>{column.label}</div>
    </StyledTableCell>
  ));
}

function renderCheckBox(value) {
  if (value) {
    return <CheckIcon key="_" fontSize="medium" color="success" />;
  }
  return <CheckBoxOutlineBlank key="_" fontSize="small" color="disabled" />;
}

function renderImage(value) {
  return <img key="_" src={value} />;
}

function RenderRow(columns, rows, indexKey) {
  const totalRow = { id: '_total' };
  let hasTotalRow = false;
  columns.forEach(x => {
    if (x.hasTotal) {
      totalRow[x.id] = 0;
      hasTotalRow = true;
    } else {
      totalRow[x.id] = '';
    }
    if (x.labelTotal) {
      totalRow[x.id] = x.labelTotal;
    }
  });

  const renderRow = rows.map((row, index) => {
    return (
      <StyledTableRow
        key={row?.id !== undefined && indexKey === false ? row.id : index}
      >
        {columns.map(column => {
          let value = row[column.id];
          if (column.hasTotal && index < rows.length) {
            totalRow[column.id] += value;
          }
          let align = column.align;

          if (index < rows.length || column.hasTotal) {
            if (column.render) {
              value = column.render(row, index);
            } else {
              const type = column.type;

              if (column.format) {
                value = column.format(value);
              }

              switch (type) {
                case CellTypes.Index:
                  value = index + 1;
                  break;

                case CellTypes.Checkbox:
                  value = renderCheckBox(value);
                  break;

                case CellTypes.DateTime:
                  value = formatDateTime(value);
                  break;

                case CellTypes.Image:
                  value = renderImage(value);
                  break;

                case CellTypes.Money: {
                  value = formatOnlyNumber(value);
                  align = align || 'right';
                  break;
                }

                case CellTypes.Date:
                  value = formatDateTime(value, defaultDateFormat);
                  break;

                case CellTypes.NumberArray: {
                  const arrayValue = value?.map(v => formatOnlyNumber(v)) || [];
                  value = `[${arrayValue.join(', ')}]`;
                  align = align || 'right';
                  break;
                }
              }
            }
          }

          const { sx } = row || {};

          return (
            <TableCell sx={sx} key={column.id} align={align}>
              {value}
            </TableCell>
          );
        })}
      </StyledTableRow>
    );
  });

  // if (!hasTotalRow) {
  //   return renderRow.slice(0, -1);
  // }
  return renderRow;
}

function RenderPagination(dynamicPage, props) {
  const { count, page, onPageChange, total, amountTotal } = props;
  if (dynamicPage) {
    const { limit, hasNext } = props;
    if (hasNext || page > 1) {
      return (
        <div style={{ margin: 'auto' }}>
          <TablePagination
            component="div"
            labelRowsPerPage=""
            labelDisplayedRows={({ from, to }) => `Hiển thị ${from} - ${to}`}
            rowsPerPageOptions={[-1]}
            rowsPerPage={limit}
            page={page - 1} // zero-based index
            count={-1}
            backIconButtonProps={{
              title: 'Trang trước'
            }}
            nextIconButtonProps={{
              disabled: !hasNext,
              title: 'Trang sau'
            }}
            onPageChange={(_, v) => onPageChange(v + 1)}
          />
        </div>
      );
    }
  }
  if (count > 1) {
    return (
      <Stack direction={{ xs: 'column', md: 'row' }}>
        {total > 0 && <div style={{ margin: 10 }}>Tổng kết quả: {total}</div>}
        {amountTotal > 0 && (
          <div style={{ margin: 10 }}>
            Tổng tiền: {formatOnlyNumber(amountTotal)}
          </div>
        )}
        <div style={{ margin: 'auto', padding: '10px 0' }}>
          <Pagination
            showFirstButton
            showLastButton
            size="medium"
            color="primary"
            count={count}
            page={page}
            onChange={(_, v) => onPageChange(v)}
          />
        </div>
      </Stack>
    );
  }
  return (
    <Stack direction="row">
      {total > 0 && <div style={{ margin: 10 }}>Tổng kết quả: {total}</div>}
      {amountTotal > 0 && (
        <div style={{ margin: 10 }}>
          Tổng tiền: {formatOnlyNumber(amountTotal)}
        </div>
      )}
    </Stack>
  );
}

const HEIGHTOFGROUP = 34;

export default function SimpleTable({
  total = 0,
  groups,
  columns,
  rows,
  sx = {},
  page,
  count,
  indexKey,
  onPageChange,
  dynamicPage,
  amountTotal,
  limit, // only for dynamicPage
  hasNext, // only for dynamicPage,
  caption,
  loadMore = false,
  data = {}
}) {
  if (!rows || rows.length === 0) {
    return '';
  }

  const Pagination = useMemo(
    () =>
      RenderPagination(dynamicPage, {
        total,
        count,
        page,
        onPageChange,
        limit,
        hasNext,
        amountTotal
      }),
    [dynamicPage, count, page, onPageChange, limit, hasNext, amountTotal]
  );

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%'
      }}
    >
      <TableContainer sx={{ borderRadius: '12px 12px 0 0', flex: 1, ...sx }}>
        <Table stickyHeader size="small">
          {caption && (
            <caption style={{ captionSide: 'top', padding: '10px 16px' }}>
              {caption}
            </caption>
          )}
          <TableHead>
            {groups && (
              <TableRow>
                {useMemo(
                  () => RenderGroup(groups, columns.length),
                  [groups, columns.length]
                )}
              </TableRow>
            )}
            <TableRow>
              {useMemo(
                () => RenderColumn(columns, groups ? HEIGHTOFGROUP : undefined),
                [columns, groups]
              )}
            </TableRow>
          </TableHead>
          <TableBody>{RenderRow(columns, rows)}</TableBody>
        </Table>
      </TableContainer>
      {page >= 1 && !loadMore && Pagination ? (
        Pagination
      ) : (
        <div style={{ height: 8 }} />
      )}

      {loadMore && data?.meta?.has_more && (
        <Stack
          direction="row"
          justifyContent="center"
          alignItems="center"
          padding={2}
          sx={{ cursor: 'pointer' }}
        >
          <Typography onClick={onPageChange} variant="body1" color="primary">
            Xem thêm
          </Typography>
        </Stack>
      )}
    </div>
  );
}

export { RenderPagination, SimpleTable, renderCheckBox, renderImage };

/**
 * Table
 * Vì phần x-scroll bị giới hạn như sau: khi ở top sẽ không hiển thị được scroll ngang => limit UX
 *   border-radius phải chỉnh ở left,right top đơn lẻ
 * Do đó sử dụng wrapper bao table và scroll bên trong
 */

/**
 * <SimpleTable
    groups={groups} 
    columns={columns}
    rows={result?.items}
    page={1 + Math.floor(input?.offset / limit)}
    count={Math.ceil(result?.total / limit)}
    // dynamicPage
    // hasNext={input?.offset <= result?.total-limit}
    // limit={limit}
    onPageChange={handleChange('page')}
  />
 */

// var groups = [
//   { id: '_dauky', label: 'Đầu kỳ', start: 3, end: 5, align: 'center' },
//   { id: '_cuoiky', label: 'Cuối kỳ', start: 6, end: 8, align: 'center' },
//   { id: '_tongket', label: 'Tổng kết', start: 9, end: 10, align: 'center' }
// ];
