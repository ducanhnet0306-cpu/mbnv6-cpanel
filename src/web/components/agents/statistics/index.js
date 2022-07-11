import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Stack
} from '@mui/material';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { agentAction, userAction } from 'redux/actions';
import { CollapseList, CollapseListItem, DataDisplay } from 'components/common';
import { formatCurrency } from 'utils';
import { StatisticTable } from './statistic-table';

const collapseWidth = '600px';

export const StatisticAgent = ({ agent, open, handleClose }) => {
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
    if (agent?.user_id > 0) {
      dispatchStatistic(agent.user_id);
    }
  }, [agent]);

  const dispatchStatistic = user_id => {
    dispatch(agentAction.getStatisticMember.request({ user_id }));

    dispatch(
      agentAction.getStatisticCommission.request({
        user_id,
        date_type: 'current'
      })
    );
    dispatch(
      agentAction.getCommission.request({ user_id, date_type: 'previous' })
    );

    dispatch(agentAction.getStatisticTransaction.request({ user_id }));
    dispatch(agentAction.getStatisticInvoice.request({ user_id }));
    dispatch(agentAction.getStatisticPosting.request({ user_id }));

    dispatch(userAction.getUserAccount.request({ user_id }));
  };

  const statisticInvoices = [
    {
      name: 'Đã thanh toán',
      quantity: statisticInvoice.paid_quantity,
      amount: statisticInvoice.paid_amount
    },
    {
      name: 'Chưa thanh toán',
      quantity: statisticInvoice.unpaid_quantity,
      amount: statisticInvoice.unpaid_amount
    }
  ];

  const statisticPostings = statisticPosting.map(posting => ({
    ...posting,
    quantity: posting.total
  }));

  return (
    <Dialog open={open} fullWidth onClose={handleClose}>
      <DialogTitle sx={{ textAlign: 'center', fontWeight: 'bold' }}>
        Thống kê
      </DialogTitle>

      <DialogContent>
        <Stack gap={1}>
          <CollapseList title="Thông tin đại lý" maxWidth={collapseWidth}>
            <CollapseListItem>
              <DataDisplay label="Tên" content={agent?.agent_name} />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay label="Số điện thoại" content={agent?.phone} />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay label="Mã KH" content={agent?.customer_id} />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay
                label="Số lượng cấp con"
                content={statisticMember.total}
              />
            </CollapseListItem>
          </CollapseList>

          <CollapseList title="Thông tin hoa hồng" maxWidth={collapseWidth}>
            <CollapseListItem>
              <DataDisplay
                label={'Hoa hồng tháng ' + beforeMonth}
                content={formatCurrency(commission.commission || 0)}
              />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay
                label={'Hoa hồng tháng ' + month}
                content={formatCurrency(statisticCommission.commission || 0)}
              />
            </CollapseListItem>
          </CollapseList>

          <CollapseList title="Thông tin tài khoản" maxWidth={collapseWidth}>
            <CollapseListItem>
              <DataDisplay
                label="Tài khoản chính"
                content={formatCurrency(userAccount.account_amount || 0)}
              />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay
                label="Tài khoản KM"
                content={formatCurrency(userAccount.account_bonus || 0)}
              />
            </CollapseListItem>

            <CollapseListItem>
              <DataDisplay
                label="Tổng"
                content={formatCurrency(
                  userAccount.account_bonus + userAccount.account_amount || 0
                )}
              />
            </CollapseListItem>
          </CollapseList>

          <CollapseList title="Thống kê tin đăng" maxWidth={collapseWidth}>
            <StatisticTable hasAmount={false} statistics={statisticPostings} />
          </CollapseList>

          <CollapseList title="Thống kê hóa đơn" maxWidth={collapseWidth}>
            <StatisticTable hasAmount statistics={statisticInvoices} />
          </CollapseList>

          <CollapseList title="Thống kê giao dịch" maxWidth={collapseWidth}>
            <StatisticTable hasAmount statistics={statisticTransaction} />
          </CollapseList>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
};
