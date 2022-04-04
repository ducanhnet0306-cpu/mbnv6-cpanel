import CheckIcon from '@mui/icons-material/Check';
import { styled } from '@mui/material/styles';
const {
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TableBody,
  TableCell
} = require('@mui/material');
import { tableCellClasses } from '@mui/material/TableCell';
import { formatDateTime } from 'utils';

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
  return (
    <CheckIcon key="_" fontSize="large" color={value ? 'success' : 'error'} />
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

            if (type === 'index') {
              value = index + 1;
            }
            if (column.format) {
              value = column.format(value);
            } else if (type === 'checkbox') {
              value = renderCheckBox(value);
            } else if (type === 'datetime') {
              value = formatDateTime(value);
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
export default function SimpleTable({ columns, rows, sx = {} }) {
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
    </>
  );
}
