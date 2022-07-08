import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  DialogActions,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from '@mui/material';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { agentAction, userAction } from 'redux/actions';
import { CollapseList } from 'components/common';
import { formatNumber } from 'utils';

const collapseWitdh = '390px';

export const StatisticAgent = ({ id, open, handleClose }) => {
  const dispatch = useDispatch();

  const today = new Date();
  const month = today.getMonth() + 1;
  const beforeMonth = today.getMonth();

  const {
    getStatisticMember: { statisticMember },
    getStatisticCommission: { statisticCommission },
    getStatisticTransaction: { statisticTransaction },
    getStatisticInvoice: { statisticInvoice },
    getStatisticPosting: { statisticPosting },
    getCommission: { commission }
  } = useSelector(state => state.agent);
  const {
    getUserAccount: { userAccount }
  } = useSelector(state => state.user);

  useEffect(() => {
    if (id > 0) {
      dispatchStatistic(id);
    }
  }, [id]);

  const dispatchStatistic = id => {
    dispatch(agentAction.getStatisticMember.request({ user_id: id }));

    dispatch(
      agentAction.getStatisticCommission.request({
        user_id: id,
        date_type: 'current'
      })
    );
    dispatch(
      agentAction.getCommission.request({
        user_id: id,
        date_type: 'previous'
      })
    );

    dispatch(
      agentAction.getStatisticTransaction.request({
        user_id: id
      })
    );
    dispatch(
      agentAction.getStatisticInvoice.request({
        user_id: id
      })
    );
    dispatch(
      agentAction.getStatisticPosting.request({
        user_id: id
      })
    );

    dispatch(
      userAction.getUserAccount.request({
        user_id: id
      })
    );
  };

  return (
    <Dialog open={open}>
      <DialogTitle>Thống kê</DialogTitle>
      <DialogContent>
        <Typography
          variant="button"
          display="block"
          gutterBottom
          sx={{ fontWeight: 'bold' }}
        >
          Hạng mục:
        </Typography>
        <Typography sx={{ m: 1.5 }}>
          <Typography variant="subtitle2">
            Số lượng cấp con: {statisticMember.total}
          </Typography>

          {statisticPosting.map((posting, index) => {
            return (
              <Typography variant="subtitle2" key={index}>
                Số lượng tin đăng: {posting.total}
              </Typography>
            );
          })}

          <Typography variant="subtitle2">
            Hoa hồng nhận được:
            <Typography sx={{ m: 1.5 }} variant="subtitle2">
              Hoa hồng tháng {beforeMonth}:{' '}
              {formatNumber(
                commission.commission !== undefined ? 1000 : 0,
                0,
                true
              )}
            </Typography>
            <Typography sx={{ m: 1.5 }} variant="subtitle2">
              Hoa hồng tháng {month}:{' '}
              {formatNumber(
                statisticCommission.commission !== undefined
                  ? statisticCommission.commission
                  : 0,
                0,
                true
              )}
            </Typography>
          </Typography>
          <Typography variant="subtitle2">
            Số dư tài khoản:{' '}
            {userAccount.account_amount !== undefined &&
            userAccount.account_amount !== null
              ? formatNumber(userAccount.account_amount, 0, true)
              : ''}
          </Typography>
        </Typography>

        <CollapseList title="Hóa đơn" maxWidth={collapseWitdh}>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 300 }} size="small" aria-label="transaction">
              <TableHead>
                <TableRow>
                  <TableCell>Số lượng đã thanh toán</TableCell>
                  <TableCell align="center">Tổng tiền đã thanh toán</TableCell>
                  <TableCell align="center">Số lượng chưa thanh toán</TableCell>
                  <TableCell align="center">
                    Tổng tiền chưa thanh toán
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow
                  sx={{
                    '&:last-child td, &:last-child th': { border: 0 }
                  }}
                >
                  <TableCell component="th" scope="row">
                    {statisticInvoice.paid_quantity}
                  </TableCell>
                  <TableCell align="center">
                    {statisticInvoice.paid_amount !== undefined &&
                    statisticInvoice.paid_amount !== null
                      ? formatNumber(statisticInvoice.paid_amount, 0, true)
                      : ''}
                  </TableCell>
                  <TableCell align="center">
                    {statisticInvoice.unpaid_quantity}
                  </TableCell>
                  <TableCell align="center">
                    {statisticInvoice.unpaid_amount !== undefined &&
                    statisticInvoice.unpaid_amount !== null
                      ? formatNumber(statisticInvoice.unpaid_amount, 0, true)
                      : ''}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </CollapseList>

        <CollapseList title="Giao dịch" maxWidth={collapseWitdh}>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 300 }} size="small" aria-label="transaction">
              <TableHead>
                <TableRow>
                  <TableCell>Loại</TableCell>
                  <TableCell align="right">Số lượng</TableCell>
                  <TableCell align="center">Tiền</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {statisticTransaction.map((transaction, index) => {
                  return (
                    <TableRow
                      key={index}
                      sx={{
                        '&:last-child td, &:last-child th': { border: 0 }
                      }}
                    >
                      <TableCell component="th" scope="row">
                        {transaction.name}
                      </TableCell>
                      <TableCell align="center">
                        {transaction.quantity}
                      </TableCell>
                      <TableCell align="right">
                        {transaction.amount !== undefined &&
                        transaction.amount !== null
                          ? formatNumber(transaction.amount, 0, true)
                          : ''}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CollapseList>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};
