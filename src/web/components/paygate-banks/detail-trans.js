import { useEffect } from 'react';
import { Paper, Stack, Table, TableContainer } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { MainContent } from 'components/layout/common';
import { toast } from 'react-toastify';
import { formatCurrency, formatDateTime } from 'utils';
import { getTranTypes } from 'utils/util';
import { transAction } from 'redux/actions';
import RowDetailTrans from 'components/trans/row-detail';

const DetailTrans = ({ isOpen = false, id = 0 }) => {
  const dispatch = useDispatch();

  const {
    getTransaction: { result, message }
  } = useSelector(state => state.trans);

  // Effects.
  useEffect(() => {
    GetTransaction({ id });
  }, []);

  useEffect(() => {
    if (message.type) toast(message.content);
  }, [message.type]);

  // Functions.
  const GetTransaction = id => {
    dispatch(transAction.getTransaction.request(id));
  };
  const leftItems = [
    { title: 'Mã GD', content: result?.code },
    {
      title: 'Ngày GD',
      content: result?.tran_date && formatDateTime(result.tran_date)
    },
    {
      title: 'Ngày NH',
      content: result?.bank_date && formatDateTime(result.bank_date)
    },
    { title: 'Mã ngân hàng', content: result?.bank_code },
    { title: 'Mã HĐ', content: result?.invoice_code },
    {
      title: 'Số tiền',
      content: result?.total && formatCurrency(result.total)
    },
    { title: 'Diễn giải', content: result?.description, bigText: true },
    { title: 'Đã xuất VAT', content: result?.is_vat },
    { title: 'Đã hoàn tiền', content: result?.is_refunded }
  ];

  const RightTopItems = [
    {
      title: 'Loại GD',
      content: result?.tran_type_id && getTranTypes(result.tran_type_id)
    },
    { title: 'TKC', content: result?.amount && formatCurrency(result.amount) },
    { title: 'KM', content: result?.bonus && formatCurrency(result.bonus) }
  ];

  const RightCenterItems = [
    { title: 'Từ TK', content: result?.from_account_no },
    { title: 'Đến TK', content: result?.to_account_no }
  ];

  const balanceAmounts = [
    {
      title: 'Số dư',
      content:
        result?.from_balance_amount &&
        formatCurrency(result.from_balance_amount)
    },
    {
      title: 'Số dư',
      content:
        result?.to_balance_amount && formatCurrency(result.to_balance_amount)
    }
  ];

  const creates = [
    {
      title: 'Ngày tạo',
      content: result?.created && formatDateTime(result.created)
    },
    { title: 'Người tạo', content: result?.created_by ? result.created_by : '' }
  ];

  // Render.
  return (
    <>
      {isOpen && (
        <MainContent>
          {result && (
            <Stack direction="row" spacing="3%">
              <Stack width={'50%'}>
                <RowDetailTrans items={leftItems} />
              </Stack>

              <Stack direction="column" spacing={2} width={'50%'}>
                <Stack>
                  <TableContainer component={Paper}>
                    <Table>
                      <RowDetailTrans items={RightTopItems} isBody={true} />
                    </Table>
                  </TableContainer>
                </Stack>

                <TableContainer component={Paper}>
                  <Stack direction="row">
                    <Stack>
                      <RowDetailTrans items={RightCenterItems} isBody={true} />
                    </Stack>
                    <Stack>
                      <RowDetailTrans items={balanceAmounts} isBody={true} />
                    </Stack>
                  </Stack>
                </TableContainer>

                <Stack>
                  <TableContainer component={Paper}>
                    <Table>
                      <RowDetailTrans items={creates} isBody={true} />
                    </Table>
                  </TableContainer>
                </Stack>
              </Stack>
            </Stack>
          )}
        </MainContent>
      )}
    </>
  );
};

export default DetailTrans;
