import CheckIcon from '@mui/icons-material/Check';
import ClearIcon from '@mui/icons-material/Clear';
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
    backgroundColor: 'orange'
  }
}));

function RenderColumn(columns) {
  return columns.map(column => (
    <StyledTableCell
      key={column.id}
      align={column.align}
      style={{ minWidth: column.minWidth }}
    >
      <div style={{ fontWeight: 700 }}>{column.label}</div>
    </StyledTableCell>
  ));
}

export function renderCheckBox(value) {
  if (value) {
    return <CheckIcon key="_" fontSize="large" color="success" />;
  }
  return <ClearIcon key="_" fontSize="large" color="error" />;
}

export function renderImage(value) {
  return (
    <img key="_" src={value}/>
  );
}

function RenderRow(columns, rows) {
  return rows.map((row, index) => {
    return (
      <TableRow hover role="checkbox" tabIndex={-1} key={row.id}>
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
      </TableRow>
    );
  });
}
export default function SimpleTable({
  columns,
  rows,
  sx = {},
  page,
  count,
  onPageChange
}) {
  if (!rows || rows.length === 0) {
    return '';
  }

  return (
    <>
      <TableContainer sx={{ mt: 1, ...sx }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>{RenderColumn(columns)}</TableRow>
          </TableHead>
          <TableBody>{RenderRow(columns, rows)}</TableBody>
        </Table>
      </TableContainer>
      {page >= 1 && count > 1 && (
        <div style={{ margin: 'auto', padding: '10px 0 10px 0' }}>
          <Pagination
            showFirstButton
            showLastButton
            size="large"
            color="primary"
            count={count}
            page={page}
            onChange={(_, v) => onPageChange(v)}
          />
        </div>
      )}
    </>
  );
}
