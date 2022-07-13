import {
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from '@mui/material';
import { formatNumber } from 'utils';

export const StatisticComissionTable = ({ data }) => {
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 300 }} size="small">
        <TableHead>
          <TableRow>
            <TableCell>Tháng</TableCell>
            <TableCell>Hoa hồng</TableCell>
            <TableCell>Nạp</TableCell>
            <TableCell>Hủy</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map(item => (
            <TableRow
              key={item.key}
              sx={{
                '&:last-child td, &:last-child th': { border: 0 }
              }}
            >
              <TableCell>{item.month}</TableCell>
              <TableCell>{formatNumber(item.commission || 0)}</TableCell>
              <TableCell>{formatNumber(item.deposit_amount || 0)}</TableCell>
              <TableCell>{formatNumber(item.refund_amount || 0)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
