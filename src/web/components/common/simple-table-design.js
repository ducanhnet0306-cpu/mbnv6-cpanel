import { CheckBoxOutlineBlank } from '@mui/icons-material';
import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
import { TablePagination } from '@mui/material';
import Pagination from '@mui/material/Pagination';
import { styled } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';
import { formatDateTime } from 'utils';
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
    color: '#717375',
    padding: 10
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14
  }
}));

const StyledTableRow = styled(TableRow)(({}) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: '#F4F3F6'
  }
}));

function RenderColumn(columns) {
  return columns.map(column => (
    <StyledTableCell
      key={column.id}
      align={column.align}
      style={{ minWidth: column.minWidth, width: column.width }}
    >
      <div style={{ fontWeight: 700 }}>{column.label}</div>
    </StyledTableCell>
  ));
}

export function renderCheckBox(value) {
  if (value) {
    return <CheckIcon key="_" fontSize="medium" color="success" />;
  }
  return <CheckBoxOutlineBlank key="_" fontSize="small" color="disabled" />;
}

export function renderImage(value) {
  return <img key="_" src={value} />;
}

function RenderRow(columns, rows) {
  return rows.map((row, index) => {
    return (
      <StyledTableRow key={row.id}>
        {columns.map(column => {
          let value = row[column.id];

          if (column.render) {
            value = column.render(row, index);
          } else {
            const type = column.type;

            if (column.format) {
              value = column.format(value);
            }

            if (type === 'index') {
              value = index + 1;
            } else if (type === 'checkbox') {
              value = renderCheckBox(value);
            } else if (type === 'datetime') {
              value = formatDateTime(value);
            } else if (type === 'image') {
              value = renderImage(value);
            }
          }

          return (
            <TableCell key={column.id} align={column.align}>
              {value}
            </TableCell>
          );
        })}
      </StyledTableRow>
    );
  });
}

function RenderPagination(dynamicPage, props) {
  const { count, page, onPageChange } = props;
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
    );
  }

  return null;
}

export default function SimpleTable({
  total = 0,
  columns,
  rows,
  sx = {},
  page,
  count,
  onPageChange,
  dynamicPage,
  limit, // only for dynamicPage
  hasNext // only for dynamicPage
}) {
  if (!rows || rows.length === 0) {
    return '';
  }

  const Pagination = RenderPagination(dynamicPage, {
    count,
    page,
    onPageChange,
    limit,
    hasNext
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%'
      }}
    >
      Tổng kết quả: {total}
      <TableContainer sx={{ borderRadius: '12px 12px 0 0', flex: 1, ...sx }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>{RenderColumn(columns)}</TableRow>
          </TableHead>
          <TableBody>{RenderRow(columns, rows)}</TableBody>
        </Table>
      </TableContainer>
      {page >= 1 && Pagination ? Pagination : <div style={{ height: 8 }} />}
    </div>
  );
}

/**
 * Table
 * Vì phần x-scroll bị giới hạn như sau: khi ở top sẽ không hiển thị được scroll ngang => limit UX
 *   border-radius phải chỉnh ở left,right top đơn lẻ
 * Do đó sử dụng wrapper bao table và scroll bên trong
 */

/**
 * <SimpleTable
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
