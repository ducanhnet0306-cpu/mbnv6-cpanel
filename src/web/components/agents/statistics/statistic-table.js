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

export const StatisticTable = ({ statistics, hasAmount }) => {
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 300 }} size="small" aria-label="transaction">
        <TableHead>
          <TableRow>
            <TableCell>Loại</TableCell>
            <TableCell>Số lượng</TableCell>
            {hasAmount && <TableCell>Tiền</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {Array.isArray(statistics) &&
            statistics.map((statisticItem, index) => {
              return (
                <TableRow
                  key={index}
                  sx={{
                    '&:last-child td, &:last-child th': { border: 0 }
                  }}
                >
                  <TableCell>{statisticItem.name}</TableCell>
                  <TableCell>{statisticItem.quantity}</TableCell>
                  {hasAmount && (
                    <TableCell>
                      {formatNumber(statisticItem.amount || 0)}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
